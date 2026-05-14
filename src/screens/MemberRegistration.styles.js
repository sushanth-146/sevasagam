import { Dimensions, Platform, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const BORDER = '#D6C096';
const FILL = '#FEFDFD';
const SHADOW = '#F9D7A2'; // ✅ as you said
const INPUT_TEXT = '#73757A';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  keyboardAvoidingView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },

  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 32 : 24,
  },

  title: {
    textAlign: 'center',
    fontSize: 28,
    fontFamily: fonts.bold,
    color: colors.textPrimary,
  },

  // ✅ Labels: 16 SemiBold #5F5E62
  label: {
    marginTop: 18,
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: colors.textPrimary, // #5F5E62
  },

  // ✅ Input: 380x35, radius 7, fill/border/shadow
  input: {
    marginTop: 10,
    height: 40,
    width: '100%',
    maxWidth: 380,
    alignSelf: 'center',

    borderRadius: 7,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: FILL,

    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',

    // iOS shadow
    shadowColor: SHADOW,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 6,

    // Android shadow
    elevation: 4,
  },

  locationInputSpacing: {
    marginTop: 10,
  },

  topSpacingSmall: {
    marginTop: 10,
  },

  disabledInput: {
    opacity: 0.55,
  },

  singleLineInput: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: INPUT_TEXT,
    lineHeight: 18,
    paddingTop: 0,
    paddingBottom: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },

  // ✅ input text style: 16 medium #73757A
  inputText: {
    fontSize: 16,
    fontFamily: fonts.medium,
    color: INPUT_TEXT,
  },

  // ✅ dropdown display should be smaller than input text
  dropdownValue: {
    flex: 1,
    paddingRight: 10,
    fontSize: 14, // smaller than 16
    fontFamily: fonts.medium,
    color: INPUT_TEXT,
  },

  placeholderSmall: {
    color: '#9A9A9A',
  },

  error: {
    color: 'red',
    marginTop: 6,
    textAlign: 'left',
    width: '100%',
    alignSelf: 'center',
  },

  // Address: grows height
  addressBox: {
    marginTop: 10,
    width: '100%',
    maxWidth: 380,
    alignSelf: 'center',

    borderRadius: 7,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: FILL,

    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,

    fontSize: 16,
    fontFamily: fonts.medium,
    color: INPUT_TEXT,
    textAlignVertical: 'top',

    shadowColor: SHADOW,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 4,
  },

  // Gender
  genderRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    flexWrap: 'wrap',
  },

  genderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 20,
  },

  genderItemActive: {
    backgroundColor: colors.secondary,
    borderWidth: 1,
    borderColor: colors.primary,
  },

  radio: {
    width: 11,
    height: 11,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#BDBDBD',
    marginRight: 8,
  },

  radioActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },

  genderText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.textPrimary,
  },

  genderTextActive: {
    fontFamily: fonts.semiBold,
    color: colors.textPrimary,
  },

  buttonStyle: {
    marginTop: 28,
    alignSelf: 'center',
    marginBottom: 10,
  },

  buttonDisabled: {
    opacity: 0.5,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },

  modalBox: {
    maxHeight: Math.min(420, SCREEN_HEIGHT * 0.65),
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: 'hidden',
  },

  modalRow: {
    paddingVertical: 16,
    paddingHorizontal: 18,
  },

  modalText: {
    fontSize: 16,
    fontFamily: fonts.medium,
    color: colors.textPrimary,
  },

  divider: {
    height: 1,
    backgroundColor: '#F0E0C6',
  },
});
