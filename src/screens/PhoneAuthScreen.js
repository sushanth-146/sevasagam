import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  TouchableWithoutFeedback,
  Alert,
  ActivityIndicator,
  Dimensions,
  InteractionManager,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import CurvedShape from '../components/svg/CurvedShape';
import OtpLoginImage from '../assets/images/OtpLoginImage.svg';
import PrimaryButton from '../components/ui/PrimaryButton';
import { styles } from './PhoneAuthScreen.styles';
import { buttonWidth } from '../utils/responsive';
import { useAppLanguage } from '../context/AppLanguageContext';
import {
  DEFAULT_PHONE_RULES,
  FALLBACK_COUNTRIES,
  FALLBACK_DEFAULT_COUNTRY_ISO2,
  fetchCountryOptions,
} from '../config/countryApi';
import { registerMobile } from '../config/authApi';
import {
  getLastUsedLoginPhone,
  setLastUsedLoginPhone,
  setPendingOtpSession,
} from '../utils/authSession';
import { requestDevicePhoneNumberHint } from '../utils/phoneNumberHint';

const buildDisplayPhone = (isdCode, mobileNumber) => {
  const normalizedIsdCode = String(isdCode || '').trim().replace(/[^\d]/g, '');
  const normalizedMobileNumber = String(mobileNumber || '').trim().replace(/\D/g, '');

  if (!normalizedIsdCode && !normalizedMobileNumber) {
    return '';
  }

  return `+${normalizedIsdCode}${normalizedMobileNumber}`;
};

const sanitizeDigits = value => String(value || '').replace(/\D/g, '');

const INDIA_ISO2 = 'IN';
const SAFE_AREA_EDGES = ['left', 'right', 'bottom'];

const extractLocalPhoneNumber = (phoneNumber, country) => {
  const normalizedDigits = sanitizeDigits(phoneNumber);
  const dialCode = sanitizeDigits(country?.dialCode);
  const nextPhoneRules = country?.phoneRules || DEFAULT_PHONE_RULES;

  if (!normalizedDigits) {
    return '';
  }

  const localPhone = (dialCode && normalizedDigits.startsWith(dialCode))
    ? normalizedDigits.slice(dialCode.length)
    : normalizedDigits;

  if (!localPhone) {
    return '';
  }

  if (localPhone.length <= nextPhoneRules.maxLength) {
    return localPhone;
  }

  return localPhone.slice(-nextPhoneRules.maxLength);
};

const isLocalPhoneValidForCountry = (localPhone, country) => {
  const nextPhoneRules = country?.phoneRules || DEFAULT_PHONE_RULES;
  const normalizedLocalPhone = sanitizeDigits(localPhone);

  if (!normalizedLocalPhone) {
    return false;
  }

  if (
    normalizedLocalPhone.length < nextPhoneRules.minLength
    || normalizedLocalPhone.length > nextPhoneRules.maxLength
  ) {
    return false;
  }

  try {
    const regex = new RegExp(nextPhoneRules.regex || DEFAULT_PHONE_RULES.regex);
    return regex.test(normalizedLocalPhone);
  } catch (_error) {
    return normalizedLocalPhone.length >= nextPhoneRules.minLength
      && normalizedLocalPhone.length <= nextPhoneRules.maxLength;
  }
};

const resolveAutofillCountryAndPhone = (
  phoneNumber,
  countryOptions,
  preferredCountry = null,
  fallbackCountry = null,
) => {
  const preferredCandidates = [preferredCountry, fallbackCountry].filter(Boolean);

  for (const candidateCountry of preferredCandidates) {
    const localPhone = extractLocalPhoneNumber(phoneNumber, candidateCountry);
    if (isLocalPhoneValidForCountry(localPhone, candidateCountry)) {
      return {
        country: candidateCountry,
        localPhone,
      };
    }
  }

  const matchedCountry = findMatchingCountryForPhone(
    phoneNumber,
    countryOptions,
    preferredCountry || fallbackCountry,
  );

  if (!matchedCountry) {
    return {
      country: preferredCountry || fallbackCountry || null,
      localPhone: '',
    };
  }

  const matchedLocalPhone = extractLocalPhoneNumber(phoneNumber, matchedCountry);
  return {
    country: matchedCountry,
    localPhone: isLocalPhoneValidForCountry(matchedLocalPhone, matchedCountry)
      ? matchedLocalPhone
      : '',
  };
};

