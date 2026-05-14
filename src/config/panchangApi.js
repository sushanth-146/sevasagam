import httpService from '../utils/HTTPServices';
import API_ENDPOINTS from '../constants/API';

export const FREE_ASTRO_API = {
  fetchUrl: API_ENDPOINTS.PANCHANG.FETCH,
  apiKey: API_ENDPOINTS.PANCHANG.API_KEY,
  timezone: API_ENDPOINTS.PANCHANG.TIMEZONE,
  language: API_ENDPOINTS.PANCHANG.LANGUAGE,
  ayanamsha: API_ENDPOINTS.PANCHANG.AYANAMSHA,
  location: API_ENDPOINTS.PANCHANG.LOCATION,
  defaultTime: API_ENDPOINTS.PANCHANG.DEFAULT_TIME,
};

const NOT_AVAILABLE = 'Not available';
const TITHI_CYCLE = [
  'Pratipada',
  'Dvitiya',
  'Tritiya',
  'Chaturthi',
  'Panchami',
  'Shashthi',
  'Saptami',
  'Ashtami',
  'Navami',
  'Dashami',
  'Ekadashi',
  'Dwadashi',
  'Trayodashi',
  'Chaturdashi',
  'Purnima',
  'Pratipada',
  'Dvitiya',
  'Tritiya',
  'Chaturthi',
  'Panchami',
  'Shashthi',
  'Saptami',
  'Ashtami',
  'Navami',
  'Dashami',
  'Ekadashi',
  'Dwadashi',
  'Trayodashi',
  'Chaturdashi',
  'Amavasya',
];
const NAKSHATRA_CYCLE = [
  'Ashwini',
  'Bharani',
  'Krittika',
  'Rohini',
  'Mrigashira',
  'Ardra',
  'Punarvasu',
  'Pushya',
  'Ashlesha',
  'Magha',
  'Purva Phalguni',
  'Uttara Phalguni',
  'Hasta',
  'Chitra',
  'Swati',
  'Vishakha',
  'Anuradha',
  'Jyeshtha',
  'Mula',
  'Purva Ashadha',
  'Uttara Ashadha',
  'Shravana',
  'Dhanishta',
  'Shatabhisha',
  'Purva Bhadrapada',
  'Uttara Bhadrapada',
  'Revati',
];
const YOGA_CYCLE = [
  'Vishkambha',
  'Priti',
  'Ayushman',
  'Saubhagya',
  'Shobhana',
  'Atiganda',
  'Sukarma',
  'Dhriti',
  'Shoola',
  'Ganda',
  'Vriddhi',
  'Dhruva',
  'Vyaghata',
  'Harshana',
  'Vajra',
  'Siddhi',
  'Vyatipata',
  'Variyana',
  'Parigha',
  'Shiva',
  'Siddha',
  'Sadhya',
  'Shubha',
  'Shukla',
  'Brahma',
  'Indra',
  'Vaidhriti',
];
const KARANA_CYCLE = [
  'Bava',
  'Balava',
  'Kaulava',
  'Taitila',
  'Garaja',
  'Vanija',
  'Vishti',
];
const padTime = value => String(value).padStart(2, '0');

const formatTime = (hours, minutes) => {
  const normalizedHours = ((hours % 24) + 24) % 24;
  const period = normalizedHours >= 12 ? 'PM' : 'AM';
  const displayHours = normalizedHours % 12 || 12;
  return `${displayHours}:${padTime(minutes)} ${period}`;
};

const getDayOfYear = date => {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
};

const getDatePart = value => {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
    return null;
  }

  return {
    year: value.getFullYear(),
    month: value.getMonth() + 1,
    day: value.getDate(),
  };
};

const getDisplayValue = value => {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }

  if (Array.isArray(value)) {
    const items = value
      .map(item => getDisplayValue(item))
      .filter(item => item !== NOT_AVAILABLE);

    return items.length ? items.join(', ') : NOT_AVAILABLE;
  }

  if (value && typeof value === 'object') {
    for (const key of ['name', 'title', 'value', 'label', 'description', 'start', 'end']) {
      if (typeof value[key] === 'string' && value[key].trim()) {
        return value[key].trim();
      }
    }

    const start = typeof value.start === 'string' ? value.start.trim() : '';
    const end = typeof value.end === 'string' ? value.end.trim() : '';

    if (start && end) {
      return `${start} - ${end}`;
    }
  }

  return NOT_AVAILABLE;
};

const pickFirstValue = (...values) => {
  for (const value of values) {
    const normalizedValue = getDisplayValue(value);

    if (normalizedValue !== NOT_AVAILABLE) {
      return normalizedValue;
    }
  }

  return NOT_AVAILABLE;
};

