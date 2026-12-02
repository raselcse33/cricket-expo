import { useCallback, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { CricketEngine } from '../engine/CricketEngine';
import type { Cell, GameState } from '../engine/types';
import { isHumanBatting, oversText, playerNames, totalBalls } from '../engine/rules';
import { colors, fonts } from '../../../shared/theme';
import { teamColor } from '../engine/cricketTheme';
import { BigPopup } from '../components/BigPopup';
import { FxChip } from '../../../shared/ui/Chip';
import { CrayonUnderline } from '../../../shared/ui/Crayon';
import { Grid } from '../components/Grid';
import { LastBalls } from '../components/LastBalls';
import { SketchButton } from '../../../shared/ui/SketchButton';
import { SketchPanel } from '../../../shared/ui/SketchPanel';
import { ToastView } from '../../../shared/ui/ToastView';
import { TurnBanner } from '../components/TurnBanner';

interface Props {
  state: GameState;
  engine: CricketEngine;
}

type Names = [string, string];

interface Derived {
  names: Names;
  ballsLeft: number;
  wicketsLeft: number;
  need: number | null;
  canBonus: boolean;
}

function derive(state: GameState): Derived {
  const total = totalBalls(state.overs);
  const ballsLeft = Math.max(0, total - state.ballsFaced[state.batter]);
  return {
    names: playerNames(state.mode),
    ballsLeft,
    wicketsLeft: Math.max(0, state.wLimit - state.wicketsOut[state.batter]),
    need: state.target === null ? null : Math.max(0, state.target - state.scores[state.batter]),
    canBonus:
      isHumanBatting(state.mode, state.batter) &&
      !state.bonusFreeHitUsed &&
      !state.over &&
      !state.locked &&
      !state.paused,
  };
}

/* ------------------------------- grid area ------------------------------ */

interface GridAreaProps {
  cells: Cell[];
  locked: boolean;
  aiHighlight: number | null;
  onPick: (index: number) => void;
  style?: object;
}

function GridArea({ cells, locked, aiHighlight, onPick, style }: GridAreaProps) {
  const [box, setBox] = useState({ width: 0, height: 0 });

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setBox((previous) =>
      previous.width === width && previous.height === height
        ? previous
        : { width, height },
    );
  }, []);

  const size = Math.max(0, Math.min(box.width, box.height, 620));

  return (
    <View style={[styles.gridArea, style]} onLayout={handleLayout}>
      {size > 0 ? (
        <Grid
          cells={cells}
          size={size}
          locked={locked}
          aiHighlight={aiHighlight}
          onPick={onPick}
        />
      ) : null}
    </View>
  );
}

/* ------------------------------ scoreboard ------------------------------ */

