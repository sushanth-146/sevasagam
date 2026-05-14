const MEMBERSHIP_LEVELS = {
  NORMAL: 0,
  PREMIUM: 1,
  EXCLUSIVE: 2,
};

const MEMBERSHIP_LABELS = {
  [MEMBERSHIP_LEVELS.NORMAL]: 'Normal',
  [MEMBERSHIP_LEVELS.PREMIUM]: 'Premium',
  [MEMBERSHIP_LEVELS.EXCLUSIVE]: 'Exclusive',
};

function sanitizeText(value) {
  return String(value ?? '').trim().toLowerCase();
}

export function normalizeMembershipFlag(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.min(Math.max(value, MEMBERSHIP_LEVELS.NORMAL), MEMBERSHIP_LEVELS.EXCLUSIVE);
  }

  const normalizedValue = sanitizeText(value);

  if (!normalizedValue) {
    return MEMBERSHIP_LEVELS.NORMAL;
  }

  if (
    normalizedValue === '2'
    || normalizedValue === 'exclusive'
    || normalizedValue === 'other'
    || normalizedValue === 'orther'
  ) {
    return MEMBERSHIP_LEVELS.EXCLUSIVE;
  }

  if (normalizedValue === '1' || normalizedValue === 'premium') {
    return MEMBERSHIP_LEVELS.PREMIUM;
  }

  return MEMBERSHIP_LEVELS.NORMAL;
}

export function getMembershipLabel(value) {
  return MEMBERSHIP_LABELS[normalizeMembershipFlag(value)] || MEMBERSHIP_LABELS[MEMBERSHIP_LEVELS.NORMAL];
}

export function canAccessMembershipLevel(userLevel, requiredLevel) {
  return normalizeMembershipFlag(userLevel) >= normalizeMembershipFlag(requiredLevel);
}

export { MEMBERSHIP_LEVELS };
