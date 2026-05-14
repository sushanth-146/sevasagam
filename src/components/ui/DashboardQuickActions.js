import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  useWindowDimensions,
} from 'react-native';
import { fonts } from '../../theme/fonts';

export default function DashboardQuickActions({ items, onItemPress }) {
  const { width } = useWindowDimensions();
  const compact = width <= 390;

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <View style={styles.grid}>
        {items.map(item => (
          <TouchableOpacity
            key={item.id}
            style={[styles.item, compact && styles.itemCompact]}
            activeOpacity={0.85}
            onPress={() => onItemPress(item)}
          >
            {item.Icon ? (
              <View
                style={[
                  styles.iconFrame,
                  compact && styles.iconFrameCompact,
                  item.iconFrameStyle,
                ]}
              >
                <item.Icon
                  width={
                    compact
                      ? item.iconStyle?.width || styles.iconImageCompact.width
                      : item.iconStyle?.width || styles.iconImage.width
                  }
                  height={
                    compact
                      ? item.iconStyle?.height || styles.iconImageCompact.height
                      : item.iconStyle?.height || styles.iconImage.height
                  }
                />
              </View>
            ) : item.icon ? (
              <View
                style={[
                  styles.iconFrame,
                  compact && styles.iconFrameCompact,
                  item.iconFrameStyle,
                ]}
              >
                <Image
                  source={item.icon}
                  style={[
                    styles.iconImage,
                    compact && styles.iconImageCompact,
                    item.iconStyle,
                  ]}
                  resizeMode="contain"
                />
              </View>
            ) : (
              <View style={[styles.badge, compact && styles.badgeCompact]}>
                <Text style={styles.badgeText}>{item.badge}</Text>
              </View>
            )}
            {!item.hideLabel && (
              <Text style={[styles.label, compact && styles.labelCompact, item.labelStyle]}>
                {item.label}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 14,
    marginTop: 14,
    paddingHorizontal: 8,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E0B97C',
    shadowColor: '#D98E24',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  cardCompact: {
    marginHorizontal: 10,
    paddingHorizontal: 6,
    paddingVertical: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  item: {
    width: '25%',
    alignItems: 'center',
    marginVertical: 10,
  },
  itemCompact: {
    marginVertical: 7,
  },
  badge: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E6D8BD',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D98E24',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 2,
  },
  badgeCompact: {
    width: 48,
    height: 48,
    borderRadius: 16,
  },
  badgeText: {
    color: '#5F5E62',
    fontFamily: fonts.bold,
    fontSize: 24,
  },
  label: {
    marginTop: 10,
    color: '#5F5E62',
    fontFamily: fonts.medium,
    fontSize: 13,
    textAlign: 'center',
  },
  labelCompact: {
    marginTop: 8,
    fontSize: 12,
  },
  iconImage: {
    width: 60,
    height: 60,
  },
  iconImageCompact: {
    width: 52,
    height: 52,
  },
  iconFrame: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E6D8BD',
    shadowColor: '#D98E24',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 3,
  },
  iconFrameCompact: {
    width: 62,
    height: 62,
    borderRadius: 20,
  },
});
