import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors'; // optional
import { fonts } from '../theme/fonts'; // optional
import CurvedShape from './svg/CurvedShape';
import IncorrectOtp from '../assets/images/IncorrectOtp.svg';
import PrimaryButton from './ui/PrimaryButton';
import { useAppLanguage } from '../context/AppLanguageContext';

export default function IncorrectOtpScreen({ title, subtitle, onOkay }) {
  const insets = useSafeAreaInsets();
  const { t } = useAppLanguage();
  const topInset = Math.max(insets.top, 10);

  return (
    <View style={[styles.container, { paddingTop: 24 + topInset }]}>
      <View style={styles.topShape} pointerEvents="none">
        <CurvedShape />
      </View>
      <View style={styles.cardOuter}>
        <View style={styles.cardInner}>
          {/* Illustration */}
          <IncorrectOtp style={styles.image} resizeMode="contain" />

          <Text style={styles.title}>{title || t('otp.incorrectTitle')}</Text>
          <Text style={styles.subtitle}>
            {subtitle || t('otp.incorrectSubtitle', { seconds: 3 })}
          </Text>

          <PrimaryButton
            title={t('common.okay')}
            width={139}
            height={42}
            textSize={20}
            style={styles.buttonStyle}
            onPress={onOkay}
          />
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  topShape: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },

  cardOuter: {
    width: '100%',
    maxWidth: 372,
    maxHeight: 372,
    backgroundColor: '#FFED7C', // border color
    borderRadius: 0, // OUTER radius
    padding: 7, // border thickness
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },

  cardInner: {
    backgroundColor: colors.background,
    borderRadius: 16, // INNER radius
    alignItems: 'center',
  },

  image: {
    width: 284,
    height: 151,
    marginBottom: 14,
    marginTop: 42,
  },

  title: {
    fontSize: 24,
    fontFamily: fonts.bold,
    color: '#000',
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: colors.textPrimary,
    fontFamily: fonts.semiBold,
  },

  buttonStyle: {
    marginTop: -10,
    paddingVertical: 16,
    fontFamily: fonts.semiBold,
    color: colors.textButton,
    textAlign: 'center',
  },
});
