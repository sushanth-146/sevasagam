import SQLite from 'react-native-sqlite-storage';
import { getMembershipLabel, normalizeMembershipFlag } from '../utils/membership';

SQLite.enablePromise(true);

const DB_NAME = 'app.db';
const DB_SCHEMA_VERSION = 6;
const MEMBER_TABLE = 'MstMember';
const APP_STATE_TABLE = 'AppState';

const GENDER_BY_ID = {
  1: 'Male',
  2: 'Female',
  3: 'Other',
};

const GENDER_TO_ID = {
  male: 1,
  female: 2,
  other: 3,
};

const PROFESSION_FLAG_BY_VALUE = {
  business: 1,
  job: 2,
};

const PROFESSION_VALUE_BY_FLAG = {
  1: 'Business',
  2: 'Job',
};

const KNOWN_PROFESSION_VALUES = new Set([
  'Retail',
  'Wholesale',
  'Manufacturing',
  'Services',
  'Government',
  'Private',
  'Skilled Worker',
  'Others',
]);

const BUSINESS_VALUE_BY_ID = {
  1: 'Retail',
  2: 'Wholesale',
  3: 'Manufacturing',
  4: 'Services',
  5: 'Others',
};

const JOB_VALUE_BY_ID = {
  1: 'Government',
  2: 'Private',
  3: 'Skilled Worker',
  4: 'Others',
};

const PROFESSION_OTHER_ID = 0;

let dbInstance = null;

async function getDb() {
  if (dbInstance) return dbInstance;

  dbInstance = await SQLite.openDatabase({
    name: DB_NAME,
    location: 'default',
  });

  return dbInstance;
}

async function executeSql(sql, params = []) {
  const db = await getDb();
  const [result] = await db.executeSql(sql, params);
  return result;
}

function parsePhoneParts(phone) {
  const normalized = String(phone || '').trim().replace(/\s+/g, '');

  if (!normalized) {
    return {
      fullPhone: '',
      mobileNumber: '',
      isdCode: '',
    };
  }

  const match = normalized.match(/^(\+?\d+)(\d{10})$/);
  if (!match) {
    return {
      fullPhone: normalized,
      mobileNumber: normalized,
      isdCode: '',
    };
  }

  return {
    fullPhone: normalized,
    isdCode: match[1].replace(/^\+/, ''),
    mobileNumber: match[2],
  };
}

function buildLocation(state, district, city, area) {
  return [area, city, district, state]
    .map(value => String(value || '').trim())
    .filter(Boolean)
    .join(', ');
}

function parseLocation(location) {
  const parts = String(location || '')
    .split(',')
    .map(part => part.trim())
    .filter(Boolean);

  return {
    area: parts[0] || '',
    city: parts[1] || '',
    district: parts[2] || '',
    state: parts[3] || '',
  };
}

function toGenderId(gender) {
  if (gender == null || gender === '') return null;

  if (typeof gender === 'number') {
    return gender;
  }

  const normalized = String(gender).trim().toLowerCase();
  return GENDER_TO_ID[normalized] || gender;
}

function fromGenderValue(genderValue) {
  if (genderValue == null || genderValue === '') return '';

  if (typeof genderValue === 'number') {
    return GENDER_BY_ID[genderValue] || String(genderValue);
  }

  const numericValue = Number(genderValue);
  if (!Number.isNaN(numericValue) && String(numericValue) === String(genderValue)) {
    return GENDER_BY_ID[numericValue] || String(genderValue);
  }

  return String(genderValue);
}

function toProfessionFlag(professionType) {
  if (!professionType) return null;

  if (typeof professionType === 'number') {
    return professionType;
  }

  const normalized = String(professionType).trim().toLowerCase();
  return PROFESSION_FLAG_BY_VALUE[normalized] || professionType;
}

function fromProfessionFlag(flag) {
  if (flag == null || flag === '') return '';

  if (typeof flag === 'number') {
    return PROFESSION_VALUE_BY_FLAG[flag] || String(flag);
  }

  const numericValue = Number(flag);
  if (!Number.isNaN(numericValue) && String(numericValue) === String(flag)) {
    return PROFESSION_VALUE_BY_FLAG[numericValue] || String(flag);
  }

  return String(flag);
}

