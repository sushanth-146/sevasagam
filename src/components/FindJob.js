import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Image,
  ActivityIndicator,
  ScrollView,
  Platform,
  useWindowDimensions,
} from 'react-native';

import SearchBar from './ui/SearchBar';
import CategoryButton from './ui/CategoryButton';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { gradients } from '../theme/gradients';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useAppLanguage } from '../context/AppLanguageContext';
import { formatPostedDaysAgo } from '../utils/date';

export default function FindJob({
  jobs = [],
  loading = false,
  appliedJobIds = [],
  onApply,
}) {
  const { t } = useAppLanguage();
  const { width } = useWindowDimensions();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const isCompactScreen = width <= 360;
  const isVeryCompactScreen = width <= 340;
  const FILTERS = [
    { value: 'All', label: t('jobs.all') },
    { value: 'Full-Time', label: t('jobs.fullTime') },
    { value: 'Part-Time', label: t('jobs.partTime') },
    { value: 'Fresher', label: t('jobs.fresher') },
    { value: 'Internship', label: t('jobs.internship') },
  ];

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        job.name.toLowerCase().includes(keyword) ||
        job.role.toLowerCase().includes(keyword) ||
        job.location.toLowerCase().includes(keyword) ||
        job.description.toLowerCase().includes(keyword);

      const matchesFilter =
        activeFilter === 'All' ||
        job.type.toLowerCase() === activeFilter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [activeFilter, jobs, search]);

  if (loading) {
    return <ActivityIndicator style={styles.loader} size="large" />;
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <SearchBar
        value={search}
        onChangeText={setSearch}
        style={styles.searchBar}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
        <View style={styles.filterRow}>
          {FILTERS.map(filter => (
            <CategoryButton
              key={filter.value}
              label={filter.label}
              active={activeFilter === filter.value}
              onPress={() => setActiveFilter(filter.value)}
            />
          ))}
        </View>
      </ScrollView>
      {/* Scrollable job list */}
      <FlatList
        data={filteredJobs}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={({ item }) => (
          <JobCard
            job={item}
            t={t}
            isApplied={appliedJobIds.includes(String(item.jobId || item.id))}
            onApply={onApply}
            isCompactScreen={isCompactScreen}
            isVeryCompactScreen={isVeryCompactScreen}
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

/* 🧱 Job Card */
const JobCard = ({ job, t, isApplied, onApply, isCompactScreen, isVeryCompactScreen }) => {
  const navigation = useNavigation();
  const postedLabel = formatPostedDaysAgo(job.postedAt);
  const jobDescription = String(job.description || '').trim();

  return (
    <View style={[styles.card, isVeryCompactScreen && styles.cardVeryCompact]}>
      {/* Header */}
      <View style={styles.header}>
        <Image source={{ uri: job.logo }} style={[styles.logo, isCompactScreen && styles.logoCompact]} />

        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>
            {job.name}
          </Text>
          <Text style={styles.location}>📍 {job.location}</Text>
          <Text style={styles.role}>{job.role}</Text>
        </View>
      </View>

      <View style={styles.descriptionBlock}>
        <Text style={styles.descriptionLabel}>Qualification</Text>
        <Text style={styles.description} numberOfLines={2}>
          {jobDescription || '-'}
        </Text>
      </View>

      {/* Tags */}
      <View style={styles.tags}>
        <Tag label={job.type} />
        <Tag label={job.experience} />
        <Tag label={job.salary} />
      </View>

      {/* Footer */}
      <View style={[styles.footer, isCompactScreen && styles.footerCompact]}>
        <Text style={styles.posted}>{postedLabel}</Text>

        <View style={[styles.actions, isCompactScreen && styles.actionsCompact]}>
          <Pressable
            style={[
              styles.actionButtonWrap,
              isCompactScreen && styles.actionButtonWrapCompact,
            ]}
            onPress={() => navigation.navigate('JobScreen')}
          >
            <View style={[styles.viewBtn, isCompactScreen && styles.buttonCompact]}>
              <Text style={styles.viewText}>{t('jobs.view')}</Text>
            </View>
          </Pressable>

          <Pressable
            disabled={isApplied}
            onPress={() => onApply?.(job)}
            style={[
              styles.actionButtonWrap,
              isCompactScreen && styles.actionButtonWrapCompact,
            ]}
          >
            <LinearGradient
              colors={isApplied ? ['#E6E6E6', '#E6E6E6'] : gradients.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.applyBtn, isApplied && styles.appliedBtn, isCompactScreen && styles.buttonCompact]}
            >
              <Text style={styles.applyText}>
                {isApplied ? 'Applied' : t('jobs.apply')}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const Tag = ({ label }) => (
  <View style={styles.tag}>
    <Text style={styles.tagText}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loader: {
    marginTop: 32,
  },

  list: {
    paddingTop: 8,
    paddingBottom: 72, // space for footer
    paddingHorizontal: 10,
  },
  searchBar: {
    marginHorizontal: 10,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E0B97C',
    ...Platform.select({
      ios: {
        shadowColor: '#D9A445',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.14,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  cardVeryCompact: {
    padding: 9,
  },
  filterRow: {
    flexDirection: 'row',
    marginTop: 10,
    marginBottom: 6,
  },
  filterScroll: {
    paddingHorizontal: 10,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 16,
    marginRight: 10,
  },
  logoCompact: {
    width: 42,
    height: 42,
    borderRadius: 14,
    marginRight: 8,
  },

  name: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: colors.textPrimary,
  },

  location: {
    fontSize: 12,
    color: '#73757A',
    fontFamily: fonts.medium,
  },

  role: {
    fontSize: 13,
    fontFamily: fonts.semiBold,
    color: colors.textPrimary,
  },

  description: {
    fontSize: 12,
    color: '#5F5E62',
    fontFamily: fonts.regular,
    marginTop: 2,
    lineHeight: 18,
  },

  descriptionBlock: {
    marginTop: 7,
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: '#F4E6C8',
  },

  descriptionLabel: {
    fontSize: 10,
    fontFamily: fonts.semiBold,
    color: '#B2872D',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },

  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },

  tag: {
    borderWidth: 1,
    borderColor: '#E6D8BD',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: '#FEFAF3',
  },

  tagText: {
    fontSize: 11,
    fontFamily: fonts.medium,
    color: '#232D34',
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    alignItems: 'center',
  },
  footerCompact: {
    alignItems: 'flex-start',
    flexDirection: 'column',
  },

  posted: {
    fontSize: 11,
    fontFamily: fonts.semiBold,
    color: '#73757A',
  },

  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionsCompact: {
    marginTop: 8,
    width: '100%',
  },
  actionButtonWrap: {
    flexShrink: 0,
  },
  actionButtonWrapCompact: {
    flex: 1,
  },

  viewBtn: {
    borderWidth: 1,
    borderColor: '#CC7604',
    borderRadius: 14,
    backgroundColor: '#FFF8E8',
    paddingHorizontal: 12,
    paddingVertical: 3,
    minWidth: 64,
    minHeight: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonCompact: {
    width: '100%',
  },

  viewText: {
    color: '#CC7604',
    fontFamily: fonts.semiBold,
    fontSize: 12,
    textAlign: 'center',
  },

  applyBtn: {
    minWidth: 76,
    minHeight: 28,
    borderWidth: 1,
    borderColor: '#CC7604',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },

  appliedBtn: {
    borderColor: '#B8B8B8',
  },

  applyText: {
    color: '#232D34',
    fontFamily: fonts.bold,
    textAlign: 'center',
    fontSize: 12,
    includeFontPadding: false,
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
