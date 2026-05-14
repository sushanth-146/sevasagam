import React from 'react';
import { View, TextInput, StyleSheet, Image } from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { useAppLanguage } from '../../context/AppLanguageContext';

export default function SearchBar({ value, onChangeText, style }) {
  const { t } = useAppLanguage();

  return (
    <View style={[styles.container, style]}>
      <Image
        source={require('../../assets/icons/SearchIcon.png')}
        style={styles.icon}
        resizeMode="contain"
      />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={t('common.search')}
        placeholderTextColor="#B7AE9F"
        style={styles.input}
        returnKeyType="search"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 35,
    paddingHorizontal: 14,
    backgroundColor: '#FEFDFD',
    borderRadius: 7,

    borderWidth: 1,
    borderColor: '#D6C096',

    shadowColor: '#F9D7A2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
  },

  icon: {
    width: 21,
    height: 18,
    marginRight: 10,
  },

 input: {
  flex: 1,
  fontSize: 16,
  height: 35,
  color: colors.textPrimary,
  fontFamily: fonts.regular,
  paddingLeft: 0,
  paddingVertical: 0,        // 🔥 KEY
  includeFontPadding: false, // 🔥 ANDROID FIX
  textAlignVertical: 'center', // 🔥 ANDROID FIX
 },
});