function toStoredProfessionValue(professionValue, professionOther) {
  const normalizedProfessionOther = String(professionOther || '').trim();
  const normalizedProfessionValue = String(professionValue || '').trim();

  if (
    (normalizedProfessionValue === 'Others' || normalizedProfessionValue === String(PROFESSION_OTHER_ID))
    && normalizedProfessionOther
  ) {
    return normalizedProfessionOther;
  }

  return normalizedProfessionValue;
}

function getProfessionOther(storedProfessionValue) {
  const value = String(storedProfessionValue || '').trim();
  if (!value) return '';
  if (/^\d+$/.test(value)) return '';
  return KNOWN_PROFESSION_VALUES.has(value) ? '' : value;
}

function resolveStoredProfessionValue(storedProfessionValue, professionType) {
  const rawValue = String(storedProfessionValue || '').trim();

  if (!rawValue) {
    return '';
  }

  if (!/^\d+$/.test(rawValue)) {
    return rawValue;
  }

  const numericValue = Number(rawValue);
  if (!Number.isFinite(numericValue) || numericValue < 0) {
    return '';
  }

  if (numericValue === PROFESSION_OTHER_ID) {
    return 'Others';
  }

  if (professionType === 'Business') {
    return BUSINESS_VALUE_BY_ID[numericValue] || '';
  }

  if (professionType === 'Job') {
    return JOB_VALUE_BY_ID[numericValue] || '';
  }

  return '';
}

function hasMeaningfulMemberProfile(member) {
  if (!member || typeof member !== 'object') {
    return false;
  }

  const meaningfulFields = [
    member.fullName,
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
    member.membershipFlag,
    member.photoUri,
  ];

  return meaningfulFields.some(value => String(value ?? '').trim());
}

function isGuestLikeName(value) {
  const normalizedValue = String(value || '').trim().toLowerCase();
  return normalizedValue === 'guest member'
    || normalizedValue === 'guest'
    || normalizedValue === 'new member';
}

function pickPreferredMemberValue(incomingValue, existingValue, options = {}) {
  const normalizedIncomingValue = String(incomingValue ?? '').trim();
  const normalizedExistingValue = String(existingValue ?? '').trim();

  if (options.ignoreGuestName && isGuestLikeName(normalizedIncomingValue)) {
    return normalizedExistingValue;
  }

  if (normalizedIncomingValue) {
    return normalizedIncomingValue;
  }

  return normalizedExistingValue;
}

function mapMember(row) {
  if (!row) return null;

  const locationParts = parseLocation(row.Location);
  const gender = fromGenderValue(row.GenderId);
  const professionType = fromProfessionFlag(row.ProfessionFlag);
  const storedProfessionValue = resolveStoredProfessionValue(row.BusinessTypeId, professionType);
  const professionOther = getProfessionOther(storedProfessionValue);

  return {
    id: row.Id,
    memberId: row.Id ? String(row.Id) : '',
    phone: row.ISDCode ? `${row.ISDCode}${row.MobileNumber || ''}` : (row.MobileNumber || ''),
    fullName: String(row.Name || '').trim(),
    gender,
    pangada: row.SubCastId || '',
    address: row.Address || '',
    postalCode: String(row.PINCode || '').trim(),
    pincode: String(row.PINCode || '').trim(),
    state: locationParts.state,
    district: locationParts.district,
    city: locationParts.city,
    area: locationParts.area,
    taluk: locationParts.area,
    sangha: row.SanghaId || '',
    professionType,
    professionValue: professionOther ? String(PROFESSION_OTHER_ID) : storedProfessionValue,
    professionOther,
    membershipFlag: normalizeMembershipFlag(row.MembershipFlag),
    membershipType: getMembershipLabel(row.MembershipFlag),
    photoUri: String(row.PhotoUri || row.photoUri || '').trim(),
    profession: professionOther || storedProfessionValue || '',
    location: row.Location || '',
    createdAt: null,
    updatedAt: null,
  };
}

async function tableExists(tableName) {
  const result = await executeSql(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1;",
    [tableName],
  );

  return result.rows.length > 0;
}

