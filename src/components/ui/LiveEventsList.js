import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { styles } from '../ui/ListEventList.styles';
import { useMiniPlayer } from '../../context/MiniPlayerContext';
import { getYouTubeVideoId } from '../../utils/youtube';
import { fetchLiveList } from '../../config/brahmashreeApi';

const normalizeValue = value => (typeof value === 'string' ? value.toLowerCase() : '');

const formatEventDateTimeStacked = item => {
  const parsedDate = item?.liveStartDate ? new Date(item.liveStartDate) : null;
  const hasValidDate = parsedDate instanceof Date && !Number.isNaN(parsedDate.getTime());

  if (hasValidDate) {
    const formattedDate = parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
    const formattedTime = item?.time ? String(item.time).trim() : '';

    return formattedTime ? `${formattedDate}\n${formattedTime}` : formattedDate;
  }

  return item?.time || item?.reminder || '';
};

const formatEventDateTime = item => {
  const parsedDate = item?.liveStartDate ? new Date(item.liveStartDate) : null;
  const hasValidDate = parsedDate instanceof Date && !Number.isNaN(parsedDate.getTime());

  if (hasValidDate) {
    const formattedDate = parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
    const formattedTime = item?.time ? String(item.time).trim() : '';

    return formattedTime ? `${formattedDate} • ${formattedTime}` : formattedDate;
  }

  return item?.time || item?.reminder || '';
};

const LiveEventsList = ({ navigation, searchQuery = '', selectedCategory = 'All' }) => {
  const [events, setEvents] = useState([]);
  const { width } = useWindowDimensions();
  const { openVideo: openMiniPlayer } = useMiniPlayer();

  const isCompactScreen = width <= 360;
  const isVeryCompactScreen = width <= 340;

  useEffect(() => {
    let mounted = true;

    fetchLiveList().then(items => {
      if (mounted) {
        setEvents(items);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return events.filter(item => {
      const searchableText = [
        item.title,
        item.description,
        item.organizer,
        item.time,
        item.reminder,
        item.action,
      ]
        .map(normalizeValue)
        .join(' ');

      const matchesSearch = !query || searchableText.includes(query);
      const matchesCategory =
        selectedCategory === 'All'
        || (selectedCategory === 'Live' && item.live)
        || (selectedCategory === 'Upcoming' && !item.live);

      return matchesSearch && matchesCategory;
    });
  }, [events, searchQuery, selectedCategory]);

  const openVideo = item => {
    const url = item?.youtubeUrl;
    if (!url) {
      return;
    }

    const playlist = filteredEvents
      .filter(entry => entry.youtubeUrl)
      .map(entry => ({
        videoUrl: entry.youtubeUrl,
        title: entry.title,
        singer: entry.organizer,
      }));
    const currentIndex = playlist.findIndex(entry => entry.videoUrl === url);

    if (getYouTubeVideoId(url)) {
      openMiniPlayer({
        videoUrl: url,
        title: item?.title,
        singer: item?.organizer,
        playlist,
        currentIndex,
      });
      return;
    }

    navigation.navigate('YouTubePlayer', {
      videoUrl: url,
      title: item?.title,
      singer: item?.organizer,
      playlist,
      currentIndex,
    });
  };

  return (
    <View style={styles.wrapper}>
      {filteredEvents.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>No live programs found</Text>
          <Text style={styles.emptyStateText}>
            Try searching by title or description.
          </Text>
        </View>
      ) : (
        filteredEvents.map(item => (
          <View
            key={item.id}
            style={[styles.card, isVeryCompactScreen && styles.cardVeryCompact]}
          >
            <TouchableOpacity
              style={[
                styles.imageFrame,
                isCompactScreen && styles.imageFrameCompact,
                isVeryCompactScreen && styles.imageFrameVeryCompact,
              ]}
              activeOpacity={0.85}
              onPress={() => openVideo(item)}
            >
              <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
              <View style={styles.imageOverlay} />
              <View style={styles.playOverlay}>
                <View style={[styles.playButton, isCompactScreen && styles.playButtonCompact]}>
                  <Text style={[styles.playIcon, isCompactScreen && styles.playIconCompact]}>
                    ▶
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            <View
              style={[
                styles.content,
                isCompactScreen && styles.contentCompact,
                isVeryCompactScreen && styles.contentVeryCompact,
              ]}
            >
              <View style={styles.headerRow}>
                <Text
                  style={[styles.title, isCompactScreen && styles.titleCompact]}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {item.title}
                </Text>
              </View>
              <Text
                style={[styles.organizer, isCompactScreen && styles.metaCompact]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {item.organizer}
              </Text>
              <View
                style={[
                  styles.actionsColumn,
                  isCompactScreen && styles.actionsColumnCompact,
                  isVeryCompactScreen && styles.actionsColumnVeryCompact,
                ]}
              >
                {item.live ? (
                  <View
                    style={[
                      styles.liveContainer,
                      isCompactScreen && styles.liveContainerCompact,
                    ]}
                  >
                    <View
                      style={[
                        styles.liveBadge,
                        isCompactScreen && styles.actionPillCompact,
                      ]}
                    >
                      <Text style={styles.liveText}>Live Now</Text>
                    </View>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.reminderBadge,
                      isCompactScreen && styles.reminderBadgeCompact,
                    ]}
                  >
                    <Text
                      style={[
                        styles.reminderText,
                        isCompactScreen && styles.reminderTextCompact,
                      ]}
                      numberOfLines={2}
                      ellipsizeMode="tail"
                    >
                      {formatEventDateTimeStacked(item)}
                    </Text>
                  </View>
                )}
                {item.live ? (
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      isCompactScreen && styles.actionPillCompact,
                      isVeryCompactScreen && styles.actionBtnVeryCompact,
                    ]}
                    onPress={() => openVideo(item)}
                  >
                    <Text
                      style={[
                        styles.actionText,
                        isCompactScreen && styles.actionTextCompact,
                      ]}
                      numberOfLines={1}
                    >
                      {item.action}
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          </View>
        ))
      )}
    </View>
  );
};

export default LiveEventsList;
