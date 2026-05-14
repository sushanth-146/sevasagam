import { Pressable, Text, StyleSheet } from "react-native";
import React from "react";
import { fonts } from "../../theme/fonts";
import { colors } from "../../theme/colors";
export const TabButton = ({
  label,
  active,
  onPress,
  style,
  activeStyle,
  textStyle,
  activeTextStyle,
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.tabButton,
        style,
        active && styles.activeTabButton,
        active && activeStyle,
      ]}
    >
      <Text
        style={[
          styles.tabText,
          textStyle,
          active && styles.activeTabText,
          active && activeTextStyle,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};
const styles = StyleSheet.create({
  tabButton: {
    borderWidth: 2,
    borderColor: '#F3B306',
    borderRadius: 24,
    minHeight: 36,
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },

  activeTabButton: {
    backgroundColor: '#FEE87D',
  },

  tabText: {
    fontSize: 12,
    fontFamily: fonts.semiBold,
    color: colors.textPrimary,
    textAlign: 'center',
    includeFontPadding: false,
  },

  activeTabText: {
    color: colors.textPrimary,
    fontFamily: fonts.bold,
  },
});
