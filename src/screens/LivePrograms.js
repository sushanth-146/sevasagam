import React, { useState } from 'react';
import { View, StyleSheet, Text, ScrollView } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import LiveEventsList from '../components/ui/LiveEventsList';
import SearchBar from '../components/ui/SearchBar';
import Header from '../components/Header';
import CategoryButton from '../components/ui/CategoryButton';
import { useAppLanguage } from '../context/AppLanguageContext';

export default function LivePrograms({ navigation }) {
  const { t } = useAppLanguage();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const categories = [
    { value: 'All', label: 'All' },
    { value: 'Live', label: 'Live' },
    { value: 'Upcoming', label: 'Upcoming' },
  ];

  return (
    <View style={styles.container}>
      <Header navigation={navigation} />

      <View style={styles.headerContent}>
        <Text style={styles.headerTitle}>{t('livePrograms.title')}</Text>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          style={styles.searchBar}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.categoryRow}>
            {categories.map(category => (
              <CategoryButton
                key={category.value}
                label={category.label}
                active={selectedCategory === category.value}
                onPress={() => setSelectedCategory(category.value)}
              />
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LiveEventsList
          navigation={navigation}
          searchQuery={search}
          selectedCategory={selectedCategory}
        />
        <View style={styles.footerSpace} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  headerTitle: {
    fontFamily: fonts.bold,
    fontSize: 24,
    color: '#5F5E62',
    marginBottom: 12,
  },
  searchBar: {
    marginHorizontal: 0,
  },
  categoryRow: {
    flexDirection: 'row',
    marginTop: 10,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  footerSpace: {
    height: 32,
  },
});
