import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import Logo from '../assets/images/SevaSagamLogo.svg';
import { fonts } from '../theme/fonts';
import { LOCALIZED_STRING_STORAGE_KEY } from '../constants/localization';
import { bootstrapAuthState, getBrahmashreeAuthSession } from '../utils/authSession';
import { resolveMemberAccess } from '../utils/memberAccess';

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const safeEdges = ['left', 'right', 'bottom'];

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      await bootstrapAuthState();
      const authSession = await getBrahmashreeAuthSession();
      const storedLanguageId = await AsyncStorage.getItem('APP_LANGUAGE_ID');
      const storedLanguageStrings = await AsyncStorage.getItem(LOCALIZED_STRING_STORAGE_KEY);
      const hasLanguage = Boolean(Number(storedLanguageId || 0)) || Boolean(storedLanguageStrings);

      if (!mounted) {
        return;
      }

      if (authSession?.id && authSession?.apiKey) {
        const nextRoute = await resolveMemberAccess();

        if (!mounted) {
          return;
        }

        navigation.replace(nextRoute.routeName, nextRoute.params);
        return;
      }

      if (!hasLanguage) {
        navigation.replace('LanguageSelect');
        return;
      }

      navigation.replace('PhoneAuthScreen');
    };

    bootstrap().catch(() => {
      if (mounted) {
        navigation.replace('LanguageSelect');
      }
    });

    return () => {
      mounted = false;
    };
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safeArea} edges={safeEdges}>
      <View style={styles.container}>
        <View style={[styles.centerContent, { paddingTop: Math.max(insets.top, 10) }]}>
          <View style={styles.logoWrap}>
            <Logo width={220} height={220} />
          </View>

          <Text style={styles.title}>
            <Text style={styles.titleBlue}>seva</Text>
            <Text style={styles.titleGreen}> sagam</Text>
          </Text>
          <Text style={styles.subtitle}>SEVA  |  SAMARPAN  |  SAMAJ</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },

  container: {
    flex: 1,
    backgroundColor: '#000000',
  },

  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    marginTop: 18,
    fontSize: 54,
    fontFamily: fonts.bold,
    textAlign: 'center',
    letterSpacing: 0.4,
  },

  titleBlue: {
    color: '#1E66B3',
  },

  titleGreen: {
    color: '#3C9B4D',
  },

  subtitle: {
    marginTop: 18,
    fontSize: 14,
    fontFamily: fonts.medium,
    color: '#E7E7E7',
    textAlign: 'center',
    letterSpacing: 3.2,
  },
});
