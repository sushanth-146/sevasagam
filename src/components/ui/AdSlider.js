import React, { useEffect, useRef } from 'react';
import { View, Image, FlatList, StyleSheet, useWindowDimensions } from 'react-native';
import { getAds } from '../../assets/data/Data';

const HORIZONTAL_INSET = 12;

const ADS = getAds();

const AdSlider = () => {
  const { width } = useWindowDimensions();
  const sliderWidth = Math.max(0, width - HORIZONTAL_INSET * 2);
  const listRef = useRef(null);
  const indexRef = useRef(0);

  useEffect(() => {
    if (!ADS.length) {
      return undefined;
    }

    const interval = setInterval(() => {
      indexRef.current += 1;

      if (indexRef.current >= ADS.length) {
        indexRef.current = 0;
      }

      listRef.current?.scrollToIndex({
        index: indexRef.current,
        animated: true,
      });
    }, 4000); // ⏱ 4 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.wrapper}>
      <FlatList
        ref={listRef}
        data={ADS}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id}
        getItemLayout={(data, index) => ({
          length: sliderWidth,
          offset: sliderWidth * index,
          index,
        })}
        renderItem={({ item }) => (
          <View style={[styles.card, { width: sliderWidth }]}>
            <Image source={{ uri: item.image }} style={styles.image} />
          </View>
        )}
      />
    </View>
  );
};

export default AdSlider;
const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 10,
    marginHorizontal: HORIZONTAL_INSET,
    overflow: 'hidden',
  },

  card: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
  },

  image: {
    width: '100%',
    height: 160,
  },
});
