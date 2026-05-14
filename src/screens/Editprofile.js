import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  TouchableWithoutFeedback,
  StyleSheet,
  Pressable,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import CurvedDashboardShape from '../components/svg/CurvedDashboardShape';
import ArrowIcon from '../assets/images/ArrowIcon.svg';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { gradients } from '../theme/gradients';
import LinearGradient from 'react-native-linear-gradient';
import { getLatestMember, getMemberByPhone, initDatabase, updateMemberById } from '../database/app.db';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { normalizeTitleCaseInput, toTitleCase } from '../utils/text';
import { getActiveMemberPhone } from '../utils/authSession';
import { useAppLanguage } from '../context/AppLanguageContext';
import { fetchMemberDetail, updateMemberDetail } from '../config/brahmashreeApi';
import { getLocalFirstValue } from '../utils/memberProfile';
import {
  findSanghaById,
  findSanghaByLabel,
  getSanghaOptions,
  resolveSanghaLabel,
} from '../utils/sangha';
import {
  fetchAreaOptions,
  fetchCityOptions,
  fetchDistrictOptions,
  fetchInitialStateOptions,
} from '../config/locationApi';
import { PANGADA_LIST } from '../constants/pangada';

const SANGHA_OPTIONS = getSanghaOptions();
const EMPTY_OPTIONS = [];
const NAME_REGEX = /^[A-Za-z\s]+$/;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = Math.min(350, SCREEN_WIDTH - 32);
const isNumericLike = value => /^\d+$/.test(String(value ?? '').trim());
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
const PROFESSION_OTHER_ID = '0';
const INVALID_DISPLAY_VALUES = new Set(['', '-', '0', 'na', 'n/a', 'null', 'undefined']);

const isMeaningfulDisplayValue = value => {
  const normalizedValue = String(value ?? '').trim().toLowerCase();
  return !INVALID_DISPLAY_VALUES.has(normalizedValue);
};

const getReadableValue = (remoteValue, localValue) => {
  const normalizedRemote = String(remoteValue ?? '').trim();
  const normalizedLocal = String(localValue ?? '').trim();

  if (normalizedRemote && !isNumericLike(normalizedRemote) && isMeaningfulDisplayValue(normalizedRemote)) {
    return normalizedRemote;
  }

  if (normalizedLocal && isMeaningfulDisplayValue(normalizedLocal)) {
    return normalizedLocal;
  }

  return isMeaningfulDisplayValue(normalizedRemote) ? normalizedRemote : '';
};

const normalizeDisplayText = value => {
  const normalizedValue = String(value ?? '').trim();
  if (!isMeaningfulDisplayValue(normalizedValue)) {
    return '';
  }

  return toTitleCase(normalizedValue);
};

const normalizeSanghaText = value => {
  const resolvedValue = resolveSanghaLabel(String(value || '').trim());
  return normalizeDisplayText(resolvedValue);
};

const getGenderLabel = value => {
  const normalizedValue = String(value ?? '').trim().toLowerCase();

  if (!isMeaningfulDisplayValue(normalizedValue)) {
    return '';
  }

  if (normalizedValue === '1' || normalizedValue === 'male') {
    return 'Male';
  }

  if (normalizedValue === '2' || normalizedValue === 'female') {
    return 'Female';
  }

  if (normalizedValue === '3' || normalizedValue === 'other') {
    return 'Other';
  }

  return String(value ?? '').trim();
};

const getProfessionTypeLabel = value => {
  const normalizedValue = String(value ?? '').trim().toLowerCase();

  if (!isMeaningfulDisplayValue(normalizedValue)) {
    return '';
  }

  if (normalizedValue === '1' || normalizedValue === 'business') {
    return 'Business';
  }

  if (normalizedValue === '2' || normalizedValue === 'job') {
    return 'Job';
  }

  return String(value ?? '').trim();
};

const normalizeProfessionValue = (value, professionType) => {
  const normalizedValue = String(value ?? '').trim();

  if (!normalizedValue || !isMeaningfulDisplayValue(normalizedValue)) {
    return '';
  }

  if (normalizedValue.toLowerCase() === 'others') {
    return PROFESSION_OTHER_ID;
  }

  if (!isNumericLike(normalizedValue)) {
    return toTitleCase(normalizedValue);
  }

  const numericValue = Number(normalizedValue);
  if (!Number.isFinite(numericValue) || numericValue < 0) {
    return '';
  }

  if (numericValue === 0) {
    return professionType === 'Business' || professionType === 'Job'
      ? PROFESSION_OTHER_ID
      : '';
  }

  if (professionType === 'Business') {
    return BUSINESS_VALUE_BY_ID[numericValue] || '';
  }

  if (professionType === 'Job') {
    return JOB_VALUE_BY_ID[numericValue] || '';
  }

  return '';
};

const normalizeProfessionOther = (value, normalizedProfessionValue) => {
  const normalizedValue = normalizeTitleCaseInput(String(value || '').trim());

  if (
    !normalizedValue
    || !isMeaningfulDisplayValue(normalizedValue)
    || isNumericLike(normalizedValue)
    || ![PROFESSION_OTHER_ID, 'Others'].includes(normalizedProfessionValue)
  ) {
    return '';
  }

  return normalizedValue;
};

