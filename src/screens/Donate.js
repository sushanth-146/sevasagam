import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Modal,
  Pressable,
  TextInput,
} from 'react-native';
import DonateButton from '../components/ui/DonateButton';
import SearchBar from '../components/ui/SearchBar';
import CategoryTag from '../components/ui/Category';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import Location from '../assets/icons/Location.png';
import Header from '../components/Header';
import { useAppLanguage } from '../context/AppLanguageContext';
import { fetchNeedList } from '../config/brahmashreeApi';

export default function Donate({ navigation }) {
  const { t } = useAppLanguage();
  const [selectedCategory] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [donations, setDonations] = useState([]);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [donationAmount, setDonationAmount] = useState('');
  const [donationError, setDonationError] = useState('');

  /* const categories = [
    { value: 'All', label: t('bhajan.all') },
    { value: 'Medical', label: t('donate.categoryMedical') || 'Medical' },
    { value: 'Education', label: t('stories.education') || 'Education' },
    { value: 'Food', label: t('donate.categoryFood') || 'Food' },
    { value: 'Marriage', label: t('donate.categoryMarriage') || 'Marriage' },
  ]; */

  useEffect(() => {
    let mounted = true;

    fetchNeedList().then(items => {
      if (mounted) {
        setDonations(items);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  const filteredDonations = useMemo(
    () =>
      donations.filter(item => {
        const goalAmount = Number(item.amount ?? 0);
        const raisedAmount = Number(item.raisedAmount ?? 0);
        const isOpenForDonation = raisedAmount < goalAmount;

        const matchesCategory =
          selectedCategory === 'All' || item.category === selectedCategory;

        const matchesSearch =
          item.title.toLowerCase().includes(searchText.toLowerCase()) ||
          item.description.toLowerCase().includes(searchText.toLowerCase()) ||
          item.contactNumber.toLowerCase().includes(searchText.toLowerCase());

        return isOpenForDonation && matchesCategory && matchesSearch;
      }),
    [donations, searchText, selectedCategory],
  );

  const closeDonateModal = () => {
    setSelectedDonation(null);
    setDonationAmount('');
    setDonationError('');
  };

  const openDonateModal = donation => {
    setSelectedDonation(donation);
    setDonationAmount('');
    setDonationError('');
  };

  const remainingAmount = selectedDonation
    ? Math.max(
        Number(selectedDonation.amount ?? 0) -
          Number(selectedDonation.raisedAmount ?? 0),
        0,
      )
    : 0;

  const handleDonationAmountChange = text => {
    const numericText = text.replace(/[^0-9]/g, '');
    setDonationAmount(numericText);

    if (!numericText) {
      setDonationError('');
      return;
    }

    if (Number(numericText) > remainingAmount) {
      setDonationError(`Amount cannot exceed ${formatAmount(remainingAmount)}`);
      return;
    }

    setDonationError('');
  };

  const handleDonateSubmit = () => {
    const amount = Number(donationAmount);

    if (!selectedDonation || !amount) {
      return;
    }

    if (amount > remainingAmount) {
      setDonationError(`Amount cannot exceed ${formatAmount(remainingAmount)}`);
      return;
    }

    setDonations(currentDonations =>
      currentDonations.map(item =>
        item.id === selectedDonation.id
          ? {
              ...item,
              raisedAmount: Number(item.raisedAmount ?? 0) + amount,
            }
          : item,
      ),
    );

    closeDonateModal();
  };

  return (
    <View style={styles.container}>
      <Header navigation={navigation} />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.title}>{t('dashboard.needsDonate')}</Text>

          <View style={styles.searchWrapper}>
            <View style={styles.searchAlign}>
              <SearchBar value={searchText} onChangeText={setSearchText} />
            </View>
          </View>

          {/* Needs & Donate category filters are intentionally hidden for now.
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.categoryRow}>
              {categories.map(cat => (
                <CategoryButton
                  key={cat.value}
                  label={cat.label}
                  active={selectedCategory === cat.value}
                  onPress={() => setSelectedCategory(cat.value)}
                />
              ))}
            </View>
          </ScrollView>
          */}

          {filteredDonations.length === 0 ? (
            <Text style={styles.noResult}>{t('donate.noResults') || 'No results found'}</Text>
          ) : (
            filteredDonations.map(item => (
              <DonationCard
                key={item.id}
                item={item}
                t={t}
                onDonatePress={openDonateModal}
              />
            ))
          )}
        </ScrollView>
      </View>

      <Modal
        visible={Boolean(selectedDonation)}
        transparent
        animationType="fade"
        onRequestClose={closeDonateModal}
      >
        <Pressable style={styles.modalOverlay} onPress={closeDonateModal}>
          <Pressable style={styles.modalCard} onPress={() => null}>
            <Text style={styles.modalTitle}>
              {t('donate.donateNow') || 'Donate Now'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {selectedDonation?.title || ''}
            </Text>
            <Text style={styles.modalHint}>
              {`Enter amount (max ${formatAmount(remainingAmount)})`}
            </Text>

            <TextInput
              value={donationAmount}
              onChangeText={handleDonationAmountChange}
              placeholder="Enter amount"
              placeholderTextColor="#9A8F7A"
              keyboardType="numeric"
              style={styles.amountInput}
              maxLength={7}
            />
            {donationError ? (
              <Text style={styles.errorText}>{donationError}</Text>
            ) : null}

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalActionButton, styles.modalSecondaryButton]}
                onPress={closeDonateModal}
              >
                <Text
                  style={[
                    styles.modalActionText,
                    styles.modalSecondaryButtonText,
                  ]}
                >
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modalActionButton,
                  styles.modalPrimaryButton,
                  (!donationAmount || Boolean(donationError)) &&
                    styles.modalActionButtonDisabled,
                ]}
                onPress={handleDonateSubmit}
                disabled={!donationAmount || Boolean(donationError)}
              >
                <Text style={styles.modalActionText}>Continue</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const formatAmount = amount => `\u20B9${Number(amount).toLocaleString('en-IN')}`;

function DonationCard({ item, t, onDonatePress }) {
  const goalAmount = Number(item.amount ?? 0);
  const raisedAmount = Math.min(Number(item.raisedAmount ?? 0), goalAmount);
  const progress = goalAmount > 0 ? raisedAmount / goalAmount : 0;
  const progressPercent = Math.round(progress * 100);
  const donationClosed = goalAmount > 0 && raisedAmount >= goalAmount;
  const hasImage = typeof item.image === 'string' && item.image.trim().length > 0;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        {hasImage ? (
          <Image source={{ uri: item.image }} style={styles.cardImage} />
        ) : (
          <View style={styles.cardImageFallback}>
            <Text style={styles.cardImageFallbackText}>
              {item.name?.charAt(0)?.toUpperCase() || 'N'}
            </Text>
          </View>
        )}

        <View style={styles.cardHeaderText}>
          <Text style={styles.cardName}>{item.title}</Text>

          <View style={styles.locationRow}>
            <Image source={Location} style={styles.location} />
            <Text style={styles.locationText}>{item.contactNumber || '-'}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.cardDesc}>{item.description}</Text>

      <View style={styles.progressSection}>
        <Text style={styles.progressText}>
          {t('donate.progress', {
            raised: formatAmount(raisedAmount),
            goal: formatAmount(goalAmount),
          })}
        </Text>

        {!donationClosed ? (
          <View style={styles.progressRow}>
            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: `${progress * 100}%` }]}
              />
            </View>

            <View style={styles.progressBadge}>
              <Text style={styles.progressBadgeText}>{progressPercent}%</Text>
            </View>
          </View>
        ) : null}
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.footerLeft}>
          {item.category !== 'All' ? <CategoryTag label={item.category} /> : null}
        </View>

        {!donationClosed ? (
          <DonateButton
            onPress={() => onDonatePress(item)}
            title={t('donate.donateNow')}
          />
        ) : null}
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
    fontFamily: fonts.semiBold,
    flex: 1,
    paddingHorizontal: 12,
  },

  title: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 6,
    marginBottom: 4,
    color: '#5F5E62',
    lineHeight: 30,
  },

  categoryRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },

  searchWrapper: {
    marginTop: 2,
    marginBottom: 8,
  },

  searchAlign: {
    width: '100%',
  },

  noResult: {
    textAlign: 'center',
    marginTop: 40,
    color: '#777',
  },

  loadingWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    gap: 8,
  },

  loadingText: {
    fontFamily: fonts.regular,
    color: '#777',
  },

  card: {
    backgroundColor: '#FEFDFD',
    borderRadius: 12,
    marginBottom: 10,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#D6C096',
    padding: 10,
    elevation: 4,
    shadowColor: '#F9D7A2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    paddingLeft: 14,
    paddingRight: 12,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },

  cardHeaderText: {
    flex: 1,
    justifyContent: 'center',
    paddingLeft: 4,
  },

  cardImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 10,
  },

  cardImageFallback: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE87D',
    borderWidth: 1,
    borderColor: '#D6C096',
  },

  cardImageFallbackText: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: '#CC7604',
  },

  cardName: {
    fontFamily: fonts.semiBold,
    color: '#5F5E62',
    fontWeight: '600',
    fontSize: 15,
    lineHeight: 20,
  },
  scrollContent: {
    paddingBottom: 24,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 1,
  },

  location: {
    width: 14,
    height: 12,
    marginRight: 5,
  },

  locationText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: '#5F5E62',
    lineHeight: 16,
  },

  cardTitle: {
    fontFamily: fonts.semiBold,
    lineHeight: 20,
    fontSize: 15,
    color: '#5F5E62',
  },

  cardDesc: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: '#5F5E62',
    marginTop: 6,
    marginBottom: 6,
    lineHeight: 17,
    paddingLeft: 4,
  },

  progressSection: {
    width: '62%',
    minWidth: 150,
    maxWidth: 190,
  },

  progressText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: '#5F5E62',
    marginBottom: 6,
    paddingLeft: 4,
  },

  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 6,
    marginLeft: 4,
  },

  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#E7D9BE',
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#FDB515',
  },

  progressBadge: {
    minWidth: 34,
    marginLeft: 5,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF2CC',
    borderWidth: 1,
    borderColor: '#F3C65B',
  },

  progressBadgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 9,
    color: '#A66A00',
  },

  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingLeft: 4,
  },

  footerLeft: {
    flexDirection: 'column',
    gap: 6,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(35, 26, 12, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  modalCard: {
    backgroundColor: '#FFF9EE',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#D6C096',
  },

  modalTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 22,
    color: '#5F5E62',
    marginBottom: 4,
  },

  modalSubtitle: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: '#7A6F5A',
    marginBottom: 8,
  },

  modalHint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: '#7A6F5A',
    marginBottom: 12,
  },

  amountInput: {
    height: 48,
    borderWidth: 1,
    borderColor: '#D6C096',
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    color: '#3B3428',
    fontFamily: fonts.semiBold,
    fontSize: 16,
  },

  errorText: {
    marginTop: 8,
    color: '#C62828',
    fontFamily: fonts.semiBold,
    fontSize: 13,
  },

  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 18,
  },

  modalActionButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalSecondaryButton: {
    backgroundColor: '#EFE2C7',
  },

  modalPrimaryButton: {
    backgroundColor: '#F6B73C',
  },

  modalActionButtonDisabled: {
    opacity: 0.5,
  },

  modalActionText: {
    fontFamily: fonts.semiBold,
    color: '#2F2618',
    fontSize: 15,
  },

  modalSecondaryButtonText: {
    color: '#6E624E',
  },
});
