import httpService from '../utils/HTTPServices';
import { getBrahmashreeAuthHeaders, getBrahmashreeAuthSession } from '../utils/authSession';
import API_ENDPOINTS from '../constants/API';
import { getMembershipLabel, normalizeMembershipFlag } from '../utils/membership';

const BRAHMASHREE_API = {
  articleListUrl: API_ENDPOINTS.APP.ARTICLE_LIST,
  articleDetailUrl: API_ENDPOINTS.APP.ARTICLE_DETAIL,
  liveListUrl: API_ENDPOINTS.APP.LIVE_LIST,
  jobListUrl: API_ENDPOINTS.APP.JOB_LIST,
  needListUrl: API_ENDPOINTS.APP.NEED_LIST,
  tutorialListUrl: API_ENDPOINTS.APP.TUTORIAL_LIST,
  memberDetailUrl: API_ENDPOINTS.APP.MEMBER_DETAIL,
  updateMemberDetailUrl: API_ENDPOINTS.APP.UPDATE_MEMBER_DETAIL,
  uploadProfilePicUrl: API_ENDPOINTS.APP.UPLOAD_PROFILE_PIC,
  msgListUrl: API_ENDPOINTS.AUTH.MSG_LIST,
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
    const numericValue = Number(value[key]);
    if (Number.isFinite(numericValue) && numericValue > 0) {
      return numericValue;
    }
  }

  return 0;
};

const pickBoolean = (value, keys) => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  for (const key of keys) {
    if (typeof value[key] === 'boolean') {
      return value[key];
    }

    const normalizedValue = String(value[key] ?? '').trim().toLowerCase();
    if (['true', 'yes', '1', 'live'].includes(normalizedValue)) {
      return true;
    }

    if (['false', 'no', '0'].includes(normalizedValue)) {
      return false;
    }
  }

  return false;
};

const normalizeUrl = url => {
  const rawUrl =
    pickString(url, ['url'])
    || (typeof url === 'string' ? url.trim() : '');

  if (!rawUrl) {
    return '';
  }

  const sanitizedUrl = rawUrl.replace(/\\/g, '/').trim();

  if (/^https?:\/\//i.test(sanitizedUrl)) {
    return encodeURI(sanitizedUrl);
  }

  if (sanitizedUrl.startsWith('//')) {
    return encodeURI(`https:${sanitizedUrl}`);
  }

  if (sanitizedUrl.startsWith('/')) {
    return encodeURI(`https://api.brahmashree.in${sanitizedUrl}`);
  }

  return encodeURI(sanitizedUrl);
};

const normalizeJobLogoUrl = url => {
  const normalizedUrl = normalizeUrl(url);

  if (!normalizedUrl) {
    return '';
  }

  // Job API sometimes points images to the demo host; keep the original
  // URL shape, but prefer the production host when only the hostname differs.
  return normalizedUrl.replace(
    /^https:\/\/demoapi\.brahmashree\.in\//i,
    'https://api.brahmashree.in/',
  );
};

const ensureArray = value => {
  const arrayValue = asArray(value);
  return arrayValue.length ? arrayValue : [];
};

const joinNonEmpty = values =>
  values
    .map(value => pickString(value, []))
    .filter(Boolean)
    .join(', ');

const normalizeIsdCode = value =>
  String(value || '').trim().replace(/^\+/, '').replace(/[^\d]/g, '');

const normalizeMobileNumber = value =>
  String(value || '').trim().replace(/\D/g, '');

const toNumericId = value => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : 0;
};

const toPositiveNumericId = value => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) && numericValue > 0 ? numericValue : undefined;
};

const toNonNegativeNumericId = value => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) && numericValue >= 0 ? numericValue : undefined;
};

const pickNonNegativeNumber = (value, keys) => {
  if (!value || typeof value !== 'object') {
    return undefined;
  }

  for (const key of keys) {
    if (value[key] == null || value[key] === '') {
      continue;
    }

    const numericValue = Number(value[key]);
    if (Number.isFinite(numericValue) && numericValue >= 0) {
      return numericValue;
    }
  }

  return undefined;
};

