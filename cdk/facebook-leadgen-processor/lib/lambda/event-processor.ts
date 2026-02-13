import { SQSEvent, SQSRecord } from 'aws-lambda';
import { getSecret } from '@aws-lambda-powertools/parameters/secrets';
import postgres from 'postgres';
import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';

const APPLICATION_SECRET_NAME = process.env.APPLICATION_SECRET_NAME;
const SEYEDB_SECRET_ARN = process.env.SEYEDB_SECRET_ARN;
const SEYEDB_CLUSTER_ENDPOINT = process.env.SEYEDB_CLUSTER_ENDPOINT;
const SEYEDB_NAME = process.env.SEYEDB_NAME;
const LEADGEN_EVENTS_QUEUE_URL = process.env.LEADGEN_EVENTS_QUEUE_URL;
const FACEBOOK_GRAPH_API_VERSION = 'v22.0';

interface AppSecret {
  FACEBOOK_APP_ACCESS_TOKEN: string;
}

interface DbCredentials {
  username: string;
  password: string;
}

interface LeadgenSchema {
  source: 'facebook',
  lead_id: string,
  created_at: string,
  name: string,
  phone: string,
  memo: string,
}

let dbClient: postgres.Sql | undefined;
const sqsClient = new SQSClient({});

async function getDbClient(): Promise<postgres.Sql> {
  if (dbClient) {
    return dbClient;
  }

  if (!SEYEDB_SECRET_ARN || !SEYEDB_CLUSTER_ENDPOINT || !SEYEDB_NAME) {
    console.error('Database environment variables (SEYEDB_SECRET_ARN, SEYEDB_CLUSTER_ENDPOINT, SEYEDB_NAME) are not fully set.');
    throw new Error('Database configuration is incomplete.');
  }

  try {
    const credentials = await getSecret<DbCredentials>(SEYEDB_SECRET_ARN, { transform: 'json' });
    if (!credentials || !credentials.username || !credentials.password) {
      console.error('DB username or password not found in the secret JSON.');
      throw new Error('DB credentials not found in secret JSON.');
    }

    console.log(`Initializing PostgreSQL client for host: ${SEYEDB_CLUSTER_ENDPOINT}, db:${SEYEDB_NAME}`);
    dbClient = postgres({
      host: SEYEDB_CLUSTER_ENDPOINT,
      port: 5432,
      database: SEYEDB_NAME,
      username: credentials.username,
      password: credentials.password,
      ssl: 'require',
      connect_timeout: 10,
      idle_timeout: 300,
    });
    return dbClient;
  } catch (error) {
    console.error('Error initializing PostgreSQL client:', error);
    throw error;
  }
}

async function getFacebookAppAccessToken(): Promise<string> {
  if (!APPLICATION_SECRET_NAME) {
    console.error('APPLICATION_SECRET_NAME environment variable is not set.');
    throw new Error('APPLICATION_SECRET_NAME environment variable is not set.');
  }
  try {
    const secretJson = await getSecret<AppSecret>(APPLICATION_SECRET_NAME, { transform: 'json' });
    if (secretJson && secretJson.FACEBOOK_APP_ACCESS_TOKEN) {
      return secretJson.FACEBOOK_APP_ACCESS_TOKEN;
    } else {
      console.error('FACEBOOK_APP_ACCESS_TOKEN not found in the secret JSON.');
      throw new Error('FACEBOOK_APP_ACCESS_TOKEN not found in the secret JSON.');
    }
  } catch (error) {
    console.error(`Error retrieving or parsing secret ${APPLICATION_SECRET_NAME} using Powertools:`, error);
    throw error;
  }
}

async function getLeadDataFromFacebook(leadgenId: string): Promise<any> {
  const appAccessToken = await getFacebookAppAccessToken();

  const fieldsToRequest = 'ad_id,adset_id,adset_name,campaign_id,campaign_name,ad_name,created_time,field_data,form_id,is_organic,platform';
  const url = `https://graph.facebook.com/${FACEBOOK_GRAPH_API_VERSION}/${leadgenId}?fields=${fieldsToRequest}&access_token=${appAccessToken}`;
  const displayUrl = `https://graph.facebook.com/${FACEBOOK_GRAPH_API_VERSION}/${leadgenId}?fields=${fieldsToRequest}&access_token=[REDACTED]`;
  console.log(`Fetching lead data from Facebook Graph API: ${displayUrl}`);

  try {
    const response = await fetch(url);
    const responseBody = await response.json();

    if (!response.ok) {
      console.error('Error fetching lead data from Facebook:', JSON.stringify(responseBody, null, 2));
      throw new Error(`Facebook API error: ${response.status} ${response.statusText} - ${JSON.stringify(responseBody)}`);
    }

    console.log('Successfully fetched lead data:', JSON.stringify(responseBody, null, 2));
    return responseBody;
  } catch (error) {
    console.error(`Error during Facebook API call for leadgen_id ${leadgenId}:`, error);
    throw error;
  }
}

function transformFacebookLead(facebookLeadData: any): LeadgenSchema {
  const fields: { name: string, values: string[] }[] = facebookLeadData.field_data;
  const name = fields.find(({ name }) => name === 'full name')
    ?.values?.at(0) ?? '';
  const phone = fields.find(({ name }) => name === 'phone_number')
    ?.values?.at(0) ?? '';
  const memo = fields.filter(({ name }) => !['full name', 'phone_number'].includes(name))
    .map(({ name, values }) => `* ${name}\n${values.join(', ')}\n`)
    .join();
  return {
    source: 'facebook',
    lead_id: facebookLeadData.id,
    created_at: facebookLeadData.created_time,
    name,
    phone,
    memo,
  };
}

