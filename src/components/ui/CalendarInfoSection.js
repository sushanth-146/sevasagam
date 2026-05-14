import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import CalendarIcon from '../../assets/icons/CalendarIcon.svg';
import {
  buildFallbackPanchangDetails,
  fetchPanchangByDate,
} from '../../config/panchangApi';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

const CalendarInfoSection = () => {
  const navigation = useNavigation();
  const [now, setNow] = useState(new Date());
  const [calendarDetails, setCalendarDetails] = useState(() => buildFallbackPanchangDetails(new Date()));

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 60 * 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadCalendarDetails = async () => {
      try {
        const details = await fetchPanchangByDate(now);

        if (isMounted) {
          setCalendarDetails(details);
        }
      } catch (error) {
        if (isMounted) {
          setCalendarDetails(buildFallbackPanchangDetails(now));
        }
      }
    };

    loadCalendarDetails();

    return () => {
      isMounted = false;
    };
  }, [now]);

  const summaryItems = useMemo(
    () => [
      { label: 'Tithi', value: calendarDetails.tithi },
      { label: 'Nakshatra', value: calendarDetails.nakshatra },
      { label: 'Vaara', value: calendarDetails.vaara },
    ],
    [calendarDetails],
  );

  return (
    <Pressable
      style={styles.container}
      onPress={() => navigation.navigate('CalendarDetails')}
    >
      <View style={styles.iconWrap}>
        <CalendarIcon width={30} height={32} />
      </View>

      <View style={styles.content}>
        <Text style={styles.kicker}>Today&apos;s Panchang</Text>
        <Text style={styles.dateText}>
          {now.toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </Text>
        <Text style={styles.timeText}>
          Updated at{' '}
          {now.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>

        <View style={styles.summaryRow}>
          {summaryItems.map(item => (
            <View key={item.label} style={styles.summaryChip}>
              <Text style={styles.summaryLabel}>{item.label}</Text>
              <Text style={styles.summaryValue} numberOfLines={1}>
                {item.value}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Text style={styles.chevron}>{'>'}</Text>
    </Pressable>
  );
};

export default CalendarInfoSection;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: '#FFF7E4',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E8CB8D',
    shadowColor: '#D49C2D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE87D',
  },
  content: {
    flex: 1,
    marginLeft: 12,
  },
  kicker: {
    fontSize: 12,
    color: '#8E5B00',
    fontFamily: fonts.semiBold,
    textTransform: 'uppercase',
  },
  dateText: {
    marginTop: 4,
    fontSize: 16,
    color: '#222222',
    fontFamily: fonts.bold,
  },
  timeText: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textPrimary,
    fontFamily: fonts.medium,
  },
  summaryRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  summaryChip: {
    flex: 1,
    backgroundColor: '#FFFDF5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0D9A8',
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginRight: 8,
  },
  summaryLabel: {
    fontSize: 10,
    color: '#8E5B00',
    fontFamily: fonts.semiBold,
    textTransform: 'uppercase',
  },
  summaryValue: {
    marginTop: 4,
    fontSize: 12,
    color: '#222222',
    fontFamily: fonts.bold,
  },
  chevron: {
    marginLeft: 12,
    fontSize: 20,
    color: '#8E5B00',
    fontFamily: fonts.bold,
  },
});
