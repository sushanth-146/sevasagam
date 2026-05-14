import httpService from '../utils/HTTPServices';
import API_ENDPOINTS from '../constants/API';

const LOCATION_API = {
  countryUrl: API_ENDPOINTS.AUTH.COUNTRY_LIST,
  stateUrl: API_ENDPOINTS.APP.STATE_LIST,
  districtUrl: API_ENDPOINTS.APP.DISTRICT_LIST,
  cityUrl: API_ENDPOINTS.APP.CITY_LIST,
  areaUrl: API_ENDPOINTS.APP.AREA_LIST,
  // Set this to your server endpoint when the location tree API is ready.
  // Expected shape:
  // [
  //   {
  //     "name": "Karnataka",
  //     "districts": [
  //       {
  //         "name": "Udupi",
  //         "taluks": [
  //           {
  //             "name": "Karkala",
  //             "cities": [
  //               {
  //                 "name": "Miyar",
  //                 "sanghas": ["Bramhashree Miyar"]
  //               }
  //             ]
  //           }
  //         ]
  //       }
  //     ]
  //   }
  // ]
  url: '',
  method: 'GET',
};

const FALLBACK_LOCATION_TREE = [];
const DEFAULT_COUNTRY_ISO2 = 'IN';
const DEFAULT_COUNTRY_DIAL_CODE = '91';
const DEFAULT_LOCATION_COUNTRY_IDS = [1];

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

