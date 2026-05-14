import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { fonts } from '../../theme/fonts';

export default function CategoryTag({ label, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.tag, active && styles.activeTag]}
    >
      <Text style={[styles.tagText, active && styles.activeText]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tag: {
    height: 28,
    paddingHorizontal: 9,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#FFC107',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  activeTag: {
    backgroundColor: '#FFC107',
  },

  tagText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: '#5F5E62',
    includeFontPadding: false,
  },

  activeText: {
    color: '#232D34',
  },
});
