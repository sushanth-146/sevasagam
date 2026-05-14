import { fetchMemberDetail } from '../config/brahmashreeApi';
import {
  getLatestMember,
  getMemberByPhone,
  initDatabase,
  upsertRemoteMemberDetail,
} from '../database/app.db';
import { getActiveMemberPhone } from './authSession';
import { toTitleCase } from './text';

const isNumericLike = value => /^\d+$/.test(String(value ?? '').trim());

const isGuestLikeName = value => {
  const normalizedValue = String(value || '').trim().toLowerCase();
  return normalizedValue === 'guest member'
    || normalizedValue === 'guest'
    || normalizedValue === 'new member';
};

export const getMeaningfulValue = (...values) => {
  for (const value of values) {
    const normalizedValue = String(value ?? '').trim();
    if (normalizedValue && normalizedValue !== '-') {
      return normalizedValue;
    }
  }

  return '-';
};

export const getReadableValue = (remoteValue, localValue, fallback = '-') => {
  const normalizedRemote = String(remoteValue ?? '').trim();
  const normalizedLocal = String(localValue ?? '').trim();

  if (normalizedRemote && normalizedRemote !== '-' && !isNumericLike(normalizedRemote)) {
    return normalizedRemote;
  }

  if (normalizedLocal && normalizedLocal !== '-') {
    return normalizedLocal;
  }

  if (normalizedRemote && normalizedRemote !== '-') {
    return normalizedRemote;
  }

  return fallback;
};

export const getLocalFirstValue = (localValue, remoteValue, fallback = '-') =>
  getReadableValue(localValue, remoteValue, fallback);

export const hasRemoteMemberData = remoteMember =>
  Boolean(
    remoteMember?.id ||
      remoteMember?.memberId ||
      (remoteMember?.fullName && !isGuestLikeName(remoteMember?.fullName)) ||
      remoteMember?.phone ||
      remoteMember?.membershipFlag != null ||
      remoteMember?.photoUri,
  );

export const hasLocalMemberData = localMember =>
  Boolean(
    localMember?.id ||
      localMember?.memberId ||
      (localMember?.fullName && !isGuestLikeName(localMember?.fullName)) ||
      localMember?.phone ||
      localMember?.membershipFlag != null ||
      localMember?.photoUri,
  );

const getPreferredDisplayName = (localName, remoteName) => {
  const normalizedLocalName = String(localName || '').trim();
  const normalizedRemoteName = String(remoteName || '').trim();

  if (normalizedLocalName && !isGuestLikeName(normalizedLocalName)) {
    return normalizedLocalName;
  }

  if (normalizedRemoteName && !isGuestLikeName(normalizedRemoteName)) {
    return normalizedRemoteName;
  }

  return '';
};

const preferProfilePhotoUri = (localPhotoUri, remotePhotoUri) => {
  const normalizedLocalPhotoUri = String(localPhotoUri ?? '').trim();
  const normalizedRemotePhotoUri = String(remotePhotoUri ?? '').trim();

  if (/^https?:\/\//i.test(normalizedRemotePhotoUri)) {
    return normalizedRemotePhotoUri;
  }

  if (/^https?:\/\//i.test(normalizedLocalPhotoUri)) {
    return normalizedLocalPhotoUri;
  }

  if (normalizedRemotePhotoUri) {
    return normalizedRemotePhotoUri;
  }

  if (normalizedLocalPhotoUri) {
    return normalizedLocalPhotoUri;
  }

  return '';
};

export async function loadMergedMemberProfile() {
  await initDatabase();

  const activePhone = await getActiveMemberPhone();
  const localMember = activePhone
    ? await getMemberByPhone(activePhone)
    : await getLatestMember();

  let remoteMember = null;

  try {
    remoteMember = await fetchMemberDetail();
    if (hasRemoteMemberData(remoteMember)) {
      await upsertRemoteMemberDetail(remoteMember, {
        phone: activePhone,
      });
    }
  } catch (error) {
    remoteMember = null;
  }

  const refreshedLocalMember = activePhone
    ? await getMemberByPhone(activePhone)
    : await getLatestMember();
  const resolvedLocalMember = hasLocalMemberData(refreshedLocalMember)
    ? refreshedLocalMember
    : localMember;

  const mergedMember = {
    ...(hasLocalMemberData(resolvedLocalMember) ? resolvedLocalMember : {}),
    ...(hasRemoteMemberData(remoteMember) ? remoteMember : {}),
    photoUri: preferProfilePhotoUri(
      resolvedLocalMember?.photoUri,
      remoteMember?.photoUri,
    ),
    fullName: toTitleCase(
      getPreferredDisplayName(
        resolvedLocalMember?.fullName,
        remoteMember?.fullName,
      ),
    ) || '',
  };

  return {
    activePhone,
    localMember: resolvedLocalMember,
    remoteMember,
    mergedMember,
    hasAnyData:
      hasRemoteMemberData(remoteMember) || hasLocalMemberData(resolvedLocalMember),
  };
}