async function createMembersTable() {
  await executeSql(
    `CREATE TABLE IF NOT EXISTS "${MEMBER_TABLE}" (
      "Id" INTEGER PRIMARY KEY AUTOINCREMENT,
      "Name" TEXT,
      "Address" TEXT,
      "Location" TEXT,
      "PINCode" TEXT,
      "CityId" INTEGER,
      "SanghaId" INTEGER,
      "ProfessionFlag" SMALLINT,
      "BusinessTypeId" INTEGER,
      "DateOfBirth" TEXT,
      "MobileNumber" TEXT NOT NULL UNIQUE,
      "ISDCode" TEXT,
      "EmailId" INTEGER,
      "SubCastId" INTEGER,
      "Url" TEXT,
      "FBUrl" TEXT,
      "IGUrl" TEXT,
      "YTUrl" TEXT,
      "LIUrl" TEXT,
      "GenderId" SMALLINT,
      "LanguageId" INTEGER,
      "PhotoUri" TEXT,
      "ImageExt" TEXT,
      "EducationLevelId" INTEGER,
      "Education" TEXT,
      "MembershipFlag" SMALLINT
    );`,
  );
}

async function createAppStateTable() {
  await executeSql(
    `CREATE TABLE IF NOT EXISTS "${APP_STATE_TABLE}" (
      "Key" TEXT PRIMARY KEY,
      "Value" TEXT
    );`,
  );
}

async function getTableColumns(tableName) {
  const result = await executeSql(`PRAGMA table_info("${tableName}");`);
  const columns = [];

  for (let index = 0; index < result.rows.length; index += 1) {
    columns.push(result.rows.item(index)?.name);
  }

  return columns;
}

async function ensureColumnExists(tableName, columnName, columnDefinition) {
  const columns = await getTableColumns(tableName);

  if (!columns.includes(columnName)) {
    await executeSql(
      `ALTER TABLE "${tableName}" ADD COLUMN "${columnName}" ${columnDefinition};`,
    );
  }
}

async function ensureMstMemberSchema() {
  await createMembersTable();
  await createAppStateTable();

  const requiredColumns = [
    ['Name', 'TEXT'],
    ['Address', 'TEXT'],
    ['Location', 'TEXT'],
    ['PINCode', 'TEXT'],
    ['CityId', 'INTEGER'],
    ['SanghaId', 'INTEGER'],
    ['ProfessionFlag', 'SMALLINT'],
    ['BusinessTypeId', 'INTEGER'],
    ['DateOfBirth', 'TEXT'],
    ['MobileNumber', 'TEXT'],
    ['ISDCode', 'TEXT'],
    ['EmailId', 'INTEGER'],
    ['SubCastId', 'INTEGER'],
    ['Url', 'TEXT'],
    ['FBUrl', 'TEXT'],
    ['IGUrl', 'TEXT'],
    ['YTUrl', 'TEXT'],
    ['LIUrl', 'TEXT'],
    ['GenderId', 'SMALLINT'],
    ['LanguageId', 'INTEGER'],
    ['PhotoUri', 'TEXT'],
    ['ImageExt', 'TEXT'],
    ['EducationLevelId', 'INTEGER'],
    ['Education', 'TEXT'],
    ['MembershipFlag', 'SMALLINT'],
  ];

  for (const [columnName, columnDefinition] of requiredColumns) {
    await ensureColumnExists(MEMBER_TABLE, columnName, columnDefinition);
  }
}