function StatPill({
  label,
  value,
  color,
  wash,
}: {
  label: string;
  value: string;
  color: string;
  wash: string;
}) {
  return (
    <View style={[styles.statPill, { borderColor: color, backgroundColor: wash }]}>
      <Text style={[styles.statLabel, { color }]}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
}

function ScoreLine({
  label,
  value,
  color = colors.blue,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <View style={styles.scoreLine}>
      <Text style={styles.lineLabel}>{label}</Text>
      <Text style={[styles.lineValue, { color }]}>{value}</Text>
    </View>
  );
}

function ScoreStrip({
  state,
  derived,
}: {
  state: GameState;
  derived: Derived;
}) {
  const { names, ballsLeft, wicketsLeft, need } = derived;
  const team = teamColor(state.mode, state.batter);
  return (
    <SketchPanel style={styles.strip} color={team}>
      <View style={styles.stripMain}>
        <View style={styles.stripLeft}>
          <Text style={styles.tiny}>
            INNINGS {state.inn + 1} OF 2 · {state.overs} OVERS
          </Text>
          <Text style={[styles.who, { color: team }]}>
            {names[state.batter]} batting
          </Text>
          <Text style={[styles.score, { color: team }]}>
            {state.scores[state.batter]}/{state.wicketsOut[state.batter]}
          </Text>
        </View>
        <View style={styles.stripRight}>
          <StatPill
            label="OVERS"
            value={`${oversText(state.ballsFaced[state.batter])}/${state.overs}`}
            color={colors.blue}
            wash={colors.blueTint}
          />
          <StatPill
            label="BALLS"
            value={String(ballsLeft)}
            color={colors.orange}
            wash={colors.orangeTint}
          />
          <StatPill
            label="WKTS"
            value={String(wicketsLeft)}
            color={colors.green}
            wash={colors.greenTint}
          />
        </View>
      </View>
      <View style={styles.targetStrip}>
        <View style={styles.targetBadge}>
          <Text style={styles.targetLabel}>TARGET {state.target ?? '—'}</Text>
        </View>
        <Text style={styles.needText} numberOfLines={1}>
          {state.target === null ? 'Set a target!' : `Need ${need} from ${ballsLeft} balls`}
        </Text>
      </View>
    </SketchPanel>
  );
}

function ScoreBoard({
  state,
  derived,
  style,
}: {
  state: GameState;
  derived: Derived;
  style?: object;
}) {
  const { names, ballsLeft, wicketsLeft, need } = derived;
  const batter = state.batter;
  const team = teamColor(state.mode, batter);
  return (
    <SketchPanel style={[styles.board, style]} color={team}>
      <View style={styles.headingWrap}>
        <Text style={styles.panelHeading}>SCOREBOARD</Text>
        <CrayonUnderline color={colors.gold} width={94} height={5} />
      </View>
      <Text style={styles.tiny}>INNINGS {state.inn + 1} OF 2</Text>
      <Text style={[styles.who, { color: team }]}>{names[batter]} batting</Text>
      <Text style={[styles.boardScore, { color: team }]}>
        {state.scores[batter]}/{state.wicketsOut[batter]}
      </Text>
      <ScoreLine
        label="Overs"
        value={`${oversText(state.ballsFaced[batter])} / ${state.overs}`}
        color={colors.blue}
      />
      <ScoreLine label="Balls left" value={String(ballsLeft)} color={colors.orange} />
      <ScoreLine label="Wickets" value={`${wicketsLeft} left`} color={colors.green} />
      <View style={styles.targetBox}>
        <Text style={[styles.tiny, styles.targetHeading]}>TARGET</Text>
        <Text style={styles.targetNum}>{state.target ?? '—'}</Text>
        <Text style={styles.targetNeed}>
          {state.target === null ? 'Set a target!' : `Need ${need} from ${ballsLeft} balls`}
        </Text>
      </View>
    </SketchPanel>
  );
}

/* ------------------------------- controls ------------------------------- */

function PowerRow({ state }: { state: GameState }) {
  return (
    <View style={styles.powerRow}>
      <FxChip label="FREE HIT" on={state.freeHit} />
      <FxChip label="2X RUN" on={state.dbl} />
    </View>
  );
}

function SidePanel({
  state,
  engine,
  canBonus,
  style,
}: {
  state: GameState;
  engine: CricketEngine;
  canBonus: boolean;
  style?: object;
}) {
  return (
    <SketchPanel style={[styles.sidePanel, style]}>
      <LastBalls history={state.history} size={27} max={10} />
      <View style={styles.headingWrap}>
        <Text style={[styles.panelHeading, styles.powerHeading]}>POWER-UPS</Text>
        <CrayonUnderline color={colors.gold} width={82} height={4} />
      </View>
      <View style={styles.powerColumn}>
        <PowerRow state={state} />
      </View>
      <SketchButton
        label={state.bonusFreeHitUsed ? 'Bonus used' : 'Bonus Free Hit'}
        size="small"
        tone="gold"
        disabled={!canBonus}
        onPress={() => engine.useBonusFreeHit()}
        style={styles.bonusButton}
      />
      <View style={styles.spacer} />
      <View style={styles.sideButtons}>
        <SketchButton
          label={state.soundOn ? 'Sound: ON' : 'Sound: OFF'}
          size="small"
          tone={state.soundOn ? 'green' : 'gold'}
          onPress={() => engine.toggleSound()}
          style={styles.wideButton}
        />
        <SketchButton
          label="Quit"
          size="small"
          tone="red"
          onPress={() => engine.openQuit()}
          style={styles.wideButton}
        />
      </View>
    </SketchPanel>
  );
}

function PortraitFooter({
  state,
  engine,
  canBonus,
}: {
  state: GameState;
  engine: CricketEngine;
  canBonus: boolean;
}) {
  return (
    <View style={styles.portraitFooter}>
      <LastBalls history={state.history} size={27} max={10} />
      <View style={styles.portraitRow}>
        <PowerRow state={state} />
        <SketchButton
          label={state.bonusFreeHitUsed ? 'Bonus used' : 'Bonus Free Hit'}
          size="small"
          tone="gold"
          disabled={!canBonus}
          onPress={() => engine.useBonusFreeHit()}
          style={styles.bonusInline}
        />
      </View>
      <View style={styles.portraitRow}>
        <SketchButton
          label={state.soundOn ? 'Sound: ON' : 'Sound: OFF'}
          size="small"
          tone={state.soundOn ? 'green' : 'gold'}
          onPress={() => engine.toggleSound()}
          style={styles.flexButton}
        />
        <SketchButton
          label="Quit"
          size="small"
          tone="red"
          onPress={() => engine.openQuit()}
          style={styles.flexButton}
        />
      </View>
    </View>
  );
}

/* ------------------------------ game screen ----------------------------- */

export function GameScreen({ state, engine }: Props) {
  const { width, height } = useWindowDimensions();
  const landscape = width > height && width >= 600;
  const derived = derive(state);
  const onPick = useCallback((index: number) => engine.pick(index), [engine]);
  const humanTurn = isHumanBatting(state.mode, state.batter);

  const gridArea = (
    <View style={styles.gridColumn}>
      <TurnBanner state={state} />
      <GridArea
        cells={state.grid}
        locked={state.locked || state.over || state.paused || !humanTurn}
        aiHighlight={state.aiHighlight}
        onPick={onPick}
      />
    </View>
  );

  const leftWidth = Math.min(196, Math.max(146, width * 0.2));
  const rightWidth = Math.min(212, Math.max(168, width * 0.23));

  return (
    <View style={styles.root}>
      {landscape ? (
        <View style={styles.landscape}>
          <ScoreBoard state={state} derived={derived} style={{ width: leftWidth }} />
          {gridArea}
          <SidePanel
            state={state}
            engine={engine}
            canBonus={derived.canBonus}
            style={{ width: rightWidth }}
          />
        </View>
      ) : (
        <View style={styles.portrait}>
          <ScoreStrip state={state} derived={derived} />
          {gridArea}
          <PortraitFooter state={state} engine={engine} canBonus={derived.canBonus} />
        </View>
      )}

      <BigPopup feed={state.feed} />
      <ToastView toast={state.toast} bottom={landscape ? 20 : 132} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  portrait: {
    flex: 1,
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  landscape: {
    flex: 1,
    flexDirection: 'row',
    padding: 8,
    gap: 8,
  },
  gridColumn: {
    flex: 1,
    alignItems: 'stretch',
  },
  gridArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },

  /* score strip (portrait) */
  strip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 6,
  },
  stripMain: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  stripLeft: {
    flex: 1,
  },
  stripRight: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    maxWidth: '62%',
  },
  tiny: {
    fontFamily: fonts.hand,
    fontSize: 13,
    color: colors.pencil,
  },
  who: {
    fontFamily: fonts.hand,
    fontSize: 16,
    color: colors.blue,
    marginTop: 1,
  },
  score: {
    fontFamily: fonts.hand,
    fontSize: 36,
    lineHeight: 38,
    color: colors.blue,
  },
  statPill: {
    borderWidth: 1.3,
    borderRadius: 9,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginLeft: 4,
    marginTop: 2,
    alignItems: 'center',
    minWidth: 50,
  },
  statLabel: {
    fontFamily: fonts.hand,
    fontSize: 10,
    letterSpacing: 0.4,
  },
  statValue: {
    fontFamily: fonts.hand,
    fontSize: 16,
    lineHeight: 17,
  },
  targetStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(31,63,191,0.25)',
    borderStyle: 'dashed',
    marginTop: 4,
    paddingTop: 4,
  },
  targetBadge: {
    borderWidth: 1.4,
    borderColor: colors.goldInk,
    backgroundColor: colors.goldTint,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 1,
  },
  targetLabel: {
    fontFamily: fonts.hand,
    fontSize: 13,
    color: colors.goldInk,
    fontWeight: '700',
  },
  needText: {
    fontFamily: fonts.hand,
    fontSize: 14,
    color: colors.pencil,
    flexShrink: 1,
    marginLeft: 10,
    textAlign: 'right',
  },

  /* score board (landscape) */
  board: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  headingWrap: {
    alignSelf: 'flex-start',
    marginBottom: 2,
  },
  panelHeading: {
    fontFamily: fonts.hand,
    fontSize: 15,
    color: colors.red,
    letterSpacing: 0.4,
  },
  boardScore: {
    fontFamily: fonts.hand,
    fontSize: 38,
    lineHeight: 42,
    color: colors.blue,
    marginVertical: 2,
  },
  scoreLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(31,63,191,0.3)',
    borderStyle: 'dashed',
    paddingVertical: 2,
  },
  lineLabel: {
    fontFamily: fonts.hand,
    fontSize: 14,
    color: colors.blue,
  },
  lineValue: {
    fontFamily: fonts.hand,
    fontSize: 14,
    color: colors.red,
  },
  targetBox: {
    marginTop: 10,
    borderWidth: 2,
    borderColor: colors.goldInk,
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingVertical: 4,
    paddingHorizontal: 4,
    alignItems: 'center',
    backgroundColor: colors.goldTint,
  },
  targetHeading: {
    color: colors.goldInk,
    letterSpacing: 0.5,
  },
  targetNum: {
    fontFamily: fonts.hand,
    fontSize: 32,
    lineHeight: 34,
    color: colors.goldInk,
  },
  targetNeed: {
    fontFamily: fonts.hand,
    fontSize: 12,
    color: colors.pencil,
    textAlign: 'center',
  },

  /* side panel (landscape) */
  sidePanel: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  powerHeading: {
    marginTop: 8,
    color: colors.goldInk,
  },
  powerColumn: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  powerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bonusButton: {
    alignSelf: 'stretch',
    marginTop: 2,
    minWidth: 0,
  },
  spacer: {
    flex: 1,
  },
  sideButtons: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  wideButton: {
    alignSelf: 'stretch',
    minWidth: 0,
    marginVertical: 2,
  },
  flexButton: {
    flex: 1,
    minWidth: 0,
  },

  /* portrait footer */
  portraitFooter: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    marginTop: 2,
  },
  portraitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  bonusInline: {
    minWidth: 0,
  },
});
