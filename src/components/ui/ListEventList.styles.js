import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { Platform, StyleSheet } from 'react-native';
export const styles = StyleSheet.create({
  wrapper: {
    padding: 12,
  },

  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#E0B97C',
    ...Platform.select({
      ios: {
        shadowColor: '#D9A445',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.14,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
    alignItems: 'flex-start',
  },

  cardVeryCompact: {
    padding: 8,
  },

  imageFrame: {
    width: 138,
    height: 116,
    borderRadius: 7,
    overflow: 'hidden',
    backgroundColor: '#F5E8D2',
    flexShrink: 0,
    position: 'relative',
  },

  imageFrameCompact: {
    width: 116,
    height: 102,
  },

  imageFrameVeryCompact: {
    width: 104,
    height: 96,
  },

  image: {
    width: '100%',
    height: '100%',
  },

  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
  },

  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },

  playButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  playButtonCompact: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },

  playIcon: {
    color: '#FFFFFF',
    fontSize: 18,
    marginLeft: 3,
    fontFamily: fonts.bold,
  },

  playIconCompact: {
    fontSize: 16,
  },

  content: {
    flex: 1,
    marginLeft: 10,
    minWidth: 0,
    minHeight: 116,
    justifyContent: 'flex-start',
  },

  contentCompact: {
    marginLeft: 8,
    minHeight: 102,
  },

  contentVeryCompact: {
    marginLeft: 6,
    minHeight: 96,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },

  title: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
    fontFamily: fonts.bold,
    lineHeight: 20,
  },

  titleCompact: {
    fontSize: 14,
    lineHeight: 18,
  },

  organizer: {
    fontSize: 14,
    color: '#73757A',
    fontFamily: fonts.medium,
    lineHeight: 18,
    marginTop: 2,
  },

  metaCompact: {
    fontSize: 12,
    lineHeight: 16,
  },

  time: {
    fontSize: 12,
    fontFamily: fonts.medium,
    color: '#FEB815',
    lineHeight: 12,
  },

  meridiem: {
    fontSize: 12,
    fontFamily: fonts.medium,
    color: '#73757A', // AM / PM color
  },

  actionsColumn: {
    marginTop: 4,
    alignItems: 'stretch',
    width: '100%',
  },

  actionsColumnCompact: {
    marginTop: 3,
  },

  actionsColumnVeryCompact: {
    marginTop: 2,
  },
 
  liveContainer: {
    width: '100%',
    alignItems: 'stretch',
  },

  liveContainerCompact: {
    width: '100%',
  },

  liveBadge: {
    minHeight: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    alignSelf: 'stretch',
  },

  liveText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: fonts.medium,
    lineHeight: 14,
  },

  viewerWrapper: {
    flex: 1, // takes remaining space
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', // centers eye + count vertically & horizontally
  },

  reminderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 0,

    backgroundColor: 'transparent',
    borderWidth: 0,
    borderRadius: 0,

    paddingHorizontal: 0,
    paddingVertical: 0,
    marginBottom: 0,
  },

  reminderBadgeCompact: {
    minHeight: 0,
  },

  clockIcon: {
    width: 16,
    height: 16,
    marginRight: 4,
  },

  reminderText: {
    fontSize: 12,
    fontFamily: fonts.medium,
    color: '#FEB815',
    lineHeight: 16,
    flexShrink: 1,
  },

  reminderTextCompact: {
    fontSize: 12,
    lineHeight: 15,
  },

  // viewers: {
  //   fontSize: 11,
  //   color: '#000',
  //   marginLeft: 6,
  //   fontFamily: fonts.medium,
  // },

  actionBtn: {
    backgroundColor: '#FEEE7F',
    borderColor: '#CC7604',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 20,
    minHeight: 25,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },

  actionPillCompact: {
    height: 23,
  },

  actionBtnVeryCompact: {
    paddingHorizontal: 8,
  },

  actionText: {
    fontSize: 11,
    color: '#000000',
    fontFamily: fonts.semiBold,
  },

  actionTextCompact: {
    fontSize: 10,
  },

  bookmarkButton: {
    padding: 2,
  },

  bookmarkIcon: {
    width: 22,
    height: 22,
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
});