async function migrateLegacyMembersTable() {
  const legacyExists = await tableExists('members');
  if (!legacyExists) return;

  await createMembersTable();

  const mstMemberCount = await executeSql(`SELECT COUNT(*) AS count FROM "${MEMBER_TABLE}";`);
  const hasRows = mstMemberCount.rows.item(0)?.count > 0;

  if (!hasRows) {
    const legacyColumns = await getTableColumns('members');
    const hasFullName = legacyColumns.includes('full_name');
    const hasFirstName = legacyColumns.includes('first_name');
    const hasSurname = legacyColumns.includes('surname');

    let nameExpression = "''";
    if (hasFullName) {
      nameExpression = "COALESCE(full_name, '')";
    } else if (hasFirstName || hasSurname) {
      nameExpression = `TRIM(
        COALESCE(first_name, '')
        || CASE
          WHEN COALESCE(first_name, '') != '' AND COALESCE(surname, '') != '' THEN ' '
          ELSE ''
        END
        || COALESCE(surname, '')
      )`;
    }

    await executeSql(
      `INSERT INTO "${MEMBER_TABLE}" (
        "Id",
        "Name",
        "Address",
        "Location",
        "CityId",
        "SanghaId",
        "ProfessionFlag",
        "BusinessTypeId",
        "MobileNumber",
        "ISDCode",
        "SubCastId",
        "GenderId",
        "ImageExt",
        "MembershipFlag"
      )
      SELECT
        id,
        ${nameExpression},
        COALESCE(address, ''),
        TRIM(
          COALESCE(city, '')
          || CASE WHEN COALESCE(city, '') != '' AND COALESCE(taluk, '') != '' THEN ', ' ELSE '' END
          || COALESCE(taluk, '')
          || CASE WHEN (COALESCE(city, '') != '' OR COALESCE(taluk, '') != '') AND COALESCE(district, '') != '' THEN ', ' ELSE '' END
          || COALESCE(district, '')
          || CASE WHEN (COALESCE(city, '') != '' OR COALESCE(taluk, '') != '' OR COALESCE(district, '') != '') AND COALESCE(state, '') != '' THEN ', ' ELSE '' END
          || COALESCE(state, '')
        ),
        COALESCE(city, NULL),
        COALESCE(sangha, NULL),
        CASE
          WHEN LOWER(COALESCE(profession_type, '')) = 'business' THEN 1
          WHEN LOWER(COALESCE(profession_type, '')) = 'job' THEN 2
          ELSE COALESCE(profession_type, NULL)
        END,
        CASE
          WHEN COALESCE(profession_other, '') != '' THEN profession_other
          ELSE COALESCE(profession_value, NULL)
        END,
        CASE
          WHEN phone LIKE '+%' AND LENGTH(phone) > 10 THEN SUBSTR(phone, LENGTH(phone) - 9, 10)
          ELSE phone
        END,
        CASE
          WHEN phone LIKE '+%' AND LENGTH(phone) > 10 THEN SUBSTR(phone, 1, LENGTH(phone) - 10)
          ELSE ''
        END,
        COALESCE(pangada, NULL),
        CASE
          WHEN LOWER(COALESCE(gender, '')) = 'male' THEN 1
          WHEN LOWER(COALESCE(gender, '')) = 'female' THEN 2
          WHEN LOWER(COALESCE(gender, '')) = 'other' THEN 3
          ELSE COALESCE(gender, NULL)
        END,
        CASE
          WHEN COALESCE(photo_uri, '') = '' THEN ''
          WHEN INSTR(photo_uri, '.') = 0 THEN ''
          ELSE SUBSTR(photo_uri, INSTR(photo_uri, '.') + 1)
        END,
        1
      FROM "members";`,
    );
  }

  await executeSql('DROP TABLE "members";');
}

export async function initDatabase() {
  await ensureMstMemberSchema();

  const versionResult = await executeSql('PRAGMA user_version;');
  const currentVersion = versionResult.rows.item(0)?.user_version || 0;

  if (currentVersion < DB_SCHEMA_VERSION) {
    await migrateLegacyMembersTable();
    await ensureMstMemberSchema();
    await executeSql(`PRAGMA user_version = ${DB_SCHEMA_VERSION};`);
  }
}

export async function setAppStateValue(key, value) {
  const normalizedKey = String(key || '').trim();
  if (!normalizedKey) return;

  await createAppStateTable();
  await executeSql(
    `INSERT INTO "${APP_STATE_TABLE}" ("Key", "Value")
     VALUES (?, ?)
     ON CONFLICT("Key") DO UPDATE SET "Value" = excluded."Value";`,
    [normalizedKey, value == null ? '' : String(value)],
  );
}

export async function getAppStateValue(key) {
  const normalizedKey = String(key || '').trim();
  if (!normalizedKey) return '';

  await createAppStateTable();
  const result = await executeSql(
    `SELECT "Value" FROM "${APP_STATE_TABLE}" WHERE "Key" = ? LIMIT 1;`,
    [normalizedKey],
  );

  if (!result.rows.length) {
    return '';
  }

  return String(result.rows.item(0)?.Value || '');
}

export async function removeAppStateValues(keys = []) {
  const normalizedKeys = keys
    .map(item => String(item || '').trim())
    .filter(Boolean);

  if (!normalizedKeys.length) return;

  await createAppStateTable();
  const placeholders = normalizedKeys.map(() => '?').join(', ');
  await executeSql(
    `DELETE FROM "${APP_STATE_TABLE}" WHERE "Key" IN (${placeholders});`,
    normalizedKeys,
  );
}

