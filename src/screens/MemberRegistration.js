import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Alert,
} from 'react-native';

import PrimaryButton from '../components/ui/PrimaryButton';
import ArrowIcon from '../assets/images/ArrowIcon.svg';

import { styles } from './MemberRegistration.styles';
import { useNavigation, useRoute } from '@react-navigation/native';
import { buttonWidth } from '../utils/responsive';
import { initDatabase, upsertMemberRegistration } from '../database/app.db';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { normalizeTitleCaseInput } from '../utils/text';
import {
  getActiveMemberPhone,
  getBrahmashreeAuthSession,
  setActiveMemberPhone,
} from '../utils/authSession';
import {
  fetchAreaOptions,
  fetchCityOptions,
  fetchDistrictOptions,
  fetchInitialStateOptions,
} from '../config/locationApi';
import { useAppLanguage } from '../context/AppLanguageContext';
import { PANGADA_LIST } from '../constants/pangada';

const PROFESSION_TYPE_LIST = ['Business', 'Job'];
const PROFESSION_OTHER_ID = '0';
const BUSINESS_LIST = ['Retail', 'Wholesale', 'Manufacturing', 'Services', PROFESSION_OTHER_ID];
const JOB_LIST = ['Government', 'Private', 'Skilled Worker', PROFESSION_OTHER_ID];
const REQUIRED_FIELDS = [
  ['fullName', values => values.fullName.trim()],
  ['pangada', values => values.pangada],
  ['state', values => values.stateVal],
  ['district', values => values.district],
  ['city', values => values.city],
  ['area', values => values.area],
  ['address', values => values.address.trim()],
  ['profession', values => values.professionType],
  ['professionType', values => values.professionValue],
];

const EMPTY_OPTIONS = [];

