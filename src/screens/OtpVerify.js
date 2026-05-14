import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  View,
  Text,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Pressable,
  Alert,
  Keyboard,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  addSmsListener,
  extractOtp,
  requestPhoneNumber,
  removeSmsListener,
} from '@pushpendersingh/react-native-otp-verify';

import CurvedShape from '../components/svg/CurvedShape';
import OtpVerifyImage from '../assets/images/OtpVerifyImage.svg';
import IncorrectOtpScreen from '../components/IncorrectOtp';
import PrimaryButton from '../components/ui/PrimaryButton';

import { styles } from './OtpVerify.styles';
import { buttonWidth } from '../utils/responsive';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  clearPendingOtpSession,
  getPendingOtpSession,
  setBrahmashreeAuthSession,
  setPendingOtpSession,
} from '../utils/authSession';
import { useAppLanguage } from '../context/AppLanguageContext';
import { registerMobile, verifyMobileOtp } from '../config/authApi';
import { resolveMemberAccess } from '../utils/memberAccess';

const OTP_LEN = 6;
const TIMER_SECONDS = 180;
const ERROR_RESEND_SECONDS = 3;
const OTP_SESSION_MAX_AGE_MS = 5 * 60 * 1000;

const sanitizeDigits = value => String(value || '').trim().replace(/\D/g, '');

const sanitizeFullPhone = value => {
  const rawValue = String(value || '').trim();

  if (!rawValue || rawValue.includes('<') || rawValue.includes('>')) {
    return '';
  }

  return rawValue;
};

