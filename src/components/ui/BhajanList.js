import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { styles } from './BhajanList.styles';
import { useMiniPlayer } from '../../context/MiniPlayerContext';
import {
  fetchYouTubeMetadata,
  getYouTubeVideoId,
  getYouTubeThumbnail,
} from '../../utils/youtube';
import { useAppLanguage } from '../../context/AppLanguageContext';

const normalizeValue = value => (typeof value === 'string' ? value.toLowerCase() : '');
const LIKED_BHAJAN_STORAGE_KEY = 'LIKED_BHAJANS';

const HeartIcon = ({ filled = false }) => {
  const strokeColor = filled ? '#9B3A19' : '#C56C1D';
  const glowColor = filled ? '#FFF3D4' : '#FFF8EA';

  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Defs>
        <LinearGradient id="heartFill" x1="5" y1="4" x2="18" y2="20" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#FFD76A" />
          <Stop offset="0.55" stopColor="#FF9A3D" />
          <Stop offset="1" stopColor="#E4572E" />
        </LinearGradient>
      </Defs>
      <Path
        d="M12 21.1 10.88 20.08C5.9 15.58 2.6 12.58 2.6 8.88c0-3 2.22-5.18 5.16-5.18 1.66 0 3.26.78 4.24 2.02.98-1.24 2.58-2.02 4.24-2.02 2.94 0 5.16 2.18 5.16 5.18 0 3.7-3.3 6.7-8.28 11.2L12 21.1Z"
        fill={glowColor}
        opacity={0.9}
      />
      <Path
        d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"
        fill={filled ? 'url(#heartFill)' : 'none'}
        stroke={strokeColor}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {filled ? (
        <Path
          d="M15.8 7.3c.96.1 1.74.9 1.84 1.9"
          stroke="#FFF6D8"
          strokeWidth={1.4}
          strokeLinecap="round"
          opacity={0.95}
        />
      ) : null}
    </Svg>
  );
};

const bhajanData = [
  {
    id: '1',
    category: 'Govinda',
    youtubeUrl: 'https://youtu.be/PTPymAehsT0?si=OFahEIMZjnhfV68Z',
  },
  {
    id: '2',
    category: 'Krishna',
    youtubeUrl: 'https://youtu.be/VLO0uLTz8w0?si=7PMVek3cweq0YdHT',
  },
  {
    id: '3',
    category: 'Ram',
    youtubeUrl: 'https://youtu.be/_GrMe9Cipg4?si=L4wx8e-LrlLgalRj',
  },
  {
    id: '4',
    category: 'Durge',
    youtubeUrl: 'https://open.spotify.com/track/3vB2PQF8sRCvqsCPyiETdZ?si=2xSHSoHZTreq8e53yzTcpw',
  },
];

