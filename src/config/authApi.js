import httpService from '../utils/HTTPServices';
import { Platform } from 'react-native';
import { getAppSignature } from '@pushpendersingh/react-native-otp-verify';
import {
  getDeviceName,
  getOrCreateDeviceNumber,
} from '../utils/authSession';
import API_ENDPOINTS from '../constants/API';

const AUTH_API = {
  registerUrl: API_ENDPOINTS.AUTH.REGISTER,
  verifyOtpUrl: API_ENDPOINTS.AUTH.VERIFY_OTP,
};

const pickNumber = (value, keys) => {
  if (!value || typeof value !== 'object') {
    return 0;
  }

  for (const key of keys) {
    const numberValue = Number(value[key]);
    if (Number.isFinite(numberValue) && numberValue > 0) {
      return numberValue;
    }
  }

  return 0;
};

const pickString = (value, keys) => {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }

  if (!value || typeof value !== 'object') {
    return '';
  }

  for (const key of keys) {
    if (typeof value[key] === 'string' && value[key].trim()) {
      return value[key].trim();
    }
  }

  return '';
};

const asArray = value => (Array.isArray(value) ? value : []);
const tryParseJson = value => {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return value;
  }

  if (
    (trimmedValue.startsWith('{') && trimmedValue.endsWith('}'))
    || (trimmedValue.startsWith('[') && trimmedValue.endsWith(']'))
  ) {
    try {
      return JSON.parse(trimmedValue);
    } catch (error) {
      return value;
    }
  }

  return value;
};

const extractResponseHolder = response => {
  const payload = tryParseJson(response?.data);
  const statusCode = Number(payload?.statusCode);
  const message = pickString(payload, ['message']);
  const responseData = tryParseJson(payload?.responseData ?? null);

  if (!response?.ok) {
    throw new Error(message || 'Unable to complete request.');
  }

  if (Number.isFinite(statusCode) && statusCode !== 200) {
    throw new Error(message || 'Unable to complete request.');
  }

  return {
    message,
    responseData,
  };
};

const pickResponseDataObject = responseData => {
  if (responseData && typeof responseData === 'object' && !Array.isArray(responseData)) {
    return responseData;
  }

  return asArray(
    responseData?.data
    ?? responseData?.results
    ?? responseData,
  )[0] || null;
};

const normalizeRegisterResponse = responseData => {
  const source = pickResponseDataObject(responseData);
  const otpid = pickNumber(source, ['otpid', 'otpId', 'OTPID', 'otpID']);
  const deviceId = pickNumber(
    source,
    ['deviceId', 'deviceID', 'DeviceID', 'id', 'ID'],
  );
  const resolvedIsdCode = pickString(source, ['isdCode', 'isdcode']);
  const resolvedMobileNumber = pickString(source, ['mobileNumber', 'mobilenumber']);

  if (!otpid || !deviceId) {
    throw new Error('Register response is missing OTP details.');
  }

  return {
    otpid,
    deviceId,
    isdCode: resolvedIsdCode,
    mobileNumber: resolvedMobileNumber,
  };
};

const normalizeVerifyOtpResponse = responseData => {
  const source = pickResponseDataObject(responseData);
  const id = pickNumber(source, [
    'id',
    'ID',
    'userId',
    'UserID',
    'userid',
    'memberId',
    'MemberID',
    'MemberId',
    'loginId',
    'LoginID',
  ]);
  const apiKey = pickString(source, [
    'apiKey',
    'APIKey',
    'apikey',
    'api_key',
    'loginKey',
    'LoginKey',
    'loginkey',
  ]);
  const deviceId = pickNumber(source, ['deviceId', 'deviceID', 'DeviceID']);
  const versionId = pickNumber(source, ['versionId', 'VersionID', 'versionID']);

  if (!id || !apiKey) {
    throw new Error('Verify OTP response is missing auth credentials.');
  }

  return {
    id,
    apiKey,
    deviceId,
    versionId,
  };
};