const pickName = (value, keys) => {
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

const uniqueList = values => Array.from(new Set(values.filter(Boolean)));

const extractResponseData = response => {
  const payload = tryParseJson(response?.data);
  const statusCode = Number(payload?.statusCode);
  const message = pickName(payload, ['message']);
  const responseData = tryParseJson(payload?.responseData ?? payload?.data ?? payload);

  if (!response?.ok) {
    throw new Error(message || 'Unable to complete request.');
  }

  if (Number.isFinite(statusCode) && statusCode >= 400) {
    throw new Error(message || 'Unable to complete request.');
  }

  return responseData;
};

const normalizeDialCode = value =>
  String(value || '').trim().replace(/^\+/, '').replace(/[^\d]/g, '');

const normalizeLocationOption = (item, config = {}) => {
  const id = pickNumber(item, config.idKeys || ['id', 'ID']);
  const label = pickName(item, config.labelKeys || ['name', 'label', 'title']);

  if (!id || !label) {
    return null;
  }

  return {
    id,
    label,
    raw: item,
  };
};

const normalizeLocationOptions = (payload, config = {}) => {
  const source = asArray(
    payload?.responseData
    ?? payload?.data
    ?? payload?.results
    ?? payload,
  );
  const seen = new Set();

  return source
    .map(item => normalizeLocationOption(item, config))
    .filter(item => {
      if (!item) {
        return false;
      }

      const uniqueKey = `${item.id}:${item.label}`;
      if (seen.has(uniqueKey)) {
        return false;
      }

      seen.add(uniqueKey);
      return true;
    });
};

const normalizeCountryOption = item => {
  const id = pickNumber(item, [
    'countryId',
    'CountryID',
    'countryID',
    'countryid',
    'id',
    'ID',
  ]);
  const label = pickName(item, [
    'name',
    'countryName',
    'country_name',
    'label',
    'title',
  ]);
  const iso2 = pickName(item, [
    'iso2',
    'countryCode',
    'country_code',
    'code',
    'shortname',
  ]).toUpperCase();
  const dialCode = normalizeDialCode(
    pickName(item, ['dialCode', 'dial_code', 'phoneCode', 'phone_code', 'isdcode']),
  );

  if (!id || !label) {
    return null;
  }

  return {
    id,
    label,
    iso2,
    dialCode,
    raw: item,
  };
};

const normalizeCountryOptions = payload => {
  const source = asArray(
    payload?.responseData
    ?? payload?.data
    ?? payload?.results
    ?? payload,
  );
  const seen = new Set();

  return source
    .map(normalizeCountryOption)
    .filter(item => {
      if (!item) {
        return false;
      }

      const uniqueKey = `${item.id}:${item.label}`;
      if (seen.has(uniqueKey)) {
        return false;
      }

      seen.add(uniqueKey);
      return true;
    });
};

const resolveDefaultCountry = countries =>
  countries.find(item => item.iso2 === DEFAULT_COUNTRY_ISO2)
  || countries.find(item => item.dialCode === DEFAULT_COUNTRY_DIAL_CODE)
  || countries[0]
  || null;

async function postLocationRequest(path, body, config = {}) {
  const normalizedBody =
    typeof body === 'number'
      ? String(body)
      : body;
  const response = await httpService.post(
    path,
    normalizedBody,
    {
      headers: {
        Accept: 'text/plain',
        ...(
          Object.keys(config.headers || {}).some(
            key => key.toLowerCase() === 'content-type',
          )
            ? {}
            : typeof normalizedBody === 'string'
              ? { 'Content-Type': 'text/plain' }
              : {}
        ),
      },
      ...config,
    },
  );

  return extractResponseData(response);
}

async function postLocationRequestWithFallbacks(path, bodies, config = {}) {
  let lastError = null;

  for (const body of bodies) {
    try {
      return await postLocationRequest(path, body, config);
    } catch (error) {
      lastError = error;

      const isPrimitiveBody =
        typeof body === 'string'
        || typeof body === 'number';

      if (!isPrimitiveBody) {
        continue;
      }

      try {
        return await postLocationRequest(path, body, {
          ...config,
          headers: {
            ...(config.headers || {}),
            'Content-Type': 'application/json',
          },
        });
      } catch (retryError) {
        lastError = retryError;
      }
    }
  }

  throw lastError || new Error('Unable to complete request.');
}

export async function fetchLocationCountries() {
  try {
    const responseData = await postLocationRequest(
      LOCATION_API.countryUrl,
      '',
      { skipAuth: true },
    );
    const countries = normalizeCountryOptions(responseData);

    return {
      countries,
      defaultCountry: resolveDefaultCountry(countries),
    };
  } catch (error) {
    console.log('Location country API error:', error);
    return {
      countries: [],
      defaultCountry: null,
    };
  }
}

export async function fetchStateOptions(countryId) {
  if (!countryId) {
    return [];
  }

  try {
    const numericCountryId = Number(countryId);
    const responseData = await postLocationRequestWithFallbacks(
      LOCATION_API.stateUrl,
      [
        numericCountryId,
        { countryId: numericCountryId },
        { CountryID: numericCountryId },
        { id: numericCountryId },
      ],
    );
    return normalizeLocationOptions(responseData, {
      idKeys: ['stateId', 'StateID', 'stateID', 'stateid', 'id', 'ID'],
      labelKeys: ['stateName', 'StateName', 'statename', 'state', 'name', 'label', 'title'],
    });
  } catch (error) {
    console.log('Location state API error:', error);
    return [];
  }
}

export async function fetchInitialStateOptions() {
  const triedCountryIds = new Set();

  try {
    const { defaultCountry, countries } = await fetchLocationCountries();
    const countryCandidates = [
      Number(defaultCountry?.id || 0),
      ...asArray(countries).map(item => Number(item?.id || 0)),
      ...DEFAULT_LOCATION_COUNTRY_IDS,
    ].filter(id => Number.isFinite(id) && id > 0);

    for (const countryId of countryCandidates) {
      if (triedCountryIds.has(countryId)) {
        continue;
      }

      triedCountryIds.add(countryId);
      const states = await fetchStateOptions(countryId);
      if (states.length > 0) {
        return {
          countryId,
          states,
        };
      }
    }
  } catch (error) {
    console.log('Initial state API error:', error);
  }

  for (const countryId of DEFAULT_LOCATION_COUNTRY_IDS) {
    if (triedCountryIds.has(countryId)) {
      continue;
    }

    const states = await fetchStateOptions(countryId);
    if (states.length > 0) {
      return {
        countryId,
        states,
      };
    }
  }

  return {
    countryId: 0,
    states: [],
  };
}

export async function fetchDistrictOptions(stateId) {
  if (!stateId) {
    return [];
  }

  try {
    const numericStateId = Number(stateId);
    const responseData = await postLocationRequestWithFallbacks(
      LOCATION_API.districtUrl,
      [
        numericStateId,
        { stateId: numericStateId },
        { StateID: numericStateId },
        { id: numericStateId },
      ],
    );
    return normalizeLocationOptions(responseData, {
      idKeys: ['districtId', 'DistrictID', 'districtID', 'districtid', 'id', 'ID'],
      labelKeys: ['districtName', 'DistrictName', 'districtname', 'district', 'name', 'label', 'title'],
    });
  } catch (error) {
    console.log('Location district API error:', error);
    return [];
  }
}

export async function fetchCityOptions(districtId) {
  if (!districtId) {
    return [];
  }

  try {
    const numericDistrictId = Number(districtId);
    const responseData = await postLocationRequestWithFallbacks(
      LOCATION_API.cityUrl,
      [
        numericDistrictId,
        { districtId: numericDistrictId },
        { DistrictID: numericDistrictId },
        { id: numericDistrictId },
      ],
    );
    return normalizeLocationOptions(responseData, {
      idKeys: ['cityId', 'CityID', 'cityID', 'cityid', 'id', 'ID'],
      labelKeys: ['cityName', 'CityName', 'cityname', 'city', 'name', 'label', 'title'],
    });
  } catch (error) {
    console.log('Location city API error:', error);
    return [];
  }
}

export async function fetchAreaOptions(cityId) {
  if (!cityId) {
    return [];
  }

  try {
    const numericCityId = Number(cityId);
    const responseData = await postLocationRequestWithFallbacks(
      LOCATION_API.areaUrl,
      [
        numericCityId,
        { cityId: numericCityId },
        { CityID: numericCityId },
        { id: numericCityId },
      ],
    );
    return normalizeLocationOptions(responseData, {
      idKeys: ['areaId', 'AreaID', 'areaID', 'areaid', 'id', 'ID'],
      labelKeys: ['areaName', 'AreaName', 'areaname', 'area', 'name', 'label', 'title', 'talukName', 'TalukName'],
    });
  } catch (error) {
    console.log('Location area API error:', error);
    return [];
  }
}

const normalizeSanghas = source =>
  uniqueList(asArray(source).map(item => pickName(item, ['name', 'label', 'title', 'sangha'])));

const normalizeCity = item => {
  const name = pickName(item, ['name', 'label', 'title', 'city', 'village']);
  if (!name) {
    return null;
  }

  return {
    name,
    sanghas: normalizeSanghas(item?.sanghas ?? item?.sangha ?? item?.children),
  };
};

const normalizeTaluk = item => {
  const name = pickName(item, ['name', 'label', 'title', 'taluk']);
  if (!name) {
    return null;
  }

  return {
    name,
    cities: asArray(item?.cities ?? item?.villages ?? item?.towns ?? item?.children)
      .map(normalizeCity)
      .filter(Boolean),
  };
};

const normalizeDistrict = item => {
  const name = pickName(item, ['name', 'label', 'title', 'district']);
  if (!name) {
    return null;
  }

  return {
    name,
    taluks: asArray(item?.taluks ?? item?.subdistricts ?? item?.children)
      .map(normalizeTaluk)
      .filter(Boolean),
  };
};

const normalizeState = item => {
  const name = pickName(item, ['name', 'label', 'title', 'state']);
  if (!name) {
    return null;
  }

  return {
    name,
    districts: asArray(item?.districts ?? item?.children).map(normalizeDistrict).filter(Boolean),
  };
};

const normalizeLocationTree = payload => {
  const source = asArray(payload?.states ?? payload?.data ?? payload?.results ?? payload);
  return source.map(normalizeState).filter(Boolean);
};

export async function fetchLocationTree() {
  if (!LOCATION_API.url) {
    return FALLBACK_LOCATION_TREE;
  }

  try {
    const response = LOCATION_API.method === 'POST'
      ? await httpService.post(LOCATION_API.url)
      : await httpService.get(LOCATION_API.url);

    if (!response.ok) {
      throw new Error(`Location API failed with status ${response.status}`);
    }

    const payload = response.data;
    const normalizedTree = normalizeLocationTree(payload);
    return normalizedTree;
  } catch (error) {
    console.log('Location API error:', error);
    return FALLBACK_LOCATION_TREE;
  }
}

export function getLocationOptions(locationTree, selection) {
  const states = uniqueList(asArray(locationTree).map(item => item?.name));
  const stateNode = asArray(locationTree).find(item => item?.name === selection.state);
  const districts = uniqueList(asArray(stateNode?.districts).map(item => item?.name));
  const districtNode = asArray(stateNode?.districts).find(item => item?.name === selection.district);
  const taluks = uniqueList(asArray(districtNode?.taluks).map(item => item?.name));
  const talukNode = asArray(districtNode?.taluks).find(item => item?.name === selection.taluk);
  const cities = uniqueList(asArray(talukNode?.cities).map(item => item?.name));
  const cityNode = asArray(talukNode?.cities).find(item => item?.name === selection.city);
  const sanghas = uniqueList(asArray(cityNode?.sanghas));

  return {
    states,
    districts,
    taluks,
    cities,
    sanghas,
  };
}

export { LOCATION_API, FALLBACK_LOCATION_TREE };
