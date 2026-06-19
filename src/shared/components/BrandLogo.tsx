import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Defs, LinearGradient as SvgGradient, Stop, Rect, Path, G } from 'react-native-svg';
import { COLORS } from '../theme/theme';

interface BrandLogoProps {
  size?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 80 }) => {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <Defs>
          <SvgGradient id="orangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFA000" />
            <Stop offset="50%" stopColor={COLORS.primary} />
            <Stop offset="100%" stopColor={COLORS.secondary} />
          </SvgGradient>
        </Defs>
        
        {/* Background Rounded Square */}
        <Rect width="100" height="100" rx="24" fill="url(#orangeGrad)" />
        
        {/* Scale & Monogram Graphic */}
        <G transform="translate(10, 10) scale(0.8)">
          {/* Scales of Justice SVG Paths */}
          <Path 
            d="M50 15v50M25 35h50M25 35l-8 20h16l-8-20M75 35l-8 20h16l-8-20M35 65h30" 
            stroke="#FFFFFF" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
          
          {/* Stylized K Monogram Shadow Overlay */}
          <Path 
            d="M38 22v36M38 40l18-18M38 40l18 18" 
            stroke="rgba(0,0,0,0.15)" 
            strokeWidth="8" 
            strokeLinecap="round" 
          />
          
          {/* Stylized K Monogram Front Layer */}
          <Path 
            d="M38 22v36M38 40l18-18M38 40l18 18" 
            stroke="#FFFFFF" 
            strokeWidth="5" 
            strokeLinecap="round" 
          />
        </G>
      </Svg>
    </View>
  );
};
