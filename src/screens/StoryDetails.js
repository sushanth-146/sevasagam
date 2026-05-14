import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Location from '../assets/icons/Location.png';
import { fonts } from '../theme/fonts';
import { colors } from '../theme/colors';
import { fetchArticleDetail } from '../config/brahmashreeApi';

const { width } = Dimensions.get('window');
const IMAGE_HEIGHT = 260;
const FALLBACK_STORY_IMAGE = 'https://picsum.photos/800/500?random=article';

function getStoryImages(story) {
  const images = Array.isArray(story?.images)
    ? story.images.filter(Boolean)
    : [];

  if (images.length) {
    return images;
  }

  if (typeof story?.image === 'string' && story.image.trim()) {
    return [story.image.trim()];
  }

  return [FALLBACK_STORY_IMAGE];
}

function pickFirstText(values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }

  return '';
}

function formatDisplayDate(value) {
  const normalizedValue = String(value ?? '').trim();

  if (!normalizedValue) {
    return '';
  }

  const parsedDate = new Date(normalizedValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return normalizedValue.split(/[T\s]/)[0] || normalizedValue;
  }

  return parsedDate.toISOString().slice(0, 10);
}

export default function StoryDetails({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const initialStory = route?.params?.story || null;
  const articleId = route?.params?.articleId || initialStory?.articleId || initialStory?.id;
  const initialDescription = pickFirstText([
    initialStory?.description,
    initialStory?.articleDescription,
    initialStory?.articleContent,
    initialStory?.content,
    initialStory?.details,
    initialStory?.body,
  ]);

  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [story, setStory] = useState(initialStory);
  const [loading, setLoading] = useState(!initialDescription && !!articleId);
  const storyImages = getStoryImages(story);

  useEffect(() => {
    let mounted = true;

    if (!articleId || initialDescription) {
      return undefined;
    }

    setLoading(true);
    fetchArticleDetail(articleId)
      .then(item => {
        if (mounted && item) {
          setStory(currentStory => ({
            ...(currentStory || {}),
            ...item,
          }));
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [articleId, initialDescription]);

  useEffect(() => {
    if (storyImages.length <= 1) {
      return undefined;
    }

    const interval = setInterval(() => {
      setActiveIndex(prev => {
        const next = (prev + 1) % storyImages.length;
        scrollRef.current?.scrollTo({
          x: next * width,
          animated: true,
        });
        return next;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [storyImages]);

  const onScrollEnd = e => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };
  const metaText = [story?.speaker].filter(Boolean).join(' | ');
  
  // Prioritize description from current story state, with fallbacks
  const articleDescription = pickFirstText([
    story?.description,
    story?.articleDescription,
    story?.articleContent,
    story?.content,
    story?.details,
    story?.body,
  ]) || pickFirstText([
    route?.params?.story?.description,
    route?.params?.story?.articleDescription,
  ]);
  
  const locationText = pickFirstText([story?.location]);
  const dateText = formatDisplayDate(story?.date);

  if (!story) {
    if (loading) {
      return (
        <View style={[styles.container, styles.loaderWrap]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      );
    }
    return null;
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.backBtn, { top: insets.top + 8 }]}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backText}>{'<'}</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            ref={scrollRef}
            onMomentumScrollEnd={onScrollEnd}
          >
            {storyImages.map((img, index) => (
              <Image
                key={index}
                source={{ uri: img }}
                style={styles.image}
              />
            ))}
          </ScrollView>

          {storyImages.length > 1 && (
            <View style={styles.dotsRow}>
              {storyImages.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    activeIndex === i && styles.activeDot,
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{story.title}</Text>

          {metaText ? <Text style={styles.meta}>{metaText}</Text> : null}

          {locationText ? (
            <View style={styles.locationRow}>
              <Image source={Location} style={styles.locationIcon} />
              <Text style={styles.locationText}>{locationText}</Text>
            </View>
          ) : null}

          {dateText ? <Text style={styles.dateText}>{dateText}</Text> : null}

          <View style={styles.divider} />

          {articleDescription ? (
            <Text style={styles.description}>
              {articleDescription}
            </Text>
          ) : loading ? (
            <ActivityIndicator size="small" color={colors.primary} style={styles.descriptionLoader} />
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loaderWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  backBtn: {
    position: 'absolute',
    left: 10,
    zIndex: 10,
    backgroundColor: '#FFFFFFAA',
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },

  backText: {
    fontSize: 34,
    lineHeight: 34,
    color: colors.primaryDark,
  },

  image: {
    width,
    height: IMAGE_HEIGHT,
    resizeMode: 'cover',
  },

  content: {
    padding: 16,
  },

  title: {
    fontFamily: fonts.semiBold,
    fontSize: 22,
    color: colors.primaryDark,
    marginBottom: 4,
  },

  meta: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#73757A',
    marginBottom: 2,
    lineHeight: 18,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 2,
  },

  locationIcon: {
    width: 14,
    height: 14,
    marginRight: 6,
    marginTop: 2,
    tintColor: '#F5A623',
  },

  locationText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: '#73757A',
    lineHeight: 18,
  },

  dateText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: '#73757A',
    lineHeight: 18,
    marginBottom: 8,
  },

  divider: {
    height: 1,
    backgroundColor: '#E6E6E6',
    marginTop: 0,
    marginBottom: 12,
  },

  description: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 24,
    color: '#5F5E62',
  },

  descriptionLoader: {
    marginVertical: 12,
  },

  dotsRow: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#FDA100',
    marginHorizontal: 4,
    backgroundColor: 'transparent',
  },

  activeDot: {
    backgroundColor: '#FDA100',
  },
});