const BhajanList = ({
  navigation,
  searchQuery = '',
  selectedCategory = 'All',
}) => {
  const { t } = useAppLanguage();
  const { width } = useWindowDimensions();
  const isCompactScreen = width <= 360;
  const listRef = useRef(null);
  const { openVideo: openMiniPlayer } = useMiniPlayer();
  const [bhajans, setBhajans] = useState(() => bhajanData.map(item => ({
    ...item,
    title: t('bhajan.loadingTitle'),
    singer: t('bhajan.loadingChannel'),
    duration: '--:--',
    image: getYouTubeThumbnail(item.youtubeUrl),
  })));
  const [likedIds, setLikedIds] = useState([]);

  useEffect(() => {
    setBhajans(previousBhajans => previousBhajans.map(item => {
      const isResolved = item.title !== t('bhajan.loadingTitle') && item.title !== t('bhajan.defaultTitle');
      const isSingerResolved =
        item.singer !== t('bhajan.loadingChannel') && item.singer !== t('bhajan.defaultSinger');

      return {
        ...item,
        title: isResolved ? item.title : t('bhajan.loadingTitle'),
        singer: isSingerResolved ? item.singer : t('bhajan.loadingChannel'),
      };
    }));
  }, [t]);

  useEffect(() => {
    let active = true;

    const loadMetadata = async () => {
      bhajanData.forEach(async item => {
        try {
          const metadata = await fetchYouTubeMetadata(item.youtubeUrl);

          if (!active) {
            return;
          }

          setBhajans(previousBhajans => previousBhajans.map(existingItem => {
            if (existingItem.id !== item.id) {
              return existingItem;
            }

            return {
              ...existingItem,
              title: metadata.title || t('bhajan.defaultTitle'),
              singer: metadata.singer || t('bhajan.defaultSinger'),
              duration: metadata.duration || '--:--',
              image: metadata.image || getYouTubeThumbnail(item.youtubeUrl),
            };
          }));
        } catch (error) {
          if (!active) {
            return;
          }

          setBhajans(previousBhajans => previousBhajans.map(existingItem => {
            if (existingItem.id !== item.id) {
              return existingItem;
            }

            return {
              ...existingItem,
              title: t('bhajan.defaultTitle'),
              singer: t('bhajan.defaultSinger'),
              duration: '--:--',
              image: getYouTubeThumbnail(item.youtubeUrl),
            };
          }));
        }
      });
    };

    loadMetadata();
    loadLikedBhajans();

    return () => {
      active = false;
    };
  }, [t]);

  const loadLikedBhajans = async () => {
    try {
      const saved = await AsyncStorage.getItem(LIKED_BHAJAN_STORAGE_KEY);

      if (saved) {
        setLikedIds(JSON.parse(saved));
      }
    } catch (error) {
      console.log('Failed to load liked bhajans', error);
    }
  };

  const toggleLike = async bhajanId => {
    const updatedLikedIds = likedIds.includes(bhajanId)
      ? likedIds.filter(id => id !== bhajanId)
      : [...likedIds, bhajanId];

    setLikedIds(updatedLikedIds);

    try {
      await AsyncStorage.setItem(
        LIKED_BHAJAN_STORAGE_KEY,
        JSON.stringify(updatedLikedIds),
      );
    } catch (error) {
      console.log('Failed to save liked bhajans', error);
    }
  };

  const filteredBhajans = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return bhajans.filter(item => {
      const isLiked = likedIds.includes(item.id);
      const matchesCategory =
        selectedCategory === 'All'
        || (selectedCategory === 'Liked' ? isLiked : item.category === selectedCategory);

      const searchableText = [item.title, item.singer, item.duration, item.category]
        .map(normalizeValue)
        .join(' ');

      const matchesSearch = !query || searchableText.includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [bhajans, likedIds, searchQuery, selectedCategory]);

  const openVideo = item => {
    const url = item?.youtubeUrl;
    if (!url) {
      return;
    }

    const playlist = filteredBhajans
      .filter(entry => getYouTubeVideoId(entry.youtubeUrl))
      .map(entry => ({
        videoUrl: entry.youtubeUrl,
        title: entry.title,
        singer: entry.singer,
      }));
    const currentIndex = playlist.findIndex(entry => entry.videoUrl === url);

    openMiniPlayer({
      videoUrl: url,
      title: item?.title,
      singer: item?.singer,
      playlist,
      currentIndex,
    });
  };

  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [searchQuery, selectedCategory, filteredBhajans.length]);

  const scrollListToTop = () => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  };

  return (
    <FlatList
      ref={listRef}
      data={filteredBhajans}
      keyExtractor={item => item.id}
      style={styles.wrapper}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      onLayout={scrollListToTop}
      onContentSizeChange={scrollListToTop}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>{t('bhajan.emptyTitle')}</Text>
          <Text style={styles.emptyStateText}>
            {t('bhajan.emptySubtitle')}
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          activeOpacity={0.92}
          style={styles.card}
          onPress={() => openVideo(item)}
        >
          <TouchableOpacity
            style={[styles.imageFrame, isCompactScreen && styles.imageFrameCompact]}
            activeOpacity={0.9}
            onPress={() => openVideo(item)}
          >
            <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
            <View style={styles.imageOverlay} />
            <View style={styles.durationBadge}>
              <Text style={styles.durationBadgeText}>{item.duration}</Text>
            </View>
          </TouchableOpacity>

          <View style={[styles.content, isCompactScreen && styles.contentCompact]}>
            <View style={styles.headerRow}>
              <Text
                style={[styles.title, isCompactScreen && styles.titleCompact]}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {item.title}
              </Text>
              <TouchableOpacity style={styles.likeButton} onPress={() => toggleLike(item.id)}>
                <View style={styles.likeIcon}>
                  <HeartIcon filled={likedIds.includes(item.id)} />
                </View>
              </TouchableOpacity>
            </View>

            <Text
              style={[styles.singer, isCompactScreen && styles.metaCompact]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.singer}
            </Text>

            <View style={styles.bottomRow}>
              <View style={styles.metaRow}>
                <Text style={styles.metaPillLabel}>Timing</Text>
                <Text style={styles.metaPillValue}>{item.duration}</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      )}
    />
  );
};

export default BhajanList;
