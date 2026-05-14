import httpService from '../utils/HTTPServices';
import API_ENDPOINTS from '../constants/API';

const LANGUAGE_API = {
  url: API_ENDPOINTS.AUTH.LANGUAGE_LIST,
  stringsUrl: API_ENDPOINTS.AUTH.MSG_LIST,
  method: 'POST',
};

export const LANGUAGE_API_CONFIG = LANGUAGE_API;

export const FALLBACK_LANGUAGE_OPTIONS = [
  { id: 1, code: 'en', label: 'English' },
  { id: 2, code: 'kn', label: 'Kannada' },
  { id: 3, code: 'hi', label: 'Hindi' },
];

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

const LANGUAGE_CODE_BY_ID = {
  1: 'en',
  2: 'kn',
  3: 'hi',
};

const LANGUAGE_CODE_ALIASES = {
  english: 'en',
  kannada: 'kn',
  hindi: 'hi',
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

const deriveLanguageCode = ({ id, code, name }) => {
  const normalizedCode = String(code || '').trim().toLowerCase();
  if (normalizedCode) {
    return normalizedCode;
  }

  const normalizedName = String(name || '').trim().toLowerCase();
  if (normalizedName && LANGUAGE_CODE_ALIASES[normalizedName]) {
    return LANGUAGE_CODE_ALIASES[normalizedName];
  }

  if (id && LANGUAGE_CODE_BY_ID[id]) {
    return LANGUAGE_CODE_BY_ID[id];
  }

  return '';
};

const normalizeLanguage = item => {
  const id = pickNumber(item, ['LanguageID', 'languageId', 'language_id', 'id']);
  const name = pickString(item, ['name', 'title', 'displayName', 'languageName', 'language_name']);
  const unicodeLabel = pickString(item, ['unicodename', 'unicodeName', 'unicode_label']);
  const rawCode = pickString(item, ['code', 'value', 'key', 'slug', 'languageCode', 'language_code']);
  const code = deriveLanguageCode({ id, code: rawCode, name });
  const englishName = name || pickString(item, ['label']);
  const localizedLabel = unicodeLabel || '';
  const label = localizedLabel && englishName && localizedLabel !== englishName
    ? `${localizedLabel} (${englishName})`
    : (localizedLabel || englishName);

  if (!label || (!id && !code)) {
    return null;
  }

  return {
    id: id || null,
    code: code || String(id),
    label,
    name: name || label,
  };
};

const normalizeLanguages = payload => {
  const source = asArray(
    payload?.responseData
    ?? payload?.languages
    ?? payload?.data
    ?? payload?.results
    ?? payload,
  );
  const seen = new Set();

  return source
    .map(normalizeLanguage)
    .filter(item => {
      if (!item) {
        return false;
      }

      const uniqueKey = `${item.id || 'no-id'}:${item.code}`;
      if (seen.has(uniqueKey)) {
        return false;
      }

      seen.add(uniqueKey);
      return true;
    });
};

const normalizeLocalizedStringItem = (item, moduleIdOverride = 0) => {
  const moduleId = moduleIdOverride || pickNumber(item, ['ModuleID', 'moduleId', 'module_id']);
  const stringId = pickNumber(item, ['StringID', 'stringId', 'string_id', 'id']);
  const stringValue = pickString(item, ['StringValue', 'stringValue', 'value', 'text', 'label', 'name']);

  if (!moduleId || !stringId || !stringValue) {
    return null;
  }

  return {
    ModuleID: moduleId,
    StringID: stringId,
    StringValue: stringValue,
  };
};

const normalizeLocalizedStrings = payload => {
  const normalizedPayload = tryParseJson(payload);
  const directSource = asArray(
    normalizedPayload?.strings
    ?? normalizedPayload?.responseData
    ?? normalizedPayload?.data
    ?? normalizedPayload?.results
    ?? normalizedPayload,
  );

  if (directSource.length) {
    return directSource.flatMap(item => {
      const moduleId = pickNumber(item, ['ModuleID', 'moduleId', 'module_id']);
      const nestedStrings = asArray(item?.strings ?? item?.items);

      if (nestedStrings.length) {
        return nestedStrings
          .map(nestedItem => normalizeLocalizedStringItem(nestedItem, moduleId))
          .filter(Boolean);
      }

      const normalizedItem = normalizeLocalizedStringItem(item);
      return normalizedItem ? [normalizedItem] : [];
    });
  }

  return asArray(normalizedPayload?.modules).flatMap(moduleEntry => {
    const moduleId = pickNumber(moduleEntry, ['ModuleID', 'moduleId', 'module_id', 'id']);
    return asArray(moduleEntry?.strings ?? moduleEntry?.items)
      .map(item => normalizeLocalizedStringItem(item, moduleId))
      .filter(Boolean);
  });
};

export async function fetchLanguageOptions() {
  if (!LANGUAGE_API.url) {
    return FALLBACK_LANGUAGE_OPTIONS;
  }

  try {
    const response = await httpService.post(
      LANGUAGE_API.url,
      '',
      {
        skipAuth: true,
        headers: {
          Accept: 'text/plain',
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Language API failed with status ${response.status}`);
    }

    const payload = response.data;
    const options = normalizeLanguages(payload);
    return options.length ? options : FALLBACK_LANGUAGE_OPTIONS;
  } catch (error) {
    console.log('Language API error:', error);
    return FALLBACK_LANGUAGE_OPTIONS;
  }
}

export async function fetchLocalizedStrings(languageInput) {
  if (!LANGUAGE_API.stringsUrl) {
    return [];
  }

  const languageId = typeof languageInput === 'object'
    ? Number(languageInput?.languageId || 0)
    : Number(languageInput || 0);
  if (!languageId) {
    return [];
  }

  try {
    const response = await httpService.post(
      LANGUAGE_API.stringsUrl,
      String(languageId),
      {
        skipAuth: true,
        headers: {
          Accept: 'text/plain',
          'Content-Type': 'application/json',
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Language strings API failed with status ${response.status}`);
    }

    const payload = tryParseJson(response.data);
    const normalizedPayload = tryParseJson(payload?.responseData ?? payload);
    return normalizeLocalizedStrings(normalizedPayload);
  } catch (error) {
    console.log('Language strings API error:', error);
    return [];
  }
}
