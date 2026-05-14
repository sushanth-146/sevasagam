import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  getAppStateValue,
  initDatabase,
  removeAppStateValues,
  setAppStateValue,
} from '../database/app.db';

const ACTIVE_MEMBER_PHONE_KEY = 'ACTIVE_MEMBER_PHONE';
const BRAHMASHREE_AUTH_SESSION_KEY = 'BRAHMASHREE_AUTH_SESSION';
const BRAHMASHREE_PENDING_OTP_KEY = 'BRAHMASHREE_PENDING_OTP';
const BRAHMASHREE_DEVICE_NUMBER_KEY = 'BRAHMASHREE_DEVICE_NUMBER';
const BRAHMASHREE_LAST_LOGIN_PHONE_KEY = 'BRAHMASHREE_LAST_LOGIN_PHONE';

const appStateCache = {
  bootstrapped: false,
  activeMemberPhone: '',
  authSession: null,
  pendingOtpSession: null,
};

const randomChunk = () => Math.random().toString(36).slice(2, 10);

const normalizeString = value => {
  const normalizedValue = String(value ?? '').trim();
  return normalizedValue || '';
};

const normalizeNumber = value => {
  const normalizedValue = Number(value);
  return Number.isFinite(normalizedValue) && normalizedValue > 0
    ? normalizedValue
    : 0;
};

async function setJsonItem(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

async function getJsonItem(key) {
  const value = await AsyncStorage.getItem(key);

  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return null;
  }
}

async function setDbJsonItem(key, value) {
  await initDatabase();
  await setAppStateValue(key, JSON.stringify(value));
}

async function getDbJsonItem(key) {
  await initDatabase();
  const value = await getAppStateValue(key);

  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return null;
  }
}

async function removeDbItems(keys) {
  await initDatabase();
  await removeAppStateValues(keys);
}

export async function bootstrapAuthState() {
  if (appStateCache.bootstrapped) {
    return {
      activeMemberPhone: appStateCache.activeMemberPhone,
      authSession: appStateCache.authSession,
      pendingOtpSession: appStateCache.pendingOtpSession,
    };
  }

  await initDatabase();

  const [
    dbActiveMemberPhone,
    dbAuthSession,
    dbPendingOtpSession,
  ] = await Promise.all([
    getAppStateValue(ACTIVE_MEMBER_PHONE_KEY),
    getDbJsonItem(BRAHMASHREE_AUTH_SESSION_KEY),
    getDbJsonItem(BRAHMASHREE_PENDING_OTP_KEY),
  ]);

  const legacyActiveMemberPhone = normalizeString(
    await AsyncStorage.getItem(ACTIVE_MEMBER_PHONE_KEY),
  );
  const legacyAuthSession = await getJsonItem(BRAHMASHREE_AUTH_SESSION_KEY);
  const legacyPendingOtpSession = await getJsonItem(BRAHMASHREE_PENDING_OTP_KEY);

  appStateCache.activeMemberPhone = normalizeString(dbActiveMemberPhone || legacyActiveMemberPhone);
  appStateCache.authSession = dbAuthSession || legacyAuthSession || null;
  appStateCache.pendingOtpSession = dbPendingOtpSession || legacyPendingOtpSession || null;
  appStateCache.bootstrapped = true;

  if (!dbActiveMemberPhone && legacyActiveMemberPhone) {
    await setAppStateValue(ACTIVE_MEMBER_PHONE_KEY, legacyActiveMemberPhone);
  }

  if (!dbAuthSession && legacyAuthSession) {
    await setDbJsonItem(BRAHMASHREE_AUTH_SESSION_KEY, legacyAuthSession);
  }

  if (!dbPendingOtpSession && legacyPendingOtpSession) {
    await setDbJsonItem(BRAHMASHREE_PENDING_OTP_KEY, legacyPendingOtpSession);
  }

  return {
    activeMemberPhone: appStateCache.activeMemberPhone,
    authSession: appStateCache.authSession,
    pendingOtpSession: appStateCache.pendingOtpSession,
  };
}

export async function getOrCreateDeviceNumber() {
  const existingDeviceNumber = normalizeString(
    await AsyncStorage.getItem(BRAHMASHREE_DEVICE_NUMBER_KEY),
  );

  if (existingDeviceNumber) {
    return existingDeviceNumber;
  }

  const deviceNumber = [
    Platform.OS,
    String(Platform.Version ?? 'unknown'),
    randomChunk(),
    randomChunk(),
  ].join('-');

  await AsyncStorage.setItem(BRAHMASHREE_DEVICE_NUMBER_KEY, deviceNumber);
  return deviceNumber;
}

export async function getLastUsedLoginPhone() {
  return normalizeString(
    await AsyncStorage.getItem(BRAHMASHREE_LAST_LOGIN_PHONE_KEY),
  );
}

export async function setLastUsedLoginPhone(phone) {
  const normalizedPhone = normalizeString(phone);

  if (!normalizedPhone) {
    await AsyncStorage.removeItem(BRAHMASHREE_LAST_LOGIN_PHONE_KEY);
    return;
  }

  await AsyncStorage.setItem(BRAHMASHREE_LAST_LOGIN_PHONE_KEY, normalizedPhone);
}

export function getDeviceName() {
  return `Brahmashree ${Platform.OS} ${String(Platform.Version ?? '')}`.trim();
}

