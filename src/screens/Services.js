import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Header from '../components/Header';
import SearchBar from '../components/ui/SearchBar';
import CategoryButton from '../components/ui/CategoryButton';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import ArrowIcon from '../assets/images/ArrowIcon.svg';
import { fetchLocationTree, getLocationOptions } from '../config/locationApi';
import { getActiveMemberPhone } from '../utils/authSession';
import {
  getAllMembers,
  getMemberByPhone,
  initDatabase,
} from '../database/app.db';
import { useAppLanguage } from '../context/AppLanguageContext';

function formatPhone(phone) {
  const value = String(phone || '').trim();
  return value || '-';
}

function getMemberCategory(member) {
  return member.profession || 'Others';
}

function formatLocationSummary(location) {
  if (!location) return '';

  return [
    location.city,
    location.taluk,
    location.district,
    location.state,
  ]
    .filter(Boolean)
    .join(', ');
}

function matchesLocation(member, locationFilter) {
  return (!locationFilter.state || member.state === locationFilter.state)
    && (!locationFilter.district || member.district === locationFilter.district)
    && (!locationFilter.taluk || member.taluk === locationFilter.taluk)
    && (!locationFilter.city || member.city === locationFilter.city);
}

export default function Services({ navigation }) {
  const { t } = useAppLanguage();
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [locationTree, setLocationTree] = useState([]);
  const [myLocation, setMyLocation] = useState(null);
  const [locationMode, setLocationMode] = useState('all');
  const [stateVal, setStateVal] = useState('');
  const [district, setDistrict] = useState('');
  const [taluk, setTaluk] = useState('');
  const [city, setCity] = useState('');
  const [picker, setPicker] = useState({ visible: false, type: null });

  const loadMembers = useCallback(async () => {
    await initDatabase();
    const [nextMembers, activePhone, nextLocationTree] = await Promise.all([
      getAllMembers(),
      getActiveMemberPhone(),
      fetchLocationTree(),
    ]);

    let nextMyLocation = null;
    if (activePhone) {
      const activeMember = await getMemberByPhone(activePhone);
      if (activeMember) {
        nextMyLocation = {
          state: activeMember.state || '',
          district: activeMember.district || '',
          taluk: activeMember.taluk || '',
          city: activeMember.city || '',
        };
      }
    }

    setMembers(nextMembers);
    setLocationTree(nextLocationTree);
    setMyLocation(nextMyLocation);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMembers().catch(() => {
        setMembers([]);
      });
    }, [loadMembers]),
  );

  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(
      members.map(getMemberCategory).filter(Boolean),
    )];

    return ['All', ...uniqueCategories];
  }, [members]);

  const locationOptions = useMemo(
    () => getLocationOptions(locationTree, {
      state: stateVal,
      district,
      taluk,
      city,
    }),
    [city, district, locationTree, stateVal, taluk],
  );

  const selectedLocationFilter = useMemo(() => ({
    state: stateVal,
    district,
    taluk,
    city,
  }), [city, district, stateVal, taluk]);

  const activeLocationFilter = useMemo(() => {
    if (locationMode === 'my') {
      return myLocation || null;
    }

    if (locationMode === 'selected') {
      return selectedLocationFilter;
    }

    return null;
  }, [locationMode, myLocation, selectedLocationFilter]);

  const filteredMembers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return members.filter(member => {
      const category = getMemberCategory(member);
      const matchesCategory = selectedCategory === 'All' || category === selectedCategory;
      const locationMatches = !activeLocationFilter || matchesLocation(member, activeLocationFilter);
      const matchesSearch = !keyword || [
        member.fullName,
        category,
        member.phone,
        member.location,
      ]
        .filter(Boolean)
        .some(value => String(value).toLowerCase().includes(keyword));

      return matchesCategory && locationMatches && matchesSearch;
    });
  }, [activeLocationFilter, members, search, selectedCategory]);

  const pickerData = useMemo(() => {
    switch (picker.type) {
      case 'state':
        return locationOptions.states;
      case 'district':
        return locationOptions.districts;
      case 'taluk':
        return locationOptions.taluks;
      case 'city':
        return locationOptions.cities;
      default:
        return [];
    }
  }, [locationOptions, picker.type]);

  const closePicker = () => setPicker({ visible: false, type: null });

  const openPicker = type => {
    const hasOptions = {
      state: locationOptions.states.length > 0,
      district: Boolean(stateVal) && locationOptions.districts.length > 0,
      taluk: Boolean(district) && locationOptions.taluks.length > 0,
      city: Boolean(taluk) && locationOptions.cities.length > 0,
    };

    if (!hasOptions[type]) {
      return;
    }

    setPicker({ visible: true, type });
  };

  const onPick = item => {
    if (picker.type === 'state') {
      setStateVal(item);
      setDistrict('');
      setTaluk('');
      setCity('');
    }

    if (picker.type === 'district') {
      setDistrict(item);
      setTaluk('');
      setCity('');
    }

    if (picker.type === 'taluk') {
      setTaluk(item);
      setCity('');
    }

    if (picker.type === 'city') {
      setCity(item);
    }

    closePicker();
  };

  const selectedLocationSummary = [city, taluk, district, stateVal]
    .filter(Boolean)
    .join(', ');

  const activeLocationSummary = locationMode === 'my'
    ? (formatLocationSummary(myLocation) || t('services.noSavedLocation'))
    : locationMode === 'selected'
      ? (selectedLocationSummary || t('services.selectLocation'))
      : t('services.allLocations');

  const renderMember = ({ item }) => {
    const category = getMemberCategory(item);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.memberBlock}>
            <Text style={styles.memberName}>{item.fullName || '-'}</Text>
            <Text style={styles.memberLocation} numberOfLines={1}>
              {item.location || t('services.locationNotAvailable')}
            </Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View style={[styles.infoBox, styles.infoBoxSpacing]}>
            <Text style={styles.infoLabel}>{t('services.profession')}</Text>
            <Text style={styles.infoValue}>{category}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>{t('services.contactNumber')}</Text>
            <Text style={styles.infoValue}>{formatPhone(item.phone)}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header navigation={navigation} />

      <View style={styles.body}>
        <Text style={styles.title}>{t('services.title')}</Text>

        <View style={styles.searchWrapper}>
          <SearchBar value={search} onChangeText={setSearch} />
        </View>

        <View style={styles.locationSection}>
          <Text style={styles.sectionTitle}>{t('services.location')}</Text>

          <View style={styles.locationSearchCard}>
            <Text style={styles.locationSearchLabel}>{t('services.locationSearch')}</Text>
            <Text style={styles.locationSearchValue} numberOfLines={1}>
              {activeLocationSummary}
            </Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.locationActionRowWrap}>
              <TouchableOpacity
                activeOpacity={0.9}
                style={[styles.locationChip, locationMode === 'all' && styles.locationChipActive]}
                onPress={() => setLocationMode('all')}
              >
                <Text style={[styles.locationChipText, locationMode === 'all' && styles.locationChipTextActive]}>
                  {t('services.allLocations')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                style={[styles.locationChip, locationMode === 'my' && styles.locationChipActive]}
                onPress={() => setLocationMode('my')}
              >
                <Text style={[styles.locationChipText, locationMode === 'my' && styles.locationChipTextActive]}>
                  {t('services.myLocation')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                style={[styles.locationChip, locationMode === 'selected' && styles.locationChipActive]}
                onPress={() => setLocationMode('selected')}
              >
                <Text style={[styles.locationChipText, locationMode === 'selected' && styles.locationChipTextActive]}>
                  {t('services.selectLocation')}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          {locationMode === 'selected' ? (
            <View style={styles.locationPickerWrap}>
              <View style={styles.selectorGridCompact}>
                <TouchableOpacity
                  style={[styles.selectorRowCompact, styles.selectorCompactSpacing]}
                  onPress={() => openPicker('state')}
                  activeOpacity={0.9}
                >
                  <Text style={styles.selectorLabel}>{t('services.state')}</Text>
                  <View style={styles.selectorValueWrap}>
                    <Text style={[styles.selectorValue, !stateVal && styles.selectorPlaceholder]} numberOfLines={1}>
                      {stateVal || t('services.select')}
                    </Text>
                    <ArrowIcon width={16} height={9} />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.selectorRowCompact, !stateVal && styles.disabledSelector]}
                  onPress={() => openPicker('district')}
                  activeOpacity={0.9}
                >
                  <Text style={styles.selectorLabel}>{t('services.district')}</Text>
                  <View style={styles.selectorValueWrap}>
                    <Text style={[styles.selectorValue, !district && styles.selectorPlaceholder]} numberOfLines={1}>
                      {district || (stateVal ? t('services.select') : t('services.selectState'))}
                    </Text>
                    <ArrowIcon width={16} height={9} />
                  </View>
                </TouchableOpacity>
              </View>

              <View style={styles.selectorGridCompact}>
                <TouchableOpacity
                  style={[styles.selectorRowCompact, styles.selectorCompactSpacing, !district && styles.disabledSelector]}
                  onPress={() => openPicker('taluk')}
                  activeOpacity={0.9}
                >
                  <Text style={styles.selectorLabel}>{t('services.taluk')}</Text>
                  <View style={styles.selectorValueWrap}>
                    <Text style={[styles.selectorValue, !taluk && styles.selectorPlaceholder]} numberOfLines={1}>
                      {taluk || (district ? t('services.select') : t('services.selectDistrict'))}
                    </Text>
                    <ArrowIcon width={16} height={9} />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.selectorRowCompact, !taluk && styles.disabledSelector]}
                  onPress={() => openPicker('city')}
                  activeOpacity={0.9}
                >
                  <Text style={styles.selectorLabel}>{t('services.city')}</Text>
                  <View style={styles.selectorValueWrap}>
                    <Text style={[styles.selectorValue, !city && styles.selectorPlaceholder]} numberOfLines={1}>
                      {city || (taluk ? t('services.select') : t('services.selectTaluk'))}
                    </Text>
                    <ArrowIcon width={16} height={9} />
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.categoryRow}>
            {categories.map(category => (
              <CategoryButton
                key={category}
                label={category}
                active={selectedCategory === category}
                onPress={() => setSelectedCategory(category)}
              />
            ))}
          </View>
        </ScrollView>
      </View>

      <View style={styles.listSection}>
        <FlatList
          data={filteredMembers}
          keyExtractor={item => String(item.id)}
          renderItem={renderMember}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={(
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateTitle}>{t('services.noMembersFound')}</Text>
              <Text style={styles.emptyStateText}>
                {t('services.tryChangingFilters')}
              </Text>
            </View>
          )}
        />

        <Modal visible={picker.visible} transparent animationType="slide" onRequestClose={closePicker}>
          <TouchableWithoutFeedback onPress={closePicker}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={styles.modalBox}>
                  <FlatList
                    data={pickerData}
                    keyExtractor={(item, index) => `${item}-${index}`}
                    renderItem={({ item }) => (
                      <TouchableOpacity style={styles.modalRow} onPress={() => onPick(item)}>
                        <Text style={styles.modalText}>{item}</Text>
                      </TouchableOpacity>
                    )}
                    ItemSeparatorComponent={() => <View style={styles.modalDivider} />}
                  />
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 24,
    marginTop: 8,
    color: '#5F5E62',
    fontWeight: '700',
  },
  searchWrapper: {
    marginTop: 4,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    color: '#5F5E62',
    fontFamily: fonts.bold,
    marginBottom: 10,
  },
  locationSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E0B97C',
    padding: 12,
    marginBottom: 8,
  },
  locationSearchCard: {
    backgroundColor: '#FEFAF3',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6D8BD',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
  },
  locationSearchLabel: {
    fontSize: 11,
    color: '#73757A',
    fontFamily: fonts.medium,
  },
  locationSearchValue: {
    marginTop: 2,
    fontSize: 13,
    color: '#232D34',
    fontFamily: fonts.semiBold,
    lineHeight: 16,
  },
  locationActionRowWrap: {
    flexDirection: 'row',
    paddingBottom: 2,
  },
  locationChip: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6D8BD',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  locationChipActive: {
    borderColor: '#CC7604',
    backgroundColor: '#FFF8E8',
  },
  locationChipText: {
    fontSize: 12,
    color: '#5F5E62',
    fontFamily: fonts.semiBold,
  },
  locationChipTextActive: {
    color: '#000000',
  },
  locationPickerWrap: {
    marginTop: 8,
  },
  selectorGridCompact: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  selectorRowCompact: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6D8BD',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  selectorCompactSpacing: {
    marginRight: 8,
  },
  disabledSelector: {
    opacity: 0.6,
  },
  selectorLabel: {
    fontSize: 11,
    color: '#73757A',
    fontFamily: fonts.medium,
    marginBottom: 6,
  },
  selectorValueWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorValue: {
    flex: 1,
    marginRight: 12,
    fontSize: 13,
    color: '#232D34',
    fontFamily: fonts.semiBold,
  },
  selectorPlaceholder: {
    color: '#8D8F94',
  },
  categoryRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  listSection: {
    flex: 1,
    paddingHorizontal: 16,
  },
  listContent: {
    paddingBottom: 120,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: '#E0B97C',
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  memberBlock: {
    flex: 1,
    marginRight: 12,
  },
  memberName: {
    fontSize: 15,
    color: '#000000',
    fontFamily: fonts.bold,
  },
  memberLocation: {
    marginTop: 2,
    fontSize: 12,
    color: '#73757A',
    fontFamily: fonts.medium,
  },
  cardFooter: {
    flexDirection: 'row',
  },
  infoBox: {
    flex: 1,
    backgroundColor: '#FEFAF3',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E6D8BD',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  infoBoxSpacing: {
    marginRight: 8,
  },
  infoLabel: {
    fontSize: 10,
    color: '#73757A',
    fontFamily: fonts.medium,
  },
  infoValue: {
    marginTop: 2,
    fontSize: 12,
    color: '#FEB815',
    fontFamily: fonts.semiBold,
  },
  emptyState: {
    marginTop: 12,
    backgroundColor: colors.background,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E0B97C',
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  emptyStateTitle: {
    fontSize: 16,
    color: '#000000',
    fontFamily: fonts.bold,
    marginBottom: 4,
  },
  emptyStateText: {
    fontSize: 13,
    color: '#73757A',
    fontFamily: fonts.medium,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '55%',
    paddingVertical: 14,
  },
  modalRow: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  modalText: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: '#232D34',
  },
  modalDivider: {
    height: 1,
    backgroundColor: '#F1E1C2',
    marginHorizontal: 20,
  },
});