const findMatchingCountryForPhone = (
  phoneNumber,
  countryOptions,
  preferredCountry = null,
) => {
  const normalizedDigits = sanitizeDigits(phoneNumber);
  const matchingCountries = countryOptions
    .map(country => {
      const dialCode = sanitizeDigits(country?.dialCode);
      if (!dialCode || !normalizedDigits.startsWith(dialCode)) {
        return null;
      }

      const localPhone = extractLocalPhoneNumber(normalizedDigits, country);

      return {
        country,
        dialCode,
        localPhone,
        isValidLocalPhone: isLocalPhoneValidForCountry(localPhone, country),
      };
    })
    .filter(Boolean);

  if (!matchingCountries.length) {
    return null;
  }

  matchingCountries.sort((left, right) => {
    if (left.isValidLocalPhone !== right.isValidLocalPhone) {
      return right.isValidLocalPhone ? 1 : -1;
    }

    const leftIsPreferred = preferredCountry
      && String(left.country?.iso2 || '').toUpperCase()
        === String(preferredCountry?.iso2 || '').toUpperCase();
    const rightIsPreferred = preferredCountry
      && String(right.country?.iso2 || '').toUpperCase()
        === String(preferredCountry?.iso2 || '').toUpperCase();

    if (leftIsPreferred !== rightIsPreferred) {
      return rightIsPreferred ? 1 : -1;
    }

    const leftIsDefaultCountry = String(left.country?.iso2 || '').toUpperCase()
      === FALLBACK_DEFAULT_COUNTRY_ISO2;
    const rightIsDefaultCountry = String(right.country?.iso2 || '').toUpperCase()
      === FALLBACK_DEFAULT_COUNTRY_ISO2;

    if (leftIsDefaultCountry !== rightIsDefaultCountry) {
      return rightIsDefaultCountry ? 1 : -1;
    }

    const leftIsIndia = String(left.country?.iso2 || '').toUpperCase() === INDIA_ISO2;
    const rightIsIndia = String(right.country?.iso2 || '').toUpperCase() === INDIA_ISO2;

    if (leftIsIndia !== rightIsIndia) {
      return rightIsIndia ? 1 : -1;
    }

    const dialCodeLengthDifference = right.dialCode.length - left.dialCode.length;
    if (dialCodeLengthDifference !== 0) {
      return dialCodeLengthDifference;
    }

    return 0;
  });

  return matchingCountries[0]?.country || null;
};

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const [countries, setCountries] = useState(FALLBACK_COUNTRIES);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const phoneHintAttemptCountRef = useRef(0);
  const phoneHintInFlightRef = useRef(false);
  const topInset = Math.max(insets.top, 10);
  const contentTopPadding = Math.max(148, Dimensions.get('window').height * 0.2 + 8) + topInset;

  const navigation = useNavigation();
  const { t } = useAppLanguage();
  const defaultCountry = useMemo(
    () => countries.find(country => String(country?.iso2 || '').toUpperCase() === FALLBACK_DEFAULT_COUNTRY_ISO2) || null,
    [countries],
  );
  const activePhoneRules = useMemo(
    () => selectedCountry?.phoneRules || DEFAULT_PHONE_RULES,
    [selectedCountry],
  );

  const tryAutofillPhone = useCallback(async () => {
    if (
      Platform.OS !== 'android'
      || countriesLoading
      || !countries.length
      || phoneHintInFlightRef.current
    ) {
      return false;
    }

    phoneHintInFlightRef.current = true;
    let resolvedPhoneNumber = '';

    try {
      resolvedPhoneNumber = await requestDevicePhoneNumberHint();
    } catch (error) {
      resolvedPhoneNumber = '';
    }

    try {
      if (resolvedPhoneNumber) {
        const resolvedAutofill = resolveAutofillCountryAndPhone(
          resolvedPhoneNumber,
          countries,
          selectedCountry,
          defaultCountry,
        );
        const hintedCountry = resolvedAutofill.country;
        const localPhone = resolvedAutofill.localPhone;

        if (hintedCountry) {
          setSelectedCountry(hintedCountry);
        }

        if (localPhone) {
          await setLastUsedLoginPhone(resolvedPhoneNumber);
          setPhone(localPhone);
          setError('');
          return true;
        }
      }

      const storedPhoneNumber = await getLastUsedLoginPhone();
      if (!storedPhoneNumber) {
        return false;
      }

      const resolvedStoredAutofill = resolveAutofillCountryAndPhone(
        storedPhoneNumber,
        countries,
        selectedCountry,
        defaultCountry,
      );
      const storedCountry = resolvedStoredAutofill.country;
      const fallbackLocalPhone = resolvedStoredAutofill.localPhone;

      if (storedCountry) {
        setSelectedCountry(storedCountry);
      }

      if (!fallbackLocalPhone) {
        return false;
      }

      setPhone(fallbackLocalPhone);
      setError('');
      return true;
    } finally {
      phoneHintInFlightRef.current = false;
    }
  }, [countries, countriesLoading, defaultCountry, selectedCountry]);

  useEffect(() => {
    let mounted = true;

    const loadCountries = async () => {
      setCountriesLoading(true);
      const response = await fetchCountryOptions();

      if (!mounted) {
        return;
      }

      setCountries(response.countries);
      setSelectedCountry(response.defaultCountry || response.countries[0] || null);
      setCountriesLoading(false);
    };

    loadCountries();

    return () => {
      mounted = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (
        Platform.OS !== 'android'
        || countriesLoading
        || phone
        || !countries.length
        || phoneHintAttemptCountRef.current >= 2
      ) {
        return undefined;
      }

      let cancelled = false;
      let retryTimer = null;

      const runAttempt = delayMs => {
        const interactionTask = InteractionManager.runAfterInteractions(() => {
          retryTimer = setTimeout(() => {
            phoneHintAttemptCountRef.current += 1;
            tryAutofillPhone()
              .then(didAutofill => {
                if (
                  cancelled
                  || didAutofill
                  || phoneHintAttemptCountRef.current >= 2
                  || phone
                ) {
                  return;
                }

                runAttempt(900);
              })
              .catch(() => {
                if (cancelled || phoneHintAttemptCountRef.current >= 2 || phone) {
                  return;
                }

                runAttempt(900);
              });
          }, delayMs);
        });

        return interactionTask;
      };

      const interactionTask = runAttempt(300);

      return () => {
        cancelled = true;
        interactionTask?.cancel?.();
        if (retryTimer) {
          clearTimeout(retryTimer);
        }
      };
    }, [countries.length, countriesLoading, phone, tryAutofillPhone]),
  );

  const handlePhoneChange = value => {
    const digits = value.replace(/\D/g, '').slice(0, activePhoneRules.maxLength);
    setPhone(digits);
    setError('');
  };

  const validatePhone = () => {
    if (!selectedCountry) {
      return false;
    }

    const regex = new RegExp(activePhoneRules.regex || DEFAULT_PHONE_RULES.regex);

    if (phone.length < activePhoneRules.minLength || !regex.test(phone)) {
      setError(t('phoneAuth.invalidPhone'));
      return false;
    }

    setError('');
    return true;
  };

  const submit = async () => {
    if (!phone) {
      Alert.alert(t('common.alert'), t('phoneAuth.enterPhone'));
      return;
    }

    if (!validatePhone()) {
      Alert.alert(t('common.alert'), t('phoneAuth.invalidPhone'));
      return;
    }

    if (!selectedCountry) {
      return;
    }

    const isdCode = selectedCountry.dialCode;
    try {
      setSubmitting(true);
      const response = await registerMobile({
        isdCode,
        mobileNumber: phone,
      });
      const resolvedIsdCode = response.isdCode || isdCode;
      const resolvedMobileNumber = response.mobileNumber || phone;
      const fullPhone = buildDisplayPhone(resolvedIsdCode, resolvedMobileNumber);

      await setLastUsedLoginPhone(fullPhone);

      await setPendingOtpSession({
        ...response,
        isdCode: resolvedIsdCode,
        mobileNumber: resolvedMobileNumber,
        fullPhone,
      });

      navigation.navigate('OtpVerify', {
        phone: fullPhone,
        isdCode: resolvedIsdCode,
        mobileNumber: resolvedMobileNumber,
      });
    } catch (submitError) {
      Alert.alert(
        t('common.alert'),
        submitError?.message || t('otp.error.default'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={SAFE_AREA_EDGES}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.container, { paddingTop: contentTopPadding }]}>
            <View style={styles.topShape} pointerEvents="none">
              <CurvedShape />
            </View>

            <Text
              style={styles.languageFont}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {t('phoneAuth.title')}
            </Text>

            <Text
              style={styles.languageFontMobile}
              adjustsFontSizeToFit
              minimumFontScale={0.9}
            >
              {t('phoneAuth.subtitle')}
            </Text>

            <OtpLoginImage style={styles.otpLoginImage} pointerEvents="none" />

            <View style={styles.phoneBox}>
              <LinearGradient
                colors={['#FEF385', '#FED201']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.flagBox}
              >
                <TouchableOpacity
                  style={styles.flagContent}
                  onPress={() => setShowPicker(true)}
                  disabled={countriesLoading || countries.length === 0}
                >
                  {selectedCountry?.flagUrl ? (
                    <Image
                      source={{ uri: selectedCountry.flagUrl }}
                      style={styles.flag}
                    />
                  ) : (
                    <View style={styles.flagPlaceholder} />
                  )}
                  <Text style={styles.code}>
                    {selectedCountry ? `+${selectedCountry.dialCode}` : ''}
                  </Text>
                </TouchableOpacity>
              </LinearGradient>

              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                inputMode="numeric"
                value={phone}
                onChangeText={handlePhoneChange}
                onFocus={() => {
                  if (!phone) {
                    tryAutofillPhone().catch(() => null);
                  }
                }}
                onBlur={validatePhone}
                placeholder={
                  activePhoneRules.placeholder || t('phoneAuth.placeholder')
                }
                placeholderTextColor="#999"
                maxLength={activePhoneRules.maxLength}
                autoComplete="tel-device"
                textContentType="telephoneNumber"
              />
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <PrimaryButton
              title={t('common.continue')}
              width={buttonWidth}
              height={49}
              textSize={20}
              style={styles.buttonStyle}
              disabled={submitting}
              onPress={submit}
            />

            <Modal visible={showPicker} transparent animationType="slide">
              <TouchableWithoutFeedback onPress={() => setShowPicker(false)}>
                <View style={styles.modalOverlay}>
                  <TouchableWithoutFeedback>
                    <View style={styles.modalBox}>
                      {countriesLoading ? (
                        <View style={styles.loaderBox}>
                          <ActivityIndicator size="small" />
                        </View>
                      ) : null}
                      <FlatList
                        data={countries}
                        keyExtractor={item =>
                          `${item.iso2 || item.name}-${item.dialCode}`
                        }
                        renderItem={({ item }) => (
                          <TouchableOpacity
                            style={styles.countryRow}
                            onPress={() => {
                              setSelectedCountry(item);
                              setPhone('');
                              setError('');
                              setShowPicker(false);
                            }}
                          >
                            {item.flagUrl ? (
                              <Image
                                source={{ uri: item.flagUrl }}
                                style={styles.flagSmall}
                              />
                            ) : (
                              <View style={styles.flagSmallPlaceholder} />
                            )}
                            <Text style={styles.countryText}>
                              {item.name} (+{item.dialCode})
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
