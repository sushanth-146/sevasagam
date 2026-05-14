const USE_DEMO = false;

const BASE_URL = USE_DEMO
  ? 'https://demoapi.brahmashree.in'
  : 'https://api.brahmashree.in';

const buildUrl = path => `${BASE_URL}${path}`;

const API_ENDPOINTS = {
  AUTH: {
    REGISTER: buildUrl('/api/auth/Register'),
    VERIFY_OTP: buildUrl('/api/auth/VerifyOTP'),
    COUNTRY_LIST: buildUrl('/api/auth/GetCountryList'),
    LANGUAGE_LIST: buildUrl('/api/auth/GetLanguageList'),
    MSG_LIST: buildUrl('/api/auth/GetMsgList'),
  },
  APP: {
    ARTICLE_LIST: buildUrl('/api/user/GetArticleList'),
    ARTICLE_DETAIL: buildUrl('/api/user/GetArticleDetail'),
    LIVE_LIST: buildUrl('/api/user/GetLiveList'),
    JOB_LIST: buildUrl('/api/user/GetJobList'),
    NEED_LIST: buildUrl('/api/user/GetNeedList'),
    TUTORIAL_LIST: buildUrl('/api/user/GetTutorailList'),
    MEMBER_DETAIL: buildUrl('/api/user/GetMemberDetail'),
    UPDATE_MEMBER_DETAIL: buildUrl('/api/user/UpdateMemberDetail'),
    UPLOAD_PROFILE_PIC: buildUrl('/api/user/uploadprofilepic'),
    STATE_LIST: buildUrl('/api/user/GetStateList'),
    DISTRICT_LIST: buildUrl('/api/user/GetDistrictList'),
    CITY_LIST: buildUrl('/api/user/GetCityList'),
    AREA_LIST: buildUrl('/api/user/GetAreaList'),
  },
  PANCHANG: {
    BASE_URL: 'https://api.freeastroapi.com',
    FETCH: 'https://api.freeastroapi.com/api/v1/vedic/panchang',
    API_KEY: '7838b1019247668ab752081ac68e674d105686164102d5dc25951de36b315fdd',
    TIMEZONE: 'Asia/Kolkata',
    LANGUAGE: 'en',
    AYANAMSHA: 'lahiri',
    LOCATION: {
      label: 'Karkala, Karnataka',
      latitude: 12.9716,
      longitude: 77.5946,
    },
    DEFAULT_TIME: {
      hour: 12,
      minute: 0,
    },
  },
  GET_ADDRESS: {
    ADDRESS: (latitude, longitude) =>
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
  },
};

export { BASE_URL, USE_DEMO };
export default API_ENDPOINTS;
