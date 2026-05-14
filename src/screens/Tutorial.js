import React, { useMemo, useState } from 'react';
import { View, StyleSheet, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import TutorialsList from '../components/ui/TutorialsList';
import SearchBar from '../components/ui/SearchBar';
import NotificationPanel from '../components/NotificationPanel';
import SideBar from '../components/SideBar';
import Header from '../components/Header';
import { useAppLanguage } from '../context/AppLanguageContext';

export default function Tutorial({ navigation }) {
  const { t } = useAppLanguage();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const headerHeight = useMemo(
    () => Math.max(118, Math.max(insets.top, 10) + 72),
    [insets.top],
  );
  const titleTop = headerHeight + 12;
  const searchTop = titleTop + 52;
  const topSectionHeight = searchTop + 52;

  return (
    <View style={styles.container}>
      <View style={[styles.topShape, { height: topSectionHeight }]}>
        <Header navigation={navigation} />

        <Text style={[styles.headerTitle, { top: titleTop }]}>
          {t('dashboard.tutorial')}
        </Text>

        <SearchBar
          value={search}
          onChangeText={setSearch}
          style={[styles.searchBar, { top: searchTop }]}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TutorialsList navigation={navigation} searchQuery={search} />
        <View style={styles.footerSpace} />
      </ScrollView>

      <NotificationPanel
        visible={showNotifications}
        onClose={() => setShowNotifications(false)}
      />

      <SideBar
        visible={showSidebar}
        onClose={() => setShowSidebar(false)}
        navigation={navigation}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topShape: {
    position: 'relative',
  },
  headerTitle: {
    position: 'absolute',
    fontFamily: fonts.bold,
    fontSize: 24,
    left: 18,
    color: colors.textPrimary,
  },
  searchBar: {
    position: 'absolute',
    left: 12,
    right: 12,
  },
  scrollView: {
    marginTop: 8,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  footerSpace: {
    height: 100,
  },
});
