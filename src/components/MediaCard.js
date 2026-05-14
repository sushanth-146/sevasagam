import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export default function MediaCard({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: item.thumbnail || item.uri }}
        style={styles.image}
      />

      {item.type === 'video' && (
        <View style={styles.playOverlay}>
          <Text style={styles.playIcon}>▶</Text>
        </View>
      )}

      <Text style={styles.title}>{item.title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    marginHorizontal: 8,
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.background,
    elevation: 4,
  },


  image: {
    width: '100%',
    height: 120,
  },

  playOverlay: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },

  playIcon: {
    fontSize: 40,
    color: '#fff',
  },

  title: {
    padding: 8,
    fontSize: 13,
    fontWeight: '600',
  },
});
