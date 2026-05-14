import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import SearchBar from '../components/ui/SearchBar';
import StoryCard from '../components/ui/StoryCard';
import Header from '../components/Header';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { fetchArticleList } from '../config/brahmashreeApi';
import { useAppLanguage } from '../context/AppLanguageContext';

export default function Stories({ navigation }) {
  const { t } = useAppLanguage();
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [stories, setStories] = useState([]);

  useEffect(() => {
    let mounted = true;

    fetchArticleList().then(items => {
      if (mounted) {
        setStories(items);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  const filteredStories = useMemo(() => {
    const query = searchText.toLowerCase();

    return stories.filter(item => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      const matchesSearch =
        String(item.title || '').toLowerCase().includes(query) ||
        String(item.description || '').toLowerCase().includes(query) ||
        String(item.location || '').toLowerCase().includes(query) ||
        String(item.speaker || '').toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [stories, searchText, selectedCategory]);

  return (
    <View style={styles.container}>
      <Header navigation={navigation} />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.title}>{t('dashboard.stories')}</Text>

          <View style={styles.searchWrapper}>
            <View style={styles.searchAlign}>
              <SearchBar value={searchText} onChangeText={setSearchText} />
            </View>
          </View>

          {/* Stories category filters are intentionally hidden for now.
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
          */}

          {filteredStories.length === 0 ? (
            <Text style={styles.noResult}>{t('donate.noResults')}</Text>
          ) : (
            filteredStories.map(item => (
              <StoryCard
                key={item.id}
                item={item}
                onPress={() =>
                  navigation.navigate('StoryDetails', {
                    articleId: item.articleId || item.id,
                    story: item,
                  })
                }
              />
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  body: {
    flex: 1,
    paddingHorizontal: 12,
  },
  scrollContent: {
    paddingBottom: 80,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 24,
    color: '#5F5E62',
    marginBottom: 2,
    marginTop: 6,
  },
  searchWrapper: { marginBottom: 8, marginTop: 2 },
  searchAlign: {
    width: '100%',
  },
  categoryRow: { flexDirection: 'row', marginBottom: 8 },
  noResult: { textAlign: 'center', marginTop: 40, color: '#777' },
});
