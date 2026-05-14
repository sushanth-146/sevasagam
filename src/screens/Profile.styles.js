import { Platform, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

const DATA = '#73757A';
const BORDER = '#D6C096';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  topShape: {
    position: 'absolute',
    top: -26,
    left: 0,
    right: 0,
  },

  scrollContent: {
    paddingBottom: 40,
    paddingTop: 2,
  },

  headerArea: {
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingBottom: 4,
  },

  profileImageWrap: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderColor: '#F3E3B8',
    overflow: 'visible',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },

  profileImageTapArea: {
    borderRadius: 56,
  },

  profileImage: {
    width: 104,
    height: 104,
    borderRadius: 52,
  },

  imageEditIcon: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E3B8',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },

  name: {
    marginTop: 12,
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.textPrimary,
    textAlign: 'center',
  },

  memberId: {
    marginTop: 2,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.textPrimary,
    textAlign: 'center',
  },

  card: {
    marginTop: 12,
    marginHorizontal: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 18,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
    position: 'relative',
    overflow: 'visible',
  },

  cardBottom: {
    marginTop: 18,
  },

  logoutCard: {
    marginTop: 18,
    borderWidth: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C93D3D',
    borderRadius: 12,
    paddingVertical: 14,
  },

  logoutIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  logoutIconText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 18,
  },

  logoutText: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: '#fff',
  },

  twoColRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 18,
  },

  col: {
    flex: 1,
  },

  infoRow: {
    marginTop: 8,
  },

  label: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },

  value: {
    marginTop: 2,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: DATA,
    lineHeight: 18,
  },

  line: {
    marginTop: 6,
    height: .5,
   
    backgroundColor: colors.primary,
    opacity: 0.9,
  },

  detailsEditIcon: {
    position: 'absolute',
    top: -18,
    right: -10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3E3B8',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
  },

  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 6,
    marginTop: 4,
  },

  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  languageRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 12,
  },

  orangeText: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.primary,
  },

  photoModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },

  photoPreviewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 18, 18, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  photoPreviewBox: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#171717',
    borderRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 20,
  },

  photoPreviewAvatar: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 10,
  },

  photoPreviewHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },

  photoPreviewHeaderText: {
    marginLeft: 12,
    flex: 1,
  },

  photoPreviewImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 24,
    backgroundColor: '#2A2A2A',
  },

  photoPreviewHeaderName: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: '#FFFFFF',
  },

  photoPreviewSubtext: {
    marginTop: 2,
    fontFamily: fonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.72)',
  },

  photoPreviewHint: {
    marginTop: 10,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.82)',
    textAlign: 'center',
  },

  languageModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },

  languageModalBox: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 20,
  },

  languageOptionList: {
    marginTop: 18,
    gap: 10,
  },

  languageOptionRow: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
  },

  languageOptionRowSelected: {
    backgroundColor: '#FFF7E6',
    borderColor: colors.primary,
  },

  languageOptionText: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.textPrimary,
  },

  languageOptionTextSelected: {
    fontFamily: fonts.bold,
    color: colors.primaryDark,
  },

  photoModalBox: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 20,
  },

  photoModalTitle: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.textPrimary,
    textAlign: 'center',
  },

  photoHint: {
    marginTop: 14,
    fontFamily: fonts.medium,
    fontSize: 13,
    color: DATA,
    textAlign: 'center',
  },

  photoButtonColumn: {
    marginTop: 18,
    gap: 12,
    alignItems: 'center',
    alignSelf: 'center',
    width: 280,
  },

  photoActionBtn: {
    width: '100%',
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    alignSelf: 'stretch',
  },

  photoPrimaryBtn: {
    backgroundColor: colors.secondary,
    borderColor: colors.primary,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
  },

  photoCancelBtn: {
    backgroundColor: '#FFFFFF',
    borderColor: BORDER,
  },

  photoRemoveBtn: {
    backgroundColor: '#FFF3F3',
    borderColor: '#D95B5B',
  },

  photoPrimaryText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },

  photoCancelText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },

  photoRemoveText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: '#C93D3D',
  },
});
