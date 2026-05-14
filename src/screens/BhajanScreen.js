import React, { useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';
import BhajanList from '../components/ui/BhajanList';
import SearchBar from '../components/ui/SearchBar';
import Header from '../components/Header';
import { useAppLanguage } from '../context/AppLanguageContext';

export default function BhajanScreen({ navigation }) {
  const { t } = useAppLanguage();
  const [search, setSearch] = useState('');
  const [selectedCategory] = useState('All');

  /* const categories = [
    { value: 'All', label: t('bhajan.all') },
    { value: 'Liked', label: t('bhajan.liked') },
    { value: 'Govinda', label: t('bhajan.govinda') },
    { value: 'Krishna', label: t('bhajan.krishna') },
    { value: 'Ram', label: t('bhajan.ram') },
    { value: 'Durge', label: t('bhajan.durge') },
  ]; */

  return (
    <View style={styles.container}>
      <Header navigation={navigation} />

      <View style={styles.body}>
        <Text style={styles.title}>{t('bhajan.title')}</Text>

        <View style={styles.searchWrapper}>
          <SearchBar value={search} onChangeText={setSearch} />
        </View>

        {/* Bhajan category filters are intentionally hidden for now.
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.categoryRow}>
            {categories.map(cat => (
              <CategoryButton
                key={cat.value}
                label={cat.label}
                active={selectedCategory === cat.value}
                onPress={() => setSelectedCategory(cat.value)}
              />
            ))}
          </View>
        </ScrollView>
        */}
      </View>

      <View style={styles.listSection}>
        <BhajanList
          navigation={navigation}
          searchQuery={search}
          selectedCategory={selectedCategory}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    marginTop: 8,
    color: '#5F5E62',
    fontWeight: '700',
  },
  searchWrapper: {
    marginTop: 4,
    marginBottom: 12,
  },
  categoryRow: {
    flexDirection: 'row',
  },
  listSection: {
    flex: 1,
    paddingHorizontal: 16,
  },
});