export const buildFallbackPanchangDetails = date => ({
  tithi: TITHI_CYCLE[(getDayOfYear(date) - 1) % TITHI_CYCLE.length],
  nakshatra: NAKSHATRA_CYCLE[(getDayOfYear(date) + date.getFullYear()) % NAKSHATRA_CYCLE.length],
  yoga: YOGA_CYCLE[(getDayOfYear(date) + date.getMonth()) % YOGA_CYCLE.length],
  karana: KARANA_CYCLE[(getDayOfYear(date) + date.getDate()) % KARANA_CYCLE.length],
  vaara: date.toLocaleDateString('en-IN', { weekday: 'long' }),
  masa: date.toLocaleDateString('en-IN', { month: 'long' }),
  paksha: date.getDate() <= 15 ? 'Shukla Paksha' : 'Krishna Paksha',
  special: NOT_AVAILABLE,
  sunrise: formatTime(6, (date.getDate() * 2) % 60),
  sunset: formatTime(18, (date.getDate() * 3) % 60),
  rahuKalam: `${formatTime(7 + (date.getDay() % 4), 30)} - ${formatTime(9 + (date.getDay() % 4), 0)}`,
  abhijitMuhurat: `${formatTime(12, 5)} - ${formatTime(12, 50)}`,
});

export const normalizeFreeAstroPanchangResponse = (payload, date) => {
  const source = payload?.data ?? payload ?? {};
  const panchang = source?.panchang ?? source;
  const muhurat = source?.muhurat ?? source?.muhurta ?? {};
  const festivalDetails =
    source?.festivals
    ?? source?.festival
    ?? panchang?.festivals
    ?? panchang?.festival
    ?? source?.observances
    ?? source?.vrat
    ?? source?.event;
  const tithi = panchang?.tithi ?? source?.tithi;
  const nakshatra = panchang?.nakshatra ?? source?.nakshatra;
  const yoga = panchang?.yoga ?? source?.yoga;
  const karana = panchang?.karana ?? source?.karana;
  const weekday = source?.weekday ?? panchang?.weekday ?? source?.vaara ?? source?.vara;

  return {
    tithi: pickFirstValue(tithi?.name, tithi),
    nakshatra: pickFirstValue(nakshatra?.name, nakshatra),
    yoga: pickFirstValue(yoga?.name, yoga),
    karana: pickFirstValue(karana?.name, karana),
    vaara: pickFirstValue(
      weekday?.name,
      weekday?.sanskrit,
      panchang?.vaara,
      panchang?.vara,
      source?.vaara,
      source?.vara,
      date.toLocaleDateString('en-IN', { weekday: 'long' }),
    ),
    masa: pickFirstValue(
      source?.masa_name,
      panchang?.masa,
      panchang?.month,
      source?.masa,
      source?.month,
      date.toLocaleDateString('en-IN', { month: 'long' }),
    ),
    paksha: pickFirstValue(tithi?.paksha, panchang?.paksha, source?.paksha),
    special: pickFirstValue(
      festivalDetails,
    ),
    sunrise: pickFirstValue(source?.sunrise, panchang?.sunrise),
    sunset: pickFirstValue(source?.sunset, panchang?.sunset),
    rahuKalam: pickFirstValue(
      source?.rahu_kalam,
      source?.rahuKalam,
      muhurat?.rahu_kalam,
      muhurat?.rahuKalam,
    ),
    abhijitMuhurat: pickFirstValue(
      source?.abhijit_muhurta,
      source?.abhijit_muhurat,
      source?.abhijitMuhurat,
      muhurat?.abhijit_muhurta,
      muhurat?.abhijit_muhurat,
      muhurat?.abhijitMuhurat,
    ),
  };
};

export async function fetchPanchangByDate(date) {
  const datePart = getDatePart(date);

  if (!datePart) {
    throw new Error('A valid date is required to fetch panchang details.');
  }

  if (!FREE_ASTRO_API.apiKey) {
    throw new Error('Missing FreeAstro API key. Set FREE_ASTRO_API.apiKey in src/config/panchangApi.js.');
  }

  const requestBody = {
    ...datePart,
    hour: FREE_ASTRO_API.defaultTime.hour,
    minute: FREE_ASTRO_API.defaultTime.minute,
    lat: FREE_ASTRO_API.location.latitude,
    lng: FREE_ASTRO_API.location.longitude,
    city: FREE_ASTRO_API.location.label,
    tz_str: FREE_ASTRO_API.timezone,
    language: FREE_ASTRO_API.language,
    ayanamsha: FREE_ASTRO_API.ayanamsha,
  };

  const response = await httpService.post(
    FREE_ASTRO_API.fetchUrl,
    requestBody,
    {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'x-api-key': FREE_ASTRO_API.apiKey,
      },
      skipAuth: true,
    },
  );

  if (!response?.ok) {
    throw new Error(`FreeAstro API failed with status ${response?.status ?? 'unknown'}`);
  }

  return normalizeFreeAstroPanchangResponse(response.data, date);
}
