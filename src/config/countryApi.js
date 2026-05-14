import httpService from '../utils/HTTPServices';
import API_ENDPOINTS from '../constants/API';

const COUNTRY_API = {
  url: API_ENDPOINTS.AUTH.COUNTRY_LIST,
  method: 'POST',
};

const DEFAULT_PHONE_RULES = {
  minLength: 10,
  maxLength: 10,
  placeholder: '99999 99999',
  regex: '^[0-9]{10}$',
};

const FALLBACK_COUNTRIES = [];
const FALLBACK_DEFAULT_COUNTRY_ISO2 = 'IN';

const asArray = value => (Array.isArray(value) ? value : []);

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

const normalizeDialCode = value => {
  const dialCode = String(value || '').trim();
  if (!dialCode) {
    return '';
  }

  return dialCode.replace(/^\+/, '').replace(/[^\d]/g, '');
};

const normalizePhoneRules = value => {
  const minLength = pickNumber(value, ['minLength', 'min_length']) || DEFAULT_PHONE_RULES.minLength;
  const maxLength = pickNumber(value, ['maxLength', 'max_length']) || minLength || DEFAULT_PHONE_RULES.maxLength;
  const placeholder = pickString(value, ['placeholder']) || DEFAULT_PHONE_RULES.placeholder;
  const regex = pickString(value, ['regex']) || DEFAULT_PHONE_RULES.regex;

  return {
    minLength,
    maxLength,
    placeholder,
    regex,
  };
};

const resolveIso2 = item =>
  pickString(item, [
    'iso2',
    'countryCode',
    'country_code',
    'code',
    'shortname',
  ]).toUpperCase();

const normalizeCountry = item => {
  const name = pickString(item, ['name', 'countryName', 'country_name', 'label', 'title']);
  const iso2 = resolveIso2(item);
  const dialCode = normalizeDialCode(
    pickString(item, ['dialCode', 'dial_code', 'phoneCode', 'phone_code'])
      || pickString(item, ['isdcode']),
  );
  const flagUrl = pickString(item, ['flagUrl', 'flag', 'flag_url', 'flagurl']);

  if (!name || !dialCode) {
    return null;
  }

  return {
    name,
    iso2,
    dialCode,
    flagUrl,
    phoneRules: normalizePhoneRules(item?.phoneRules ?? item),
  };
};

const normalizeCountryList = payload => {
  const source = asArray(
    payload?.responseData
    ?? payload?.data
    ?? payload?.results
    ?? payload,
  );

  const seen = new Set();

  return source
    .map(normalizeCountry)
    .filter(item => {
      if (!item) {
        return false;
      }

      const uniqueKey = `${item.iso2 || 'no-iso'}:${item.dialCode}:${item.name}`;
      if (seen.has(uniqueKey)) {
        return false;
      }

      seen.add(uniqueKey);
      return true;
    });
};

const resolveDefaultCountry = countries => {
  const defaultCountry = countries.find(item => item.iso2 === FALLBACK_DEFAULT_COUNTRY_ISO2);
  return defaultCountry || countries[0] || null;
};

export async function fetchCountryOptions() {
  if (!COUNTRY_API.url) {
    return {
      countries: FALLBACK_COUNTRIES,
      defaultCountry: null,
    };
  }

  try {
    const response = await httpService.post(COUNTRY_API.url, '');

    if (!response.ok) {
      throw new Error(`Country API failed with status ${response.status}`);
    }

    const payload = response.data;
    const countries = normalizeCountryList(payload);

    return {
      countries,
      defaultCountry: resolveDefaultCountry(countries),
    };
  } catch (error) {
    console.log('Country API error:', error);
    return {
      countries: FALLBACK_COUNTRIES,
      defaultCountry: null,
    };
  }
}

export { COUNTRY_API, DEFAULT_PHONE_RULES, FALLBACK_COUNTRIES, FALLBACK_DEFAULT_COUNTRY_ISO2 };
