import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { fetchTutorialList } from '../../config/brahmashreeApi';
import { useMiniPlayer } from '../../context/MiniPlayerContext';
import { getYouTubeVideoId } from '../../utils/youtube';
import { loadMergedMemberProfile } from '../../utils/memberProfile';
import {
  canAccessMembershipLevel,
  getMembershipLabel,
  MEMBERSHIP_LEVELS,
  normalizeMembershipFlag,
} from '../../utils/membership';

const normalizeValue = value => (typeof value === 'string' ? value.toLowerCase() : '');

const THUMBNAIL_PLACEHOLDER = 'https://picsum.photos/320/180?random=tutorial';

const getThumbnailFromUrl = url => {
  if (!url) return THUMBNAIL_PLACEHOLDER;

  const videoId = getYouTubeVideoId(url);
  if (videoId) {
    return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
  }

  return THUMBNAIL_PLACEHOLDER;
};

const TutorialsList = ({ navigation, searchQuery = '' }) => {
  const [tutorials, setTutorials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userMembershipFlag, setUserMembershipFlag] = useState(MEMBERSHIP_LEVELS.NORMAL);
  const { openVideo: openMiniPlayer } = useMiniPlayer();

  useEffect(() => {
    let mounted = true;

    setLoading(true);
    Promise.all([
      fetchTutorialList(),
      loadMergedMemberProfile().catch(() => null),
    ])
      .then(([items, profileResult]) => {
        if (!mounted) {
          return;
        }

        setTutorials(items);
        setUserMembershipFlag(
          normalizeMembershipFlag(
            profileResult?.mergedMember?.membershipFlag
              ?? profileResult?.remoteMember?.membershipFlag
              ?? profileResult?.localMember?.membershipFlag,
          ),
        );
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const filteredTutorials = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tutorials.filter(item => {
      const searchableText = [
        item.title,
        item.description,
        item.membershipType,
      ]
        .map(normalizeValue)
        .join(' ');

      return !query || searchableText.includes(query);
    });
  }, [tutorials, searchQuery]);

  const openVideo = item => {
    const url = item?.url;
    if (!url) return;

    if (!canAccessMembershipLevel(userMembershipFlag, item?.membershipFlag)) {
      const requiredLevel = getMembershipLabel(item?.membershipFlag);
      Alert.alert(
        'Membership Required',
        `${requiredLevel} tutorials require ${requiredLevel} access. Your current level is ${getMembershipLabel(userMembershipFlag)}.`,
      );
      return;
    }

    const playlist = filteredTutorials
      .filter(entry => entry.url && canAccessMembershipLevel(userMembershipFlag, entry?.membershipFlag))
      .map(entry => ({
        videoUrl: entry.url,
        title: entry.title,
        singer: 'Tutorial',
      }));
    const currentIndex = playlist.findIndex(entry => entry.videoUrl === url);

    if (getYouTubeVideoId(url)) {
      openMiniPlayer({
        videoUrl: url,
        title: item?.title,
        singer: 'Tutorial',
        playlist,
        currentIndex,
      });
      return;
    }

    navigation.navigate('YouTubePlayer', {
      videoUrl: url,
      title: item?.title,
      singer: 'Tutorial',
      playlist,
      currentIndex,
    });
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (filteredTutorials.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyStateTitle}>No tutorials found</Text>
        <Text style={styles.emptyStateText}>
          Try searching with different keywords.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {filteredTutorials.map(tutorial => {
        const isLocked = !canAccessMembershipLevel(userMembershipFlag, tutorial.membershipFlag);

        return (
          <TouchableOpacity
            key={tutorial.id}
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => openVideo(tutorial)}
          >
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: getThumbnailFromUrl(tutorial.url) }}
                style={styles.thumbnail}
                resizeMode="cover"
              />
              <View style={[styles.imageOverlay, isLocked && styles.lockedImageOverlay]} />
              <View style={styles.playButtonContainer}>
                <View style={[styles.playButton, isLocked && styles.lockedPlayButton]}>
                  <Text style={styles.playIcon}>{isLocked ? 'Lock' : 'Play'}</Text>
                </View>
              </View>
            </View>

            <View style={styles.content}>
              <View style={styles.titleRow}>
                <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">
                  {tutorial.title}
                </Text>
              </View>

              {tutorial.description ? (
                <Text style={styles.description} numberOfLines={2} ellipsizeMode="tail">
                  {tutorial.description}
                </Text>
              ) : null}

              <View style={styles.metaRow}>
                {tutorial.updatedDate ? (
                  <Text style={styles.meta}>{tutorial.updatedDate}</Text>
                ) : null}
                <View
                  style={[
                    styles.membershipBadge,
                    tutorial.membershipFlag === MEMBERSHIP_LEVELS.PREMIUM && styles.premiumBadge,
                    tutorial.membershipFlag === MEMBERSHIP_LEVELS.EXCLUSIVE && styles.exclusiveBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.membershipText,
                      tutorial.membershipFlag === MEMBERSHIP_LEVELS.PREMIUM && styles.premiumText,
                      tutorial.membershipFlag === MEMBERSHIP_LEVELS.EXCLUSIVE && styles.exclusiveText,
                    ]}
                  >
                    {tutorial.membershipType}
                  </Text>
                </View>
              </View>

              {isLocked ? (
                <Text style={styles.lockedHint}>
                  Requires {tutorial.membershipType} access. Your level: {getMembershipLabel(userMembershipFlag)}.
                </Text>
              ) : null}
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 12,
  },
  contentContainer: {
    paddingVertical: 8,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyState: {
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  emptyStateTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyStateText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  imageContainer: {
    position: 'relative',
    backgroundColor: '#F0F0F0',
    aspectRatio: 16 / 9,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  lockedImageOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  playButtonContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    minWidth: 56,
    height: 56,
    paddingHorizontal: 18,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockedPlayButton: {
    minWidth: 72,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  playIcon: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.primary,
  },
  content: {
    padding: 12,
  },
  titleRow: {
    marginBottom: 8,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  meta: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: '#999',
  },
  membershipBadge: {
    backgroundColor: '#E8E8E8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  premiumBadge: {
    backgroundColor: '#FFD700',
  },
  exclusiveBadge: {
    backgroundColor: '#F6C3D0',
  },
  membershipText: {
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: '#564D00',
  },
  premiumText: {
    color: '#8B7500',
  },
  exclusiveText: {
    color: '#7E2042',
  },
  lockedHint: {
    marginTop: 8,
    fontFamily: fonts.regular,
    fontSize: 11,
    color: '#8A5A22',
  },
});

export default TutorialsList;
