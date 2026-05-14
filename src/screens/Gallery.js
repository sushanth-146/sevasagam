import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  FlatList,
  Alert,
} from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import SearchBar from '../components/ui/SearchBar';
import FilterTabs from '../components/FilterTabs';
import MediaCard from '../components/MediaCard';
import Header from '../components/Header';
import { useAppLanguage } from '../context/AppLanguageContext';

const DATA = [
  {
    id: '1',
    title: 'Temple Photo',
    category: 'Photos',
    type: 'photo',
    uri: 'https://picsum.photos/300/200?1',
  },
  {
    id: '2',
    title: 'Live Bhajan',
    category: 'Bhajan',
    type: 'video',
    uri: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://picsum.photos/300/200?2',
  },
  {
    id: '3',
    title: 'Sangha Meeting',
    category: 'Sangha',
    type: 'photo',
    uri: 'https://picsum.photos/300/200?3',
  },
  {
    id: '4',
    title: 'Event Video',
    category: 'Videos',
    type: 'video',
    uri: 'https://www.w3schools.com/html/movie.mp4',
    thumbnail: 'https://picsum.photos/300/200?4',
  },
];

export default function Gallery({ navigation }) {
  const { t } = useAppLanguage();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredData = useMemo(() => {
    const query = search.trim().toLowerCase();

    return DATA.filter(item => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !query || item.title.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  return (
    <View style={styles.container}>
      <Header navigation={navigation} />

      <View style={styles.headerContent}>
        <Text style={styles.headerTitle}>{t('gallery.title')}</Text>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          style={styles.searchBar}
        />
      </View>

      <FilterTabs selected={selectedCategory} onSelect={setSelectedCategory} />

      <FlatList
        data={filteredData}
        keyExtractor={item => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <MediaCard
            item={item}
            onPress={() => {
              if (item.type === 'video') {
                Alert.alert(t('gallery.playVideo'), item.title);
              } else {
                Alert.alert(t('gallery.openPhoto'), item.title);
              }
            }}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerContent: {
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  headerTitle: {
    fontFamily: fonts.bold,
    fontSize: 24,
    color: colors.textPrimary,
  },
  searchBar: {
    marginTop: 10,
    marginHorizontal: 0,
  },
  list: {
    paddingTop: 12,
    paddingBottom: 32,
    paddingHorizontal: 8,
  },
});
