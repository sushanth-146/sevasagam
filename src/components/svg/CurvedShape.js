import * as React from 'react';
import Svg, { Path, Defs, RadialGradient, Stop } from 'react-native-svg';
const CurvedShape = props => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    width={412}
    height={175}
    fill="none"
    {...props}
  >
    <Path
      fill="url(#a)"
      d="M0-17h412v148.625c0 20.448-113.5 74.312-210.5 19.45C104.5 96.214 0 197.957 0 165.539V-17Z"
    />
    <Defs>
      <RadialGradient
        id="a"
        cx={0}
        cy={0}
        r={1}
        gradientTransform="matrix(0 276.302 -606.164 0 206.033 54.605)"
        gradientUnits="userSpaceOnUse"
      >
        <Stop stopColor="#FEEE7F" />
        <Stop offset={0.406} stopColor="#FEB815" />
      </RadialGradient>
    </Defs>
  </Svg>
);
export default CurvedShape;
 