const toNullableDateString = value => {
  const normalizedValue = String(value ?? '').trim();

  if (!normalizedValue) {
    return null;
  }

  const parsedDate = new Date(normalizedValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return parsedDate.toISOString();
};

const getFileExtension = value => {
  const normalizedValue = String(value ?? '').trim();

  if (!normalizedValue) {
    return '';
  }

  const pathWithoutQuery = normalizedValue.split('?')[0];
  const extension = pathWithoutQuery.split('.').pop();

  if (!extension || extension === pathWithoutQuery) {
    return '';
  }

  return extension.toLowerCase();
};

const formatArticleDate = value => {
  const normalizedValue = String(value ?? '').trim();

  if (!normalizedValue) {
    return '';
  }

  const parsedDate = new Date(normalizedValue);

  if (Number.isNaN(parsedDate.getTime())) {
    const datePart = normalizedValue.split(/[T\s]/)[0];
    return datePart || normalizedValue;
  }

  return parsedDate.toISOString().slice(0, 10);
};

const parseValidDate = value => {
  const normalizedValue = String(value ?? '').trim();

  if (!normalizedValue) {
    return null;
  }

  const parsedDate = new Date(normalizedValue);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const formatLiveTime = dateValue => {
  const date = parseValidDate(dateValue);

  if (!date) {
    return '';
  }

  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

const formatLiveReminder = dateValue => {
  const date = parseValidDate(dateValue);

  if (!date) {
    return '';
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
};

const toGenderId = value => {
  const normalizedValue = String(value || '').trim().toLowerCase();

  if (normalizedValue === 'male') {
    return 1;
  }

  if (normalizedValue === 'female') {
    return 2;
  }

  if (normalizedValue === 'other') {
    return 3;
  }

  return toNumericId(value);
};

const toProfessionFlag = value => {
  const normalizedValue = String(value || '').trim().toLowerCase();

  if (normalizedValue === 'business') {
    return 1;
  }

  if (normalizedValue === 'job') {
    return 2;
  }

  return toNumericId(value);
};

const extractResponseData = response => {
  const payload = tryParseJson(response?.data);
  const statusCode = Number(payload?.statusCode);
  const message = pickString(payload, ['message']);
  const responseData = tryParseJson(payload?.responseData ?? null);

  if (!response?.ok) {
    throw new Error(message || 'Unable to complete request.');
  }

  if (Number.isFinite(statusCode) && statusCode >= 400) {
    throw new Error(message || 'Unable to complete request.');
  }

  return responseData;
};

const extractUploadProfilePictureResponse = response => {
  const payload = tryParseJson(response?.data);
  const nestedPayload = tryParseJson(
    payload?.responseData
      ?? payload?.data
      ?? payload?.result
      ?? null,
  );
  const message =
    pickString(payload, ['message'])
    || pickString(nestedPayload, ['message']);
  const fileName =
    pickString(payload, ['fileName', 'filename'])
    || pickString(nestedPayload, ['fileName', 'filename']);
  const url = normalizeUrl(
    pickString(payload, ['url', 'photoUrl', 'imageUrl', 'filePath', 'filepath', 'path', 'photo', 'image'])
    || pickString(nestedPayload, ['url', 'photoUrl', 'imageUrl', 'filePath', 'filepath', 'path', 'photo', 'image']),
  );
  const responseDataText =
    typeof response?.data === 'string'
      ? response.data
      : JSON.stringify(response?.data ?? {});

  if (!response?.ok) {
    throw new Error(message || `Unable to upload profile picture. ${responseDataText}`);
  }

  return {
    message:
      message
      || (url
        ? 'Profile picture uploaded successfully.'
        : 'Profile picture uploaded. Refreshing profile...'),
    fileName,
    url,
  };
};

const normalizeArticleImages = item => {
  const arrayImages = ensureArray(
    item?.images
    ?? item?.imageList
    ?? item?.gallery
    ?? item?.photos,
  )
    .map(entry => normalizeUrl(entry))
    .filter(Boolean);

  if (arrayImages.length) {
    return arrayImages;
  }

  const singleImage = pickString(item, [
    'imageurl',
    'image',
    'imageUrl',
    'ImageUrl',
    'articleImage',
    'photo',
    'thumbnail',
    'bannerImage',
  ]);

  return singleImage ? [singleImage] : [];
};

const normalizeArticle = item => {
  const id = pickNumber(item, ['articleId', 'articleID', 'id', 'ID']);
  const title = pickString(item, ['title', 'articleTitle', 'name', 'heading']);

  if (!id || !title) {
    return null;
  }

  const description = pickString(item, [
    'description',
    'Description',
    'articleDescription',
    'articleContent',
    'ArticleContent',
    'contentText',
    'ContentText',
    'longDescription',
    'LongDescription',
    'body',
    'Body',
    'content',
    'Content',
    'details',
    'Details',
    'shortDescription',
    'ShortDescription',
  ]);
  const location = pickString(item, [
    'location',
    'place',
    'venue',
    'articlegroupname',
    'articleGroupName',
    'ArticleGroupName',
  ]);
  const speaker = pickString(item, [
    'speaker',
    'author',
    'createdBy',
    'organizer',
    'authorname',
    'authorName',
    'AuthorName',
  ]);
  const date = formatArticleDate(pickString(item, [
    'date',
    'articleDate',
    'createdDate',
    'publishDate',
    'updateddate',
    'updatedDate',
    'UpdatedDate',
  ]));
  const updatedAt = pickString(item, [
    'updateddate',
    'updatedDate',
    'UpdatedDate',
    'createdDate',
    'publishDate',
    'date',
  ]);
  const images = normalizeArticleImages(item);
  const articleGroupName = pickString(item, [
    'articlegroupname',
    'articleGroupName',
    'ArticleGroupName',
  ]);
  const category = pickString(item, [
    'category',
    'type',
    'articleType',
    'articlegroupname',
    'articleGroupName',
    'ArticleGroupName',
  ]) || 'Spiritual';

  return {
    id: String(id),
    articleId: id,
    title,
    speaker,
    authorName: speaker,
    articleGroupName,
    location,
    date,
    updatedAt,
    description,
    images: images.length ? images : ['https://picsum.photos/800/500?random=article'],
    category,
    url: pickString(item, ['url', 'Url', 'videoUrl', 'VideoUrl', 'link', 'Link']),
  };
};

const normalizeLiveItem = item => {
  const id = pickNumber(item, ['liveId', 'liveID', 'id', 'ID']);
  const title = pickString(item, ['title', 'name', 'programTitle', 'eventTitle']);

  if (!id || !title) {
    return null;
  }

  const description = pickString(item, ['description', 'details']);
  const organizer = pickString(item, ['organizer', 'host', 'speaker', 'createdBy'])
    || description
    || '';
  const liveStartDate = pickString(item, [
    'livestartdate',
    'liveStartDate',
    'LiveStartDate',
    'startDate',
    'StartDate',
    'startTime',
    'liveTime',
  ]);
  const time = pickString(item, ['time', 'eventTime', 'startTime', 'liveTime'])
    || formatLiveTime(liveStartDate)
    || '-';
  const image = pickString(item, ['image', 'imageUrl', 'thumbnail', 'bannerImage'])
    || 'https://picsum.photos/400/300?random=live';
  const youtubeUrl = pickString(item, [
    'youtubeUrl',
    'videoUrl',
    'link',
    'url',
    'meetingUrl',
  ]);
  const live = pickBoolean(item, ['live', 'isLive', 'status']);
  const reminder = pickString(item, ['reminder', 'reminderText', 'startIn'])
    || formatLiveReminder(liveStartDate)
    || 'Coming soon';

  return {
    id,
    title,
    organizer,
    time,
    liveStartDate,
    image,
    youtubeUrl,
    live,
    reminder,
    action: live ? 'Join Now' : 'Set Reminder',
    description,
  };
};

const buildJobLocation = item => {
  const directLocation = pickString(item, [
    'location',
    'Location',
    'jobLocation',
    'JobLocation',
    'joblocation',
    'place',
    'Place',
    'venue',
    'Venue',
    'address',
    'Address',
  ]);

  if (directLocation) {
    return directLocation;
  }

  return [
    pickString(item, ['companyAddress', 'CompanyAddress', 'addressLine', 'AddressLine']),
    pickString(item, ['city', 'City', 'cityName', 'CityName']),
    pickString(item, ['district', 'District', 'districtName', 'DistrictName']),
    pickString(item, ['state', 'State', 'stateName', 'StateName']),
  ]
    .filter(Boolean)
    .join(', ');
};

const normalizeJobItem = item => {
  const id = pickNumber(item, ['jobId', 'jobID', 'id', 'ID']);
  const role = pickString(item, [
    'role',
    'designation',
    'title',
    'jobTitle',
    'JobTitle',
    'position',
    'Position',
    'postName',
    'PostName',
  ]);

  if (!id || !role) {
    return null;
  }

  const companyName = pickString(item, [
    'companyname',
    'name',
    'companyName',
    'company',
    'organization',
    'CompanyName',
    'Company',
    'Organization',
    'employerName',
    'EmployerName',
  ]);

  return {
    id: String(id),
    jobId: id,
    name: companyName || role,
    logo: normalizeJobLogoUrl(pickString(item, [
      'imageurl',
      'logo',
      'logoUrl',
      'image',
      'imageUrl',
      'Logo',
      'LogoUrl',
      'Image',
      'ImageUrl',
      'companyLogo',
      'CompanyLogo',
    ]))
      || 'https://picsum.photos/200/200?random=job',
    location: buildJobLocation(item) || '-',
    role,
    description: pickString(item, [
      'qualification',
      'Qualification',
      'description',
      'details',
      'jobDescription',
      'JobDescription',
      'jobDetails',
      'JobDetails',
      'requirement',
      'Requirement',
      'responsibility',
      'Responsibility',
    ]) || '-',
    type: pickString(item, [
      'type',
      'jobType',
      'employmentType',
      'Type',
      'JobType',
      'EmploymentType',
      'workType',
      'WorkType',
    ]) || 'Full-Time',
    experience: pickString(item, [
      'experience',
      'experienceRequired',
      'Experience',
      'ExperienceRequired',
      'minExperience',
      'MinExperience',
      'exp',
      'Exp',
    ]) || '-',
    salary: pickString(item, [
      'salaryamount',
      'salary',
      'salaryRange',
      'package',
      'Salary',
      'SalaryRange',
      'Package',
      'ctc',
      'CTC',
      'monthlySalary',
      'MonthlySalary',
    ]) || (item?.salary != null ? String(item.salary) : '-'),
    postedAt: pickString(item, [
      'posteddate',
      'postedAt',
      'date',
      'createdDate',
      'PostedAt',
      'PostedDate',
      'Date',
      'CreatedDate',
      'jobDate',
      'JobDate',
      'publishedDate',
      'PublishedDate',
    ]) || '-',
  };
};

const normalizeMessageItem = item => {
  const id = pickNumber(item, ['msgId', 'messageId', 'id', 'ID']);
  const text = pickString(item, ['message', 'msg', 'title', 'text', 'description']);

  if (!id || !text) {
    return null;
  }

  return {
    id: String(id),
    text,
  };
};

const normalizeTutorial = item => {
  const id = pickNumber(item, ['id', 'ID', 'tutorialId', 'TutorialId']);
  const title = pickString(item, ['title', 'Title', 'name', 'Name']);

  if (!id || !title) {
    return null;
  }

  const description = pickString(item, [
    'description',
    'Description',
    'details',
    'Details',
  ]);
  const url = pickString(item, [
    'url',
    'Url',
    'URL',
    'videoUrl',
    'VideoUrl',
    'link',
    'Link',
    'url1',
  ]);
  const updatedDate = pickString(item, [
    'updateddate',
    'updatedDate',
    'UpdatedDate',
    'updateddate1',
    'createdDate',
    'CreatedDate',
  ]);
  const membershipFlag = normalizeMembershipFlag(
    pickNumber(item, [
      'membershipflag',
      'membershipFlag',
      'MembershipFlag',
    ]) ?? pickString(item, [
      'membershipType',
      'MembershipType',
      'membership',
      'Membership',
      'type',
      'Type',
    ]),
  );
  const membershipType = getMembershipLabel(membershipFlag);

  return {
    id: String(id),
    title,
    description,
    url,
    updatedDate: formatArticleDate(updatedDate),
    membershipFlag,
    membershipType,
  };
};

const normalizeMemberDetail = item => {
  if (!item || typeof item !== 'object') {
    return null;
  }

  const memberId = pickString(item, [
    'memberNo',
    'memberIdText',
    'memberCode',
    'memberId',
    'MemberId',
    'MemberNo',
    'MemberCode',
  ]);

  const fullName = pickString(item, [
    'fullName',
    'name',
    'memberName',
    'Name',
    'FullName',
    'MemberName',
  ]);

  const isdCode = normalizeIsdCode(pickString(item, [
    'isdCode',
    'isdcode',
    'ISDCode',
    'countryCode',
    'CountryCode',
  ]));

  const mobileNumber = normalizeMobileNumber(pickString(item, [
    'mobileNumber',
    'mobilenumber',
    'phone',
    'mobile',
    'MobileNumber',
    'Phone',
    'Mobile',
    'mobNo',
    'MobNo',
  ]));
  const phone = (isdCode && mobileNumber)
    ? `${isdCode}${mobileNumber}`
    : mobileNumber;

  const genderId = pickNumber(item, ['genderId', 'GenderId', 'GenderID', 'genderid']);
  const gender = pickString(item, ['gender', 'Gender'])
    || (genderId === 1 ? 'Male' : genderId === 2 ? 'Female' : genderId === 3 ? 'Other' : '');
  const subCastId = pickNumber(item, [
    'subCastId',
    'SubCastId',
    'SubCastID',
    'subcastid',
  ]);
  const pangada = pickString(item, [
    'pangada',
    'Pangada',
    'subCast',
    'SubCast',
    'subCastName',
    'SubCastName',
  ]) || (subCastId ? String(subCastId) : '');
  const address = pickString(item, ['address', 'Address', 'address1', 'Address1']);
  const directLocation = pickString(item, [
    'location',
    'locationName',
    'locationname',
    'fullLocation',
    'city',
    'place',
    'Location',
    'LocationName',
    'FullLocation',
    'City',
    'Place',
    'district',
    'District',
    'state',
    'State',
  ]);
  const location = directLocation || joinNonEmpty([
    item?.areaName,
    item?.AreaName,
    item?.areaname,
    item?.area,
    item?.Area,
    item?.cityName,
    item?.CityName,
    item?.cityname,
    item?.city,
    item?.City,
    item?.districtName,
    item?.DistrictName,
    item?.distname,
    item?.district,
    item?.District,
    item?.stateName,
    item?.StateName,
    item?.statename,
    item?.state,
    item?.State,
    item?.countryname,
    item?.countryName,
    item?.CountryName,
  ]);
  const sanghaId = pickNumber(item, [
    'sanghaId',
    'SanghaId',
    'SanghaID',
    'sanghaid',
  ]);
  const professionFlag = pickNumber(item, [
    'professionFlag',
    'ProfessionFlag',
    'professionflag',
  ]);
  const businessTypeId = pickNonNegativeNumber(item, [
    'businessTypeId',
    'BusinessTypeId',
    'BusinessTypeID',
    'businesstypeid',
  ]);
  const sangha = pickString(item, [
    'sangha',
    'relatedSangha',
    'Sangha',
    'RelatedSangha',
    'sanghaName',
    'SanghaName',
  ]) || (sanghaId ? String(sanghaId) : '');
  const profession = pickString(item, [
    'profession',
    'professionBusiness',
    'business',
    'Profession',
    'ProfessionBusiness',
    'Business',
    'occupation',
    'Occupation',
    'businessType',
    'BusinessType',
    'businessTypeName',
    'BusinessTypeName',
    'professionName',
    'ProfessionName',
  ]) || (
    businessTypeId != null
      ? String(businessTypeId)
      : (professionFlag ? String(professionFlag) : '')
  );
  const professionOther =
    businessTypeId === 0 && profession && !/^\d+$/.test(String(profession).trim())
      ? profession
      : '';
  const email = pickString(item, ['email', 'Email', 'emailId', 'EmailId', 'emailid']);
  const dateOfBirth = pickString(item, ['dateOfBirth', 'DateOfBirth', 'dateofbirth', 'dob', 'DOB']);
  const pincode = pickString(item, ['pincode', 'PINCode', 'Pincode']);
  const url = pickString(item, ['url', 'Url']);
  const fbUrl = pickString(item, ['fburl', 'fbUrl', 'FBUrl']);
  const igUrl = pickString(item, ['igurl', 'igUrl', 'IGUrl']);
  const ytUrl = pickString(item, ['yturl', 'ytUrl', 'YTUrl']);
  const liUrl = pickString(item, ['liurl', 'liUrl', 'LIUrl']);
  const photoUri = pickString(item, [
    'photo',
    'photoUrl',
    'image',
    'imageUrl',
    'Photo',
    'PhotoUrl',
    'Image',
    'ImageUrl',
    'profilePhoto',
    'ProfilePhoto',
  ]);

  if (
    !pickNumber(item, ['memberId', 'id', 'ID', 'MemberID', 'MemberId'])
    && !memberId
    && !fullName
    && !phone
    && !photoUri
  ) {
    return null;
  }

  return {
    id: pickNumber(item, ['memberId', 'id', 'ID', 'MemberID', 'MemberId']),
    memberId,
    fullName,
    gender,
    isdCode,
    mobileNumber,
    phone,
    pincode,
    pangada,
    address,
    location,
    state: pickString(item, ['stateName', 'StateName', 'statename', 'state', 'State']),
    district: pickString(item, ['districtName', 'DistrictName', 'distname', 'district', 'District']),
    city: pickString(item, ['cityName', 'CityName', 'cityname', 'city', 'City']),
    area: pickString(item, ['areaName', 'AreaName', 'areaname', 'area', 'Area']),
    taluk: pickString(item, ['talukName', 'TalukName', 'talukname', 'taluk', 'Taluk']),
    country: pickString(item, ['countryname', 'countryName', 'CountryName']),
    sangha,
    profession,
    professionValue: businessTypeId === 0 ? '0' : profession,
    professionOther,
    email,
    dateOfBirth,
    sanghaId,
    subCastId,
    areaId: pickNumber(item, ['areaId', 'AreaId', 'AreaID', 'areaid']),
    businessTypeId,
    professionFlag,
    genderId,
    educationLevelId: pickNumber(item, ['educationLevelId', 'EducationLevelId', 'EducationLevelID', 'educationlevelid']),
    membershipFlag: normalizeMembershipFlag(
      pickNumber(item, ['membershipFlag', 'MembershipFlag', 'membershipflag'])
        ?? pickString(item, ['membershipType', 'MembershipType', 'membership', 'Membership']),
    ),
    languageId: pickNumber(item, ['languageId', 'LanguageId', 'LanguageID', 'languageid']),
    cityId: pickNumber(item, ['cityId', 'CityId', 'CityID', 'cityid']),
    distId: pickNumber(item, ['distId', 'DistId', 'DistID', 'distid']),
    stateId: pickNumber(item, ['stateId', 'StateId', 'StateID', 'stateid']),
    countryId: pickNumber(item, ['countryId', 'CountryId', 'CountryID', 'countryid']),
    education: pickString(item, ['education', 'Education']),
    url,
    fbUrl,
    igUrl,
    ytUrl,
    liUrl,
    photoUri,
  };
};

const inferNeedCategory = title => {
  const normalizedTitle = String(title || '').trim().toLowerCase();

  if (normalizedTitle.includes('medical')) {
    return 'Medical';
  }

  if (normalizedTitle.includes('education')) {
    return 'Education';
  }

  if (normalizedTitle.includes('food')) {
    return 'Food';
  }

  if (normalizedTitle.includes('marriage')) {
    return 'Marriage';
  }

  return 'All';
};

const normalizeNeedItem = item => {
  const id = pickNumber(item, ['id', 'ID', 'needId', 'NeedID']);
  const title = pickString(item, ['title', 'Title', 'name', 'Name']);

  if (!id || !title) {
    return null;
  }

  const description = pickString(item, ['description', 'Description', 'details', 'Details']);
  const image = pickString(item, ['imageurl', 'imageUrl', 'ImageUrl', 'image', 'Image'])
    || 'https://picsum.photos/300/300?random=need';
  const contactNumber = pickString(item, ['contactnumber', 'contactNumber', 'ContactNumber']);
  const amount = pickNumber(item, ['requiredamount', 'requiredAmount', 'RequiredAmount', 'amount', 'Amount']);
  const raisedAmount = pickNumber(item, ['collectedamount', 'collectedAmount', 'CollectedAmount', 'raisedAmount']);
  const updatedAt = pickString(item, ['updateddate', 'updatedDate', 'UpdatedDate', 'date', 'Date']);
  const category = inferNeedCategory(title);

  return {
    id: String(id),
    needId: id,
    title,
    description,
    image,
    contactNumber,
    amount,
    raisedAmount,
    updatedAt,
    category,
  };
};

const normalizeResponseList = (responseData, mapper) => {
  const source = asArray(
    responseData?.responseData
    ?? responseData?.data
    ?? responseData?.results
    ?? responseData,
  );

  return source.map(mapper).filter(Boolean);
};

export async function fetchArticleList() {
  try {
    const response = await httpService.post(BRAHMASHREE_API.articleListUrl);
    const responseData = extractResponseData(response);
    return normalizeResponseList(responseData, normalizeArticle);
  } catch (error) {
    return [];
  }
}

export async function fetchArticleDetail(articleId) {
  const rawArticleId = String(articleId ?? '').trim();
  const normalizedArticleId = Number(articleId);

  if (!rawArticleId && (!Number.isFinite(normalizedArticleId) || normalizedArticleId <= 0)) {
    return null;
  }

  const requestAttempts = [
    {
      body: normalizedArticleId,
      config: {
        headers: {
          Accept: 'text/plain',
          'Content-Type': 'application/json',
        },
      },
    },
    {
      body: Number(rawArticleId),
      config: {
        headers: {
          Accept: 'text/plain',
          'Content-Type': 'application/json',
        },
      },
    },
    {
      body: { id: normalizedArticleId || rawArticleId },
      config: {
        headers: {
          Accept: 'text/plain',
          'Content-Type': 'application/json',
        },
      },
    },
    {
      body: { id: rawArticleId },
      config: {
        headers: {
          Accept: 'text/plain',
          'Content-Type': 'application/json',
        },
      },
    },
    {
      body: { articleId: normalizedArticleId },
      config: {
        headers: {
          Accept: 'text/plain',
          'Content-Type': 'application/json',
        },
      },
    },
    {
      body: rawArticleId,
      config: {
        headers: {
          Accept: 'text/plain',
          'Content-Type': 'application/json',
        },
      },
    },
    {
      body: String(normalizedArticleId),
      config: {
        headers: {
          Accept: 'text/plain',
          'Content-Type': 'application/json',
        },
      },
    },
    {
      body: { articleId: String(normalizedArticleId) },
      config: {
        headers: {
          Accept: 'text/plain',
          'Content-Type': 'application/json',
        },
      },
    },
  ];

  for (const requestAttempt of requestAttempts) {
    try {
      const response = await httpService.post(
        BRAHMASHREE_API.articleDetailUrl,
        requestAttempt.body,
        requestAttempt.config || {},
      );
      const responseData = extractResponseData(response);
      const detail =
        normalizeArticle(responseData)
        || normalizeResponseList(responseData, normalizeArticle)[0]
        || null;

      if (detail) {
        return detail;
      }
    } catch (error) {
      // Silently continue to next attempt
    }
  }

  return null;
}

export async function fetchTopArticles(limit = 5) {
  const articles = await fetchArticleList();
  const sortedArticles = [...articles].sort((left, right) => {
    const leftDate = Date.parse(left?.date || left?.updatedAt || '');
    const rightDate = Date.parse(right?.date || right?.updatedAt || '');
    const leftTime = Number.isNaN(leftDate) ? 0 : leftDate;
    const rightTime = Number.isNaN(rightDate) ? 0 : rightDate;

    return rightTime - leftTime;
  });
  const limitedArticles = sortedArticles.slice(0, limit);

  return limitedArticles.map(item => ({
    ...item,
    image: item.images?.[0] || 'https://picsum.photos/400/300?random=story',
    articleId: item.articleId || Number(item.id),
    articleGroupName: item.articleGroupName,
    authorName: item.authorName,
    updatedAt: item.updatedAt,
  }));
}

export async function fetchLiveList() {
  try {
    const response = await httpService.post(BRAHMASHREE_API.liveListUrl);
    const responseData = extractResponseData(response);
    return normalizeResponseList(responseData, normalizeLiveItem);
  } catch (error) {
    return [];
  }
}

export async function fetchJobList() {
  try {
    const response = await httpService.post(BRAHMASHREE_API.jobListUrl);
    const responseData = extractResponseData(response);
    return normalizeResponseList(responseData, normalizeJobItem);
  } catch (error) {
    return [];
  }
}

export async function fetchTutorialList() {
  try {
    const response = await httpService.post(BRAHMASHREE_API.tutorialListUrl);
    const responseData = extractResponseData(response);
    return normalizeResponseList(responseData, normalizeTutorial);
  } catch (error) {
    return [];
  }
}

export async function fetchNeedList() {
  try {
    const response = await httpService.post(BRAHMASHREE_API.needListUrl);
    const responseData = extractResponseData(response);
    return normalizeResponseList(responseData, normalizeNeedItem);
  } catch (error) {
    return [];
  }
}

export async function fetchMemberDetail() {
  const authSession = await getBrahmashreeAuthSession();
  const authHeaders = await getBrahmashreeAuthHeaders();
  const memberId = Number(authSession?.id || 0);

  if (!memberId) {
    return null;
  }

  const requestAttempts = [
    memberId,
    String(memberId),
    { id: memberId },
    { id: String(memberId) },
    { ID: memberId },
    { ID: String(memberId) },
    { memberId },
    { memberId: String(memberId) },
    { MemberID: memberId },
    { MemberID: String(memberId) },
  ];

  for (const requestBody of requestAttempts) {
    try {
      const response = await httpService.post(
        BRAHMASHREE_API.memberDetailUrl,
        requestBody,
        {
          headers: {
            Accept: 'text/plain',
            'Content-Type': 'application/json',
            ...authHeaders,
          },
        },
      );
      const responseData = extractResponseData(response);
      const normalizedMember =
        normalizeMemberDetail(responseData)
        || normalizeResponseList(responseData, normalizeMemberDetail)[0]
        || null;

      if (normalizedMember) {
        return normalizedMember;
      }
    } catch (error) {}
  }

  return null;
}

export async function updateMemberDetail(member) {
  const resolvedBusinessTypeId = toNonNegativeNumericId(
    member?.businessTypeId ?? member?.professionValue,
  );
  const resolvedProfessionValue = pickString(member, ['profession', 'professionValue']);
  const resolvedLocation = pickString(member, ['location'])
    || [
      pickString(member, ['area', 'taluk']),
      pickString(member, ['city']),
      pickString(member, ['district']),
      pickString(member, ['state']),
    ]
      .filter(Boolean)
      .join(', ');
  const resolvedPhotoUri = pickString(member, [
    'photoUri',
    'photo',
    'photoUrl',
    'profilePhoto',
    'image',
    'imageUrl',
  ]);

  const payload = {
    memberId: toPositiveNumericId(member?.memberId ?? member?.id),
    id: toPositiveNumericId(member?.id ?? member?.memberId),
    name: pickString(member, ['name', 'fullName']),
    fullName: pickString(member, ['fullName', 'name']),
    address: pickString(member, ['address']),
    pincode: pickString(member, ['pincode']),
    pangada: pickString(member, ['pangada']),
    subCast: pickString(member, ['pangada']),
    sangha: pickString(member, ['sangha']),
    sanghaId: toPositiveNumericId(member?.sanghaId ?? member?.sangha),
    profession: resolvedProfessionValue,
    professionValue: resolvedProfessionValue,
    professionType: pickString(member, ['professionType']),
    professionFlag: toProfessionFlag(member?.professionFlag ?? member?.professionType),
    businessTypeId: resolvedBusinessTypeId,
    dateOfBirth: toNullableDateString(member?.dateOfBirth),
    email: pickString(member, ['email', 'emailId']),
    emailId: pickString(member, ['emailId', 'email']),
    subCastId: toPositiveNumericId(member?.subCastId ?? member?.pangada),
    url: pickString(member, ['url']),
    fbUrl: pickString(member, ['fbUrl']),
    igUrl: pickString(member, ['igUrl']),
    ytUrl: pickString(member, ['ytUrl']),
    liUrl: pickString(member, ['liUrl']),
    gender: pickString(member, ['gender']),
    genderId: toGenderId(member?.genderId ?? member?.gender),
    state: pickString(member, ['state']),
    district: pickString(member, ['district']),
    city: pickString(member, ['city']),
    area: pickString(member, ['area', 'taluk']),
    taluk: pickString(member, ['taluk', 'area']),
    location: resolvedLocation,
    languageId: toNumericId(member?.languageId),
    educationLevelId: toNumericId(member?.educationLevelId),
    education: pickString(member, ['education']),
    membershipFlag: toNumericId(member?.membershipFlag),
    areaId: toPositiveNumericId(member?.areaId ?? member?.area),
    cityId: toPositiveNumericId(member?.cityId),
    distId: toPositiveNumericId(member?.distId),
    stateId: toPositiveNumericId(member?.stateId),
    countryId: toPositiveNumericId(member?.countryId),
    photoUri: resolvedPhotoUri,
    photo: resolvedPhotoUri,
    photoUrl: resolvedPhotoUri,
    profilePhoto: resolvedPhotoUri,
    image: resolvedPhotoUri,
    imageUrl: resolvedPhotoUri,
    imageExt: pickString(member, ['imageExt']) || getFileExtension(resolvedPhotoUri),
  };

  console.log('UpdateMemberDetail payload:', payload);
  const response = await httpService.post(
    BRAHMASHREE_API.updateMemberDetailUrl,
    payload,
    {
      headers: {
        Accept: 'text/plain',
        'Content-Type': 'application/json',
      },
    },
  );

  console.log('UpdateMemberDetail response:', {
    status: response?.status,
    ok: response?.ok,
    data: response?.data,
    payload,
  });

  try {
    extractResponseData(response);
  } catch (error) {
    const responseDataText =
      typeof response?.data === 'string'
        ? response.data
        : JSON.stringify(response?.data ?? {});
    throw new Error(
      error?.message
      || `Update failed (${response?.status || 'unknown'}): ${responseDataText}`,
    );
  }

  return true;
}

export async function uploadProfilePicture({ memberId, file }) {
  const resolvedMemberId = toPositiveNumericId(memberId);
  const normalizedUri = pickString(file, ['uri']);

  if (!normalizedUri) {
    throw new Error('Profile picture is required.');
  }

  const fileFieldNames = [
    'file',
    'files',
    'profilePic',
    'profilepic',
    'photo',
    'image',
    'profilePhoto',
    'profile_photo',
    'upload',
  ];
  const memberIdFieldSets = resolvedMemberId
    ? [
        [
          ['memberId', String(resolvedMemberId)],
          ['MemberId', String(resolvedMemberId)],
          ['MemberID', String(resolvedMemberId)],
          ['id', String(resolvedMemberId)],
          ['ID', String(resolvedMemberId)],
          ['userId', String(resolvedMemberId)],
        ],
        [['memberId', String(resolvedMemberId)]],
        [['MemberId', String(resolvedMemberId)]],
        [['MemberID', String(resolvedMemberId)]],
        [['id', String(resolvedMemberId)]],
        [['ID', String(resolvedMemberId)]],
        [['userId', String(resolvedMemberId)]],
        [],
      ]
    : [[]];
  let lastError = null;

  for (const fileFieldName of fileFieldNames) {
    for (const memberIdFields of memberIdFieldSets) {
      try {
        const formData = new FormData();
        formData.append(fileFieldName, file);
        formData.append('fileName', String(file?.name || 'profile.jpg'));
        formData.append('contentType', String(file?.type || 'image/jpeg'));

        memberIdFields.forEach(([fieldName, fieldValue]) => {
          formData.append(fieldName, fieldValue);
        });

        const response = await httpService.post(
          BRAHMASHREE_API.uploadProfilePicUrl,
          formData,
          {
            headers: {
              Accept: 'application/json',
            },
          },
        );

        return extractUploadProfilePictureResponse(response);
      } catch (error) {
        lastError = error;
      }
    }
  }

  throw lastError || new Error('Unable to upload profile picture.');
}

export async function fetchMsgList() {
  const authSession = await getBrahmashreeAuthSession();
  const memberId = Number(authSession?.id || 0);

  if (!memberId) {
    return [];
  }

  try {
    const response = await httpService.post(
      BRAHMASHREE_API.msgListUrl,
      memberId,
    );
    const responseData = extractResponseData(response);
    return normalizeResponseList(responseData, normalizeMessageItem);
  } catch (error) {
    return [];
  }
}

export { BRAHMASHREE_API };
