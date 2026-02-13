import { ProductDomain } from '../product/product/domain/product.domain';
import { PhoneNumberUtils } from './phone-number.utils';
import * as _ from 'lodash';
import { DateTimeUtils } from './date-time.utils';
import { HomeAppointmentParam, HomeAppointmentUpdateParam } from '../home/rest/param/home.appointment.param';
import { InfluencerAndPartnerEntity } from '../schema';
import { DrpaletteMetaResponse } from '../dr-palette/response/dr-palette.response';

const SEPARATOR = ',';

export class AppointmentMetaType {
  constructor(
    public type: 'HOMEPAGE',
    public appointeeName: string,
    public appointeeEmail: string,
    public appointeeCountryCode: string,
    public appointeeMobile: string,
    public appointeeLanguage: string,
    public referralCode: string | undefined,
    public requestDetails: string | undefined,
    public productCodes: string,
    public productAmountTotal: number,
    public sourceURL: string | undefined,
    public userAgent: string | undefined,
    public referer: string | undefined,
    public ip: string | undefined,
    public createdAt: string,
    public host?: string,
  ) {}

  get productCodesArray(): string[] {
    return this.productCodes.split(SEPARATOR);
  }

  static fromMeta(meta: DrpaletteMetaResponse): AppointmentMetaType {
    return new AppointmentMetaType(
      meta.type,
      meta.appointeeName,
      meta.appointeeEmail,
      meta.appointeeCountryCode,
      meta.appointeeMobile,
      meta.appointeeLanguage,
      meta.referralCode,
      meta.requestDetails,
      meta.productCodes,
      meta.productAmountTotal,
      meta.sourceURL,
      meta.userAgent,
      meta.referer,
      meta.ip,
      meta.createdAt,
      meta.host,
    );
  }

  static fromHomeParam(param: HomeAppointmentParam | HomeAppointmentUpdateParam, products: ProductDomain[]): AppointmentMetaType {
    return new AppointmentMetaType(
      'HOMEPAGE',
      param.name,
      param.email,
      param.countryCode,
      PhoneNumberUtils.convertMobilePattern(param.countryCode, param.mobile).e164,
      param.languageType.toString(),
      param.referralCode,
      param.requestDetails,
      products
        .map((product) => product.code)
        .filter((e) => !_.isNil(e))
        .join(SEPARATOR),
      _.sum(products.map((product) => product.amount ?? 0)),
      param.sourceURL,
      param.userAgent,
      param.referer,
      param.ip,
      DateTimeUtils.utcNow().format(DateTimeUtils.ISO_STANDARD_DATE_TIME),
      param.host,
    );
  }

  static memo(param: HomeAppointmentUpdateParam, products: ProductDomain[], referralInfo?: InfluencerAndPartnerEntity): string {
    const productInfoList: string[] = [];
    let totalAmount = 0;
    products.forEach((product, index) => {
      const translations = product.translations.find((translation) => translation.languageType === 'ko');
      if (_.isNil(translations)) {
        return;
      }
      productInfoList.push(
        `${index + 1}. ${translations.name} #${product.amount ? product.amount.toLocaleString() : 0}원 ${product.isEventActive ? '#이벤트' : ''} #${product.code ? product.code : 'undefined'}`,
      );
      totalAmount += product.amount || 0;
    });

    const phone = `📞${PhoneNumberUtils.convertMobilePattern(param.countryCode, param.mobile).e164}`;
    const email = param.email;
    const family = !_.isNil(param.host) && _.includes(param.host, 'family.') ? '<Family>' : undefined;
    const requestDetailIcon = '✍️';
    const requestDetail = param.requestDetails ? `${param.requestDetails.replace(/\n/g, '↵')}️` : undefined;
    const requestDetailText = [requestDetailIcon, family, requestDetail].filter((e) => !_.isNil(e)).join(' ');

    const referralMemo = referralInfo ? `👑${referralInfo.type}:${referralInfo.code}(${referralInfo.description})` : undefined;
    const referralFallback = param.referralCode ? `👑[제휴확인불가]:${param.referralCode}` : undefined;

    const total = `💰${totalAmount.toLocaleString()}원`;
    const productInfoText = productInfoList.join('\n');

    const memoItemList = [phone, email, requestDetailText, total, referralMemo ?? referralFallback, productInfoText];
    return _.filter(memoItemList, (e) => !_.isNil(e)).join('\n');
  }
}
