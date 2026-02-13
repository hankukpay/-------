import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import {
  CRMMARKETING_DB,
  DBT_POSTGRES_DB,
  SEYE_PUBLIC_DB,
} from '../database/database-options';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { ConfigService, ConfigType } from '@nestjs/config';
import configuration from '../config/configuration';
import { MySql2Database, MySqlQueryResult } from 'drizzle-orm/mysql2';
import { sql } from 'drizzle-orm';
import { Cron } from '@nestjs/schedule';
import {
  TmSelectorManager,
  WeightedRoundRobinSelector,
} from '../util/weighted-round-robin-selector';

// Constants
const DEFAULT_RATIO_GROUP = 'db_ratio';

@Injectable()
export class LeadToTmSheetService implements OnApplicationBootstrap {
  private readonly enableLeadToTmSheet: boolean;
  private readonly logger = new Logger(LeadToTmSheetService.name);

  constructor(
    @Inject(DBT_POSTGRES_DB) private readonly dbtDb: PostgresJsDatabase,
    @Inject(CRMMARKETING_DB) private readonly crmDb: MySql2Database,
    @Inject(SEYE_PUBLIC_DB) private readonly seyePublicDb: MySql2Database,
    @Inject()
    private readonly config: ConfigService<ConfigType<typeof configuration>>,
  ) {
    this.enableLeadToTmSheet = this.config.getOrThrow('cronjob.leadToTmSheet', {
      infer: true,
    });
  }

  async onApplicationBootstrap() {
    await this.appendLeadToTmMasterSheet();
  }

  @Cron('5-59/10 7-23 * * *', { timeZone: 'Asia/Seoul' })
  private async appendLeadToTmMasterSheet() {
    if (!this.enableLeadToTmSheet) {
      return;
    }
    this.logger.log(`Appending lead to TM master sheet...`);

    try {
      // 1. Get new booking IDs
      const bookingIds = await this.getNewBookingIds();
      if (bookingIds.length === 0) {
        this.logger.log('No new bookings found.');
        return;
      }

      // 2. Get new leads
      const newLeads = await this.getNewLeads(bookingIds);
      if (newLeads.length === 0) {
        this.logger.log('No new leads found.');
        return;
      }

      // 3. Assign TMs to leads
      const tmSelectorManager = await this.getTmSelector();
      const tmAssigned = this.assignTmsToLeads(newLeads, tmSelectorManager);

      // 4. Insert leads to database
      await this.insertNewLeadsToDb(tmAssigned);

      // 5. Mark bookings as sent
      const sentBookingIds = newLeads.map((lead) => lead.booking_id);
      this.logger.log(`requestedBookingIds: ${bookingIds}`);
      this.logger.log(`sentBookingIds: ${sentBookingIds}`);
      await this.markBookingsAsSent(sentBookingIds);

      // 6. Update TM selector weights
      await this.updateTmSelectWeights(tmSelectorManager);
    } catch (error: unknown) {
      const err = error as Error;
      this.logger.error(
        `Error appending lead to TM master sheet: ${err.message}`,
        err.stack,
      );
    }
  }

  private async getNewBookingIds(): Promise<number[]> {
    const resp: MySqlQueryResult = await this.crmDb.execute(queryNewBookingIds);
    return resp[0].map((row: { id: number }) => row.id);
  }

  private async getNewLeads(bookingIds: number[]): Promise<any[]> {
    return this.dbtDb.execute(queryNewLeads(bookingIds));
  }

  private assignTmsToLeads(
    leads: any[],
    tmSelectorManager: TmSelectorManager,
  ): any[] {
    return leads.map((lead) => {
      if (
        lead.booking_status === '중복(7일)' ||
        lead.booking_status === '결번'
      ) {
        return lead;
      }

      // Get the appropriate selector for this service
      const selector = tmSelectorManager.getSelector(lead.service_name);

      return {
        ...lead,
        assigned_tm:
          lead.assigned_tm ?? (selector ? selector.select() : undefined),
      };
    });
  }

  private async markBookingsAsSent(bookingIds: number[]): Promise<void> {
    await this.crmDb.execute(markBookingsAsSent(bookingIds));
  }

  private updateTmSelectWeights = async (
    tmSelectorManager: TmSelectorManager,
  ) => {
    try {
      const allSelectors = tmSelectorManager.getAllSelectors();
      const allWeights: {
        name: string;
        currentWeight: number;
        ratioGroup: string;
      }[] = [];

      // Collect weights from all selectors
      for (const [, selector] of allSelectors.entries()) {
        const currentWeights = selector.getCurrentWeights();
        if (currentWeights && currentWeights.length > 0) {
          allWeights.push(...currentWeights);
        }
      }

      if (allWeights.length > 0) {
        this.logger.debug(`Updating weights for ${allWeights.length} TMs`);
        await this.dbtDb.execute(sql`
        insert into tm.tm_weighted_round_robin (name, current_weight, ratio_group)
        values ${sql.join(
          allWeights.map(
            (param) =>
              sql`(${sql.param(param.name)}, ${sql.param(param.currentWeight)}, ${sql.param(param.ratioGroup)})`,
          ),
          sql`, `,
        )}
        on conflict (name, ratio_group) do update
        set current_weight = excluded.current_weight
      `);
      }
    } catch (error: unknown) {
      const err = error as Error;
      this.logger.error(
        `Error updating TM select weights: ${err.message}`,
        err.stack,
      );
    }
  };