export async function setActiveMemberPhone(phone) {
  await initDatabase();

  if (!phone) {
    appStateCache.activeMemberPhone = '';
    await AsyncStorage.removeItem(ACTIVE_MEMBER_PHONE_KEY);
    await removeDbItems([ACTIVE_MEMBER_PHONE_KEY]);
    return;
  }

  const normalizedPhone = normalizeString(phone);
  appStateCache.activeMemberPhone = normalizedPhone;
  await AsyncStorage.setItem(ACTIVE_MEMBER_PHONE_KEY, normalizedPhone);
  await setAppStateValue(ACTIVE_MEMBER_PHONE_KEY, normalizedPhone);
}

export async function getActiveMemberPhone() {
  await bootstrapAuthState();
  return normalizeString(appStateCache.activeMemberPhone);
}

export async function clearActiveMemberPhone() {
  appStateCache.activeMemberPhone = '';
  await AsyncStorage.removeItem(ACTIVE_MEMBER_PHONE_KEY);
  await removeDbItems([ACTIVE_MEMBER_PHONE_KEY]);
}

export async function setPendingOtpSession(session) {
  const normalizedSession = {
    otpid: normalizeNumber(
      session?.otpid ?? session?.otpId ?? session?.OTPID ?? session?.otpID,
    ),
    deviceId: normalizeNumber(
      session?.deviceId
        ?? session?.deviceID
        ?? session?.DeviceID
        ?? session?.id
        ?? session?.ID,
    ),
    isdCode: normalizeString(session?.isdCode),
    mobileNumber: normalizeString(session?.mobileNumber),
    fullPhone: normalizeString(session?.fullPhone),
    createdAt: normalizeNumber(session?.createdAt) || Date.now(),
  };

  appStateCache.pendingOtpSession = normalizedSession;
  await setJsonItem(BRAHMASHREE_PENDING_OTP_KEY, normalizedSession);
  await setDbJsonItem(BRAHMASHREE_PENDING_OTP_KEY, normalizedSession);
}

export async function getPendingOtpSession() {
  await bootstrapAuthState();
  const session = appStateCache.pendingOtpSession;

  if (!session) {
    return null;
  }

  return {
    otpid: normalizeNumber(session.otpid),
    deviceId: normalizeNumber(session.deviceId),
    isdCode: normalizeString(session.isdCode),
    mobileNumber: normalizeString(session.mobileNumber),
    fullPhone: normalizeString(session.fullPhone),
    createdAt: normalizeNumber(session.createdAt),
  };
}

export async function clearPendingOtpSession() {
  appStateCache.pendingOtpSession = null;
  await AsyncStorage.removeItem(BRAHMASHREE_PENDING_OTP_KEY);
  await removeDbItems([BRAHMASHREE_PENDING_OTP_KEY]);
}

export async function setBrahmashreeAuthSession(session) {
  const normalizedSession = {
    id: normalizeNumber(
      session?.id
        ?? session?.ID
        ?? session?.userId
        ?? session?.UserID
        ?? session?.userid
        ?? session?.memberId
        ?? session?.MemberID
        ?? session?.loginId
        ?? session?.LoginID
        ?? session?.deviceId,
    ),
    apiKey: normalizeString(
      session?.apiKey
        ?? session?.apikey
        ?? session?.api_key
        ?? session?.loginKey
        ?? session?.LoginKey
        ?? session?.loginkey,
    ),
    deviceId: normalizeNumber(
      session?.deviceId ?? session?.deviceID ?? session?.DeviceID,
    ),
    versionId: normalizeNumber(
      session?.versionId ?? session?.VersionID ?? session?.versionID,
    ),
    isdCode: normalizeString(session?.isdCode),
    mobileNumber: normalizeString(session?.mobileNumber),
    fullPhone: normalizeString(session?.fullPhone),
  };

  appStateCache.authSession = normalizedSession;
  await setJsonItem(BRAHMASHREE_AUTH_SESSION_KEY, normalizedSession);
  await setDbJsonItem(BRAHMASHREE_AUTH_SESSION_KEY, normalizedSession);
}

export async function getBrahmashreeAuthSession() {
  await bootstrapAuthState();
  const session = appStateCache.authSession;

  if (!session) {
    return null;
  }

  return {
    id: normalizeNumber(session.id),
    apiKey: normalizeString(
      session.apiKey ?? session.loginKey ?? session.LoginKey ?? session.loginkey,
    ),
    deviceId: normalizeNumber(session.deviceId),
    versionId: normalizeNumber(session.versionId),
    isdCode: normalizeString(session.isdCode),
    mobileNumber: normalizeString(session.mobileNumber),
    fullPhone: normalizeString(session.fullPhone),
  };
}

export async function getBrahmashreeAuthHeaders() {
  const session = await getBrahmashreeAuthSession();

  if (!session?.id || !session?.apiKey) {
    return {};
  }

  return {
    id: String(session.id),
    userId: String(session.id),
    memberId: String(session.id),
    apiKey: session.apiKey,
    loginKey: session.apiKey,
  };
}

export async function clearBrahmashreeAuthSession() {
  appStateCache.authSession = null;
  await AsyncStorage.removeItem(BRAHMASHREE_AUTH_SESSION_KEY);
  await removeDbItems([BRAHMASHREE_AUTH_SESSION_KEY]);
}

export async function clearStoredAuthState() {
  appStateCache.activeMemberPhone = '';
  appStateCache.authSession = null;
  appStateCache.pendingOtpSession = null;
  await AsyncStorage.multiRemove([
    ACTIVE_MEMBER_PHONE_KEY,
    BRAHMASHREE_AUTH_SESSION_KEY,
    BRAHMASHREE_PENDING_OTP_KEY,
  ]);
  await removeDbItems([
    ACTIVE_MEMBER_PHONE_KEY,
    BRAHMASHREE_AUTH_SESSION_KEY,
    BRAHMASHREE_PENDING_OTP_KEY,
  ]);
}
