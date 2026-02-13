import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import * as _ from 'lodash';
import { PhoneNumberFormat, PhoneNumberUtil } from 'google-libphonenumber';

dayjs.extend(utc);
dayjs.extend(timezone);

const phoneUtil = PhoneNumberUtil.getInstance();

export const NowUtc = () => {
  return dayjs.utc();
};

const NowKst = () => {
  return dayjs.utc().tz('Asia/Seoul');
};

export function remain(target?: string) {
  if (_.isNil(target)) {
    return 0;
  }
  const endAt = dayjs.utc(target);
  const now = dayjs.utc();
  const remain = endAt.diff(now, 'day');
  return remain;
}

export const IsInRange = (date: Date, startDate?: Date, endDate?: Date) => {
  if (startDate === undefined || endDate === undefined) {
    return false;
  }
  const targetDate = dayjs(date);
  const start = dayjs(startDate);
  const end = dayjs(endDate);
  if (targetDate.isSame(start) || targetDate.isSame(end) || (targetDate.isAfter(start) && targetDate.isBefore(end))) {
    return true;
  }
  return false;
};

const ConvertMobilePattern = (countryCode: string, mobile: string) => {
  const regionCode = phoneUtil.getRegionCodeForCountryCode(parseInt(countryCode));
  const number = phoneUtil.parseAndKeepRawInput(mobile, regionCode);
  return {
    national: phoneUtil.format(number, PhoneNumberFormat.NATIONAL),
    e164: phoneUtil.format(number, PhoneNumberFormat.E164),
  };
};

type ConvertMemoType = {
  name: string;
  countryCode: string;
  mobile: string;
  email: string;
  products: ProductModel[];
  requestDetails?: string;
  referralCode?: string;
};

const ConvertMemo = (props: ConvertMemoType) => {
  const productInfoList: string[] = [];
  let totalAmount = 0;
  props.products.forEach((product, index) => {
    const translations = product.translations.find((translation) => translation.languageType === 'ko');
    if (_.isNil(translations)) {
      return;
    }
    productInfoList.push(
      `${index + 1}. ${translations.name} #${product.amount ? product.amount.toLocaleString() : 0}원 ${product.isEventActive ? '#이벤트' : ''} #${product.code ? product.code : 'undefined'}`,
    );
    totalAmount += product.amount || 0;
  });

  const phone = `📞${ConvertMobilePattern(props.countryCode, props.mobile).e164}`;
  const email = `💌${props.email}`;
  const requestDetailText = props.requestDetails ? `✍️${ReplaceNewlineWithSymbol(props.requestDetails)}️` : undefined;
  const referralCode = props.referralCode ? `🔗INFL:${props.referralCode}` : undefined;
  const total = `💰${totalAmount.toLocaleString()}원`;
  const productInfoText = productInfoList.join('\n');

  const memoItemList = [phone, email, requestDetailText, total, referralCode, productInfoText];
  const result = _.filter(memoItemList, (e) => !_.isNil(e)).join('\n');
  return result;
};

type ConvertMetaType = {
  language: string;
  name: string;
  countryCode: string;
  mobile: string;
  email: string;
  products: ProductModel[];
  requestDetails?: string;
  referralCode?: string;
  sourceURL?: string;
  userAgent?: string;
  referer?: string;
  ip?: string;
};

const ConvertMeta = (props: ConvertMetaType) => {
  return {
    type: 'HOMEPAGE',
    appointeeName: props.name,
    appointeeEmail: props.email,
    appointeeCountryCode: props.countryCode,
    appointeeMobile: ConvertMobilePattern(props.countryCode, props.mobile).e164,
    appointeeLanguage: props.language,
    referralCode: props.referralCode,
    requestDetails: props.requestDetails,
    productCodes: _.filter(
      props.products.map((product) => product.code),
      (e) => !_.isNil(e),
    ).join(','),
    productAmountTotal: _.sum(props.products.map((product) => product.amount ?? 0)),
    sourceURL: props.sourceURL,
    userAgent: props.userAgent,
    referer: props.referer,
    ip: props.ip,
    createdAt: dayjs().toISOString(),
  };
};

const ReplaceNewlineWithSymbol = (input: string): string => {
  return input.replace(/\n/g, '↵');
};
