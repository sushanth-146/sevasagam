import React, { useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import CurvedShape from '../components/svg/CurvedShape';
import SucessfullLogin from '../assets/images/SucessfulLogin.svg';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppLanguage } from '../context/AppLanguageContext';
import { resolveMemberAccess } from '../utils/memberAccess';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ILLUSTRATION_WIDTH = Math.min(339, SCREEN_WIDTH - 48);
const ILLUSTRATION_HEIGHT = (ILLUSTRATION_WIDTH * 143) / 339;

export default function OtpVerified() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { t } = useAppLanguage();
  const topInset = Math.max(insets.top, 10);

  const goNext = useCallback(async () => {
    const nextRoute = await resolveMemberAccess(route?.params?.phone);

    navigation.reset({
      index: 0,
      routes: [
        nextRoute.params
          ? { name: nextRoute.routeName, params: nextRoute.params }
          : { name: nextRoute.routeName },
      ],
    });
  }, [navigation, route?.params?.phone]);

  useEffect(() => {
    const timer = setTimeout(() => {
      goNext().catch(() => null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [goNext]);

  return (
    <Pressable
      style={styles.pressable}
      onPress={() => {
        goNext().catch(() => null);
      }}
    >
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <View style={styles.topShape} pointerEvents="none">
          <CurvedShape />
        </View>

        <View style={[styles.content, { paddingTop: 32 + topInset }]}>
          <SucessfullLogin style={styles.image} />

          <Text style={styles.verifiedText}>{t('otp.verifiedTitle')}</Text>

          <Text style={styles.successText}>
            {t('otp.verifiedSubtitle')}
          </Text>
        </View>
      </SafeAreaView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topShape: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 32,
  },
  image: {
    width: ILLUSTRATION_WIDTH,
    height: ILLUSTRATION_HEIGHT,
    marginBottom: 16,
  },
  verifiedText: {
    fontSize: 24,
    fontFamily: fonts.bold,
    color: colors.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
  successText: {
    fontSize: 18,
    fontFamily: fonts.semiBold,
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 26,
  },
});
