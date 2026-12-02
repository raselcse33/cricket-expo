import Svg, { Circle, G, Path } from 'react-native-svg';
import { colors } from '../../../shared/theme';

/** Bat, ball and chalk line from the web menu screen. */
export function Doodle({ size = 170 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 220 220" fill="none">
      <G
        stroke={colors.blue}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M60 170 L128 54 Q138 40 150 48 Q160 56 152 70 L88 182 Q80 194 68 188 Q56 182 60 170Z" />
        <Path d="M138 52 L168 22" />
        <Path d="M70 160 L84 168 M78 146 L92 154" />
      </G>
      <G
        stroke={colors.red}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Circle cx={166} cy={158} r={30} />
        <Path d="M146 140 Q166 158 146 178" />
        <Path d="M186 138 Q166 158 186 176" />
      </G>
      <Path
        d="M20 205 Q70 195 120 208 T205 200"
        stroke={colors.pencil}
        strokeWidth={2.5}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
