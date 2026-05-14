import React from 'react';
import { StatusBar, View } from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { AppLanguageProvider } from './src/context/AppLanguageContext';
import GlobalYouTubeMiniPlayer from './src/components/GlobalYouTubeMiniPlayer';
import SessionExpiredModal from './src/components/SessionExpiredModal';
import { MiniPlayerProvider } from './src/context/MiniPlayerContext';
import { navigationRef } from './src/navigation/navigationRef';
import { colors } from './src/theme/colors';

const appTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
  },
};

const styles = {
  appContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  notchFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    zIndex: 1000,
  },
};

function RootLayout() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.appContainer}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <View
        pointerEvents="none"
        style={[styles.notchFill, { height: insets.top }]}
      />
      <MiniPlayerProvider>
        <AppLanguageProvider>
          <NavigationContainer ref={navigationRef} theme={appTheme}>
            <AppNavigator />
            <GlobalYouTubeMiniPlayer />
            <SessionExpiredModal />
          </NavigationContainer>
        </AppLanguageProvider>
      </MiniPlayerProvider>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <RootLayout />
    </SafeAreaProvider>
  );
}
