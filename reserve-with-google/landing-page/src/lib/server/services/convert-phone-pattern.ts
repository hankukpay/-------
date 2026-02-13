import { PhoneNumberFormat, PhoneNumberUtil } from 'google-libphonenumber';

const phoneUtil = PhoneNumberUtil.getInstance();

export function convertPhonePattern(countryCode: string, phone: string) {
  try {
    const number = phoneUtil.parseAndKeepRawInput(phone, countryCode);

    return {
      national: phoneUtil.format(number, PhoneNumberFormat.NATIONAL),
      e164: phoneUtil.format(number, PhoneNumberFormat.E164),
    };
  } catch (e) {
    console.error(`Invalid phone number format: ${phone}`, e);
    throw new Error('Invalid phone number format');
  }
}