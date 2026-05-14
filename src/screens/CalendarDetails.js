import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CalendarIcon from '../assets/icons/CalendarIcon.svg';
import Header from '../components/Header';
import { useAppLanguage } from '../context/AppLanguageContext';
import {
  buildFallbackPanchangDetails,
  fetchPanchangByDate,
  FREE_ASTRO_API,
} from '../config/panchangApi';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_PICKER_YEARS = 21;
const MONTH_OPTIONS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const LOCATION_LABEL = FREE_ASTRO_API.location.label;

const createDateKey = date => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const isSameDay = (leftDate, rightDate) =>
  leftDate.getFullYear() === rightDate.getFullYear()
  && leftDate.getMonth() === rightDate.getMonth()
  && leftDate.getDate() === rightDate.getDate();

const getCalendarDates = currentMonth => {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const dates = [];

  for (let index = 0; index < firstDayIndex; index += 1) {
    dates.push(null);
  }

  for (let day = 1; day <= totalDays; day += 1) {
    dates.push(new Date(year, month, day));
  }

  return dates;
};

export default function CalendarDetails({ navigation }) {
  const { t } = useAppLanguage();
  const insets = useSafeAreaInsets();
  const today = useMemo(() => new Date(), []);
  const [currentMonth, setCurrentMonth] = useState(today);
  const [selectedDate, setSelectedDate] = useState(today);
  const [showShortcutCalendar, setShowShortcutCalendar] = useState(false);
  const [shortcutPickerMode, setShortcutPickerMode] = useState('');
  const [loading, setLoading] = useState(false);
  const [detailsByDate, setDetailsByDate] = useState({});
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadPanchangDetails = async () => {
      const dateKey = createDateKey(selectedDate);

      if (detailsByDate[dateKey]) {
        return;
      }

      setLoading(true);
      setErrorMessage('');

      try {
        const normalizedDetails = await fetchPanchangByDate(selectedDate);

        if (isMounted) {
          setDetailsByDate(prev => ({
            ...prev,
            [dateKey]: normalizedDetails,
          }));
        }
      } catch (error) {
        if (isMounted) {
          setDetailsByDate(prev => ({
            ...prev,
            [dateKey]: buildFallbackPanchangDetails(selectedDate),
          }));
          setErrorMessage(
            'Showing offline panchang details. Add your FreeAstro API key in src/config/panchangApi.js to enable live values.',
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadPanchangDetails();

    return () => {
      isMounted = false;
    };
  }, [detailsByDate, selectedDate]);

  const selectedDateKey = createDateKey(selectedDate);
  const selectedDetails =
    detailsByDate[selectedDateKey] ?? buildFallbackPanchangDetails(selectedDate);
  const calendarDates = useMemo(() => getCalendarDates(currentMonth), [currentMonth]);
  const availableInfoChips = useMemo(
    () => ([
      { label: 'Tithi', value: selectedDetails.tithi },
      { label: 'Nakshatra', value: selectedDetails.nakshatra },
      { label: 'Yoga', value: selectedDetails.yoga },
      { label: 'Karana', value: selectedDetails.karana },
      { label: 'Vaara', value: selectedDetails.vaara },
      { label: 'Masa', value: selectedDetails.masa },
      { label: 'Paksha', value: selectedDetails.paksha },
      { label: 'Special', value: selectedDetails.special, highlight: true },
      { label: 'Sunrise', value: selectedDetails.sunrise },
      { label: 'Sunset', value: selectedDetails.sunset },
      { label: 'Rahu Kalam', value: selectedDetails.rahuKalam },
      { label: 'Abhijit Muhurat', value: selectedDetails.abhijitMuhurat },
    ]).filter(item => isDetailValueAvailable(item.value)),
    [selectedDetails],
  );

  const yearOptions = useMemo(() => {
    const startYear = today.getFullYear() - Math.floor(MONTH_PICKER_YEARS / 2);
    return Array.from({ length: MONTH_PICKER_YEARS }, (_, index) => startYear + index);
  }, [today]);
  const headerHeight = Math.max(118, Math.max(insets.top, 10) + 72);
  const titleTop = headerHeight + 10;
  const subtitleTop = titleTop + 32;
  const headerAreaHeight = subtitleTop + 32;

  const changeMonth = step => {
    setCurrentMonth(previousMonth => {
      const nextMonth = new Date(previousMonth);
      nextMonth.setMonth(previousMonth.getMonth() + step);
      return nextMonth;
    });
    setShortcutPickerMode('');
  };

  const onSelectDate = date => {
    setSelectedDate(date);
    if (
      date.getMonth() !== currentMonth.getMonth()
      || date.getFullYear() !== currentMonth.getFullYear()
    ) {
      setCurrentMonth(date);
    }
  };

  const toggleShortcutPickerMode = mode => {
    setShortcutPickerMode(previousMode => (previousMode === mode ? '' : mode));
  };

  const onSelectShortcutMonth = monthIndex => {
    const nextDate = new Date(currentMonth);
    nextDate.setMonth(monthIndex);
    setCurrentMonth(nextDate);
    setShortcutPickerMode('');
  };

  const onSelectShortcutYear = year => {
    const nextDate = new Date(currentMonth);
    nextDate.setFullYear(year);
    setCurrentMonth(nextDate);
    setShortcutPickerMode('');
  };

  return (
    <View style={styles.container}>
      <View style={[styles.headerArea, { height: headerAreaHeight }]}>
        <Header navigation={navigation} />
        <Text style={[styles.screenTitle, { top: titleTop }]}>
          {t('dashboard.hinduCalendar')}
        </Text>
        <Text style={[styles.screenSubtitle, { top: subtitleTop }]}>
          {LOCATION_LABEL}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroDateBlock}>
            <Text style={styles.heroDay}>{selectedDate.getDate()}</Text>
            <View>
              <Text style={styles.heroMonth}>
                {selectedDate.toLocaleDateString('en-IN', {
                  month: 'long',
                  year: 'numeric',
                })}
              </Text>
              <Text style={styles.heroWeekday}>
                {selectedDate.toLocaleDateString('en-IN', { weekday: 'long' })}
              </Text>
            </View>
          </View>

          <View style={styles.heroActions}>
            <TouchableOpacity
              style={styles.todayButton}
              onPress={() => onSelectDate(today)}
            >
              <Text style={styles.todayButtonText}>Jump to Today</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.calendarShortcutButton}
              onPress={() => {
                setShortcutPickerMode('');
                setShowShortcutCalendar(true);
              }}
            >
              <CalendarIcon width={34} height={34} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Panchang Details</Text>
            {loading ? <ActivityIndicator size="small" color={colors.primaryDark} /> : null}
          </View>

          <Text style={styles.detailsDate}>
            {selectedDate.toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </Text>

          {errorMessage ? <Text style={styles.noticeText}>{errorMessage}</Text> : null}

          <View style={styles.infoGrid}>
            {availableInfoChips.map(item => (
              <InfoChip
                key={item.label}
                label={item.label}
                value={item.value}
                highlight={item.highlight}
              />
            ))}
          </View>
        </View>

      </ScrollView>

      <Modal
        animationType="fade"
        transparent
        visible={showShortcutCalendar}
        onRequestClose={() => setShowShortcutCalendar(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Date</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowShortcutCalendar(false)}
              >
                <Text style={styles.modalCloseText}>X</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalMonthRow}>
              <TouchableOpacity
                onPress={() => changeMonth(-1)}
                style={styles.arrowButton}
              >
                <Text style={styles.arrowText}>{'<'}</Text>
              </TouchableOpacity>

              <View style={styles.modalPickerTriggerRow}>
                <TouchableOpacity
                  style={styles.modalMonthLabelButton}
                  onPress={() => toggleShortcutPickerMode('month')}
                >
                  <Text style={styles.modalMonthLabel}>
                    {currentMonth.toLocaleDateString('en-IN', {
                      month: 'long',
                    })}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalYearLabelButton}
                  onPress={() => toggleShortcutPickerMode('year')}
                >
                  <Text style={styles.modalYearLabel}>
                    {currentMonth.toLocaleDateString('en-IN', {
                      year: 'numeric',
                    })}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => changeMonth(1)}
                style={styles.arrowButton}
              >
                <Text style={styles.arrowText}>{'>'}</Text>
              </TouchableOpacity>
            </View>

            {shortcutPickerMode ? (
              <View style={styles.pickerPanel}>
                {shortcutPickerMode === 'month' ? (
                  <View style={styles.monthList}>
                    {MONTH_OPTIONS.map((monthName, monthIndex) => {
                      const isActiveMonth = monthIndex === currentMonth.getMonth();

                      return (
                        <TouchableOpacity
                          key={`shortcut-${monthName}`}
                          onPress={() => onSelectShortcutMonth(monthIndex)}
                          style={[styles.monthPill, isActiveMonth && styles.monthPillActive]}
                        >
                          <Text
                            style={[
                              styles.monthPillText,
                              isActiveMonth && styles.monthPillTextActive,
                            ]}
                          >
                            {monthName}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : null}

                {shortcutPickerMode === 'year' ? (
                  <View style={styles.yearList}>
                    {yearOptions.map(year => {
                      const isActiveYear = year === currentMonth.getFullYear();

                      return (
                        <TouchableOpacity
                          key={`shortcut-${year}`}
                          onPress={() => onSelectShortcutYear(year)}
                          style={[styles.yearPill, isActiveYear && styles.yearPillActive]}
                        >
                          <Text
                            style={[
                              styles.yearPillText,
                              isActiveYear && styles.yearPillTextActive,
                            ]}
                          >
                            {year}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : null}
              </View>
            ) : null}

            {!shortcutPickerMode ? (
              <>
                <View style={styles.daysRow}>
                  {DAYS.map(day => (
                    <Text key={`modal-${day}`} style={styles.dayLabel}>
                      {day}
                    </Text>
                  ))}
                </View>

                <View style={styles.grid}>
                  {calendarDates.map((date, index) => {
                    if (!date) {
                      return <View key={`modal-empty-${index}`} style={styles.emptyDay} />;
                    }

                    const isSelected = isSameDay(date, selectedDate);
                    const isToday = isSameDay(date, today);

                    return (
                      <TouchableOpacity
                        key={`modal-${createDateKey(date)}`}
                        style={[
                          styles.dateCell,
                          isToday && styles.todayCell,
                          isSelected && styles.selectedCell,
                        ]}
                        onPress={() => {
                          onSelectDate(date);
                          setShortcutPickerMode('');
                          setShowShortcutCalendar(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dateCellText,
                            isSelected && styles.selectedCellText,
                          ]}
                        >
                          {date.getDate()}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function isDetailValueAvailable(value) {
  if (value == null) {
    return false;
  }

  const normalizedValue = String(value).trim();

  if (!normalizedValue) {
    return false;
  }

  return ![
    '-',
    '--',
    'n/a',
    'na',
    'null',
    'undefined',
    'not available',
    'not available.',
    'no data',
    'no data available',
    'no special observance listed',
    'no special observance',
  ].includes(normalizedValue.toLowerCase());
}

function InfoChip({ label, value, highlight = false }) {
  return (
    <View style={[styles.infoChip, highlight && styles.infoChipHighlight]}>
      <Text style={styles.infoChipLabel}>{label}</Text>
      <Text style={styles.infoChipValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerArea: {
    position: 'relative',
  },
  screenTitle: {
    position: 'absolute',
    left: 18,
    fontSize: 24,
    color: '#1D1D1D',
    fontFamily: fonts.bold,
  },
  screenSubtitle: {
    position: 'absolute',
    left: 18,
    fontSize: 12,
    color: colors.textPrimary,
    fontFamily: fonts.medium,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 36,
  },
  heroCard: {
    backgroundColor: '#FFF5D9',
    borderWidth: 1.5,
    borderColor: '#E6C783',
    borderRadius: 20,
    padding: 18,
    marginTop: 8,
    marginBottom: 14,
    shadowColor: '#D9A445',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  heroDateBlock: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroDay: {
    fontSize: 42,
    lineHeight: 48,
    color: '#7A4A00',
    fontFamily: fonts.bold,
    marginRight: 14,
  },
  heroMonth: {
    fontSize: 20,
    color: '#2A2A2A',
    fontFamily: fonts.bold,
  },
  heroWeekday: {
    marginTop: 2,
    fontSize: 14,
    color: colors.textPrimary,
    fontFamily: fonts.medium,
  },
  todayButton: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    width: '100%',
  },
  todayButtonText: {
    color: '#231F20',
    fontSize: 13,
    fontFamily: fonts.semiBold,
  },
  calendarShortcutButton: {
    minWidth: 52,
    minHeight: 52,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F0C24C',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(34, 24, 4, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFDF8',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E5D3AB',
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    color: '#1D1D1D',
    fontSize: 18,
    fontFamily: fonts.bold,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F2E5',
  },
  modalCloseText: {
    color: '#704700',
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  modalMonthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  modalPickerTriggerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalMonthLabel: {
    color: '#1D1D1D',
    fontSize: 17,
    fontFamily: fonts.bold,
  },
  modalMonthLabelButton: {
    minWidth: 132,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D3AB',
  },
  modalYearLabelButton: {
    marginLeft: 8,
    minWidth: 96,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D3AB',
  },
  modalYearLabel: {
    color: '#1D1D1D',
    fontSize: 17,
    fontFamily: fonts.bold,
  },
  dropdownArrow: {
    marginLeft: 10,
    color: '#8E5B00',
    fontSize: 12,
    fontFamily: fonts.bold,
  },
  detailsCard: {
    backgroundColor: '#FFFDF8',
    borderWidth: 1.5,
    borderColor: '#D6C096',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: '#1D1D1D',
    fontSize: 18,
    fontFamily: fonts.bold,
  },
  detailsDate: {
    marginTop: 4,
    color: colors.textPrimary,
    fontSize: 13,
    fontFamily: fonts.medium,
  },
  noticeText: {
    marginTop: 12,
    color: '#9B5C00',
    fontSize: 12,
    lineHeight: 18,
    fontFamily: fonts.medium,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  infoChip: {
    width: '48%',
    backgroundColor: '#FEF7E9',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E9D5AA',
    minHeight: 88,
  },
  infoChipHighlight: {
    backgroundColor: '#FFF0DD',
    borderColor: '#F3BD7B',
  },
  infoChipLabel: {
    color: '#7A4A00',
    fontSize: 12,
    marginBottom: 8,
    fontFamily: fonts.semiBold,
  },
  infoChipValue: {
    color: '#222222',
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.medium,
  },
  arrowButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF4D3',
  },
  arrowText: {
    fontSize: 18,
    color: '#704700',
    fontFamily: fonts.bold,
  },
  pickerPanel: {
    marginTop: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D3AB',
    borderRadius: 18,
    padding: 12,
  },
  monthList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  yearList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  monthPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F8F2E5',
    marginRight: 8,
    marginBottom: 8,
  },
  monthPillActive: {
    backgroundColor: colors.primary,
  },
  monthPillText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fonts.medium,
  },
  monthPillTextActive: {
    fontFamily: fonts.semiBold,
  },
  yearPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F8F2E5',
    marginRight: 8,
    marginBottom: 8,
  },
  yearPillActive: {
    backgroundColor: colors.primary,
  },
  yearPillText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fonts.medium,
  },
  yearPillTextActive: {
    fontFamily: fonts.semiBold,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 8,
  },
  dayLabel: {
    width: '14.28%',
    textAlign: 'center',
    color: '#86642B',
    fontSize: 12,
    fontFamily: fonts.semiBold,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyDay: {
    width: '14.28%',
    height: 54,
  },
  dateCell: {
    width: '14.28%',
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    marginBottom: 6,
  },
  dateCellText: {
    color: '#272727',
    fontSize: 15,
    fontFamily: fonts.medium,
  },
  todayCell: {
    borderWidth: 1.5,
    borderColor: '#F09100',
  },
  selectedCell: {
    backgroundColor: '#FEE87D',
  },
  selectedCellText: {
    fontFamily: fonts.bold,
  },
});
