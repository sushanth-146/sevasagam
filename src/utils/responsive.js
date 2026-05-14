import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

export const screenWidth = SCREEN_WIDTH;
export const screenHeight = SCREEN_HEIGHT;

export const scale = size => (SCREEN_WIDTH / BASE_WIDTH) * size;
export const verticalScale = size => (SCREEN_HEIGHT / BASE_HEIGHT) * size;
export const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

export const buttonWidth = Math.min(317, SCREEN_WIDTH - 32);
export const formWidth = Math.min(380, SCREEN_WIDTH - 32);
export const wideCardWidth = Math.min(388, SCREEN_WIDTH - 24);
