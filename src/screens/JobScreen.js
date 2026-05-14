import React, { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { TabButton } from '../components/ui/TabButton';
import FindJob from '../components/FindJob';
import MyApplication from '../components/MyApplication';
import Header from '../components/Header';
import { useAppLanguage } from '../context/AppLanguageContext';
import { fetchJobList } from '../config/brahmashreeApi';

const APPLIED_JOBS_STORAGE_KEY = 'APPLIED_JOBS';

export default function JobScreen({ navigation }) {
  const { t } = useAppLanguage();
  const [activeTab, setActiveTab] = useState('find');
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    Promise.all([
      fetchJobList(),
      AsyncStorage.getItem(APPLIED_JOBS_STORAGE_KEY),
    ])
      .then(([jobItems, storedAppliedJobs]) => {
        if (!mounted) {
          return;
        }

        setJobs(jobItems);

        const parsedAppliedJobs = JSON.parse(storedAppliedJobs || '[]');
        setAppliedJobIds(Array.isArray(parsedAppliedJobs) ? parsedAppliedJobs : []);
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const appliedJobs = useMemo(
    () =>
      jobs.filter(job =>
        appliedJobIds.includes(String(job.jobId || job.id)),
      ),
    [appliedJobIds, jobs],
  );

  const handleApply = async job => {
    const jobId = String(job?.jobId || job?.id || '');

    if (!jobId) {
      return;
    }

    const nextAppliedJobIds = appliedJobIds.includes(jobId)
      ? appliedJobIds
      : [...appliedJobIds, jobId];

    setAppliedJobIds(nextAppliedJobIds);
    setActiveTab('application');
    await AsyncStorage.setItem(
      APPLIED_JOBS_STORAGE_KEY,
      JSON.stringify(nextAppliedJobIds),
    );
  };

  const renderComponent = () => {
    switch (activeTab) {
      case 'find':
        return (
          <FindJob
            jobs={jobs}
            loading={loading}
            appliedJobIds={appliedJobIds}
            onApply={handleApply}
          />
        );
      case 'application':
        return (
          <MyApplication
            jobs={appliedJobs}
            loading={loading}
            appliedJobIds={appliedJobIds}
          />
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <Header navigation={navigation} />

      <View style={styles.headerContent}>
        <Text style={styles.headerTitle}>{t('jobs.title')}</Text>

        <View style={styles.tabContainer}>
          <TabButton
            label={t('jobs.findJob')}
            active={activeTab === 'find'}
            onPress={() => setActiveTab('find')}
            style={styles.jobTabButton}
            activeStyle={styles.jobTabButtonActive}
            textStyle={styles.jobTabText}
            activeTextStyle={styles.jobTabTextActive}
          />

          <TabButton
            label={t('jobs.myApplication')}
            active={activeTab === 'application'}
            onPress={() => setActiveTab('application')}
            style={styles.jobTabButton}
            activeStyle={styles.jobTabButtonActive}
            textStyle={styles.jobTabText}
            activeTextStyle={styles.jobTabTextActive}
          />
        </View>
      </View>

      <View style={styles.content}>{renderComponent()}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  headerTitle: {
    fontFamily: fonts.bold,
    fontSize: 24,
    color: '#5F5E62',
  },
  tabContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  jobTabButton: {
    flex: 1,
    flexBasis: 0,
    borderWidth: 1.5,
    borderColor: '#E6D8BD',
    borderRadius: 18,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
    paddingHorizontal: 12,
  },
  jobTabButtonActive: {
    borderColor: '#CC7604',
    backgroundColor: '#FFF8E8',
  },
  jobTabText: {
    fontSize: 12,
    color: '#5F5E62',
    fontFamily: fonts.semiBold,
    textAlign: 'center',
    includeFontPadding: false,
  },
  jobTabTextActive: {
    color: '#000000',
    fontFamily: fonts.bold,
  },
  content: {
    flex: 1,
    marginTop: 10,
  },
});
