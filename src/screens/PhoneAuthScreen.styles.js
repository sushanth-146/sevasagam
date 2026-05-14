import { Dimensions, Platform, StyleSheet } from 'react-native';
import { fonts } from '../theme/fonts';
import { colors } from '../theme/colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const ILLUSTRATION_WIDTH = Math.min(322, SCREEN_WIDTH - 32);
const ILLUSTRATION_HEIGHT = (ILLUSTRATION_WIDTH * 163) / 322;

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
    paddingBottom: 100,
  },

  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingTop: Math.max(148, SCREEN_HEIGHT * 0.2 + 8),
  },

  // Decorative shape only
  topShape: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },

  languageFont: {
    width: '100%',
    textAlign: 'left',
    fontSize: 24,
    fontFamily: fonts.bold,
    color: colors.textPrimary,
    flexShrink: 1,
    marginBottom: 22,
  },

  languageFontMobile: {
    width: '100%',
    textAlign: 'left',
    fontSize: 16,
    fontFamily: fonts.semiBold,
    color: colors.textPrimary,
    lineHeight: 22,
    flexShrink: 1,
    marginBottom: 30,
  },

  otpLoginImage: {
    width: ILLUSTRATION_WIDTH,
    height: ILLUSTRATION_HEIGHT,
    alignSelf: 'center',
    marginBottom: 32,
  },

  phoneBox: {
    width: ILLUSTRATION_WIDTH,
    height: 47,
    flexDirection: 'row',
    borderRadius: 12,
    backgroundColor: '#fff',

    borderWidth: 1,
    borderColor: '#CCCCCC',

    // shadow iOS
    shadowColor: '#CCCCCC',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 4,

    // shadow Android
    elevation: 4,

    alignItems: 'center',
    overflow: Platform.OS === 'android' ? 'hidden' : 'visible',
    alignSelf: 'center',
    marginBottom: 12,
  },

  flagBox: {
    width: 80,
    height: 47,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: '#D48A00',
    justifyContent: 'center',
  },

  flagContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },

  flag: {
    width: 26,
    height: 18,
    marginRight: 8,
  },

  flagPlaceholder: {
    width: 26,
    height: 18,
    marginRight: 8,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },

  code: {
    fontWeight: '700',
    color: '#000',
    fontSize: 18,
  },

  input: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#000',
  },

  error: {
    color: 'red',
    marginTop: 6,
    marginBottom: 12,
    textAlign: 'left',
    width: ILLUSTRATION_WIDTH,
    alignSelf: 'center',
  },

  buttonStyle: {
    marginTop: Math.max(56, SCREEN_HEIGHT * 0.12),
    alignSelf: 'center',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
    paddingBottom: 40,
  },

  modalBox: {
    backgroundColor: '#fff',
    maxHeight: '50%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 10,
  },

  loaderBox: {
    paddingTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },

  flagSmall: {
    width: 22,
    height: 16,
    marginRight: 10,
  },

  flagSmallPlaceholder: {
    width: 22,
    height: 16,
    marginRight: 10,
    borderRadius: 3,
    backgroundColor: '#ddd',
  },

  countryText: {
    fontSize: 16,
  },
});