async function sendLeadToSqsQueue(leadData: any, originalMessageId: string): Promise<void> {
  if (!LEADGEN_EVENTS_QUEUE_URL) {
    console.error('LEADGEN_EVENTS_QUEUE_URL environment variable is not set. Cannot send lead data to SQS.');
    throw new Error('LEADGEN_EVENTS_QUEUE_URL environment variable is not set.');
  }

  try {
    const messageBody = JSON.stringify(leadData);
    const command = new SendMessageCommand({
      QueueUrl: LEADGEN_EVENTS_QUEUE_URL,
      MessageBody: messageBody,
    });
    console.log(`Sending lead data for lead ID ${leadData.id} (original SQS message ID: ${originalMessageId}) to SQS queue: ${LEADGEN_EVENTS_QUEUE_URL}`);
    const result = await sqsClient.send(command);
  } catch (error) {
    console.error(`Error sending lead data for lead ID ${leadData.id} (original SQS message ID: ${originalMessageId}) to SQS queue ${LEADGEN_EVENTS_QUEUE_URL}:`, error);
    throw error;
  }
}

async function saveLeadToDb(sql: postgres.Sql, leadData: any): Promise<void> {
  const {
    id, ad_id, adset_id, adset_name, campaign_id,
    campaign_name, ad_name, created_time, field_data,
    form_id, is_organic, platform,
  } = leadData;

  try {
    console.log(`Saving Lead ID ${id} to database.`);
    await sql`
      INSERT INTO leads.facebook_ad_leads (
        id, ad_id, adset_id, adset_name, campaign_id,
        campaign_name, ad_name, created_time, field_data,
        form_id, is_organic, platform
      ) VALUES (
        ${id}, ${ad_id}, ${adset_id}, ${adset_name}, ${campaign_id},
        ${campaign_name}, ${ad_name}, ${created_time}, ${field_data},
        ${form_id}, ${is_organic}, ${platform}
      )
      ON CONFLICT (id) DO UPDATE SET
         ad_id = EXCLUDED.ad_id,
         adset_id = EXCLUDED.adset_id,
         adset_name = EXCLUDED.adset_name,
         campaign_id = EXCLUDED.campaign_id,
         campaign_name = EXCLUDED.campaign_name,
         ad_name = EXCLUDED.ad_name,
         created_time = EXCLUDED.created_time,
         field_data = EXCLUDED.field_data,
         form_id = EXCLUDED.form_id,
         is_organic = EXCLUDED.is_organic,
         platform = EXCLUDED.platform;
    `;
    console.log(`Successfully saved/updated lead ID ${id} in database.`);
  } catch (error) {
    console.error(`Error saving lead ID ${id} to database:`, error);
    dbClient = undefined;
    throw error;
  }
}

export const handler = async (event: SQSEvent): Promise<void> => {
  console.log(`EventProcessorLambda received event with ${event.Records.length} record(s).`);

  for (const record of event.Records) {
    await processRecord(record);
  }
  console.log('Finished processing all records.');
};

const processRecord = async (record: SQSRecord): Promise<void> => {
  try {
    console.log(`Processing SQS record ID: ${record.messageId}`);

    const parsedBody = JSON.parse(record.body);
    console.log('Parsed SQS message body:', JSON.stringify(parsedBody, null, 2));

    if (parsedBody.source !== 'facebook') {
      console.warn(`Record ${record.messageId} source is "${parsedBody.source}", not "facebook". Skipping.`);
      return;
    }

    const entries = parsedBody.payload?.entry;
    if (!Array.isArray(entries) || entries.length === 0) {
      console.warn(`No entries found in facebook payload for record ${record.messageId}. Skipping.`);
      return;
    }

    let leadgenIdsProcessed = 0;
    for (const entry of entries) {
      const changes = entry?.changes;
      if (!Array.isArray(changes) || changes.length === 0) {
        console.warn(`No changes found in entry ID ${entry?.id} for record ${record.messageId}. Skipping this entry.`);
        continue;
      }

      for (const change of changes) {
        if (change?.field !== 'leadgen') {
          console.log(`Change field is "${change?.field}", not "leadgen", for entry ID ${entry?.id} in record ${record.messageId}. Skipping this change.`);
          continue;
        }

        const leadgenValue = change?.value;
        const leadgenId = leadgenValue?.leadgen_id;

        if (!leadgenId) {
          console.warn(`Could not find leadgen_id in a 'leadgen' change for entry ID ${entry?.id}, record ${record.messageId}. Change value ${JSON.stringify(leadgenValue)}. Skipping this change.`);
          continue;
        }

        console.log(`Extracted leadgen_id: ${leadgenId} from entry ID ${entry?.id}, record ${record.messageId}`);

        const leadData = await getLeadDataFromFacebook(leadgenId);

        await sendLeadToSqsQueue(transformFacebookLead(leadData), record.messageId);

        const currentDbClient = await getDbClient();
        await saveLeadToDb(currentDbClient, leadData);

        console.log(`Successfully processed and fetched lead data for leadgen_id ${leadgenId} (record ${record.messageId}).`);
        leadgenIdsProcessed++;
      }
    }

    if (leadgenIdsProcessed > 0) {
      console.log(`Finished processing ${leadgenIdsProcessed} leadgen_id(s) for record ${record.messageId}.`);
    } else {
      console.log(`No leadgen_ids were processed for record ${record.messageId} (either none found or all skipped).`);
    }
  } catch (error) {
    console.error(`Error processing record ${record.messageId}:`, error);
    throw error;
  }
};