  private getTmSelector = async (): Promise<TmSelectorManager> => {
    try {
      const tmList: MySqlQueryResult = await this.seyePublicDb.execute(
        sql`select * from seye_tm.db_tm`,
      );

      const ratioGroups: MySqlQueryResult = await this.seyePublicDb.execute(
        sql`select * from seye_tm.db_tm_ratio_group`,
      );

      const tmCurrentWeight = await this.dbtDb.execute(sql`
      select * from tm.tm_weighted_round_robin
      `);

      // Create a map of ratio groups to their services
      const ratioGroupToServices =
        this.createRatioGroupToServicesMap(ratioGroups);

      // Create a map of selectors for each ratio group
      const selectors = this.createSelectorsForRatioGroups(
        tmList,
        tmCurrentWeight,
      );

      return {
        getSelector: (serviceName: string) => {
          // Find which ratio group this service belongs to
          for (const [ratioGroup, services] of ratioGroupToServices.entries()) {
            if (services?.includes(serviceName)) {
              return selectors.get(ratioGroup);
            }
          }

          // Try partial match if no exact match is found
          for (const [ratioGroup, services] of ratioGroupToServices.entries()) {
            for (const service of services ?? []) {
              if (serviceName.includes(service)) {
                return selectors.get(ratioGroup);
              }
            }
          }

          // Default to db_ratio if no specific group is found
          return selectors.get(DEFAULT_RATIO_GROUP);
        },
        getAllSelectors: () => selectors,
      };
    } catch (error: unknown) {
      const err = error as Error;
      this.logger.error(`Error getting TM selector: ${err.message}`, err.stack);
      return {
        getSelector: () => undefined,
        getAllSelectors: () => new Map(),
      };
    }
  };

  private createRatioGroupToServicesMap(
    ratioGroups: MySqlQueryResult,
  ): Map<string, string[]> {
    const ratioGroupToServices = new Map<string, string[]>();
    ratioGroups[0]?.forEach(
      (group: { ratio_group: string; services: string[] }) => {
        try {
          ratioGroupToServices.set(group.ratio_group, group.services);
        } catch (error: unknown) {
          const err = error as Error;
          this.logger.error(
            `Error parsing services JSON for ratio group ${group.ratio_group}: ${err.message}`,
          );
          ratioGroupToServices.set(group.ratio_group, []);
        }
      },
    );
    return ratioGroupToServices;
  }

  private createSelectorsForRatioGroups(
    tmList: MySqlQueryResult,
    tmCurrentWeight: any[],
  ): Map<string, WeightedRoundRobinSelector> {
    const selectors = new Map<string, WeightedRoundRobinSelector>();

    // Get all columns that start with db_ratio from the first TM record
    const firstTm = tmList[0]?.[0];
    if (firstTm) {
      const ratioColumns = Object.keys(firstTm).filter((key) =>
        key.startsWith('db_ratio'),
      );

      // For each ratio group, create a selector
      for (const ratioColumn of ratioColumns) {
        const tmParams = tmList[0]
          ?.filter(
            (tm: Record<string, any>) => tm[ratioColumn] && tm[ratioColumn] > 0,
          )
          .map((tm: Record<string, any>) => ({
            name: tm.name,
            weight: tm[ratioColumn],
            currentWeight:
              (tmCurrentWeight.find(
                (param) =>
                  param.name === tm.name && param.ratio_group === ratioColumn,
              )?.current_weight as number) ?? 0,
            ratioGroup: ratioColumn,
          }));

        selectors.set(ratioColumn, new WeightedRoundRobinSelector(tmParams));
      }
    }

    return selectors;
  }

  private async insertNewLeadsToDb(tmAssigned: any[]) {
    try {
      await this.seyePublicDb.execute(sql`
      insert ignore into seye_tm.db_master
      (id, campaign_name, campaign_src, created_at, patient_type, name, phone, birthdate, gender, request_datetime, request_detail, patient_key, assignee, status, available_time)
      values ${sql.join(
        tmAssigned.map(
          (lead) =>
            sql`(
              ${sql.param(lead.booking_id)}, 
              ${sql.param(lead.service_name)}, 
              ${sql.param(lead.source_type)}, 
              ${sql.param(lead.created_at_kst)}, 
              ${sql.param(lead.patient_type)}, 
              ${sql.param(lead.customer_name)}, 
              ${sql.param(lead.customer_phone)},
              ${sql.param(lead.birthdate_message)},
              ${sql.param(lead.sex_message)},
              ${sql.param(lead.schedule_message)},
              ${sql.param(lead.tm_message)},
              ${sql.param(lead.tm_key)},
              ${sql.param(lead.assigned_tm)},
              ${sql.param(lead.booking_status)},
              ${sql.param(lead.preferred_contact_time)}
            )`,
        ),
        sql`, `,
      )}`);
      this.logger.log(`Inserted ${tmAssigned.length} leads to database`);
    } catch (error: unknown) {
      const err = error as Error;
      this.logger.error(
        `Error inserting new leads to database: ${err.message}`,
        err.stack,
      );
    }
  }
}

// SQL Queries
const queryNewBookingIds = sql`
select
    id,
    seye_send_google_sheet
from bitnami_wordpress.wp_latepoint_bookings_pivot
where agent_id = 16
  and seye_send_google_sheet = 0
order by id
`;

const queryNewLeads = (bookingIds: number[]) => sql`
select
  *
from dbt.tm_master_google_sheet
where booking_id in ${bookingIds}
order by booking_id
`;

const markBookingsAsSent = (bookingIds: number[]) => sql`
update bitnami_wordpress.wp_latepoint_bookings
set seye_send_google_sheet = seye_send_google_sheet + 1
where id in ${bookingIds}
`;
