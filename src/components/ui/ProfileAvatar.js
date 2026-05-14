import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

export default function ProfileAvatar({
  uri = '',
  size = 125,
  borderWidth = 3,
  borderColor = '#FFE9A7',
  style,
  imageStyle,
}) {
  const innerSize = size - borderWidth * 2;
  const hasUri = Boolean(uri && uri.trim());

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth,
          borderColor,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.inner,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
          },
        ]}
      >
        {hasUri ? (
          <Image
            source={{ uri }}
            style={[
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
              },
              imageStyle,
            ]}
          />
        ) : (
          <View style={styles.fallback} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: '#FFF8DF',
  },
  inner: {
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF8DF',
  },
  fallback: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7E8B0',
  },
});
