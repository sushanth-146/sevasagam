import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppLanguage } from '../context/AppLanguageContext';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';

const SIDEBAR_WIDTH = 280;

export default function SideBar({ visible, onClose, navigation }) {
  const translateX = useRef(new Animated.Value(SIDEBAR_WIDTH)).current;
  const { t } = useAppLanguage();

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: visible ? 0 : SIDEBAR_WIDTH,
      duration: visible ? 250 : 200,
      useNativeDriver: true,
    }).start();
  }, [visible, translateX]);

  useEffect(() => {
    return () => {
      translateX.setValue(SIDEBAR_WIDTH);
    };
  }, [translateX]);

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <Animated.View
          style={[
            styles.sidebar,
            { transform: [{ translateX }] },
          ]}
        >
          <View style={styles.glowTop} />
          <View style={styles.glowBottom} />

          <TouchableOpacity
            style={styles.minimizeBtn}
            onPress={onClose}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('sidebar.close')}
          >
            <Text style={styles.minimizeIcon}>{'>'}</Text>
          </TouchableOpacity>

          <View style={styles.sidebarHeader}>
            <Text style={styles.sidebarEyebrow}>Explore</Text>
            <Text style={styles.sidebarTitle}>Quick Access</Text>
            <Text style={styles.sidebarSubtitle}>
              Move through the app faster with the main sections in one place.
            </Text>
          </View>

          <View style={styles.menuCard}>
            <MenuButton
              label={t('dashboard.tutorial')}
              onPress={() => {
                onClose();
                navigation?.navigate('Tutorial');
              }}
            />

            <MenuButton
              label={t('services.title')}
              onPress={() => {
                onClose();
                navigation?.navigate('Services');
              }}
            />

            <MenuButton
              label={t('bhajan.title')}
              onPress={() => {
                onClose();
                navigation?.navigate('Bhajan');
              }}
            />

            <MenuButton
              label={t('dashboard.needsDonate')}
              onPress={() => {
                onClose();
                navigation?.navigate('Donate');
              }}
            />

            <MenuButton
              label={t('dashboard.careerJob')}
              onPress={() => {
                onClose();
                navigation?.navigate('JobScreen');
              }}
            />

            <MenuButton
              label={t('dashboard.stories')}
              onPress={() => {
                onClose();
                navigation?.navigate('Stories');
              }}
            />

            <MenuButton
              label={t('dashboard.live')}
              onPress={() => {
                onClose();
                navigation?.navigate('LivePrograms');
              }}
              isLast
            />
          </View>

          <LinearGradient
            colors={['rgba(255,243,191,0.95)', 'rgba(254,253,248,0.78)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.footerCard}
          >
            <Text style={styles.footerTitle}>Seva Sagam</Text>
            <Text style={styles.footerText}>
              Tutorials, services, bhajans, stories, careers and community support.
            </Text>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
}

function MenuButton({ label, onPress, isLast }) {
  const [pressed, setPressed] = useState(false);

  return (
    <TouchableOpacity
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={onPress}
      style={[
        styles.menuButtonWrapper,
        !isLast && styles.menuButtonDivider,
      ]}
    >
      {pressed ? (
        <LinearGradient
          colors={['#FFE7A1', '#F6BE57']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.menuButtonGradient}
        >
          <Text style={styles.menuButtonActiveText}>{label}</Text>
          <Text style={styles.menuButtonArrow}>{'>'}</Text>
        </LinearGradient>
      ) : (
        <View style={styles.menuButton}>
          <Text style={styles.menuButtonText}>{label}</Text>
          <Text style={styles.menuButtonArrowMuted}>{'>'}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sidebar: {
    width: SIDEBAR_WIDTH,
    height: '100%',
    backgroundColor: '#FFF9EF',
    paddingTop: 26,
    paddingHorizontal: 16,
    paddingBottom: 18,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  glowTop: {
    position: 'absolute',
    top: -20,
    right: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(253, 161, 0, 0.12)',
  },
  glowBottom: {
    position: 'absolute',
    bottom: -50,
    left: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(254, 233, 102, 0.16)',
  },
  sidebarHeader: {
    marginTop: 30,
    marginBottom: 16,
    paddingHorizontal: 6,
  },
  sidebarEyebrow: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#C5901E',
    marginBottom: 6,
  },
  sidebarTitle: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: '#2F2618',
    marginBottom: 8,
  },
  sidebarSubtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: '#7C6A4A',
  },
  menuCard: {
    width: '100%',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E7D4A5',
    backgroundColor: 'rgba(255, 253, 248, 0.96)',
    paddingVertical: 6,
    paddingHorizontal: 6,
    elevation: 4,
    shadowColor: '#F9D7A2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.32,
    shadowRadius: 10,
  },
  minimizeBtn: {
    position: 'absolute',
    top: 16,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  minimizeIcon: {
    fontSize: 24,
    fontFamily: fonts.bold,
    color: '#4B3E2A',
  },
  menuButtonWrapper: {
    height: 48,
    width: '100%',
  },
  menuButtonDivider: {
    marginBottom: 4,
  },
  menuButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFDF7',
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  menuButtonGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  menuButtonText: {
    fontSize: 14,
    color: '#5F5E62',
    fontFamily: fonts.bold,
  },
  menuButtonActiveText: {
    fontSize: 14,
    color: '#2F2618',
    fontFamily: fonts.bold,
  },
  menuButtonArrow: {
    fontSize: 18,
    color: '#7E5200',
    fontFamily: fonts.bold,
  },
  menuButtonArrowMuted: {
    fontSize: 18,
    color: '#C9AA67',
    fontFamily: fonts.bold,
  },
  footerCard: {
    width: '100%',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E9D8AE',
  },
  footerTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: '#7C5C13',
    marginBottom: 4,
  },
  footerText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textPrimary,
  },
});
