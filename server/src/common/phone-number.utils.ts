import { PhoneNumberFormat, PhoneNumberUtil } from 'google-libphonenumber';

export class PhoneNumberUtils {
  private static phoneUtil = PhoneNumberUtil.getInstance();

  static convertMobilePattern(countryCode: string, mobile: string) {
    const regionCode = this.phoneUtil.getRegionCodeForCountryCode(parseInt(countryCode));
    const number = this.phoneUtil.parseAndKeepRawInput(mobile, regionCode);
    return {
      national: this.phoneUtil.format(number, PhoneNumberFormat.NATIONAL),
      e164: this.phoneUtil.format(number, PhoneNumberFormat.E164),
    };
  }
}
