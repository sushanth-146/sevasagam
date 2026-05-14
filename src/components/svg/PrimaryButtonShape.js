import React from 'react';
import Svg, {
  Path,
  Defs,
  RadialGradient,
  Stop,
  LinearGradient,
} from 'react-native-svg';
import { gradients } from '../../theme/gradients';
import { colors } from '../../theme/colors';

export default function PrimaryButtonShape({ width = 317, height = 56 }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 317 56">
      <Defs>
        {/* Fill gradient (from gradients.primary) */}
        <RadialGradient
          id="paint0"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="matrix(5.37442e-06 182.251 163.458 15.7347 159 -31.6957)"
        >
          <Stop offset="0" stopColor={gradients.primary[1]} />
          <Stop offset="1" stopColor={gradients.primary[0]} />
        </RadialGradient>

        {/* Stroke gradient (from colors) */}
        <LinearGradient id="paint1" x1="0" y1="27.7338" x2="317" y2="27.7338">
          <Stop offset="1" stopColor={colors.primaryDark} />
        </LinearGradient>
      </Defs>

      <Path
        d="M18 1H299C308.389 1 316 8.61116 316 18V37.4678C316 46.8565 308.389 54.4678 299 54.4678H18C8.61123 54.4678 1.00012 46.8565 1 37.4678V18C1.00001 8.61116 8.61116 1 18 1Z"
        fill="url(#paint0)"
        stroke="url(#paint1)"
        strokeWidth="0.5"
      />
    </Svg>
  );
}
