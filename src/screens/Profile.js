import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  ActivityIndicator,
  Platform,
  Modal,
  Alert,
  TouchableWithoutFeedback,
} from 'react-native';

import CurvedShape from '../components/svg/CurvedShape';
import EditPencil from '../assets/images/EditPencil.svg';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { styles } from './Profile.styles';
import {
  getLatestMember,
  getMemberByPhone,
  initDatabase,
  upsertRemoteMemberDetail,
  updateMemberById,
} from '../database/app.db';
import { toTitleCase } from '../utils/text';
import ProfileAvatar from '../components/ui/ProfileAvatar';
import StatusMessageBanner from '../components/ui/StatusMessageBanner';
import { pickProfilePhoto } from '../utils/imagePicker';
import { clearStoredAuthState, getActiveMemberPhone } from '../utils/authSession';
import { useAppLanguage } from '../context/AppLanguageContext';
import useSaveLocalizedStrings from '../hooks/UseSaveLocalizedStrings';
import {
  fetchMemberDetail,
  updateMemberDetail,
  uploadProfilePicture,
} from '../config/brahmashreeApi';
import {
  getLocalFirstValue,
  getMeaningfulValue,
  loadMergedMemberProfile,
} from '../utils/memberProfile';
import { resolveSanghaLabel } from '../utils/sangha';
import { buildProfilePhotoFile } from '../utils/uploadProfilePhoto';

const DEFAULT_PROFILE = {
  id: null,
  name: '-',
  memberId: '-',
  gender: '-',
  mobile: '-',
  pangada: '-',
  address: '-',
  postalCode: '-',
  sangha: '-',
  profession: '-',
  language: 'English',
  email: 'info@sevasagam.com',
  helpPhone: '+91 6364861028',
  photoUri: '',
};

const formatPhoneNumber = value => {
  const normalizedValue = String(value ?? '').trim();

  if (!normalizedValue || normalizedValue === '-') {
    return '-';
  }

  return normalizedValue.startsWith('+') ? normalizedValue : `+${normalizedValue}`;
};

const translateProfileValue = (value, t) => {
  const normalizedValue = String(value || '').trim().toLowerCase();

  const translationByValue = {
    male: t('memberRegistration.genderMale'),
    female: t('memberRegistration.genderFemale'),
    other: t('memberRegistration.genderOther'),
    business: t('memberRegistration.professionBusinessValue'),
    job: t('memberRegistration.professionJobValue'),
    retail: t('memberRegistration.professionRetail'),
    wholesale: t('memberRegistration.professionWholesale'),
    manufacturing: t('memberRegistration.professionManufacturing'),
    services: t('memberRegistration.professionServices'),
    government: t('memberRegistration.professionGovernment'),
    private: t('memberRegistration.professionPrivate'),
    'skilled worker': t('memberRegistration.professionSkilledWorker'),
  };

  return translationByValue[normalizedValue] || value;
};

const getProfessionName = professionValue => {
  if (!professionValue) return '-';

  const numValue = Number(professionValue);
  if (Number.isFinite(numValue)) {
    const professionMap = {
      0: 'None',
      1: 'Business',
      2: 'Job',
    };
    return professionMap[numValue] || String(professionValue);
  }

  return String(professionValue);
};

