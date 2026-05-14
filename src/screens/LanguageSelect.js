import React, { useState } from 'react';
import { View, Text, Pressable, Dimensions } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import CurvedShape from '../components/svg/CurvedShape';
import LanguageIcon from '../assets/images/LanguageIcon.svg';
import ArrowIcon from '../assets/images/ArrowIcon.svg';
import PrimaryButton from '../components/ui/PrimaryButton';

import { gradients } from '../theme/gradients';
import { styles } from './LanguageSelect.styles';
import { buttonWidth } from '../utils/responsive';
import { useAppLanguage } from '../context/AppLanguageContext';
import useSaveLocalizedStrings from '../hooks/UseSaveLocalizedStrings';

export default function LanguageSelect() {
  const insets = useSafeAreaInsets();
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredCode, setHoveredCode] = useState(null);
  const safeEdges = ['left', 'right', 'bottom'];
  const topInset = Math.max(insets.top, 10);
  const contentTopPadding = Math.max(156, Dimensions.get('window').height * 0.225) + topInset;

  const navigation = useNavigation();
  const { languageOptions, selectedLanguage, t } = useAppLanguage();
  const { saveLanguage } = useSaveLocalizedStrings();

  return (
    <SafeAreaView style={styles.safeArea} edges={safeEdges}>
      <View style={styles.container}>
        <View style={styles.topShape} pointerEvents="none">
          <CurvedShape />
        </View>

        <View style={[styles.content, { paddingTop: contentTopPadding }]}>
          <Text style={styles.languageFont}>{t('languageSelect.title')}</Text>

          <LanguageIcon style={styles.languageIcon} />

          <View style={styles.comboWrapper}>
            <Pressable
              onPress={() => setIsOpen(prev => !prev)}
              style={({ pressed }) => [
                styles.comboBox,
                pressed && styles.comboBoxPressed,
              ]}
            >
              <Text style={styles.comboText}>
                {selectedLanguage?.label || t('languageSelect.placeholder')}
              </Text>
              {isOpen ? (
                <ArrowIcon
                  width={28}
                  height={14}
                  style={styles.arrowOpen}
                />
              ) : (
                <ArrowIcon width={28} height={14} />
              )}
            </Pressable>

            {isOpen && (
              <View style={styles.dropdownWrapper}>
                <View style={styles.dropdownShadow} />

                <View style={styles.dropdown}>
                  {languageOptions.map((item, index) => {
                    const isHovered = item.code === hoveredCode;

                    return (
                      <Pressable
                        key={item.code}
                        onPress={async () => {
                          await saveLanguage(item);
                          setIsOpen(false);
                        }}
                        onPressIn={() => setHoveredCode(item.code)}
                        onPressOut={() => setHoveredCode(null)}
                        style={[
                          styles.dropdownItemWrapper,
                          index !== languageOptions.length - 1 && styles.itemDivider,
                        ]}
                      >
                        {isHovered ? (
                          <LinearGradient
                            colors={gradients.primary}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.dropdownItemGradient}
                          >
                            <Text style={styles.selectedText}>{item.label}</Text>
                          </LinearGradient>
                        ) : (
                          <View style={styles.dropdownItem}>
                            <Text style={styles.dropdownText}>{item.label}</Text>
                          </View>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </View>

          <PrimaryButton
            title={t('common.continue')}
            width={buttonWidth}
            height={49}
            textSize={20}
            style={styles.buttonStyle}
            onPress={() => navigation.navigate('PhoneAuthScreen')}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
