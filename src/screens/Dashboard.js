import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import Header from '../components/Header';
import AdSlider from '../components/ui/AdSlider';
import DashboardQuickActions from '../components/ui/DashboardQuickActions';
import TopStoriesSlider from '../components/ui/TopStoriesSlider';
import { useAppLanguage } from '../context/AppLanguageContext';
import { colors } from '../theme/colors';
import TutorialQuickIcon from '../assets/icons/TutorialQuickIcon.svg';
import CalendarQuickIcon from '../assets/icons/CalendarQuickIcon.svg';
import ServicesQuickIcon from '../assets/icons/ServicesQuickIcon.svg';
import BhajanQuickIcon from '../assets/icons/BhajanQuickIcon.svg';
import DonateQuickIcon from '../assets/icons/DonateQuickIcon.svg';
import LiveQuickIcon from '../assets/icons/LiveQuickIcon.svg';
import StoriesQuickIcon from '../assets/icons/StoriesQuickIcon.svg';
import JobQuickIcon from '../assets/icons/JobQuickIcon.svg';

export default function Dashboard({ navigation }) {
  const { t } = useAppLanguage();
  const quickActions = [
    {
      id: 'tutorial',
      label: t('dashboard.tutorial'),
      badge: 'T',
      Icon: TutorialQuickIcon,
      onPress: nextNavigation => nextNavigation.navigate('Tutorial'),
    },
    {
      id: 'calendar',
      label: t('dashboard.calendar'),
      badge: 'C',
      Icon: CalendarQuickIcon,
      iconStyle: {
        width: 58,
        height: 58,
      },
      onPress: nextNavigation => nextNavigation.navigate('CalendarDetails'),
    },
    {
      id: 'services',
      label: t('services.title'),
      badge: 'S',
      Icon: ServicesQuickIcon,
      onPress: nextNavigation => nextNavigation.navigate('Services'),
    },
    {
      id: 'bhajane',
      label: t('dashboard.bhajan'),
      badge: 'B',
      Icon: BhajanQuickIcon,
      onPress: nextNavigation => nextNavigation.navigate('Bhajan'),
    },
    {
      id: 'donate',
      label: t('dashboard.donate'),
      badge: 'D',
      Icon: DonateQuickIcon,
      onPress: nextNavigation => nextNavigation.navigate('Donate'),
    },
    {
      id: 'live',
      label: t('dashboard.live'),
      badge: 'L',
      Icon: LiveQuickIcon,
      onPress: nextNavigation => nextNavigation.navigate('LivePrograms'),
    },
    {
      id: 'stories',
      label: t('dashboard.stories'),
      badge: 'S',
      Icon: StoriesQuickIcon,
      onPress: nextNavigation => nextNavigation.navigate('Stories'),
    },
    {
      id: 'job',
      label: t('dashboard.job'),
      badge: 'J',
      Icon: JobQuickIcon,
      onPress: nextNavigation => nextNavigation.navigate('JobScreen'),
    },
  ];

  return (
    <View style={styles.container}>
      <Header navigation={navigation} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <DashboardQuickActions
          items={quickActions}
          onItemPress={item => item.onPress(navigation)}
        />

        <View style={styles.topStoriesWrap}>
          <TopStoriesSlider />
        </View>

        <View style={styles.adSliderWrap}>
          <AdSlider />
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 18,
    backgroundColor: colors.background,
  },
  topStoriesWrap: {
    marginTop: 18,
  },
  adSliderWrap: {
    marginTop: 10,
  },
  bottomSpacer: {
    height: 100,
  },
});