const resolveProfessionDraft = (rawProfessionType, rawProfessionValue, rawProfessionOther) => {
  const normalizedProfessionType = normalizeDisplayText(
    getProfessionTypeLabel(rawProfessionType),
  );
  const normalizedProfessionValue = normalizeProfessionValue(
    rawProfessionValue,
    normalizedProfessionType,
  );
  const normalizedProfessionOther = normalizeProfessionOther(
    rawProfessionOther,
    normalizedProfessionValue,
  );

  if (normalizedProfessionValue === PROFESSION_OTHER_ID && !normalizedProfessionOther) {
    return {
      professionType: normalizedProfessionType,
      professionValue: '',
      professionOther: '',
    };
  }

  return {
    professionType: normalizedProfessionType,
    professionValue: normalizedProfessionValue,
    professionOther: normalizedProfessionOther,
  };
};

export default function EditProfile() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { t } = useAppLanguage();
  const safeEdges = ['left', 'right', 'bottom'];
  const topInset = Math.max(insets.top, 10);
  const [memberRecordId, setMemberRecordId] = useState(null);

  const [fullName, setFullName] = useState('');
  const [fullNameError, setFullNameError] = useState('');
  const [gender, setGender] = useState('');

  const [pangada, setPangada] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [addressHeight, setAddressHeight] = useState(70);

  const [stateVal, setStateVal] = useState('');
  const [district, setDistrict] = useState('');
  const [taluk, setTaluk] = useState('');
  const [city, setCity] = useState('');
  const [stateId, setStateId] = useState(0);
  const [districtId, setDistrictId] = useState(0);
  const [talukId, setTalukId] = useState(0);
  const [stateOptions, setStateOptions] = useState(EMPTY_OPTIONS);
  const [districtOptions, setDistrictOptions] = useState(EMPTY_OPTIONS);
  const [talukOptions, setTalukOptions] = useState(EMPTY_OPTIONS);
  const [cityOptions, setCityOptions] = useState(EMPTY_OPTIONS);
  const [locationLoading, setLocationLoading] = useState(true);
  const [sangha, setSangha] = useState('');
  const [sanghaId, setSanghaId] = useState(0);
  const [professionType, setProfessionType] = useState('');
  const [professionValue, setProfessionValue] = useState('');
  const [professionOther, setProfessionOther] = useState('');
  const [professionOtherHeight, setProfessionOtherHeight] = useState(70);
  const [submitting, setSubmitting] = useState(false);
  const [memberMeta, setMemberMeta] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [backgroundRefreshing, setBackgroundRefreshing] = useState(false);

  const [picker, setPicker] = useState({ visible: false, type: null });
  const prefetchedProfile = route?.params?.profile || null;

  const applyProfileSnapshot = useCallback(snapshot => {
    if (!snapshot || typeof snapshot !== 'object') {
      return;
    }

    setFullName(normalizeTitleCaseInput(String(snapshot.name || snapshot.fullName || '')));
    setGender(normalizeDisplayText(snapshot.gender));
    setPangada(normalizeDisplayText(snapshot.pangada));
    setAddress(normalizeTitleCaseInput(String(snapshot.address || '')));
    setPostalCode(String(snapshot.postalCode || snapshot.pincode || '').trim());
    setStateVal(normalizeDisplayText(snapshot.state));
    setDistrict(normalizeDisplayText(snapshot.district));
    setTaluk(normalizeDisplayText(snapshot.area || snapshot.taluk));
    setCity(normalizeDisplayText(snapshot.city));
    const snapshotSangha = normalizeSanghaText(snapshot.sangha);
    const matchedSnapshotSangha = findSanghaByLabel(snapshotSangha) || findSanghaById(snapshot.sanghaId);
    const snapshotProfession = resolveProfessionDraft(
      snapshot.professionType,
      snapshot.professionValue || snapshot.profession,
      snapshot.professionOther,
    );
    setSangha(snapshotSangha);
    setSanghaId(snapshotSangha ? Number(matchedSnapshotSangha?.id || snapshot.sanghaId || 0) : 0);
    setProfessionType(snapshotProfession.professionType);
    setProfessionValue(snapshotProfession.professionValue);
    setProfessionOther(snapshotProfession.professionOther);
  }, []);

  const pickerAvailability = useMemo(() => ({
    state: true,
    district: Boolean(stateId) && (districtOptions.length > 0 || Boolean(district)),
    taluk: Boolean(districtId) && (talukOptions.length > 0 || Boolean(taluk)),
    city: Boolean(talukId) && (cityOptions.length > 0 || Boolean(city)),
  }), [
    city,
    cityOptions.length,
    district,
    districtId,
    districtOptions.length,
    stateId,
    taluk,
    talukId,
    talukOptions.length,
  ]);

  const openPicker = type => {
    if (type !== 'state' && pickerAvailability[type] === false) {
      return;
    }

    setPicker({ visible: true, type });
  };
  const closePicker = () => setPicker({ visible: false, type: null });

  const genderOptions = useMemo(() => ([
    { value: 'Male', label: t('memberRegistration.genderMale') },
    { value: 'Female', label: t('memberRegistration.genderFemale') },
    { value: 'Other', label: t('memberRegistration.genderOther') },
  ]), [t]);

  const professionTypeOptions = useMemo(() => ([
    { value: 'Business', label: t('memberRegistration.professionBusinessValue') },
    { value: 'Job', label: t('memberRegistration.professionJobValue') },
  ]), [t]);

  const businessOptions = useMemo(() => ([
    { value: 'Retail', label: t('memberRegistration.professionRetail') },
    { value: 'Wholesale', label: t('memberRegistration.professionWholesale') },
    { value: 'Manufacturing', label: t('memberRegistration.professionManufacturing') },
    { value: 'Services', label: t('memberRegistration.professionServices') },
    { value: PROFESSION_OTHER_ID, label: t('memberRegistration.genderOther') },
  ]), [t]);

  const jobOptions = useMemo(() => ([
    { value: 'Government', label: t('memberRegistration.professionGovernment') },
    { value: 'Private', label: t('memberRegistration.professionPrivate') },
    { value: 'Skilled Worker', label: t('memberRegistration.professionSkilledWorker') },
    { value: PROFESSION_OTHER_ID, label: t('memberRegistration.genderOther') },
  ]), [t]);

  const getOptionLabel = useCallback((options, value) => {
    return options.find(item => item.value === value)?.label || value;
  }, []);

  const findOptionByLabel = useCallback(
    (options, label) => options.find(item => item?.label?.toLowerCase() === String(label || '').trim().toLowerCase()),
    [],
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadStates = async () => {
        setLocationLoading(true);
        const { states } = await fetchInitialStateOptions();

        if (!active) {
          return;
        }

        setStateOptions(states);
        setLocationLoading(false);
      };

      loadStates();

      return () => {
        active = false;
      };
    }, []),
  );

  const pickerData = useMemo(() => {
    const buildFallbackOption = value =>
      value
        ? [{ id: 0, value, label: value }]
        : [];

    switch (picker.type) {
      case 'pangada':
        return PANGADA_LIST;
      case 'state':
        return stateOptions.length > 0 ? stateOptions : buildFallbackOption(stateVal);
      case 'district':
        return districtOptions.length > 0 ? districtOptions : buildFallbackOption(district);
      case 'taluk':
        return talukOptions.length > 0 ? talukOptions : buildFallbackOption(taluk);
      case 'city':
        return cityOptions.length > 0 ? cityOptions : buildFallbackOption(city);
      case 'sangha':
        return SANGHA_OPTIONS;
      case 'professionType':
        return professionTypeOptions;
      case 'professionValue':
        return professionType === 'Business' ? businessOptions : jobOptions;
      default:
        return [];
    }
  }, [
    businessOptions,
    cityOptions,
    city,
    district,
    districtOptions,
    jobOptions,
    picker.type,
    professionType,
    professionTypeOptions,
    stateOptions,
    stateVal,
    taluk,
    talukOptions,
  ]);

  const onPick = async item => {
    const nextValue = typeof item === 'object' ? item.value : item;

    if (picker.type === 'pangada') setPangada(nextValue);
    if (picker.type === 'state') {
      setLocationLoading(true);
      setStateVal(item.label);
      setStateId(item.id);
      setDistrict('');
      setTaluk('');
      setCity('');
      setDistrictId(0);
      setTalukId(0);
      setDistrictOptions([]);
      setTalukOptions([]);
      setCityOptions([]);

      const nextDistricts = await fetchDistrictOptions(item.id);
      setDistrictOptions(nextDistricts);
      setLocationLoading(false);
    }
    if (picker.type === 'district') {
      setLocationLoading(true);
      setDistrict(item.label);
      setDistrictId(item.id);
      setTaluk('');
      setCity('');
      setTalukId(0);
      setTalukOptions([]);
      setCityOptions([]);

      const nextTaluks = await fetchCityOptions(item.id);
      setTalukOptions(nextTaluks);
      setLocationLoading(false);
    }
    if (picker.type === 'taluk') {
      setLocationLoading(true);
      setTaluk(item.label);
      setTalukId(item.id);
      setCity('');
      setCityOptions([]);

      const nextCities = await fetchAreaOptions(item.id);
      setCityOptions(nextCities);
      setLocationLoading(false);
    }
    if (picker.type === 'city') {
      setCity(item.label);
    }
    if (picker.type === 'sangha') {
      setSangha(item.label);
      setSanghaId(item.id);
    }
    if (picker.type === 'professionType') {
      setProfessionType(nextValue);
      setProfessionValue('');
      setProfessionOther('');
    }
    if (picker.type === 'professionValue') {
      setProfessionValue(nextValue);
      if (nextValue !== PROFESSION_OTHER_ID) setProfessionOther('');
    }
    closePicker();
  };

  const validateNameField = (value, setError, label) => {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      setError('');
      return true;
    }

    if (!NAME_REGEX.test(trimmedValue)) {
      setError(t('editProfile.invalidFullName'));
      return false;
    }

    setError('');
    return true;
  };

  const loadMember = useCallback(async () => {
    try {
      setBackgroundRefreshing(true);
      await initDatabase();
      const activePhone = await getActiveMemberPhone();
      const localMember = activePhone
        ? await getMemberByPhone(activePhone)
        : await getLatestMember();
      const member = localMember;

      if (member) {
        const nextState = normalizeDisplayText(getReadableValue('', localMember?.state) || '');
        const nextDistrict = normalizeDisplayText(getReadableValue('', localMember?.district) || '');
        const nextTaluk = normalizeDisplayText(getReadableValue('', localMember?.taluk) || localMember?.area || '');
        const nextCity = normalizeDisplayText(getReadableValue('', localMember?.city) || '');

        setMemberRecordId(localMember?.id || member.id || null);
        setMemberMeta(currentValue => currentValue || member);
        setFullName(currentValue => currentValue || normalizeTitleCaseInput(getReadableValue('', localMember?.fullName) || ''));
        setGender(currentValue => currentValue || normalizeDisplayText(getReadableValue('', getGenderLabel(localMember?.gender)) || ''));
        setPangada(currentValue => currentValue || normalizeDisplayText(getReadableValue('', localMember?.pangada) || ''));
        setAddress(currentValue => currentValue || normalizeTitleCaseInput(getReadableValue('', localMember?.address) || ''));
        setPostalCode(currentValue => currentValue || String(localMember?.postalCode || localMember?.pincode || '').trim());
        setStateVal(currentValue => currentValue || nextState);
        setDistrict(currentValue => currentValue || nextDistrict);
        setTaluk(currentValue => currentValue || nextTaluk);
        setCity(currentValue => currentValue || nextCity);
        const localSangha = normalizeSanghaText(getReadableValue('', localMember?.sangha) || '');
        const matchedLocalSangha = findSanghaByLabel(localSangha)
          || findSanghaById(localMember?.sanghaId ?? localMember?.sangha);
        setSangha(currentValue => currentValue || localSangha);
        setSanghaId(currentValue => currentValue || (localSangha ? Number(matchedLocalSangha?.id || localMember?.sanghaId || 0) : 0));
        const normalizedLocalProfession = resolveProfessionDraft(
          localMember?.professionType,
          getReadableValue('', localMember?.professionValue || localMember?.profession) || member.professionValue || '',
          getReadableValue('', localMember?.professionOther) || '',
        );
        setProfessionType(currentValue => currentValue || normalizedLocalProfession.professionType);
        setProfessionValue(currentValue => currentValue || normalizedLocalProfession.professionValue);
        setProfessionOther(
          currentValue => currentValue || normalizedLocalProfession.professionOther,
        );
        setLocationLoading(false);
        setInitialLoading(false);
      }

      const [remoteMember, initialStatesResult] = await Promise.all([
        fetchMemberDetail().catch(() => null),
        fetchInitialStateOptions().catch(() => ({ states: [] })),
      ]);
      const mergedMember = remoteMember?.id || remoteMember?.memberId
        ? { ...(localMember || {}), ...remoteMember }
        : localMember;

      if (!mergedMember) return;

      const nextState = normalizeDisplayText(getLocalFirstValue(localMember?.state, remoteMember?.state, '') || '');
      const nextDistrict = normalizeDisplayText(getLocalFirstValue(localMember?.district, remoteMember?.district, '') || '');
      const nextTaluk = normalizeDisplayText(
        getLocalFirstValue(localMember?.taluk, remoteMember?.taluk, '')
        || getLocalFirstValue(localMember?.area, remoteMember?.area, '')
        || '',
      );
      const nextCity = normalizeDisplayText(getLocalFirstValue(localMember?.city, remoteMember?.city, '') || '');

      setMemberRecordId(localMember?.id || mergedMember.id || null);
      setMemberMeta(mergedMember);
      setFullName(normalizeTitleCaseInput(getLocalFirstValue(localMember?.fullName, remoteMember?.fullName, '') || ''));
      setGender(
        normalizeDisplayText(
          getLocalFirstValue(
            getGenderLabel(localMember?.gender),
            getGenderLabel(remoteMember?.gender || remoteMember?.genderId),
            '',
          ) || '',
        ),
      );
      setPangada(normalizeDisplayText(getLocalFirstValue(localMember?.pangada, remoteMember?.pangada, '') || ''));
      setAddress(normalizeTitleCaseInput(getLocalFirstValue(localMember?.address, remoteMember?.address, '') || ''));
      setPostalCode(
        getLocalFirstValue(localMember?.postalCode, remoteMember?.pincode, '')
        || getLocalFirstValue(localMember?.pincode, remoteMember?.pincode, '')
        || '',
      );
      setStateVal(nextState);
      setDistrict(nextDistrict);
      setTaluk(nextTaluk);
      setCity(nextCity);
      const remoteSangha = normalizeSanghaText(getLocalFirstValue(localMember?.sangha, remoteMember?.sangha, '') || '');
      const matchedRemoteSangha = findSanghaByLabel(remoteSangha)
        || findSanghaById(remoteMember?.sanghaId ?? localMember?.sanghaId ?? remoteMember?.sangha ?? localMember?.sangha);
      setSangha(remoteSangha);
      setSanghaId(remoteSangha ? Number(matchedRemoteSangha?.id || remoteMember?.sanghaId || localMember?.sanghaId || 0) : 0);
      const normalizedRemoteProfession = resolveProfessionDraft(
        getLocalFirstValue(
          getProfessionTypeLabel(localMember?.professionType),
          getProfessionTypeLabel(remoteMember?.professionType || remoteMember?.professionFlag),
          '',
        ) || '',
        getLocalFirstValue(
          localMember?.professionValue || localMember?.profession,
          remoteMember?.profession,
          '',
        ) || mergedMember.professionValue || '',
        getLocalFirstValue(localMember?.professionOther, remoteMember?.professionOther, '') || '',
      );
      setProfessionType(normalizedRemoteProfession.professionType);
      setProfessionValue(normalizedRemoteProfession.professionValue);
      setProfessionOther(normalizedRemoteProfession.professionOther);

      setLocationLoading(true);
      const nextStates = initialStatesResult?.states || [];
      setStateOptions(nextStates);

      const matchedState = findOptionByLabel(nextStates, nextState);
      if (matchedState) {
        setStateId(matchedState.id);
        const nextDistricts = await fetchDistrictOptions(matchedState.id);
        setDistrictOptions(nextDistricts);

        const matchedDistrict = findOptionByLabel(nextDistricts, nextDistrict);
        if (matchedDistrict) {
          setDistrictId(matchedDistrict.id);
          const nextTaluks = await fetchCityOptions(matchedDistrict.id);
          setTalukOptions(nextTaluks);

          const matchedTaluk = findOptionByLabel(nextTaluks, nextTaluk);
          if (matchedTaluk) {
            setTalukId(matchedTaluk.id);
            const nextCities = await fetchAreaOptions(matchedTaluk.id);
            setCityOptions(nextCities);
          } else {
            setTalukId(0);
            setCityOptions([]);
          }
        } else {
          setDistrictId(0);
          setTalukId(0);
          setDistrictOptions(nextDistricts);
          setTalukOptions([]);
          setCityOptions([]);
        }
      } else {
        setStateId(0);
        setDistrictId(0);
        setTalukId(0);
        setDistrictOptions([]);
        setTalukOptions([]);
        setCityOptions([]);
      }
      setLocationLoading(false);
    } catch (e) {
      setLocationLoading(false);
    } finally {
      setInitialLoading(false);
      setBackgroundRefreshing(false);
    }
  }, [findOptionByLabel]);

  useFocusEffect(
    useCallback(() => {
      if (prefetchedProfile) {
        applyProfileSnapshot(prefetchedProfile);
        setInitialLoading(false);
      }

      let isActive = true;
      if (isActive) {
        loadMember();
      }

      return () => {
        isActive = false;
      };
    }, [applyProfileSnapshot, loadMember, prefetchedProfile]),
  );

  const submit = async () => {
    if (submitting) {
      return;
    }

    if (!memberRecordId) {
      Alert.alert(t('common.alert'), t('editProfile.noMemberProfile'));
      return;
    }

    if (!fullName.trim()) {
      Alert.alert(t('common.alert'), t('editProfile.enterFullName'));
      return;
    }
    const isFullNameValid = validateNameField(fullName, setFullNameError, 'full name');
    if (!isFullNameValid) {
      Alert.alert(t('common.alert'), t('editProfile.invalidFullName'));
      return;
    }
    if (professionValue === PROFESSION_OTHER_ID && !professionOther.trim()) {
      Alert.alert(t('common.alert'), t('editProfile.enterProfessionDetails'));
      return;
    }

    try {
      setSubmitting(true);
      const normalizedPayload = {
        fullName: normalizeTitleCaseInput(fullName).trim(),
        gender,
        pangada,
        address: normalizeTitleCaseInput(address).trim(),
        postalCode: postalCode.trim(),
        state: stateVal,
        district,
        taluk,
        city,
        sangha,
        professionType,
        professionValue,
        professionOther: normalizeTitleCaseInput(professionOther).trim(),
      };
      const resolvedProfessionValue =
        normalizedPayload.professionValue === PROFESSION_OTHER_ID
          ? normalizedPayload.professionOther
          : normalizedPayload.professionValue;
      const resolvedArea = normalizedPayload.taluk || memberMeta?.area || '';
      const resolvedLocation = [
        resolvedArea,
        normalizedPayload.city,
        normalizedPayload.district,
        normalizedPayload.state,
      ]
        .filter(Boolean)
        .join(', ');

      await updateMemberDetail({
        id: memberMeta?.id,
        memberId: memberMeta?.memberId || memberMeta?.id,
        fullName: normalizedPayload.fullName,
        name: normalizedPayload.fullName,
        address: normalizedPayload.address,
        pincode: normalizedPayload.postalCode,
        gender: normalizedPayload.gender,
        genderId:
          normalizedPayload.gender === 'Male'
            ? 1
            : normalizedPayload.gender === 'Female'
              ? 2
              : normalizedPayload.gender === 'Other'
                ? 3
                : Number(memberMeta?.genderId || 0),
        pangada: normalizedPayload.pangada,
        subCastId:
          normalizedPayload.pangada === memberMeta?.pangada
            ? Number(memberMeta?.subCastId || 0)
            : undefined,
        state: normalizedPayload.state,
        district: normalizedPayload.district,
        city: normalizedPayload.city,
        area: resolvedArea,
        taluk: normalizedPayload.taluk,
        location: resolvedLocation,
        sangha: normalizedPayload.sangha,
        sanghaId: sanghaId || Number(memberMeta?.sanghaId || 0) || undefined,
        professionType: normalizedPayload.professionType,
        professionFlag:
          normalizedPayload.professionType === memberMeta?.professionType
            ? Number(memberMeta?.professionFlag || 0)
            : undefined,
        profession: resolvedProfessionValue,
        professionValue: resolvedProfessionValue,
        businessTypeId:
          normalizedPayload.professionValue === PROFESSION_OTHER_ID
            ? 0
            : (
              resolvedProfessionValue === memberMeta?.profession
                ? Number(memberMeta?.businessTypeId || 0)
                : undefined
            ),
        areaId: Number(memberMeta?.areaId || 0) || undefined,
        cityId: Number(memberMeta?.cityId || 0) || undefined,
        distId: Number(memberMeta?.distId || 0) || undefined,
        stateId: Number(memberMeta?.stateId || 0) || undefined,
        countryId: Number(memberMeta?.countryId || 0) || undefined,
        email: memberMeta?.email || '',
        dateOfBirth: memberMeta?.dateOfBirth || '',
        education: memberMeta?.education || '',
        educationLevelId: memberMeta?.educationLevelId || 0,
        languageId: memberMeta?.languageId || 0,
        membershipFlag: memberMeta?.membershipFlag || 0,
        url: memberMeta?.url || '',
        fbUrl: memberMeta?.fbUrl || '',
        igUrl: memberMeta?.igUrl || '',
        ytUrl: memberMeta?.ytUrl || '',
        liUrl: memberMeta?.liUrl || '',
      });

      await initDatabase();
      await updateMemberById(memberRecordId, {
        ...normalizedPayload,
        pincode: normalizedPayload.postalCode,
        area: resolvedArea,
        sangha: sanghaId || normalizedPayload.sangha,
        professionValue: normalizedPayload.professionValue,
        professionOther: normalizedPayload.professionOther,
      });
      navigation.navigate('Profile');
    } catch (e) {
      Alert.alert(t('common.alert'), e?.message || t('editProfile.updateError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={safeEdges}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: 0,
            paddingBottom: 18,
            alignItems: 'center',
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.topShape, { height: (Platform.OS === 'ios' ? 122 : 112) + topInset }]} pointerEvents="none">
            <CurvedDashboardShape width="100%" height="100%" pointerEvents="none" />
          </View>

          <View style={styles.card}>
            <View style={styles.cardInner}>
              {backgroundRefreshing && !initialLoading ? (
                <View style={styles.refreshBanner}>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text style={styles.refreshBannerText}>Loading profile...</Text>
                </View>
              ) : null}

              <Text style={styles.title}>{t('editProfile.title')}</Text>

              <Text style={styles.label}>{t('editProfile.fullName')}</Text>
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={text => {
                  setFullName(text);
                  setFullNameError('');
                }}
                onBlur={() => {
                  setFullName(normalizeTitleCaseInput(fullName));
                  validateNameField(normalizeTitleCaseInput(fullName), setFullNameError, 'full name');
                }}
                placeholder={t('editProfile.fullNamePlaceholder')}
                placeholderTextColor="#9A9A9A"
                autoCapitalize="words"
              />
              {fullNameError ? <Text style={styles.error}>{fullNameError}</Text> : null}

              <Text style={[styles.label, { marginTop: 14 }]}>{t('editProfile.gender')}</Text>
              <View style={styles.genderRow}>
                {genderOptions.map(item => {
                  const active = gender === item.value;
                  return (
                    <TouchableOpacity
                      key={item.value}
                      style={[
                        styles.genderItem,
                        active && styles.genderItemActive,
                      ]}
                      onPress={() => setGender(item.value)}
                      activeOpacity={0.9}
                    >
                      <View
                        style={[styles.radio, active && styles.radioActive]}
                      />
                      <Text
                        style={[
                          styles.genderText,
                          active && styles.genderTextActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.label, { marginTop: 14 }]}>{t('memberRegistration.pangada')}</Text>
              <TouchableOpacity
                style={styles.input}
                onPress={() => openPicker('pangada')}
                activeOpacity={0.9}
              >
                <Text
                  style={[
                    styles.dropdownValue,
                    !pangada && styles.placeholderSmall,
                  ]}
                  numberOfLines={1}
                >
                  {pangada || t('memberRegistration.selectPangada')}
                </Text>
                <ArrowIcon width={22} height={12} />
              </TouchableOpacity>

              <Text style={[styles.label, { marginTop: 14 }]}>{t('memberRegistration.address')}</Text>
              <TextInput
                value={address}
                onChangeText={text => setAddress(normalizeTitleCaseInput(text))}
                placeholder={t('memberRegistration.enterAddress')}
                placeholderTextColor="#9A9A9A"
                multiline
                autoCapitalize="words"
                onContentSizeChange={e => {
                  const h = e.nativeEvent.contentSize.height;
                  setAddressHeight(Math.max(70, Math.min(220, h)));
                }}
                style={[styles.addressBox, { height: addressHeight }]}
              />

              <Text style={[styles.label, { marginTop: 14 }]}>{t('memberRegistration.postalCode')}</Text>
              <TextInput
                style={[styles.input, styles.singleLineInput]}
                value={postalCode}
                onChangeText={text => setPostalCode(text.replace(/[^\d]/g, '').slice(0, 10))}
                placeholder={t('memberRegistration.enterPostalCode')}
                placeholderTextColor="#9A9A9A"
                keyboardType="number-pad"
                maxLength={10}
              />

              <Text style={[styles.label, { marginTop: 14 }]}>{t('memberRegistration.location')}</Text>

              <TouchableOpacity
                style={styles.input}
                onPress={() => openPicker('state')}
                activeOpacity={0.9}
              >
                <Text
                  style={[
                    styles.dropdownValue,
                    !stateVal && styles.placeholderSmall,
                  ]}
                  numberOfLines={1}
                >
                  {stateVal || t('memberRegistration.selectState')}
                </Text>
                <ArrowIcon width={22} height={12} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.input, { marginTop: 10 }, !pickerAvailability.district && styles.disabledInput]}
                onPress={() => openPicker('district')}
                activeOpacity={0.9}
              >
                <Text
                  style={[
                    styles.dropdownValue,
                    !district && styles.placeholderSmall,
                  ]}
                  numberOfLines={1}
                >
                  {district || t('memberRegistration.selectDistrict')}
                </Text>
                <ArrowIcon width={22} height={12} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.input, { marginTop: 10 }, !pickerAvailability.taluk && styles.disabledInput]}
                onPress={() => openPicker('taluk')}
                activeOpacity={0.9}
              >
                <Text
                  style={[
                    styles.dropdownValue,
                    !taluk && styles.placeholderSmall,
                  ]}
                  numberOfLines={1}
                >
                  {taluk || t('memberRegistration.selectTaluk')}
                </Text>
                <ArrowIcon width={22} height={12} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.input, { marginTop: 10 }, !pickerAvailability.city && styles.disabledInput]}
                onPress={() => openPicker('city')}
                activeOpacity={0.9}
              >
                <Text
                  style={[
                    styles.dropdownValue,
                    !city && styles.placeholderSmall,
                  ]}
                  numberOfLines={1}
                >
                  {city || t('memberRegistration.selectCityVillage')}
                </Text>
                <ArrowIcon width={22} height={12} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.input, styles.singleLineInput, { marginTop: 10 }]}
                onPress={() => openPicker('sangha')}
                activeOpacity={0.9}
              >
                <Text
                  style={[
                    styles.dropdownValue,
                    !sangha && styles.placeholderSmall,
                  ]}
                  numberOfLines={1}
                >
                  {sangha || t('memberRegistration.selectSangha')}
                </Text>
                <ArrowIcon width={22} height={12} />
              </TouchableOpacity>

              <Text style={[styles.label, { marginTop: 14 }]}>{t('editProfile.profession')}</Text>
              <TouchableOpacity
                style={styles.input}
                onPress={() => openPicker('professionType')}
                activeOpacity={0.9}
              >
                <Text
                  style={[
                    styles.dropdownValue,
                    !professionType && styles.placeholderSmall,
                  ]}
                  numberOfLines={1}
                >
                  {professionType
                    ? getOptionLabel(professionTypeOptions, professionType)
                    : t('editProfile.selectProfession')}
                </Text>
                <ArrowIcon width={22} height={12} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.input, { marginTop: 10 }]}
                onPress={() => openPicker('professionValue')}
                activeOpacity={0.9}
                disabled={!professionType}
              >
                <Text
                  style={[
                    styles.dropdownValue,
                    !professionValue && styles.placeholderSmall,
                  ]}
                  numberOfLines={1}
                >
                  {professionValue
                    ? getOptionLabel(
                        professionType === 'Business' ? businessOptions : jobOptions,
                        professionValue,
                      )
                    : (!professionType
                        ? t('editProfile.selectProfessionFirst')
                        : professionType === 'Business'
                          ? t('editProfile.selectBusinessType')
                          : t('editProfile.selectJobType'))}
                </Text>
                <ArrowIcon width={22} height={12} />
              </TouchableOpacity>

              {professionValue === PROFESSION_OTHER_ID ? (
                <TextInput
                  value={professionOther}
                  onChangeText={text => setProfessionOther(normalizeTitleCaseInput(text))}
                  placeholder={t('memberRegistration.enterProfession')}
                  placeholderTextColor="#9A9A9A"
                  multiline
                  autoCapitalize="words"
                  onContentSizeChange={e => {
                    const h = e.nativeEvent.contentSize.height;
                    setProfessionOtherHeight(Math.max(70, Math.min(220, h)));
                  }}
                  style={[styles.addressBox, { marginTop: 10, height: professionOtherHeight }]}
                />
              ) : null}

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.cancelBtn]}
                  onPress={() => navigation.navigate('Profile')}
                  activeOpacity={0.9}
                >
                  <Text style={styles.cancelText}>{t('editProfile.cancel')}</Text>
                </TouchableOpacity>

                <Pressable onPress={submit}>
                  <LinearGradient
                    colors={gradients.primary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.applyBtn}
                  >
                    <Text style={styles.applyText}>{t('common.update')}</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </View>
          </View>

          <Modal visible={picker.visible} transparent animationType="slide">
            <TouchableWithoutFeedback onPress={closePicker}>
              <View style={styles.modalOverlay}>
                <TouchableWithoutFeedback>
                  <View style={styles.modalBox}>
                    <FlatList
                      data={pickerData}
                      keyExtractor={(item, idx) => `${typeof item === 'object' ? item.value : item}-${idx}`}
                      ItemSeparatorComponent={() => (
                        <View style={styles.divider} />
                      )}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={styles.modalRow}
                          onPress={() => onPick(item)}
                        >
                          <Text style={styles.modalText}>
                            {typeof item === 'object' ? item.label : item}
                          </Text>
                        </TouchableOpacity>
                      )}
                    />
                  </View>
                </TouchableWithoutFeedback>
              </View>
            </TouchableWithoutFeedback>
          </Modal>
        </ScrollView>

        {initialLoading ? (
          <View style={styles.loaderOverlay}>
            <View style={styles.loaderCard}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loaderText}>Loading edit profile...</Text>
            </View>
          </View>
        ) : null}

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const BORDER = '#FFB916';
const FILL = '#FFFFFF';
const SHADOW = '#E7D4A7';
const INPUT_TEXT = '#73757A';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 10,
    paddingBottom: 14,
  },

  topShape: {
    width: '100%',
    height: Platform.OS === 'ios' ? 122 : 112,
    marginBottom: 4,
  },

  card: {
    marginTop: 0,
    marginHorizontal: 18,
    borderWidth: 1,
    borderColor: '#D6C096',
    borderRadius: 12,
    width: '100%',
    maxWidth: CARD_WIDTH,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
    overflow: 'hidden',
  },

  cardInner: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  applyBtn: {
    width: 104,
    height: 42,
    borderWidth: 2,
    borderColor: '#CC7604',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
    justifyContent: 'center',
  },

  applyText: {
    color: '#232D34',
    fontFamily: fonts.semiBold,
    textAlign: 'center',
    fontSize: 16,
  },
  title: {
    marginTop: 2,
    marginBottom: 8,
    textAlign: 'center',
    fontSize: 22,
    fontFamily: fonts.bold,
    color: colors.textPrimary,
  },

  label: {
    marginTop: 8,
    fontSize: 14,
    fontFamily: fonts.bold,
    color: colors.textPrimary,
  },

  input: {
    marginTop: 6,
    height: 40,
    width: '100%',
    alignSelf: 'center',

    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D6C096',
    backgroundColor: FILL,

    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 1,
  },

  dropdownValue: {
    flex: 1,
    paddingRight: 10,
    fontSize: 14,
    fontFamily: fonts.medium,
    color: INPUT_TEXT,
  },

  placeholderSmall: {
    color: '#9A9A9A',
  },

  error: {
    color: 'red',
    marginTop: 6,
    textAlign: 'left',
    width: '100%',
  },

  addressBox: {
    marginTop: 6,
    width: '100%',
    alignSelf: 'center',

    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D6C096',
    backgroundColor: FILL,

    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,

    fontSize: 14,
    fontFamily: fonts.medium,
    color: INPUT_TEXT,
    textAlignVertical: 'top',

    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 1,
  },

  genderRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },

  genderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 26,
    paddingHorizontal: 8,
    borderRadius: 18,
  },

  genderItemActive: {
    backgroundColor: '#FFF1BF',
    borderWidth: 1,
    borderColor: '#D6C096',
  },

  radio: {
    width: 11,
    height: 11,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#BDBDBD',
    marginRight: 7,
  },

  radioActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },

  genderText: {
    fontSize: 12,
    fontFamily: fonts.medium,
    color: colors.textPrimary,
  },

  genderTextActive: {
    fontFamily: fonts.semiBold,
    color: colors.textPrimary,
  },

  buttonRow: {
    marginTop: 12,
    marginBottom: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },

  actionBtn: {
    minWidth: 104,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  cancelBtn: {
    backgroundColor: '#FD0000',
    borderColor: '#C93D3D',
  },

  updateBtn: {
    backgroundColor: '#FDB515',
    borderColor: '#C98600',
  },

  cancelText: {
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: '#FFFFFF',
  },

  updateText: {
    fontSize: 12,
    fontFamily: fonts.bold,
    color: '#3E3C3C',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },

  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(248, 241, 230, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  loaderCard: {
    minWidth: 200,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D6C096',
    paddingHorizontal: 22,
    paddingVertical: 20,
    alignItems: 'center',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 6,
  },

  loaderText: {
    marginTop: 10,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textPrimary,
  },

  refreshBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 8,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFF7DB',
    borderWidth: 1,
    borderColor: '#E9D39C',
  },

  refreshBannerText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: '#7A5A00',
  },

  modalBox: {
    maxHeight: Math.min(420, SCREEN_HEIGHT * 0.65),
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    borderColor: '#D6C096',
    overflow: 'hidden',
  },

  modalRow: {
    paddingVertical: 16,
    paddingHorizontal: 18,
  },

  modalText: {
    fontSize: 16,
    fontFamily: fonts.medium,
    color: colors.textPrimary,
  },

  divider: {
    height: 1,
    backgroundColor: '#F0E0C6',
  },

  disabledInput: {
    opacity: 0.55,
  },

  singleLineInput: {
    justifyContent: 'center',
  },
});
