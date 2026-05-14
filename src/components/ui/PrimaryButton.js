
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import PrimaryButtonShape from '../svg/PrimaryButtonShape';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';

export default function PrimaryButton({
  title,
  onPress,
  width = 317,
  height = 56,
  textSize = 24,
  style,
  disabled = false,
}) {
  return (
    <TouchableOpacity activeOpacity={disabled ? 1 : 0.8} onPress={onPress} disabled={disabled}>
      <View style={[styles.container, { width, height }, style]}>
        <PrimaryButtonShape width={width} height={height} />
        <Text style={[styles.text, { fontSize: textSize }]}>{title}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    position: 'absolute',
    fontFamily: fonts.bold,
    color: colors.textButton,
    fontWeight: 'bold',
  },
});