const formatCountdown = totalSeconds => {
  const safeSeconds = Math.max(0, Number(totalSeconds) || 0);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

const buildDisplayPhone = (isdCode, mobileNumber) => {
  const normalizedIsdCode = sanitizeDigits(isdCode);
  const normalizedMobileNumber = sanitizeDigits(mobileNumber);

  if (!normalizedIsdCode && !normalizedMobileNumber) {
    return '';
  }

  return `+${normalizedIsdCode}${normalizedMobileNumber}`;
};

const normalizePhoneForComparison = value =>
  String(value || '').replace(/[^\d+]/g, '');

const getRemainingOtpSeconds = createdAt => {
  const createdTimestamp = Number(createdAt || 0);

  if (!createdTimestamp) {
    return TIMER_SECONDS;
  }

  const elapsedSeconds = Math.floor((Date.now() - createdTimestamp) / 1000);
  return Math.max(0, TIMER_SECONDS - elapsedSeconds);
};

const resolvePhoneInfo = (...sources) => {
  for (const source of sources) {
    if (!source) {
      continue;
    }

    const isdCode = sanitizeDigits(source.isdCode);
    const mobileNumber = sanitizeDigits(source.mobileNumber);
    const fullPhone =
      sanitizeFullPhone(source.fullPhone || source.phone)
      || buildDisplayPhone(isdCode, mobileNumber);

    if (isdCode && mobileNumber && fullPhone) {
      return {
        isdCode,
        mobileNumber,
        fullPhone,
      };
    }
  }

  return {
    isdCode: '',
    mobileNumber: '',
    fullPhone: '',
  };
};

function getOtpErrorMessage(error, t) {
  const message = String(error?.message || '').toLowerCase();

  if (message.includes('notfound')) {
    return t('otp.error.session-expired');
  }

  return error?.message || t('otp.error.default');
}

function isIncorrectOtpError(error) {
  const message = String(error?.message || '').toLowerCase();
  return message.includes('invalid otp') || message.includes('incorrect otp');
}

function isOtpSessionNotFoundError(error) {
  const message = String(error?.message || '').toLowerCase();
  return message.includes('notfound');
}

export default function OtpVerify() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const safeEdges = ['left', 'right', 'bottom'];
  const topInset = Math.max(insets.top, 10);
  const titleTopMargin = Math.max(Platform.OS === 'ios' ? 116 : 140, Dimensions.get('window').height * 0.2) + topInset;
  const { t } = useAppLanguage();

  const initialPhoneInfo = useMemo(
    () => resolvePhoneInfo({
      phone: route?.params?.phone,
      isdCode: route?.params?.isdCode,
      mobileNumber: route?.params?.mobileNumber,
    }),
    [route?.params?.isdCode, route?.params?.mobileNumber, route?.params?.phone],
  );
  const [phoneInfo, setPhoneInfo] = useState(initialPhoneInfo);
  const normalizedLoginPhone = `${phoneInfo.isdCode}${phoneInfo.mobileNumber}`;
  const displayPhone = phoneInfo.fullPhone;
  const phoneFromParams = initialPhoneInfo.fullPhone;
  const subtitleText = useMemo(() => {
    const translatedSubtitle = t('otp.enterCode', {
      phone: displayPhone,
      isdCode: phoneInfo.isdCode,
      mobileNumber: phoneInfo.mobileNumber,
      ISDCode: phoneInfo.isdCode,
      MobileNumber: phoneInfo.mobileNumber,
    }).trim();
    const normalizedSubtitle = normalizePhoneForComparison(translatedSubtitle);
    const normalizedDisplayPhone = normalizePhoneForComparison(displayPhone);

    if (!displayPhone || !normalizedDisplayPhone) {
      return translatedSubtitle;
    }

    if (normalizedSubtitle.includes(normalizedDisplayPhone)) {
      return translatedSubtitle;
    }

    return `${translatedSubtitle} ${displayPhone}`.trim();
  }, [displayPhone, phoneInfo.isdCode, phoneInfo.mobileNumber, t]);

  const [otp, setOtp] = useState('');
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [resendEnabled, setResendEnabled] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [otpStatusCard, setOtpStatusCard] = useState(null);
  const [otpSessionReady, setOtpSessionReady] = useState(false);

  const otpInputRef = useRef(null);
  const otpValueRef = useRef('');
  const otpSessionRef = useRef(null);
  const submitLockRef = useRef(false);
  const autoSubmittedOtpRef = useRef('');
  const smsListenerRef = useRef(null);

  const otpBoxes = useMemo(() => {
    const arr = String(otp).split('').slice(0, OTP_LEN);
    while (arr.length < OTP_LEN) arr.push('');
    return arr;
  }, [otp]);

  const focusOtpInput = useCallback(() => {
    otpInputRef.current?.focus();
  }, []);

  const setOtpValue = useCallback(value => {
    const cleaned = (value || '').replace(/[^0-9]/g, '').slice(0, OTP_LEN);
    otpValueRef.current = cleaned;
    setOtp(cleaned);
    return cleaned;
  }, []);

  const restartTimer = useCallback(
    (seconds = TIMER_SECONDS) => {
      setOtpValue('');
      setTimeLeft(seconds);
      setResendEnabled(false);
      autoSubmittedOtpRef.current = '';
    },
    [setOtpValue],
  );

  const dismissOtpStatusCard = useCallback(() => {
    setOtpStatusCard(null);
    setTimeout(focusOtpInput, 150);
  }, [focusOtpInput]);

  const showOtpStatusCard = useCallback((title, subtitle) => {
    setOtpStatusCard({
      title,
      subtitle,
    });
  }, []);

  const handleOtpError = useCallback(
    (error, title = 'OTP Not Generated') => {
      restartTimer(ERROR_RESEND_SECONDS);
      showOtpStatusCard(
        title,
        t('otp.resendAfterError', {
          message: getOtpErrorMessage(error, t),
          seconds: ERROR_RESEND_SECONDS,
        }),
      );
    },
    [restartTimer, showOtpStatusCard, t],
  );

  const stopAndroidOtpAutofill = useCallback(async () => {
    smsListenerRef.current?.remove?.();
    smsListenerRef.current = null;

    try {
      await removeSmsListener();
    } catch {
      // Ignore cleanup failures so OTP entry flow continues normally.
    }
  }, []);

  const startAndroidOtpAutofill = useCallback(async () => {
    if (Platform.OS !== 'android') {
      return;
    }

    await stopAndroidOtpAutofill();

    smsListenerRef.current = addSmsListener(message => {
      if (message?.status !== 'success' || !message?.message) {
        return;
      }

      const detectedOtp = extractOtp(message.message, OTP_LEN);

      if (!detectedOtp) {
        return;
      }

      setOtpStatusCard(null);
      setOtpValue(detectedOtp);
      Keyboard.dismiss();
    });

    try {
      await requestPhoneNumber();
    } catch {
      // Some devices may not support consent flow consistently; manual entry remains available.
    }
  }, [setOtpValue, stopAndroidOtpAutofill]);

  const completeOtpLogin = useCallback(async () => {
    const nextRoute = await resolveMemberAccess(
      normalizedLoginPhone || phoneInfo.fullPhone,
    );

    navigation.reset({
      index: 0,
      routes: [
        nextRoute.params
          ? { name: nextRoute.routeName, params: nextRoute.params }
          : { name: nextRoute.routeName },
      ],
    });
  }, [
    navigation,
    normalizedLoginPhone,
    phoneInfo.fullPhone,
    phoneInfo.isdCode,
    phoneInfo.mobileNumber,
  ]);

  const submit = useCallback(
    async codeOverride => {
      const currentOtp = codeOverride || otpValueRef.current;
      const currentOtpSession = otpSessionRef.current || await getPendingOtpSession();

      if (currentOtp.length !== OTP_LEN) {
        Alert.alert(t('common.alert'), t('otp.enterSixDigit'));
        focusOtpInput();
        return;
      }

      if (!currentOtpSession?.otpid || !currentOtpSession?.deviceId) {
        handleOtpError({ message: t('otp.error.default') }, t('otp.notGeneratedTitle'));
        return;
      }

      if (submitLockRef.current) {
        return;
      }

      submitLockRef.current = true;
      Keyboard.dismiss();

      try {
        const authSession = await verifyMobileOtp({
          otpid: currentOtpSession.otpid,
          otp: currentOtp,
          isdCode: currentOtpSession.isdCode,
          mobileNumber: currentOtpSession.mobileNumber,
          deviceId: currentOtpSession.deviceId,
        });
        await setBrahmashreeAuthSession({
          ...authSession,
          deviceId: authSession.deviceId || currentOtpSession.deviceId,
          isdCode: currentOtpSession.isdCode,
          mobileNumber: currentOtpSession.mobileNumber,
          fullPhone: currentOtpSession.fullPhone,
        });
        await clearPendingOtpSession();
        await completeOtpLogin();
      } catch (error) {
        if (isIncorrectOtpError(error)) {
          restartTimer(ERROR_RESEND_SECONDS);
          showOtpStatusCard(
            t('otp.incorrectTitle'),
            t('otp.incorrectSubtitle', { seconds: ERROR_RESEND_SECONDS }),
          );
        } else if (isOtpSessionNotFoundError(error)) {
          otpSessionRef.current = null;
          setOtpSessionReady(false);
          await clearPendingOtpSession();
          handleOtpError(error, t('otp.notGeneratedTitle'));
        } else {
          handleOtpError(error);
        }
      } finally {
        submitLockRef.current = false;
      }
    },
    [
      completeOtpLogin,
      focusOtpInput,
      handleOtpError,
      restartTimer,
      showOtpStatusCard,
      t,
    ],
  );

  useEffect(() => {
    if (otp.length !== OTP_LEN) {
      autoSubmittedOtpRef.current = '';
      return;
    }

    if (
      otpStatusCard ||
      sendingOtp ||
      submitLockRef.current ||
      !otpSessionReady
    ) {
      return;
    }

    if (autoSubmittedOtpRef.current === otp) {
      return;
    }

    autoSubmittedOtpRef.current = otp;
    submit(otp);
  }, [otp, otpSessionReady, otpStatusCard, sendingOtp, submit]);

  const requestOtp = useCallback(
    async () => {
      const isdCode = phoneInfo.isdCode;
      const mobileNumber = phoneInfo.mobileNumber;
      const fullPhone = phoneInfo.fullPhone || buildDisplayPhone(isdCode, mobileNumber);

      if (!isdCode || !mobileNumber || !fullPhone) {
        Alert.alert(t('common.alert'), t('otp.phoneMissing'));
        navigation.goBack();
        return;
      }

      setSendingOtp(true);

      try {
        await startAndroidOtpAutofill();

        const response = await registerMobile({
          isdCode,
          mobileNumber,
        });
        const pendingOtpSession = {
          ...response,
          isdCode: response.isdCode || isdCode,
          mobileNumber: response.mobileNumber || mobileNumber,
          fullPhone: buildDisplayPhone(
            response.isdCode || isdCode,
            response.mobileNumber || mobileNumber,
          ) || fullPhone,
        };

        otpSessionRef.current = pendingOtpSession;
        await setPendingOtpSession(pendingOtpSession);
        setPhoneInfo(resolvePhoneInfo(pendingOtpSession, { isdCode, mobileNumber, fullPhone }));
        setOtpSessionReady(true);
        restartTimer(TIMER_SECONDS);
        setSendingOtp(false);
        setTimeout(focusOtpInput, 150);
      } catch (error) {
        setOtpSessionReady(false);
        setSendingOtp(false);
        handleOtpError(error);
      }
    },
    [
      focusOtpInput,
      handleOtpError,
      navigation,
      phoneInfo.fullPhone,
      phoneInfo.isdCode,
      phoneInfo.mobileNumber,
      restartTimer,
      startAndroidOtpAutofill,
      t,
    ],
  );

  useEffect(() => {
    const focusTimers = [
      setTimeout(focusOtpInput, 150),
      setTimeout(focusOtpInput, 450),
    ];

    let mounted = true;

    getPendingOtpSession()
      .then(existingSession => {
        if (!mounted) {
          return;
        }

        const matchesCurrentPhone =
          existingSession?.fullPhone
          && existingSession.fullPhone === phoneFromParams;
        const isFreshSession =
          existingSession?.createdAt
          && Date.now() - existingSession.createdAt < OTP_SESSION_MAX_AGE_MS;

        if (
          existingSession?.otpid
          && existingSession?.deviceId
          && (matchesCurrentPhone || !phoneInfo.fullPhone)
          && isFreshSession
        ) {
          const remainingSeconds = getRemainingOtpSeconds(existingSession.createdAt);

          otpSessionRef.current = existingSession;
          setPhoneInfo(currentPhoneInfo =>
            resolvePhoneInfo(currentPhoneInfo, existingSession),
          );
          setOtpSessionReady(true);
          setTimeLeft(remainingSeconds);
          setResendEnabled(remainingSeconds <= 0);
          startAndroidOtpAutofill();
          return;
        }

        clearPendingOtpSession()
          .catch(() => null)
          .finally(() => {
            requestOtp();
          });
      })
      .catch(() => {
        if (mounted) {
          requestOtp();
        }
      });

    return () => {
      mounted = false;
      focusTimers.forEach(clearTimeout);
      stopAndroidOtpAutofill();
    };
  }, [focusOtpInput, phoneInfo.fullPhone, requestOtp, startAndroidOtpAutofill, stopAndroidOtpAutofill]);

  useEffect(() => {
    if (resendEnabled) {
      return undefined;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setResendEnabled(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [resendEnabled]);

  const onChangeOtp = text => {
    if (otpStatusCard?.title === t('otp.incorrectTitle')) {
      setOtpStatusCard(null);
    }
    setOtpValue(text);
  };

  const countdownText = formatCountdown(timeLeft);

  if (otpStatusCard) {
    return (
      <SafeAreaView style={styles.safeArea} edges={safeEdges}>
        <IncorrectOtpScreen
          title={otpStatusCard.title}
          subtitle={otpStatusCard.subtitle}
          onOkay={dismissOtpStatusCard}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={safeEdges}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            <View style={styles.topShape} pointerEvents="none">
              <CurvedShape pointerEvents="none" />
            </View>

            <Text
              style={[styles.title, { marginTop: titleTopMargin }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {t('otp.verifyTitle')}
            </Text>

            <Text
              style={styles.subTitle}
            >
              {subtitleText}
            </Text>

            <View style={styles.illustrationWrap}>
              <OtpVerifyImage
                style={styles.illustration}
                pointerEvents="none"
              />
            </View>

            <View style={styles.otpSection}>
              <View style={styles.otpInputWrap}>
                <TextInput
                  ref={otpInputRef}
                  value={otp}
                  onChangeText={onChangeOtp}
                  keyboardType="number-pad"
                  inputMode="numeric"
                  textContentType="oneTimeCode"
                  autoComplete="sms-otp"
                  maxLength={OTP_LEN}
                  style={styles.hiddenInput}
                  autoFocus
                  showSoftInputOnFocus
                  caretHidden
                  contextMenuHidden
                  onSubmitEditing={() => submit()}
                />

                <Pressable
                  style={styles.otpRow}
                  onPress={focusOtpInput}
                  onPressIn={focusOtpInput}
                >
                  {otpBoxes.map((digit, idx) => {
                    const isFilled = digit !== '';
                    const isActive = idx === otp.length && otp.length < OTP_LEN;

                    if (!isFilled && !isActive) {
                      return <View key={idx} style={styles.otpBoxBase} />;
                    }

                    if (isActive && !isFilled) {
                      return (
                        <LinearGradient
                          key={idx}
                          colors={['#CCCCCC', '#FBDD42']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.otpBorderActive}
                        >
                          <LinearGradient
                            colors={['#FEFDF1', '#FDF770']}
                            locations={[0.52, 1]}
                            style={styles.otpActiveInner}
                          />
                        </LinearGradient>
                      );
                    }

                    return (
                      <LinearGradient
                        key={idx}
                        colors={['#CCCCCC', '#FBDD42']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.otpBorderFilled}
                      >
                        <View style={styles.otpFilledInner}>
                          <Text style={styles.otpDigit}>{digit}</Text>
                        </View>
                      </LinearGradient>
                    );
                  })}
                </Pressable>
              </View>

              {!resendEnabled ? (
                <Text style={styles.timerLine}>
                  {`Request to resend OTP in ${countdownText}`}
                </Text>
              ) : (
                <Text style={styles.timerLine}>
                  {t('otp.didntReceive')}{' '}
                  <Text
                    style={styles.resendLink}
                    onPress={() => {
                      setOtpStatusCard(null);
                      requestOtp();
                      setTimeout(focusOtpInput, 150);
                    }}
                  >
                    {t('otp.resend')}
                  </Text>
                </Text>
              )}

              <PrimaryButton
                title={t('common.continue')}
                width={buttonWidth}
                height={49}
                textSize={20}
                style={[
                  styles.buttonStyle,
                  (otp.length !== OTP_LEN || sendingOtp || !otpSessionReady) && styles.buttonDisabled,
                ]}
                disabled={otp.length !== OTP_LEN || sendingOtp || !otpSessionReady}
                onPress={() => submit()}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
