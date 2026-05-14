import React, { useEffect, useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PrimaryButton from './ui/PrimaryButton';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import {
  clearSessionExpiredState,
  getSessionExpiredState,
  subscribeToSessionExpiry,
} from '../utils/sessionExpiry';
import { clearStoredAuthState } from '../utils/authSession';
import { resetToStart } from '../navigation/navigationRef';
import { useAppLanguage } from '../context/AppLanguageContext';

export default function SessionExpiredModal() {
  const { t } = useAppLanguage();
  const [sessionExpired, setSessionExpired] = useState(getSessionExpiredState());

  useEffect(() => {
    return subscribeToSessionExpiry(setSessionExpired);
  }, []);

  const handleOkay = async () => {
    await clearStoredAuthState();
    clearSessionExpiredState();
    resetToStart();
  };

  const visible = Boolean(sessionExpired);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <SafeAreaView style={styles.overlay}>
        <View style={styles.backdrop} />
        <View style={styles.cardShell}>
          <View style={styles.card}>
            <View style={styles.iconHalo}>
              <View style={styles.iconCircle}>
                <Text style={styles.iconMark}>!</Text>
              </View>
            </View>

            <Text style={styles.title}>
              {sessionExpired?.title || t('auth.sessionExpiredTitle')}
            </Text>

            <Text style={styles.message}>
              {sessionExpired?.message || t('auth.sessionExpiredMessage')}
            </Text>

            <PrimaryButton
              title={t('common.okay')}
              width={156}
              height={48}
              textSize={22}
              style={styles.button}
              onPress={handleOkay}
            />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(55, 43, 24, 0.58)',
  },
  cardShell: {
    width: '100%',
    maxWidth: 372,
    borderRadius: 28,
    padding: 6,
    backgroundColor: '#FFF4D9',
    shadowColor: '#5E3B00',
    shadowOpacity: 0.22,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
  },
  card: {
    borderRadius: 24,
    backgroundColor: '#FFF9EE',
    borderWidth: 2,
    borderColor: '#E8D7B0',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 28,
  },
  iconHalo: {
    width: 138,
    height: 138,
    borderRadius: 69,
    borderWidth: 2,
    borderColor: 'rgba(244, 110, 76, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF4EE',
    marginBottom: 20,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F56243',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconMark: {
    fontSize: 64,
    lineHeight: 72,
    fontFamily: fonts.bold,
    color: '#FFF9F1',
    marginTop: -2,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontFamily: fonts.bold,
    color: colors.primaryDark,
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontSize: 19,
    lineHeight: 30,
    fontFamily: fonts.medium,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    marginTop: 4,
  },
});
