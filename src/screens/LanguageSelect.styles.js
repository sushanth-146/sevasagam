import { Dimensions, StyleSheet } from 'react-native';
import { fonts } from '../theme/fonts';
import { colors } from '../theme/colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CONTENT_WIDTH = Math.min(317, SCREEN_WIDTH - 48);
const ICON_WIDTH = Math.min(343, SCREEN_WIDTH - 32);
const ICON_HEIGHT = (ICON_WIDTH * 148) / 343;

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },

  topShape: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },

  content: {
    flex: 1,
    paddingTop: Math.max(156, SCREEN_HEIGHT * 0.225),
    paddingBottom: Math.max(20, SCREEN_HEIGHT * 0.03),
  },

  languageFont: {
    textAlign: 'center',
    fontSize: 24,
    fontFamily: fonts.bold,
    color: colors.textPrimary,
    marginBottom: 22,
  },

  languageIcon: {
    width: ICON_WIDTH,
    height: ICON_HEIGHT,
    alignSelf: 'center',
    marginBottom: 30,
  },

  comboWrapper: {
    position: 'relative',
    alignSelf: 'center',
    width: '100%',
    maxWidth: CONTENT_WIDTH,
    marginBottom: 12,
    zIndex: 30,
  },

  comboBox: {
    height: 40,
    backgroundColor: '#FEFDFD',
    borderWidth: 1,
    borderColor: '#D6C096',
    borderRadius: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#D6C096',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,

    // ios shadow
    shadowColor: '#F9D7A2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 4,

    // Android shadow
    elevation: 4,
  },

  comboBoxPressed: {
    opacity: 1,
  },

  comboText: {
    fontSize: 16,
    lineHeight: 22,
    color: colors.textSecondary,
    fontFamily: fonts.medium,
  },

  dropdownWrapper: {
    marginTop: 6,
    zIndex: 40,
  },

  //  Real dropdown box (no shadow)
  dropdown: {
    backgroundColor: '#FEFDFD',
    borderWidth: 1,
    borderColor: '#D6C096',
    borderRadius: 12,
    overflow: 'hidden',
  },
  //  Shadow only at bottom
  dropdownShadow: {
    position: 'absolute',
    top: 0, //  NO vertical gap
    left: 0,
    right: 0,
    bottom: 0, //  allow shadow to spill below
    borderRadius: 12,
    //  remove backgroundColor (important)
    // backgroundColor: '#FEFDFD',

    // iOS shadow (soft & blended)
    shadowColor: '#F9D7A2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    // Android
    elevation: 4,
  },
  itemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#D6C096',
  },

  buttonStyle: {
    alignSelf: 'center',
    marginTop: Math.max(56, SCREEN_HEIGHT * 0.12),
    marginBottom: 2,
  },

  dropdownItemWrapper: {
    height: 40,
  },

  dropdownItem: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 16,
  },

  dropdownItemGradient: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 16,
  },

  dropdownText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontFamily: fonts.medium,
  },

  selectedText: {
    fontSize: 16,
    color: colors.textButton,
    fontFamily: fonts.bold,
  },

  arrowOpen: {
    transform: [{ rotate: '180deg' }],
  },
});
