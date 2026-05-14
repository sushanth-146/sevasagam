import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import PlayIcon from '../../assets/icons/PlayIcon.svg';
import HorizontalDotIcon from '../../assets/icons/HorizontalDotsIcon.png';
import { getLiveNowStories } from '../../assets/data/Data';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const SPACING = 16;
const IMAGE_HEIGHT = 95;
const TITLE_HEIGHT = 28;

const HORIZONTAL_MARGIN = 12 * 2;
const LIST_PADDING = SPACING * 2;
const BETWEEN_CARDS = SPACING;

const CARD_WIDTH =
  (width - HORIZONTAL_MARGIN - LIST_PADDING - BETWEEN_CARDS) / 2;

const mockStories = getLiveNowStories();

const LiveNow = () => {
  const navigation = useNavigation();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const listRef = useRef(null);
  const currentIndex = useRef(0);

  useEffect(() => {
    setStories(mockStories);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!stories.length) return;

    const interval = setInterval(() => {
      currentIndex.current += 1; // move by 1 cards

      if (currentIndex.current >= stories.length) {
        currentIndex.current = 0; // reset to first
      }

      listRef.current?.scrollToIndex({
        index: currentIndex.current,
        animated: true,
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [stories]);

  if (loading) {
    return <ActivityIndicator style={{ marginVertical: 20 }} />;
  }

  return (
    <View style={styles.wrapper}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <View style={styles.titleWithIcon}>
          <PlayIcon width={20} height={20} />
          <Text style={styles.headerTitle}>Live Now</Text>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('LivePrograms')}
          activeOpacity={0.7}
        >
          <Image
            source={HorizontalDotIcon}
            style={styles.threeDotsIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      {/* DIVIDER */}
      {/* <View style={styles.divider} /> */}

      {/* SLIDER */}
      <FlatList
        ref={listRef}
        data={stories}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={{
          paddingHorizontal: SPACING,
        }}
        getItemLayout={(data, index) => ({
          length: CARD_WIDTH + SPACING,
          offset: (CARD_WIDTH + SPACING) * index,
          index,
        })}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card}>
            <Image source={{ uri: item.image }} style={styles.image} />

            <View style={styles.titleContainer}>
              <Text style={styles.titleStroke} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default LiveNow;

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 12,
    backgroundColor: colors.background,
    borderRadius: 16,
    paddingTop: 10,
    paddingBottom: 6,
    borderWidth: 2,
    borderColor: '#D6C096',

    /* BOTTOM DROP SHADOW */
    shadowColor: '#F9D7A2', // iOS
    shadowOffset: { width: 0, height: 4 }, // only bottom
    shadowOpacity: 0.25,
    shadowRadius: 6,

    elevation: 8, // Android
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },

  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 6,
  },

  headerTitle: {
    fontSize: 16,
    color: '#000',
    fontFamily: fonts.semiBold,
    marginLeft: 6,
  },

  viewAllText: {
    color: '#CC7604',
    fontSize: 10,
  },
  threeDotsIcon: {
    width: 32,
    height: 10,
  },

  divider: {
    height: 2,
    backgroundColor: '#FFC107',
    marginTop: 8,
    marginBottom: 8,
    marginHorizontal: 12,
  },

  card: {
    width: CARD_WIDTH,
    height: IMAGE_HEIGHT + TITLE_HEIGHT,
    borderRadius: 14,
    marginRight: SPACING,
    backgroundColor: colors.background,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#D6C096',
  },

  image: {
    width: '100%',
    height: IMAGE_HEIGHT,
  },

  titleContainer: {
    height: TITLE_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },

  titleStroke: {
    position: 'absolute',
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: '#FEB815',
    textShadowColor: '#FEB815',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },

  title: {
    fontSize: 14,
    color: colors.textPrimary,
    fontFamily: fonts.semiBold,
  },
});
