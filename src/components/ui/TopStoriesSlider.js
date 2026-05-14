import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { useNavigation } from '@react-navigation/native';
import { fetchTopArticles } from '../../config/brahmashreeApi';
import { useAppLanguage } from '../../context/AppLanguageContext';
import HorizontalDotIcon from '../../assets/icons/HorizontalDotsIcon.png';
const { width } = Dimensions.get('window');

const SPACING = 12;
const IMAGE_HEIGHT = 82;
const TITLE_HEIGHT = 24;

// WIDTH CALCULATION FOR EXACT 2 CARDS
const HORIZONTAL_MARGIN = 12 * 2;
const LIST_PADDING = SPACING * 2;
const BETWEEN_CARDS = SPACING;

const CARD_WIDTH =
  (width - HORIZONTAL_MARGIN - LIST_PADDING - BETWEEN_CARDS) / 2;

const TopStoriesSlider = () => {
  const navigation = useNavigation();
  const { t } = useAppLanguage();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const listRef = useRef(null);
  const currentIndex = useRef(0);

  useEffect(() => {
    let mounted = true;

    fetchTopArticles(5)
      .then(items => {
        if (mounted) {
          setStories(items);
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
  }, []);

  useEffect(() => {
    if (!stories.length) return;

    const interval = setInterval(() => {
      const maxStartIndex = Math.max(stories.length - 2, 0);
      if (currentIndex.current >= maxStartIndex) {
        currentIndex.current = 0;
      } else {
        currentIndex.current += 1;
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
        <Text style={styles.headerTitle}>{t('stories.topStories')}</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('TopStories')}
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
        bounces={false}
        overScrollMode="never"
        snapToInterval={CARD_WIDTH + SPACING}
        snapToAlignment="start"
        decelerationRate="fast"
        disableIntervalMomentum
        keyExtractor={item => item.id.toString()}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        getItemLayout={(data, index) => ({
          length: CARD_WIDTH + SPACING,
          offset: (CARD_WIDTH + SPACING) * index,
          index,
        })}
        ItemSeparatorComponent={() => <View style={styles.cardSeparator} />}
        ListFooterComponent={<View style={styles.listFooter} />}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              navigation.navigate('StoryDetails', {
                articleId: item.articleId || item.id,
                story: item,
              })
            }
          >
            <Image source={{ uri: item.image }} style={styles.image} />

            <View style={styles.titleContainer}>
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

export default TopStoriesSlider;

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    paddingTop: 10,
    paddingBottom: 6,
    borderWidth: 1.5,
    borderColor: '#E0B97C',

    shadowColor: '#D98E24',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,

    elevation: 4,
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 6,
  },

  headerTitle: {
    fontSize: 16,
    color: '#5F5E62',
    fontFamily: fonts.semiBold,
  },

  viewAllText: {
    color: '#CC7604',
    fontSize: 10,
  },

  threeDotsIcon: {
    width: 32,
    height: 10,
  },

  // divider: {
  //   height: 2,
  //   backgroundColor: '#FFC107',
  //   marginTop: 8,
  //   marginBottom: 8,
  //   marginHorizontal: 12,
  // },

  card: {
    width: CARD_WIDTH,
    height: IMAGE_HEIGHT + TITLE_HEIGHT,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#E6D8BD',
  },

  list: {
    overflow: 'hidden',
  },

  listContent: {
    paddingLeft: SPACING,
    paddingRight: 0,
  },

  cardSeparator: {
    width: SPACING,
  },

  listFooter: {
    width: SPACING,
  },

  image: {
    width: '100%',
    height: IMAGE_HEIGHT,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },

  titleContainer: {
    height: TITLE_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FEFAF3',
    paddingHorizontal: 8,
  },

  title: {
    width: '100%',
    fontSize: 14,
    color: '#5F5E62',
    fontFamily: fonts.semiBold,
    textAlign: 'center',
  },
});
