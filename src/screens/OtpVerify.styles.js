import { Dimensions, Platform, StyleSheet } from 'react-native';
import { fonts } from '../theme/fonts';
import { colors } from '../theme/colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const TEXT = '#5F5E62';
const ORANGE = '#FD8605';
const BG = '#FEFDFB';
const STROKE = '#CCCCCC';
const SHADOW = '#E39215';

const OTP_TOTAL_W = Math.min(333, SCREEN_WIDTH - 32);
const OTP_H = 74;
const OTP_GAP = Math.max(8, Math.min(17, Math.floor(OTP_TOTAL_W * 0.05)));
const OTP_BOX_W = (OTP_TOTAL_W - 5 * OTP_GAP) / 6;
const ILLUSTRATION_WIDTH = Math.min(214, SCREEN_WIDTH - 120);
const ILLUSTRATION_HEIGHT = (ILLUSTRATION_WIDTH * 153) / 214;

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background || '#FFF9F1',
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 140,
    minHeight: SCREEN_HEIGHT,
  },

  keyboardAvoidingView: {
    flex: 1,
  },

  container: {
    flex: 1,
    backgroundColor: colors.background || '#FFF9F1',
    paddingHorizontal: 16,
    minHeight: SCREEN_HEIGHT,
  },

  topShape: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },

  /* TEXT */
  title: {
    marginTop: Math.max(Platform.OS === 'ios' ? 116 : 140, SCREEN_HEIGHT * 0.2),
    textAlign: 'center',
    fontSize: 24,
    fontFamily: fonts.bold,
    color: TEXT,
    flexShrink: 1,
  },

  subTitle: {
    marginTop: 14,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.semiBold,
    color: TEXT,
    flexShrink: 1,
    paddingHorizontal: 16,
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },

  /* IMAGE */
  illustrationWrap: {
    marginTop: 20,
    alignItems: 'center',
  },

  illustration: {
    width: ILLUSTRATION_WIDTH,
    height: ILLUSTRATION_HEIGHT,
  },

  /* OTP SECTION */
  otpSection: {
    marginTop: 26,
    alignItems: 'center',
  },

  otpInputWrap: {
    width: OTP_TOTAL_W,
    height: OTP_H,
    position: 'relative',
    justifyContent: 'center',
  },

  hiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: OTP_TOTAL_W,
    height: OTP_H,
    opacity: 0.02,
    zIndex: 2,
  },

  otpRow: {
    width: OTP_TOTAL_W,
    height: OTP_H,
    flexDirection: 'row',
    gap: OTP_GAP,
    zIndex: 1,
  },

  /* BEFORE INPUT */
  otpBoxBase: {
    width: OTP_BOX_W,
    height: OTP_H,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: STROKE,
    backgroundColor: BG,
  },

  /* WILL INPUT (ACTIVE) */
  otpBorderActive: {
    width: OTP_BOX_W,
    height: OTP_H,
    borderRadius: 7,
    padding: 2,

    shadowColor: SHADOW,
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.75,
    shadowRadius: 12,
    elevation: 14,
  },

  otpActiveInner: {
    flex: 1,
    borderRadius: 5,
    backgroundColor: '#FEFDF1',
  },

  /* AFTER INPUT (FILLED) */
  otpBorderFilled: {
    width: OTP_BOX_W,
    height: OTP_H,
    borderRadius: 7,
    padding: 2,

    shadowColor: SHADOW,
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.75,
    shadowRadius: 12,
    elevation: 14,
  },

  otpFilledInner: {
    flex: 1,
    borderRadius: 5,
    backgroundColor: BG,
    alignItems: 'center',
    justifyContent: 'center',
  },

  otpDigit: {
    fontSize: 28,
    fontFamily: fonts.bold,
    color: '#151515',
  },

  /* TIMER */
  timerLine: {
    marginTop: 18,
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: TEXT,
  },

  timerSeconds: {
    color: ORANGE,
    fontFamily: fonts.bold,
  },

  resendLink: {
    color: ORANGE,
    fontFamily: fonts.bold,
  },

  buttonStyle: {
    marginTop: 28,
    alignSelf: 'center',
  },

  buttonDisabled: {
    opacity: 0.5,
  },
});
