import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { fonts } from '../../theme/fonts';

export default function DonateButton({ onPress, title = 'Donate', disabled = false }) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} disabled={disabled}>
      <LinearGradient
        colors={disabled ? ['#F4E8BF', '#F4E8BF'] : ['#FFF3BF', '#FFF3BF']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[styles.button, disabled && styles.buttonDisabled]}
      >
        <Text style={[styles.text, disabled && styles.textDisabled]}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 28,
    minWidth: 82,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CC7604',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF8E8',
    overflow: 'hidden',
  },

  buttonDisabled: {
    opacity: 0.75,
    borderColor: '#B8B8B8',
    backgroundColor: '#F4E8BF',
  },

  text: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: '#CC7604',
    includeFontPadding: false,
    textAlign: 'center',
  },

  textDisabled: {
    color: '#8E8060',
  },
});
