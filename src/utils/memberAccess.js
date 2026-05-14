import { fetchMemberDetail } from '../config/brahmashreeApi';
import {
  getMemberByPhone,
  initDatabase,
  upsertRemoteMemberDetail,
} from '../database/app.db';
import {
  getActiveMemberPhone,
  getBrahmashreeAuthSession,
  setActiveMemberPhone,
} from './authSession';

function sanitizeDigits(value) {
  return String(value || '').trim().replace(/\D/g, '');
}

function sanitizePhone(value) {
  const trimmedValue = String(value || '').trim();

  if (!trimmedValue) {
    return '';
  }

  return trimmedValue.startsWith('+')
    ? `+${sanitizeDigits(trimmedValue)}`
    : sanitizeDigits(trimmedValue);
}

function buildPhoneFallback(authSession, fallbackPhone = '') {
  const normalizedFallbackPhone = sanitizePhone(fallbackPhone);

  if (normalizedFallbackPhone) {
    return {
      phone: normalizedFallbackPhone,
      isdCode: sanitizeDigits(authSession?.isdCode),
      mobileNumber: sanitizeDigits(authSession?.mobileNumber),
    };
  }

  const normalizedFullPhone = sanitizePhone(authSession?.fullPhone);
  const normalizedMobileNumber = sanitizeDigits(authSession?.mobileNumber);
  const normalizedIsdCode = sanitizeDigits(authSession?.isdCode);
  const combinedPhone = normalizedIsdCode && normalizedMobileNumber
    ? `${normalizedIsdCode}${normalizedMobileNumber}`
    : '';

  return {
    phone: normalizedFullPhone || combinedPhone,
    isdCode: normalizedIsdCode,
    mobileNumber: normalizedMobileNumber,
  };
}

function isGuestLikeName(value) {
  const normalizedValue = String(value || '').trim().toLowerCase();
  return normalizedValue === 'guest member'
    || normalizedValue === 'guest'
    || normalizedValue === 'new member';
}

function hasMeaningfulRegistrationData(member) {
  if (!member || typeof member !== 'object') {
    return false;
  }

  const profileFields = [
    member.pangada,
    member.address,
    member.state,
    member.district,
    member.city,
    member.area,
    member.taluk,
    member.sangha,
    member.profession,
    member.professionValue,
    member.photoUri,
    member.email,
  ];

  return profileFields.some(value => String(value ?? '').trim() && String(value).trim() !== '-');
}

function isExistingRegisteredMember(member) {
  if (!member || typeof member !== 'object') {
    return false;
  }

  if (isGuestLikeName(member.fullName || member.name)) {
    return false;
  }

  const hasRealName = Boolean(String(member.fullName || member.name || '').trim());
  const hasMemberIdentifier = Boolean(
    Number(member.memberId || 0) > 0 || Number(member.id || 0) > 0,
  );

  return (hasRealName && hasMemberIdentifier) || hasMeaningfulRegistrationData(member);
}

export async function resolveMemberAccess(fallbackPhone = '') {
  await initDatabase();

  const authSession = await getBrahmashreeAuthSession();
  const activeMemberPhone = await getActiveMemberPhone();
  const phoneFallback = buildPhoneFallback(
    authSession,
    fallbackPhone || activeMemberPhone,
  );

  if (phoneFallback.phone) {
    const existingMember = await getMemberByPhone(phoneFallback.phone);

    if (isExistingRegisteredMember(existingMember)) {
      await setActiveMemberPhone(phoneFallback.phone);
      return {
        routeName: 'Dashboard',
        params: undefined,
      };
    }
  }

  if (authSession?.id && authSession?.apiKey) {
    try {
      const remoteMember = await fetchMemberDetail();
      const cachedRemoteMember = await upsertRemoteMemberDetail(
        remoteMember,
        phoneFallback,
      );

      if (
        isExistingRegisteredMember(remoteMember)
        || isExistingRegisteredMember(cachedRemoteMember)
      ) {
        if (phoneFallback.phone) {
          await setActiveMemberPhone(phoneFallback.phone);
        }

        return {
          routeName: 'Dashboard',
          params: undefined,
        };
      }
    } catch (error) {
      // Fall through to registration when we cannot prove the member exists.
    }
  }

  if (phoneFallback.phone) {
    await setActiveMemberPhone(phoneFallback.phone);
  }

  return {
    routeName: 'MemberRegistration',
    params: phoneFallback.phone
      ? { phone: phoneFallback.phone }
      : undefined,
  };
}
