import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fonts } from '../../theme/fonts';

export default function StatusMessageBanner({
  visible = false,
  message = '',
  onHide,
  duration = 2500,
}) {
  useEffect(() => {
    if (!visible || !message) {
      return undefined;
    }

    const timer = setTimeout(() => {
      onHide?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, message, onHide, visible]);

  if (!visible || !message) {
    return null;
  }

  return (
    <View style={styles.container} pointerEvents="none">
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 18,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A9D39E',
    backgroundColor: '#EEF9E9',
  },
  message: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#2E6B2E',
    textAlign: 'center',
  },
});
