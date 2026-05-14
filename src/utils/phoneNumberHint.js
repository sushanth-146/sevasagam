import { NativeModules, Platform } from 'react-native';

const { PhoneNumberHint } = NativeModules;

export async function requestDevicePhoneNumberHint() {
  if (Platform.OS !== 'android' || !PhoneNumberHint?.requestPhoneNumberHint) {
    return '';
  }

  const phoneNumber = await PhoneNumberHint.requestPhoneNumberHint();
  return String(phoneNumber || '').trim();
}
