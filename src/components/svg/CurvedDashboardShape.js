import * as React from 'react';
import Svg, { Path, Defs, RadialGradient, Stop } from 'react-native-svg';


const CurvedDashboardShape = ({ width = 455, height = 115, ...props }) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 455 115"
    fill="none"
    {...props}
  >
    <Path
      fill="url(#a)"
      d="M0 0H455V84.5C455 98 350 120 227.5 102C105 84 0 120 0 102V0Z"
    />
    <Defs>
      <RadialGradient
        id="a"
        cx={0}
        cy={0}
        r={1}
        gradientUnits="userSpaceOnUse"
        gradientTransform="matrix(0 200 -600 0 227.5 40)"
      >
        <Stop stopColor="#FEEE7F" />
        <Stop offset={0.406} stopColor="#FEB815" />
      </RadialGradient>
    </Defs>
  </Svg>
);

export default CurvedDashboardShape;