export default function Profile() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const safeEdges = ['left', 'right', 'bottom'];
  const topInset = Math.max(insets.top, 10);
  const { languageOptions, selectedLanguage, t } = useAppLanguage();
  const { saveLanguage } = useSaveLocalizedStrings();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [photoModalVisible, setPhotoModalVisible] = useState(false);
  const [photoPreviewVisible, setPhotoPreviewVisible] = useState(false);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [photoUploadMessage, setPhotoUploadMessage] = useState('');

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const {
        localMember,
        remoteMember,
        mergedMember,
        hasAnyData,
      } = await loadMergedMemberProfile();

      if (hasAnyData) {
        const address = getMeaningfulValue(
          getLocalFirstValue(localMember?.address, remoteMember?.address, ''),
          '',
        );

        setProfile({
          ...DEFAULT_PROFILE,
          id: mergedMember.id || null,
          name: toTitleCase(getLocalFirstValue(localMember?.fullName, remoteMember?.fullName)) || '-',
          memberId: String(getMeaningfulValue(mergedMember.memberId, mergedMember.id)),
          gender: toTitleCase(getLocalFirstValue(localMember?.gender, remoteMember?.gender)) || '-',
          mobile: formatPhoneNumber(getMeaningfulValue(mergedMember.phone, mergedMember.mobileNumber)),
          pangada: toTitleCase(getLocalFirstValue(localMember?.pangada, remoteMember?.pangada)) || '-',
          address: toTitleCase(address).replace(/^-$/, '') || '-',
          postalCode: getMeaningfulValue(
            getLocalFirstValue(localMember?.postalCode, remoteMember?.pincode, ''),
            getLocalFirstValue(localMember?.pincode, remoteMember?.pincode, ''),
            '-',
          ),
          sangha: toTitleCase(
            resolveSanghaLabel(getLocalFirstValue(localMember?.sangha, remoteMember?.sangha)),
          ) || '-',
          profession: getLocalFirstValue(localMember?.profession, remoteMember?.profession) || '-',
          email: getMeaningfulValue(mergedMember.email, DEFAULT_PROFILE.email),
          photoUri: mergedMember.photoUri || '',
          fullName: getLocalFirstValue(localMember?.fullName, remoteMember?.fullName, ''),
          state: getLocalFirstValue(localMember?.state, remoteMember?.state, ''),
          district: getLocalFirstValue(localMember?.district, remoteMember?.district, ''),
          city: getLocalFirstValue(localMember?.city, remoteMember?.city, ''),
          area: getLocalFirstValue(localMember?.area, remoteMember?.area, ''),
          taluk: getLocalFirstValue(localMember?.taluk, remoteMember?.taluk, ''),
          pincode: getMeaningfulValue(
            getLocalFirstValue(localMember?.postalCode, remoteMember?.pincode, ''),
            getLocalFirstValue(localMember?.pincode, remoteMember?.pincode, ''),
            '',
          ),
          sanghaId: getMeaningfulValue(localMember?.sanghaId, remoteMember?.sanghaId, ''),
          professionType: getLocalFirstValue(localMember?.professionType, remoteMember?.professionType, ''),
          professionValue: getLocalFirstValue(localMember?.professionValue, remoteMember?.profession, ''),
          professionOther: getLocalFirstValue(localMember?.professionOther, remoteMember?.professionOther, ''),
        });
        return;
      }

      setProfile({
        ...DEFAULT_PROFILE,
        mobile: fallbackPhone,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile]),
  );

  const openPhotoPreview = () => {
    setPhotoPreviewVisible(true);
  };

  const closePhotoPreview = () => {
    setPhotoPreviewVisible(false);
  };

  const openUrl = async url => {
    try {
      await Linking.openURL(url);
    } catch (e) {}
  };

  const openPhotoModal = () => {
    setPhotoModalVisible(true);
  };

  const closePhotoModal = () => {
    setPhotoModalVisible(false);
  };

  const savePhotoUri = useCallback(async photoAsset => {
    const uri = String(photoAsset?.uri || photoAsset || '').trim();
    const resolvedRemoteMemberId = Number(profile.id) || Number(profile.memberId) || 0;

    if (!resolvedRemoteMemberId && !uri) {
      Alert.alert(t('common.alert'), t('profile.noMemberProfile'));
      return;
    }

    try {
      await initDatabase();
      const activePhone = await getActiveMemberPhone();
      const localMember = activePhone
        ? await getMemberByPhone(activePhone)
        : await getLatestMember();
      const localMemberId = localMember?.id || Number(profile.id) || null;
      let nextPhotoUri = uri || '';

      if (uri) {
        const photoFile = buildProfilePhotoFile(photoAsset);
        const uploadResult = await uploadProfilePicture({
          memberId: resolvedRemoteMemberId || undefined,
          file: photoFile,
        });
        const uploadedPhotoUri = String(uploadResult.url || '').trim();
        let syncedPhotoUri = uploadedPhotoUri;

        if (uploadedPhotoUri) {
          try {
            await updateMemberDetail({
              id: resolvedRemoteMemberId || undefined,
              memberId: resolvedRemoteMemberId || undefined,
              fullName: profile.fullName || profile.name,
              photoUri: uploadedPhotoUri,
              photo: uploadedPhotoUri,
              photoUrl: uploadedPhotoUri,
              profilePhoto: uploadedPhotoUri,
              image: uploadedPhotoUri,
              imageUrl: uploadedPhotoUri,
            });
          } catch (error) {}

          try {
            await upsertRemoteMemberDetail(
              {
                id: resolvedRemoteMemberId,
                memberId: resolvedRemoteMemberId,
                fullName: profile.fullName || profile.name,
                phone: profile.mobile,
                photoUri: uploadedPhotoUri,
              },
              {
                phone: profile.mobile,
              },
            );
          } catch (error) {}
        } else {
          try {
            const refreshedMember = await fetchMemberDetail();
            syncedPhotoUri = String(refreshedMember?.photoUri || '').trim();
            if (refreshedMember) {
              await upsertRemoteMemberDetail(refreshedMember, {
                phone: profile.mobile,
              });
            }
          } catch (error) {}
        }

        nextPhotoUri = syncedPhotoUri || uri;
        setPhotoUploadMessage(uploadResult.message || '');
      } else {
        try {
          await updateMemberDetail({
            id: resolvedRemoteMemberId || undefined,
            memberId: resolvedRemoteMemberId || undefined,
            fullName: profile.fullName || profile.name,
            photoUri: '',
            photo: '',
            photoUrl: '',
            profilePhoto: '',
          });
        } catch (error) {}
      }

      if (localMemberId) {
        await updateMemberById(localMemberId, {
          photoUri: nextPhotoUri,
        });
      }
      setPhotoModalVisible(false);
      await loadProfile();
    } catch (e) {
      Alert.alert(t('common.alert'), e?.message || t('profile.updatePhotoError'));
    }
  }, [profile.id, profile.memberId, profile.name, profile.fullName, profile.mobile, loadProfile, t]);

  const handlePhotoAction = useCallback(async source => {
    try {
      const photoAsset = await pickProfilePhoto(source);
      if (!photoAsset?.uri) return;
      await savePhotoUri(photoAsset);
    } catch (e) {
      Alert.alert(t('common.alert'), e.message || t('profile.updatePhotoError'));
    }
  }, [savePhotoUri, t]);

  const openLanguageModal = () => {
    setLanguageModalVisible(true);
  };

  const closeLanguageModal = () => {
    setLanguageModalVisible(false);
  };

  const handleLanguageSelect = useCallback(async code => {
    await saveLanguage(code);
    setLanguageModalVisible(false);
  }, [saveLanguage]);

  const logout = useCallback(() => {
    Alert.alert(t('profile.logoutConfirmTitle'), t('profile.logoutConfirmMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.logout'),
        style: 'destructive',
        onPress: async () => {
          try {
            await clearStoredAuthState();
            navigation.reset({
              index: 0,
              routes: [{ name: 'PhoneAuthScreen' }],
            });
          } catch (e) {
            Alert.alert(t('common.alert'), t('profile.logoutError'));
          }
        },
      },
    ]);
  }, [navigation, t]);

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.safeArea, styles.container, { justifyContent: 'center', alignItems: 'center' }]}
        edges={safeEdges}
      >
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={safeEdges}>
      <View style={styles.container}>
      <View style={styles.topShape} pointerEvents="none">
        <CurvedShape pointerEvents="none" />
      </View>

      <StatusMessageBanner
        visible={Boolean(photoUploadMessage)}
        message={photoUploadMessage}
        onHide={() => setPhotoUploadMessage('')}
      />

      <View style={[styles.headerArea, { paddingTop: (Platform.OS === 'ios' ? 60 : 48) + topInset }]}>
        <TouchableOpacity
          activeOpacity={0.92}
          style={styles.profileImageTapArea}
          onPress={openPhotoPreview}
        >
          <View style={styles.profileImageWrap}>
            <ProfileAvatar uri={profile.photoUri} size={125} borderWidth={3} />
            <TouchableOpacity activeOpacity={0.9} style={styles.imageEditIcon} onPress={openPhotoModal}>
              <EditPencil width={20} height={20} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.memberId}>{t('profile.memberId')}{profile.memberId}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.detailsEditIcon}
            onPress={() => navigation.navigate('Edit Profile Loading', { profile })}
            hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
          >
            <EditPencil width={20} height={20} />
          </TouchableOpacity>

          <View style={styles.twoColRow}>
            <View style={styles.col}>
              <Text style={styles.label}>{t('editProfile.gender')}</Text>
              <Text style={styles.value}>{translateProfileValue(profile.gender, t)}</Text>
            </View>

            <View style={styles.col}>
              <Text style={styles.label}>{t('profile.mobileNo')}</Text>
              <Text style={styles.value}>{profile.mobile}</Text>
            </View>
          </View>

          <View style={styles.line} />

          <InfoRow label={t('memberRegistration.pangada')} value={profile.pangada} />
          <InfoRow label={t('memberRegistration.address')} value={profile.address} />
          <InfoRow label={t('profile.postalCode')} value={profile.postalCode} />
          <InfoRow label={t('profile.relatedSanghaLabel')} value={profile.sangha} />
          <InfoRow
            label={t('memberRegistration.professionBusiness')}
            value={getProfessionName(profile.profession)}
            showLine={false}
          />
        </View>

        <View style={[styles.card, styles.cardBottom]}>
          <Text style={styles.sectionTitle}>{t('profile.settings')}</Text>

          <View style={styles.settingsRow}>
            <Text style={styles.label}>{t('profile.language')}</Text>
            <TouchableOpacity activeOpacity={0.85} style={styles.languageRight} onPress={openLanguageModal}>
              <Text style={[styles.orangeText, styles.languageValue]}>{selectedLanguage.label}</Text>
              <EditPencil width={20} height={20} />
            </TouchableOpacity>
          </View>

          <View style={styles.line} />

          <Text style={styles.sectionTitle}>{t('profile.legal')}</Text>

          <TouchableOpacity activeOpacity={0.85} onPress={() => openUrl('https://example.com/terms')}>
            <Text style={styles.orangeText}>{t('profile.terms')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => openUrl('https://example.com/privacy')}
          >
            <Text style={styles.orangeText}>{t('profile.privacy')}</Text>
          </TouchableOpacity>

          <View style={styles.line} />

          <Text style={styles.sectionTitle}>{t('profile.contacts')}</Text>

          <TouchableOpacity activeOpacity={0.85} onPress={() => openUrl(`mailto:${profile.email}`)}>
            <Text style={styles.orangeText}>{profile.email}</Text>
          </TouchableOpacity>

          <Text style={styles.value}>{profile.helpPhone}</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.card, styles.cardBottom, styles.logoutCard]}
          onPress={logout}
        >
          <View style={styles.logoutButton}>
            <Text style={styles.logoutText}>{t('common.logout')}</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={photoModalVisible} transparent animationType="fade" onRequestClose={closePhotoModal}>
        <TouchableWithoutFeedback onPress={closePhotoModal}>
          <View style={styles.photoModalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.photoModalBox}>
                <Text style={styles.photoModalTitle}>{t('profile.updatePhoto')}</Text>
                <Text style={styles.photoHint}>{t('profile.choosePhotoHint')}</Text>
                <View style={styles.photoButtonColumn}>
                  <TouchableOpacity
                    style={[styles.photoActionBtn, styles.photoPrimaryBtn]}
                    onPress={() => handlePhotoAction('camera')}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.photoPrimaryText}>{t('profile.openCamera')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.photoActionBtn, styles.photoPrimaryBtn]}
                    onPress={() => handlePhotoAction('gallery')}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.photoPrimaryText}>{t('profile.openGallery')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.photoActionBtn, styles.photoRemoveBtn]}
                    onPress={() => savePhotoUri('')}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.photoRemoveText}>{t('profile.removePhoto')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.photoActionBtn, styles.photoCancelBtn]}
                    onPress={closePhotoModal}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.photoCancelText}>{t('common.cancel')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <Modal
        visible={photoPreviewVisible}
        transparent
        animationType="fade"
        onRequestClose={closePhotoPreview}
      >
        <TouchableWithoutFeedback onPress={closePhotoPreview}>
          <View style={styles.photoPreviewOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.photoPreviewBox}>
                <View style={styles.photoPreviewHeader}>
                  <ProfileAvatar uri={profile.photoUri} size={46} borderWidth={2} />
                  <View style={styles.photoPreviewHeaderText}>
                    <Text style={styles.photoPreviewHeaderName}>{profile.name}</Text>
                    <Text style={styles.photoPreviewSubtext}>{profile.memberId}</Text>
                  </View>
                </View>
                {profile.photoUri ? (
                  <Image
                    source={{ uri: profile.photoUri }}
                    style={styles.photoPreviewImage}
                    resizeMode="cover"
                  />
                ) : (
                  <ProfileAvatar
                    uri={profile.photoUri}
                    size={280}
                    borderWidth={4}
                    style={styles.photoPreviewAvatar}
                  />
                )}
                <Text style={styles.photoPreviewHint}>{t('profile.tapOutsideToClose')}</Text>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <Modal
        visible={languageModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeLanguageModal}
      >
        <TouchableWithoutFeedback onPress={closeLanguageModal}>
          <View style={styles.languageModalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.languageModalBox}>
                <Text style={styles.photoModalTitle}>{t('profile.languageModalTitle')}</Text>
                <View style={styles.languageOptionList}>
                  {languageOptions.map(item => {
                    const isSelected = item.code === selectedLanguage.code;

                    return (
                      <TouchableOpacity
                        key={item.code}
                        activeOpacity={0.9}
                        style={[
                          styles.languageOptionRow,
                          isSelected && styles.languageOptionRowSelected,
                        ]}
                        onPress={() => handleLanguageSelect(item.code)}
                      >
                        <Text
                          style={[
                            styles.languageOptionText,
                            isSelected && styles.languageOptionTextSelected,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      </View>
    </SafeAreaView>
  );

}

function InfoRow({ label, value, showLine = true }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {showLine && <View style={styles.line} />}
    </View>
  );
}
