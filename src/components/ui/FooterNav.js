import React from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

export default function FooterNav({ items }) {
  return (
    <View style={styles.container}>
      {items.map((item, index) => {
        const { width, height } = Image.resolveAssetSource(item.icon);

        return (
          <Pressable key={index} style={styles.item} onPress={item.onPress}>
            <Image
              source={item.icon}
              style={{ width, height }}
              resizeMode="contain"
            />
            <Text style={styles.text}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    height: 80,

    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

    backgroundColor: '#fff8e1',
    borderRadius: 40,

    paddingHorizontal: 12,

    borderWidth: 0.5,
    // borderColor: '#000',
    elevation: 6,
  },

  item: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },

  text: {
    fontSize: 13,
    color: '#C34C02',
    marginTop: 4,
    fontFamily: fonts.medium,

    textShadowColor: '#FEA319',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
});
