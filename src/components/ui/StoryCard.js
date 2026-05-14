import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';

import Location from '../../assets/icons/Location.png';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';

const { width } = Dimensions.get('window');
const IMAGE_HEIGHT = 145;

function StoryCard({ item, onPress }) {
  const scrollRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const descriptionPreview = useMemo(() => {
    const text = String(
      item?.description
      || item?.articleDescription
      || item?.articleContent
      || item?.content
      || '',
    ).trim();

    if (!text) {
      return '';
    }

    return text.length > 160 ? `${text.slice(0, 157).trim()}...` : text;
  }, [
    item?.description,
    item?.articleDescription,
    item?.articleContent,
    item?.content,
  ]);

  useEffect(() => {
    if (!item.images || item.images.length <= 1) return;

    const timer = setInterval(() => {
      setActiveIndex(prev => {
        const next = (prev + 1) % item.images.length;
        scrollRef.current?.scrollTo({
          x: next * width,
          animated: true,
        });
        return next;
      });
    }, 3000);

    return () => clearInterval(timer);
  }, [item.images]);

  const onScrollEnd = e => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };

  const metaValues = [item?.speaker, item?.location]
    .map(value => String(value || '').trim())
    .filter(Boolean);
  const metaText = metaValues
    .filter((value, index) => metaValues.indexOf(value) === index)
    .join(' • ');
  const dateText = String(item?.date || '').trim();

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={styles.card}>
      <View>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScrollEnd}
        >
          {item.images.map((img, i) => (
            <Image key={i} source={{ uri: img }} style={styles.image} />
          ))}
        </ScrollView>

        {item.images.length > 1 && (
          <View style={styles.dotsRow}>
            {item.images.map((_, i) => (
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
        <Text style={styles.title}>{item.title}</Text>

        {metaText ? (
          <View style={styles.locationRow}>
            <Image source={Location} style={styles.locationIcon} />
            <Text style={styles.locationText}>{metaText}</Text>
          </View>
        ) : null}

        {descriptionPreview ? (
          <Text style={styles.description} numberOfLines={2}>
            {descriptionPreview}
          </Text>
        ) : null}

        {(dateText || true) ? (
          <View style={styles.footerRow}>
            {dateText ? <Text style={styles.dateText}>{dateText}</Text> : <View />}
            <Text style={styles.readMore}>Read more</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

export default memo(StoryCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FEFDFD',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D6C096',
    elevation: 4,
  },

  image: {
    width,
    height: IMAGE_HEIGHT,
  },

  dotsRow: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    flexDirection: 'row',
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    borderWidth: 1,
    borderColor: '#FDA100',
    marginHorizontal: 3,
  },

  activeDot: {
    backgroundColor: '#FDA100',
  },

  content: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  title: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.primaryDark,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 2,
    marginBottom: 1,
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
    lineHeight: 17,
  },

  dateText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: '#73757A',
    lineHeight: 16,
    marginLeft: 20,
  },

  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 1,
    marginBottom: 1,
  },

  description: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: '#5F5E62',
    marginTop: 2,
  },

  readMore: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primaryDark,
  },
});