export async function getMemberByPhone(phone) {
  const phoneParts = parsePhoneParts(phone);
  if (!phoneParts.mobileNumber && !phoneParts.fullPhone) return null;

  const result = await executeSql(
    `SELECT * FROM "${MEMBER_TABLE}"
     WHERE "MobileNumber" = ?
        OR "MobileNumber" = ?
        OR ("MobileNumber" = ? AND "ISDCode" = ?)
     LIMIT 1;`,
    [
      phoneParts.mobileNumber,
      phoneParts.fullPhone,
      phoneParts.mobileNumber,
      phoneParts.isdCode,
    ],
  );

  if (!result.rows.length) return null;
  return mapMember(result.rows.item(0));
}

export async function getLatestMember() {
  const result = await executeSql(
    `SELECT * FROM "${MEMBER_TABLE}" ORDER BY "Id" DESC LIMIT 1;`,
  );

  if (!result.rows.length) return null;
  return mapMember(result.rows.item(0));
}

export async function getAllMembers() {
  const result = await executeSql(
    `SELECT * FROM "${MEMBER_TABLE}" ORDER BY "BusinessTypeId" ASC, "Name" ASC, "Id" DESC;`,
  );

  const members = [];
  for (let index = 0; index < result.rows.length; index += 1) {
    members.push(mapMember(result.rows.item(index)));
  }

  return members.filter(Boolean);
}

export async function upsertMemberRegistration(member) {
  const phoneParts = parsePhoneParts(member.phone);
  const location = buildLocation(
    member.state,
    member.district,
    member.city || member.taluk,
    member.area,
  );
  const professionValue = toStoredProfessionValue(
    member.professionValue,
    member.professionOther,
  );

  await executeSql(
    `INSERT INTO "${MEMBER_TABLE}" (
      "Name",
      "Address",
      "Location",
      "PINCode",
      "CityId",
      "SanghaId",
      "ProfessionFlag",
      "BusinessTypeId",
      "MobileNumber",
      "ISDCode",
      "SubCastId",
      "GenderId",
      "PhotoUri",
      "ImageExt",
      "MembershipFlag"
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT("MobileNumber") DO UPDATE SET
      "Name" = excluded."Name",
      "Address" = excluded."Address",
      "Location" = excluded."Location",
      "PINCode" = excluded."PINCode",
      "CityId" = excluded."CityId",
      "SanghaId" = excluded."SanghaId",
      "ProfessionFlag" = excluded."ProfessionFlag",
      "BusinessTypeId" = excluded."BusinessTypeId",
      "ISDCode" = excluded."ISDCode",
      "SubCastId" = excluded."SubCastId",
      "GenderId" = excluded."GenderId",
      "PhotoUri" = excluded."PhotoUri",
      "ImageExt" = excluded."ImageExt",
      "MembershipFlag" = excluded."MembershipFlag";`,
    [
      member.fullName || '',
      member.address || '',
      location,
      member.postalCode || member.pincode || '',
      member.city || member.taluk || '',
      member.sangha || '',
      toProfessionFlag(member.professionType),
      professionValue,
      phoneParts.mobileNumber || phoneParts.fullPhone,
      phoneParts.isdCode || '',
      member.pangada || '',
      toGenderId(member.gender),
      member.photoUri || '',
      '',
      normalizeMembershipFlag(member.membershipFlag),
    ],
  );

  return getMemberByPhone(member.phone);
}

