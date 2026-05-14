import React from 'react';
import { Image } from 'react-native';

export default function AutoSizeImage({ source, style }) {
  const resolved = Image.resolveAssetSource(source);

  if (!resolved || !resolved.width || !resolved.height) {
    return null;
  }

  return (
    <Image
      source={source}
      style={[{ width: resolved.width, height: resolved.height }, style]}
      resizeMode="contain"
    />
  );
}
