import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

const CATEGORIES = ['All', 'Photos', 'Videos', 'Bhajan', 'Sangha'];

function CategoryButton({ label, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.tab, active && styles.activeTab]}
    >
      <Text style={[styles.text, active && styles.activeText]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function FilterTabs({ selected, onSelect }) {
  const categories = CATEGORIES;
  const selectedCategory = selected;
  const setSelectedCategory = onSelect;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.categoryRow}>
        {categories.map(cat => (
          <CategoryButton
            key={cat}
            label={cat}
            active={selectedCategory === cat}
            onPress={() => setSelectedCategory(cat)}
          />
        ))}
      </View>
    </ScrollView>
  );
}


const styles = StyleSheet.create({
  categoryRow: {
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 16,
    marginTop: 10,
    paddingBottom: 2,
  },

  tab: {
    width: 72,
    height: 26,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#F3B306',
    backgroundColor: colors.background,
  },

  activeTab: {
    backgroundColor: '#FEE87D',
  },

  text: {
    fontSize: 12,
    textAlign: 'center',
    justifyContent: 'center',
    fontFamily: fonts.semiBold,
    color: colors.textPrimary,
  },

  activeText: {
    fontFamily: fonts.bold,
    color: colors.textPrimary,
  },
});