export async function upsertRemoteMemberDetail(member, fallback = {}) {
  if (!member || typeof member !== 'object' || !hasMeaningfulMemberProfile(member)) {
    return null;
  }

  const fallbackIsdCode = String(fallback?.isdCode || '').trim().replace(/[^\d]/g, '');
  const fallbackMobileNumber = String(fallback?.mobileNumber || '').trim().replace(/\D/g, '');
  const fallbackPhone = String(fallback?.phone || '').trim();
  const resolvedPhone = String(
    member.phone
      || (fallbackIsdCode && fallbackMobileNumber
        ? `${fallbackIsdCode}${fallbackMobileNumber}`
        : fallbackPhone),
  ).trim();

  if (!resolvedPhone) {
    return null;
  }

  const existingMember = await getMemberByPhone(resolvedPhone);

  const locationParts = parseLocation(member.location);
  const resolvedTaluk = String(member.taluk || locationParts.area || '').trim();
  const resolvedArea = String(member.area || resolvedTaluk || '').trim();
  const resolvedCity = String(member.city || locationParts.city || '').trim();
  const resolvedDistrict = String(member.district || locationParts.district || '').trim();
  const resolvedState = String(member.state || locationParts.state || '').trim();

  return upsertMemberRegistration({
    phone: resolvedPhone,
    fullName: pickPreferredMemberValue(
      member.fullName,
      existingMember?.fullName,
      { ignoreGuestName: true },
    ),
    gender: pickPreferredMemberValue(member.gender, existingMember?.gender),
    pangada: pickPreferredMemberValue(member.pangada, existingMember?.pangada),
    address: pickPreferredMemberValue(member.address, existingMember?.address),
    postalCode: pickPreferredMemberValue(
      member.postalCode || member.pincode,
      existingMember?.postalCode || existingMember?.pincode,
    ),
    state: pickPreferredMemberValue(resolvedState, existingMember?.state),
    district: pickPreferredMemberValue(resolvedDistrict, existingMember?.district),
    city: pickPreferredMemberValue(resolvedCity, existingMember?.city),
    area: pickPreferredMemberValue(resolvedArea, existingMember?.area),
    taluk: pickPreferredMemberValue(resolvedTaluk, existingMember?.taluk),
    sangha: pickPreferredMemberValue(member.sangha, existingMember?.sangha),
    professionType: pickPreferredMemberValue(
      member.professionType || member.professionFlag,
      existingMember?.professionType,
    ),
    professionValue: pickPreferredMemberValue(
      String(member.professionValue || member.businessTypeId || member.profession || '').trim(),
      existingMember?.professionValue || existingMember?.profession,
    ),
    professionOther: pickPreferredMemberValue(
      String(member.professionOther || '').trim(),
      existingMember?.professionOther,
    ),
    membershipFlag: Object.prototype.hasOwnProperty.call(member, 'membershipFlag')
      ? normalizeMembershipFlag(member.membershipFlag)
      : existingMember?.membershipFlag,
    photoUri: pickPreferredMemberValue(member.photoUri, existingMember?.photoUri),
  });
}

export async function updateMemberById(id, updates) {
  if (!id) return null;

  const nextLocation = Object.prototype.hasOwnProperty.call(updates, 'state')
    || Object.prototype.hasOwnProperty.call(updates, 'district')
    || Object.prototype.hasOwnProperty.call(updates, 'city')
    || Object.prototype.hasOwnProperty.call(updates, 'area')
    || Object.prototype.hasOwnProperty.call(updates, 'taluk')
    ? buildLocation(
      updates.state,
      updates.district,
      updates.city ?? updates.taluk,
      updates.area,
    )
    : null;

  const nextProfessionValue = Object.prototype.hasOwnProperty.call(updates, 'professionValue')
    || Object.prototype.hasOwnProperty.call(updates, 'professionOther')
    ? toStoredProfessionValue(updates.professionValue, updates.professionOther)
    : null;

  await executeSql(
    `UPDATE "${MEMBER_TABLE}" SET
      "Name" = COALESCE(?, "Name"),
      "Address" = COALESCE(?, "Address"),
      "Location" = COALESCE(?, "Location"),
      "PINCode" = COALESCE(?, "PINCode"),
      "CityId" = COALESCE(?, "CityId"),
      "SanghaId" = COALESCE(?, "SanghaId"),
      "ProfessionFlag" = COALESCE(?, "ProfessionFlag"),
      "BusinessTypeId" = COALESCE(?, "BusinessTypeId"),
      "SubCastId" = COALESCE(?, "SubCastId"),
      "GenderId" = COALESCE(?, "GenderId"),
      "MembershipFlag" = COALESCE(?, "MembershipFlag"),
      "PhotoUri" = COALESCE(?, "PhotoUri"),
      "ImageExt" = COALESCE(?, "ImageExt")
    WHERE "Id" = ?;`,
    [
      updates.fullName ?? null,
      updates.address ?? null,
      nextLocation,
      updates.postalCode ?? updates.pincode ?? null,
      updates.city ?? null,
      updates.sangha ?? null,
      updates.professionType != null ? toProfessionFlag(updates.professionType) : null,
      nextProfessionValue,
      updates.pangada ?? null,
      updates.gender != null ? toGenderId(updates.gender) : null,
      Object.prototype.hasOwnProperty.call(updates, 'membershipFlag')
        ? normalizeMembershipFlag(updates.membershipFlag)
        : null,
      updates.photoUri ?? null,
      null,
      id,
    ],
  );

  const result = await executeSql(
    `SELECT * FROM "${MEMBER_TABLE}" WHERE "Id" = ? LIMIT 1;`,
    [id],
  );

  if (!result.rows.length) return null;
  return mapMember(result.rows.item(0));
}
