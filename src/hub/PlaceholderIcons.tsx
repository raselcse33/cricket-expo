import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../shared/theme';

export function DotsAndBoxesIcon({ size = 64 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Path
        d="M28 28 H60 V60 H28 Z"
        fill={colors.purpleTint}
        stroke={colors.purple}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <Path
        d="M60 28 H92 M92 28 V60 M60 60 V92 H92"
        stroke={colors.blue}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <Path d="M28 60 V92" stroke={colors.red} strokeWidth={3.5} strokeLinecap="round" />
      {[
        [28, 28],
        [60, 28],
        [92, 28],
        [28, 60],
        [60, 60],
        [92, 60],
        [28, 92],
        [60, 92],
        [92, 92],
      ].map(([cx, cy], idx) => (
        <Circle key={idx} cx={cx} cy={cy} r={4.5} fill={colors.blue} />
      ))}
    </Svg>
  );
}

export function UltimateTicTacToeIcon({ size = 64 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Path
        d="M44 18 V102 M76 18 V102 M18 44 H102 M18 76 H102"
        stroke={colors.blue}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <Path
        d="M23 23 L37 37 M37 23 L23 37"
        stroke={colors.red}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Circle cx={60} cy={60} r={10} stroke={colors.green} strokeWidth={4} />
      <Path
        d="M83 83 L97 97 M97 83 L83 97"
        stroke={colors.red}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function BattleshipGridIcon({ size = 64 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
      <Rect
        x={18}
        y={18}
        width={84}
        height={84}
        rx={10}
        stroke={colors.teal}
        strokeWidth={3.5}
      />
      <Path
        d="M46 18 V102 M74 18 V102 M18 46 H102 M18 74 H102"
        stroke={colors.rule}
        strokeWidth={2.5}
      />
      {/* Sketched ship hull */}
      <Path
        d="M26 60 Q60 48 94 60 Q82 72 38 72 Z"
        fill={colors.tealTint}
        stroke={colors.teal}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      {/* Hit marker */}
      <Circle cx={60} cy={32} r={6} stroke={colors.red} strokeWidth={3} />
    </Svg>
  );
}