export default function MemberRegistration() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const safeEdges = ['left', 'right', 'bottom'];
  const topInset = Math.max(insets.top, 10);
  const { t } = useAppLanguage();

  const routePhone = String(route?.params?.phone || '').trim();
  const [phone, setPhone] = useState(routePhone);

  const [fullName, setFullName] = useState('');
  const [fullNameError, setFullNameError] = useState('');
  const [gender, setGender] = useState('Male');

  const [pangada, setPangada] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [addressHeight, setAddressHeight] = useState(70);

  const [stateVal, setStateVal] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [stateId, setStateId] = useState(0);
  const [districtId, setDistrictId] = useState(0);
  const [cityId, setCityId] = useState(0);
  const [stateOptions, setStateOptions] = useState(EMPTY_OPTIONS);
  const [districtOptions, setDistrictOptions] = useState(EMPTY_OPTIONS);
  const [cityOptions, setCityOptions] = useState(EMPTY_OPTIONS);
  const [areaOptions, setAreaOptions] = useState(EMPTY_OPTIONS);
  const [locationLoading, setLocationLoading] = useState(true);

  //  Profession/Business states
  const [professionType, setProfessionType] = useState(''); // Business / Work / Other
  const [professionValue, setProfessionValue] = useState(''); // selected value from 2nd dropdown
  const [professionOther, setProfessionOther] = useState('');
  const [professionOtherHeight, setProfessionOtherHeight] = useState(70);
  const autoAddressRef = useRef('');

  // single modal for all dropdowns
  const [picker, setPicker] = useState({ visible: false, type: null });

  const genderOptions = useMemo(() => ([
    { value: 'Male', label: t('memberRegistration.genderMale') },
    { value: 'Female', label: t('memberRegistration.genderFemale') },
    { value: 'Other', label: t('memberRegistration.genderOther') },
  ]), [t]);

  const requiredFieldLabels = useMemo(() => ({
    fullName: t('memberRegistration.memberName'),
    pangada: t('memberRegistration.pangada'),
    address: t('memberRegistration.address'),
    state: t('memberRegistration.selectState'),
    district: t('memberRegistration.selectDistrict'),
    city: t('memberRegistration.selectCity'),
    area: t('memberRegistration.selectArea'),
    profession: t('memberRegistration.professionBusiness'),
    professionType: t('memberRegistration.selectProfessionType'),
  }), [t]);

  const getProfessionLabel = useCallback(value => {
    switch (value) {
      case 'Business':
        return t('memberRegistration.professionBusinessValue');
      case 'Job':
        return t('memberRegistration.professionJobValue');
      case 'Retail':
        return t('memberRegistration.professionRetail');
      case 'Wholesale':
        return t('memberRegistration.professionWholesale');
      case 'Manufacturing':
        return t('memberRegistration.professionManufacturing');
      case 'Services':
        return t('memberRegistration.professionServices');
      case 'Government':
        return t('memberRegistration.professionGovernment');
      case 'Private':
        return t('memberRegistration.professionPrivate');
      case 'Skilled Worker':
        return t('memberRegistration.professionSkilledWorker');
      case PROFESSION_OTHER_ID:
      case 'Others':
        return t('memberRegistration.genderOther');
      default:
        return value;
    }
  }, [t]);

  const getPickerItemLabel = useCallback((type, value) => {
    if (type === 'professionType' || type === 'professionValue') {
      return getProfessionLabel(value);
    }

    if (value === 'Other' || value === 'Others') {
      return t('memberRegistration.genderOther');
    }

    return value;
  }, [getProfessionLabel, t]);

  const closePicker = () => setPicker({ visible: false, type: null });

  useEffect(() => {
    let isMounted = true;

    const loadLocations = async () => {
      setLocationLoading(true);
      const { states } = await fetchInitialStateOptions();
      if (!isMounted) {
        return;
      }
      setStateOptions(states);

      setLocationLoading(false);
    };

    loadLocations();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const resolvePhone = async () => {
      if (routePhone) {
        setPhone(routePhone);
        return;
      }

      const activeMemberPhone = String(await getActiveMemberPhone()).trim();

      if (activeMemberPhone) {
        if (isMounted) {
          setPhone(activeMemberPhone);
        }
        return;
      }

      const authSession = await getBrahmashreeAuthSession();
      const authPhone = String(
        authSession?.fullPhone
        || `${authSession?.isdCode || ''}${authSession?.mobileNumber || ''}`,
      ).trim();

      if (isMounted && authPhone) {
        setPhone(authPhone);
      }
    };

    resolvePhone().catch(() => null);

    return () => {
      isMounted = false;
    };
  }, [routePhone]);

  const fullLocation = useMemo(
    () => [area, city, district, stateVal].filter(Boolean).join(', '),
    [area, city, district, stateVal],
  );

  useEffect(() => {
    if (!fullLocation) {
      return;
    }

    setAddress(previousAddress => {
      const trimmedAddress = String(previousAddress || '').trim();
      const previousAutoAddress = autoAddressRef.current;

      if (!trimmedAddress || trimmedAddress === previousAutoAddress) {
        autoAddressRef.current = fullLocation;
        return fullLocation;
      }

      return previousAddress;
    });
  }, [fullLocation]);

  const pickerAvailability = useMemo(
    () => ({
      state: true,
      district: Boolean(stateId) && districtOptions.length > 0,
      city: Boolean(districtId) && cityOptions.length > 0,
      area: Boolean(cityId) && areaOptions.length > 0,
    }),
    [
      areaOptions.length,
      cityId,
      cityOptions.length,
      districtId,
      districtOptions.length,
      stateId,
    ],
  );

  const openPicker = type => {
    if (type !== 'state' && pickerAvailability[type] === false) {
      return;
    }

    setPicker({ visible: true, type });
  };

  const pickerData = useMemo(() => {
    switch (picker.type) {
      case 'pangada':
        return PANGADA_LIST;

      case 'state':
        return stateOptions;
      case 'district':
        return districtOptions;
      case 'city':
        return cityOptions;
      case 'area':
        return areaOptions;

      //  Profession/Business
      case 'professionType':
        return PROFESSION_TYPE_LIST;

      case 'professionValue':
        return professionType === 'Business' ? BUSINESS_LIST : JOB_LIST;

      default:
        return [];
    }
  }, [areaOptions, cityOptions, districtOptions, picker.type, professionType, stateOptions]);

  const locationPlaceholders = {
    state: locationLoading
      ? t('memberRegistration.loadingLocations')
      : (stateOptions.length
        ? t('memberRegistration.selectState')
        : t('memberRegistration.noLocationsAvailable')),
    district: stateId
      ? (districtOptions.length
        ? t('memberRegistration.selectDistrict')
        : t('memberRegistration.noDistrictAvailable'))
      : t('memberRegistration.selectStateFirst'),
    city: districtId
      ? (cityOptions.length
        ? t('memberRegistration.selectCity')
        : t('memberRegistration.noCityAvailable'))
      : t('memberRegistration.selectDistrictFirst'),
    area: cityId
      ? (areaOptions.length
        ? t('memberRegistration.selectArea')
        : t('memberRegistration.noAreaAvailable'))
      : t('memberRegistration.selectCityFirst'),
  };

  const onPick = async item => {
    if (picker.type === 'pangada') setPangada(item);

    if (picker.type === 'state') {
      setLocationLoading(true);
      setStateVal(item.label);
      setStateId(item.id);
      setDistrict('');
      setDistrictId(0);
      setCity('');
      setArea('');
      setCityId(0);
      setDistrictOptions([]);
      setCityOptions([]);
      setAreaOptions([]);

      const nextDistricts = await fetchDistrictOptions(item.id);
      setDistrictOptions(nextDistricts);
      setLocationLoading(false);
    }
    if (picker.type === 'district') {
      setLocationLoading(true);
      setDistrict(item.label);
      setDistrictId(item.id);
      setCity('');
      setArea('');
      setCityId(0);
      setCityOptions([]);
      setAreaOptions([]);

      const nextCities = await fetchCityOptions(item.id);
      setCityOptions(nextCities);
      setLocationLoading(false);
    }
    if (picker.type === 'city') {
      setLocationLoading(true);
      setCity(item.label);
      setCityId(item.id);
      setArea('');
      setAreaOptions([]);

      const nextAreas = await fetchAreaOptions(item.id);
      setAreaOptions(nextAreas);
      setLocationLoading(false);
    }
    if (picker.type === 'area') {
      setArea(item.label);
    }

    //  Profession/Business selection logic
    if (picker.type === 'professionType') {
      setProfessionType(item);
      setProfessionValue('');
      setProfessionOther('');
    }

    if (picker.type === 'professionValue') {
      setProfessionValue(item);
      if (item !== PROFESSION_OTHER_ID) setProfessionOther('');
    }

    closePicker();
  };

  const validateNameField = (value, setError) => {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      setError('');
      return true;
    }

    setError('');
    return true;
  };

  const normalizedFullName = normalizeTitleCaseInput(fullName);
  const normalizedAddress = normalizeTitleCaseInput(address);
  const normalizedProfessionOther = normalizeTitleCaseInput(professionOther);
  const isProfessionOtherRequired = professionValue === PROFESSION_OTHER_ID;
  const showOtherInput = isProfessionOtherRequired;
  const formValues = {
    fullName,
    pangada,
    address,
    stateVal,
    district,
    city,
    area,
    professionType,
    professionValue,
  };
  const missingFields = REQUIRED_FIELDS
    .filter(([_, getter]) => !getter(formValues))
    .map(([label]) => requiredFieldLabels[label]);
  const isFormComplete = missingFields.length === 0
    && (!isProfessionOtherRequired || normalizedProfessionOther.trim());

  const submit = async () => {
    if (!phone) {
      Alert.alert(t('common.alert'), t('memberRegistration.phoneMissing'));
      return;
    }

    if (!isFormComplete) {
      if (missingFields.length) {
        Alert.alert(
          t('common.alert'),
          t('memberRegistration.requiredFields', { fields: missingFields.join(', ') }),
        );
        return;
      }

      if (isProfessionOtherRequired && !normalizedProfessionOther.trim()) {
        Alert.alert(t('common.alert'), t('memberRegistration.enterProfessionDetails'));
        return;
      }

      Alert.alert(
        t('common.alert'),
        t('memberRegistration.requiredFields', { fields: '' }),
      );
      return;
    }
    const isFullNameValid = validateNameField(fullName, setFullNameError);
    if (!isFullNameValid) {
      Alert.alert(t('common.alert'), t('memberRegistration.invalidNameFields'));
      return;
    }

    try {
      await initDatabase();
      await upsertMemberRegistration({
        phone,
        fullName: normalizedFullName.trim(),
        gender,
        pangada,
        state: stateVal,
        district,
        city,
        area,
        taluk: city,
        address: normalizedAddress.trim(),
        professionType,
        professionValue,
        professionOther: normalizedProfessionOther.trim(),
        postalCode: postalCode.trim(),
        photoUri: '',
      });
      await setActiveMemberPhone(phone);

      navigation.reset({
        index: 0,
        routes: [{ name: 'Dashboard' }],
      });
    } catch (e) {
      Alert.alert(t('common.alert'), t('memberRegistration.saveError'));
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={safeEdges}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={[
              styles.container,
              { paddingTop: (Platform.OS === 'ios' ? 32 : 24) + topInset },
            ]}
          >
          <Text style={styles.title}>{t('memberRegistration.title')}</Text>

          {/* Member Name */}
          <Text style={styles.label}>{t('memberRegistration.memberName')}</Text>
          <TextInput
            style={[styles.input, styles.singleLineInput]}
            value={fullName}
            onChangeText={text => {
              setFullName(normalizeTitleCaseInput(text));
              setFullNameError('');
            }}
            onBlur={() => validateNameField(fullName, setFullNameError)}
            placeholder={t('memberRegistration.firstNamePlaceholder')}
            placeholderTextColor="#9A9A9A"
            autoCapitalize="words"
          />
          {fullNameError ? <Text style={styles.error}>{fullNameError}</Text> : null}

          {/* Gender */}
          <Text style={styles.label}>{t('memberRegistration.gender')}</Text>
          <View style={styles.genderRow}>
            {genderOptions.map(item => {
              const active = gender === item.value;
              return (
                <TouchableOpacity
                  key={item.value}
                  style={[styles.genderItem, active && styles.genderItemActive]}
                  onPress={() => setGender(item.value)}
                  activeOpacity={0.9}
                >
                  <View style={[styles.radio, active && styles.radioActive]} />
                  <Text style={[styles.genderText, active && styles.genderTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Pangada */}
          <Text style={styles.label}>{t('memberRegistration.pangada')}</Text>
          <TouchableOpacity
            style={styles.input}
            onPress={() => openPicker('pangada')}
            activeOpacity={0.9}
          >
            <Text
              style={[styles.dropdownValue, !pangada && styles.placeholderSmall]}
              numberOfLines={1}
            >
              {pangada ? getPickerItemLabel('pangada', pangada) : t('memberRegistration.selectPangada')}
            </Text>
            <ArrowIcon width={22} height={12} />
          </TouchableOpacity>

          {/* Location */}
          <Text style={styles.label}>{t('memberRegistration.location')}</Text>

          <TouchableOpacity
            style={[styles.input, !pickerAvailability.state && styles.disabledInput]}
            onPress={() => openPicker('state')}
            activeOpacity={0.9}
          >
            <Text style={[styles.dropdownValue, !stateVal && styles.placeholderSmall]} numberOfLines={1}>
              {stateVal || locationPlaceholders.state}
            </Text>
            <ArrowIcon width={22} height={12} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.input, styles.locationInputSpacing, !pickerAvailability.district && styles.disabledInput]}
            onPress={() => openPicker('district')}
            activeOpacity={0.9}
          >
            <Text style={[styles.dropdownValue, !district && styles.placeholderSmall]} numberOfLines={1}>
              {district || locationPlaceholders.district}
            </Text>
            <ArrowIcon width={22} height={12} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.input, styles.locationInputSpacing, !pickerAvailability.city && styles.disabledInput]}
            onPress={() => openPicker('city')}
            activeOpacity={0.9}
          >
            <Text style={[styles.dropdownValue, !city && styles.placeholderSmall]} numberOfLines={1}>
              {city || locationPlaceholders.city}
            </Text>
            <ArrowIcon width={22} height={12} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.input, styles.locationInputSpacing, !pickerAvailability.area && styles.disabledInput]}
            onPress={() => openPicker('area')}
            activeOpacity={0.9}
          >
            <Text style={[styles.dropdownValue, !area && styles.placeholderSmall]} numberOfLines={1}>
              {area || locationPlaceholders.area}
            </Text>
            <ArrowIcon width={22} height={12} />
          </TouchableOpacity>

          <Text style={styles.label}>{t('memberRegistration.address')}</Text>
          <TextInput
            value={address}
            onChangeText={text => setAddress(normalizeTitleCaseInput(text))}
            placeholder={fullLocation || t('memberRegistration.enterAddress')}
            placeholderTextColor="#9A9A9A"
            multiline
            autoCapitalize="words"
            onContentSizeChange={e => {
              const h = e.nativeEvent.contentSize.height;
              setAddressHeight(Math.max(70, Math.min(220, h)));
            }}
            style={[styles.addressBox, { height: addressHeight }]}
          />

          <Text style={styles.label}>{t('memberRegistration.postalCode')}</Text>
          <TextInput
            style={[styles.input, styles.singleLineInput]}
            value={postalCode}
            onChangeText={text => setPostalCode(text.replace(/[^\d]/g, '').slice(0, 10))}
            placeholder={t('memberRegistration.enterPostalCode')}
            placeholderTextColor="#9A9A9A"
            keyboardType="number-pad"
            maxLength={10}
          />

          {/*  Profession/ Business */}
          <Text style={styles.label}>{t('memberRegistration.professionBusiness')}</Text>

          {/* 1) Type selector */}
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
                ? getPickerItemLabel('professionType', professionType)
                : t('memberRegistration.selectProfessionType')}
            </Text>
            <ArrowIcon width={22} height={12} />
          </TouchableOpacity>

          {/* 2) Value selector */}
          <TouchableOpacity
            style={[styles.input, styles.topSpacingSmall, !professionType && styles.disabledInput]}
            onPress={() => {
              if (!professionType) return;
              openPicker('professionValue');
            }}
            activeOpacity={0.9}
          >
            <Text
              style={[
                styles.dropdownValue,
                !professionValue && styles.placeholderSmall,
              ]}
              numberOfLines={1}
            >
              {professionValue
                ? getPickerItemLabel('professionValue', professionValue)
                : (professionType
                  ? t('memberRegistration.selectOption')
                  : t('memberRegistration.selectProfessionTypeFirst'))}
            </Text>
            <ArrowIcon width={22} height={12} />
          </TouchableOpacity>

          {/* 3) Other input */}
          {showOtherInput && (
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
              style={[styles.addressBox, styles.topSpacingSmall, { height: professionOtherHeight }]}
            />
          )}

          {/* Register */}
          <PrimaryButton
            title={t('memberRegistration.register')}
            width={buttonWidth}
            height={56}
            textSize={26}
            style={[styles.buttonStyle, !isFormComplete && styles.buttonDisabled]}
            onPress={submit}
            disabled={!isFormComplete}
          />

          {/* Modal Picker */}
          <Modal visible={picker.visible} transparent animationType="slide">
            <TouchableWithoutFeedback onPress={closePicker}>
              <View style={styles.modalOverlay}>
                <TouchableWithoutFeedback>
                  <View style={styles.modalBox}>
                    <FlatList
                      data={pickerData}
                      keyExtractor={(item, idx) =>
                        typeof item === 'string'
                          ? `${item}-${idx}`
                          : `${item.id}-${item.label}-${idx}`
                      }
                      ItemSeparatorComponent={PickerDivider}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={styles.modalRow}
                          onPress={() => onPick(item)}
                        >
                          <Text style={styles.modalText}>
                            {getPickerItemLabel(
                              picker.type,
                              typeof item === 'string' ? item : item.label,
                            )}
                          </Text>
                        </TouchableOpacity>
                      )}
                    />
                  </View>
                </TouchableWithoutFeedback>
              </View>
            </TouchableWithoutFeedback>
          </Modal>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function PickerDivider() {
  return <View style={styles.divider} />;
}