const normalizeIsdCode = value => {
  const rawIsdCode = String(value ?? '').trim();

  if (!rawIsdCode) {
    return '';
  }

  const numericIsdCode = rawIsdCode.replace(/[^\d]/g, '');
  if (!numericIsdCode) {
    return '';
  }

  return numericIsdCode;
};

async function getAndroidAppSignature() {
  if (Platform.OS !== 'android') {
    return '';
  }

  try {
    return String(await getAppSignature()).trim();
  } catch (error) {
    return '';
  }
}

const buildVerifyRequestBody = ({
  otpid,
  otp,
  isdCode,
  mobileNumber,
  deviceId,
}) => ({
  otpid: Number(otpid || 0),
  otp: String(otp ?? '').trim(),
  isdCode: String(isdCode ?? '').trim(),
  mobileNumber: String(mobileNumber ?? '').trim(),
  deviceId: Number(deviceId || 0),
});

export async function registerMobile({ isdCode, mobileNumber }) {
  const deviceNumber = await getOrCreateDeviceNumber();
  const appSignature = await getAndroidAppSignature();
  const normalizedIsdCode = normalizeIsdCode(isdCode);
  const requestBody = {
    deviceNumber,
    deviceName: getDeviceName(),
    isdCode: normalizedIsdCode,
    mobileNumber,
    ...(appSignature ? { appSignature } : {}),
  };

  console.log('Register request:', requestBody);

  const response = await httpService.post(
    AUTH_API.registerUrl,
    requestBody,
    {
      skipAuth: true,
      headers: {
        Accept: 'text/plain',
      },
    },
  );

  const { message, responseData } = extractResponseHolder(response);
  const normalizedResponse = normalizeRegisterResponse(responseData);
  console.log('Register response:', response?.data);

  return {
    message,
    deviceNumber,
    ...normalizedResponse,
    isdCode: normalizeIsdCode(normalizedResponse.isdCode || normalizedIsdCode),
    mobileNumber: normalizedResponse.mobileNumber || String(mobileNumber ?? ''),
  };
}

export async function verifyMobileOtp({
  otpid,
  otp,
  isdCode,
  mobileNumber,
  deviceId,
}) {
  const requestBodies = [];
  const normalizedIsdCode = normalizeIsdCode(isdCode);
  const rawIsdCode = String(isdCode || '').trim();

  requestBodies.push(
    buildVerifyRequestBody({
      otpid,
      otp,
      isdCode: normalizedIsdCode || rawIsdCode,
      mobileNumber,
      deviceId,
    }),
  );

  const numericIsdCode = rawIsdCode.replace(/[^\d]/g, '');

  if (
    numericIsdCode
    && numericIsdCode !== rawIsdCode
    && numericIsdCode !== normalizedIsdCode
  ) {
    requestBodies.push(
      buildVerifyRequestBody({
        otpid,
        otp,
        isdCode: numericIsdCode,
        mobileNumber,
        deviceId,
      }),
    );
  }

  let lastError = null;

  for (const requestBody of requestBodies) {
    console.log('VerifyOTP request:', requestBody);

    const response = await httpService.post(
      AUTH_API.verifyOtpUrl,
      requestBody,
      {
        skipAuth: true,
        headers: {
          Accept: 'text/plain',
          'Content-Type': 'application/json',
        },
      },
    );

    console.log('VerifyOTP response:', response?.data);

    try {
      const { message, responseData } = extractResponseHolder(response);
      return {
        message,
        ...normalizeVerifyOtpResponse(responseData),
      };
    } catch (error) {
      lastError = error;
      const isNotFoundError = String(error?.message || '')
        .toLowerCase()
        .includes('notfound');

      if (!isNotFoundError) {
        throw error;
      }
    }
  }

  throw lastError || new Error('Unable to complete request.');
}

export { AUTH_API };
