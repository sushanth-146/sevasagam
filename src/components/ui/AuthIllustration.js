import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '../../theme/fonts';

export default function AuthIllustration({ variant = 'phone', style }) {
  const isOtp = variant === 'otp';

  return (
    <View style={[styles.card, isOtp ? styles.otpCard : styles.phoneCard, style]}>
      <View style={styles.glowA} />
      <View style={styles.glowB} />
      <View style={styles.device}>
        <View style={styles.deviceTop} />
        <View style={styles.deviceBody}>
          <View style={styles.lineShort} />
          <View style={styles.lineLong} />
          <View style={styles.codeRow}>
            {[0, 1, 2, 3].map(item => (
              <View key={item} style={[styles.codeBox, isOtp && styles.codeBoxActive]} />
            ))}
          </View>
        </View>
      </View>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{isOtp ? 'OTP' : 'Login'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 280,
    height: 150,
    alignSelf: 'center',
    borderRadius: 24,
    backgroundColor: '#FFF6D8',
    borderWidth: 1,
    borderColor: '#F0C65A',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  phoneCard: {
    backgroundColor: '#FFF5CC',
  },
  otpCard: {
    backgroundColor: '#FFF9E8',
  },
  glowA: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(253, 181, 21, 0.22)',
    top: -18,
    left: -12,
  },
  glowB: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(253, 134, 5, 0.12)',
    bottom: -20,
    right: -8,
  },
  device: {
    width: 108,
    height: 118,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#D48A00',
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
    alignItems: 'center',
  },
  deviceTop: {
    width: 36,
    height: 5,
    borderRadius: 4,
    backgroundColor: '#E4E4E4',
  },
  deviceBody: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 12,
    paddingTop: 16,
    alignItems: 'center',
  },
  lineShort: {
    width: 42,
    height: 8,
    borderRadius: 6,
    backgroundColor: '#FFE38A',
  },
  lineLong: {
    marginTop: 8,
    width: 62,
    height: 8,
    borderRadius: 6,
    backgroundColor: '#F3F3F3',
  },
  codeRow: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 6,
  },
  codeBox: {
    width: 14,
    height: 22,
    borderRadius: 6,
    backgroundColor: '#F3F3F3',
  },
  codeBoxActive: {
    backgroundColor: '#FED201',
  },
  badge: {
    position: 'absolute',
    right: 26,
    top: 26,
    borderRadius: 14,
    backgroundColor: '#FD8605',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontFamily: fonts.bold,
    fontSize: 13,
  },
});
