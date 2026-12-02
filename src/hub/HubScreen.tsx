import { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { playSound, toggleSoundMuted, useSoundMuted } from '../shared/sound';
import { colors, fonts, sketchBorder } from '../shared/theme';
import { Chip } from '../shared/ui/Chip';
import { CrayonDots, CrayonSwipe, CrayonUnderline } from '../shared/ui/Crayon';
import { SketchButton } from '../shared/ui/SketchButton';
import { SketchPanel } from '../shared/ui/SketchPanel';
import { GAME_REGISTRY, type GameEntry } from './gameRegistry';

type FilterMode = 'all' | '1p' | '2p';

interface Props {
  onLaunchGame: (gameId: string) => void;
}

function matchesFilter(game: GameEntry, filter: FilterMode): boolean {
  if (filter === 'all') return true;
  if (game.category === 'both') return true;
  return game.category === filter;
}

function MetaPill({
  label,
  color,
  wash,
}: {
  label: string;
  color: string;
  wash: string;
}) {
  return (
    <View style={[styles.pill, { borderColor: color, backgroundColor: wash }]}>
      <Text style={[styles.pillText, { color }]}>{label}</Text>
    </View>
  );
}

function GameCard({
  game,
  widthStyle,
  onLaunch,
}: {
  game: GameEntry;
  widthStyle: object;
  onLaunch: (gameId: string) => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const available = game.status === 'available';

  const handlePressIn = () => {
    if (!available) return;
    Animated.spring(scale, {
      toValue: 0.97,
      friction: 7,
      tension: 180,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (!available) return;
    Animated.spring(scale, {
      toValue: 1,
      friction: 6,
      tension: 160,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[widthStyle, { transform: [{ scale }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          available
            ? `${game.title}, ${game.playersLabel}, tap to play`
            : `${game.title}, coming soon`
        }
        disabled={!available}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => {
          if (!available) return;
          playSound('tap');
          onLaunch(game.id);
        }}
      >
        <SketchPanel
          color={available ? game.accentColor : colors.muted}
          dashed={!available}
          style={[styles.card, !available ? styles.cardDim : null]}
        >
          <View style={styles.cardTop}>
            <View style={[styles.iconBox, { backgroundColor: game.accentTint }]}>
              <game.IconComponent size={54} />
            </View>
            <View
              style={[
                styles.statusBadge,
                {
                  borderColor: available ? colors.green : colors.goldInk,
                  backgroundColor: available ? colors.greenTint : colors.goldTint,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: available ? colors.green : colors.goldInk },
                ]}
              >
                {available ? 'AVAILABLE' : 'COMING SOON'}
              </Text>
            </View>
          </View>

          <Text style={[styles.cardTitle, { color: game.accentColor }]}>{game.title}</Text>
          <Text style={styles.cardSub} numberOfLines={3}>
            {game.subtitle}
          </Text>

          <View style={styles.pillRow}>
            <MetaPill label={game.playersLabel} color={colors.blue} wash={colors.blueTint} />
            <MetaPill label={game.durationLabel} color={colors.orange} wash={colors.orangeTint} />
          </View>

          {available ? (
            <View style={styles.cardAction}>
              <SketchButton
                label="Play →"
                size="small"
                tone="green"
                onPress={() => {
                  playSound('tap');
                  onLaunch(game.id);
                }}
              />
            </View>
          ) : (
            <Text style={styles.soonNote}>Sketched on the next page…</Text>
          )}
        </SketchPanel>
      </Pressable>
    </Animated.View>
  );
}

export function HubScreen({ onLaunchGame }: Props) {
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<FilterMode>('all');
  const muted = useSoundMuted();

  const filteredGames = useMemo(
    () => GAME_REGISTRY.filter((game) => matchesFilter(game, filter)),
    [filter],
  );
  const featuredGame = useMemo(
    () => filteredGames.find((game) => game.featured && game.status === 'available'),
    [filteredGames],
  );

  const columns = width >= 1024 ? 3 : width >= 640 ? 2 : 1;
  const titleSize = Math.min(48, Math.max(34, width * 0.095));
  const wide = width >= 640;

  const cardWidthStyle =
    columns === 3
      ? styles.col3
      : columns === 2
        ? styles.col2
        : styles.col1;

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        {/* Header & Branding */}
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <View style={styles.arcadeTag}>
              <Text style={styles.arcadeTagText}>BACK-PAGE CLASSICS</Text>
            </View>
            <SketchButton
              label={muted ? 'Sound: OFF' : 'Sound: ON'}
              size="small"
              tone={muted ? 'gold' : 'green'}
              onPress={() => toggleSoundMuted()}
            />
          </View>

          <View style={styles.titleWrap}>
            <CrayonSwipe
              color={colors.gold}
              opacity={0.36}
              rotate="-2deg"
              style={[styles.titleSwipe, { height: titleSize * 0.45 }]}
            />
            <CrayonSwipe
              color={colors.pink}
              opacity={0.14}
              rotate="1.3deg"
              style={styles.titleSwipeAlt}
            />
            <Text
              style={[
                styles.title,
                { fontSize: titleSize, lineHeight: titleSize * 1.06 },
              ]}
            >
              <Text style={{ color: colors.blue }}>Notebook </Text>
              <Text style={{ color: colors.red }}>Arcade</Text>
            </Text>
            <CrayonUnderline color={colors.gold} width={200} height={6} />
          </View>

          <CrayonDots
            palette={[colors.blue, colors.green, colors.gold, colors.orange, colors.purple]}
            size={8}
            style={styles.dots}
          />
          <Text style={styles.subtitle}>
            Pick a classic pen-and-paper game from the back pages of your school notebook.
          </Text>
        </View>

        {/* Filter Chips */}
        <View style={styles.filterRow}>
          <Chip
            title="All Games"
            tone="blue"
            selected={filter === 'all'}
            onPress={() => {
              playSound('tap');
              setFilter('all');
            }}
          />
          <Chip
            title="1P vs AI"
            tone="green"
            selected={filter === '1p'}
            onPress={() => {
              playSound('tap');
              setFilter('1p');
            }}
          />
          <Chip
            title="2P Pass & Play"
            tone="red"
            selected={filter === '2p'}
            onPress={() => {
              playSound('tap');
              setFilter('2p');
            }}
          />
        </View>

        {/* Featured Hero Card */}
        {featuredGame ? (
          <View style={styles.heroWrap}>
            <SketchPanel color={featuredGame.accentColor} style={styles.heroCard}>
              <View style={[styles.heroInner, wide ? styles.heroWide : null]}>
                <View style={styles.heroCopy}>
                  <View style={styles.heroBadges}>
                    <MetaPill
                      label="★ FEATURED"
                      color={colors.goldInk}
                      wash={colors.goldTint}
                    />
                    <MetaPill
                      label={featuredGame.durationLabel}
                      color={colors.green}
                      wash={colors.greenTint}
                    />
                    <MetaPill
                      label={featuredGame.playersLabel}
                      color={colors.blue}
                      wash={colors.blueTint}
                    />
                  </View>

                  <Text style={styles.heroTitle}>{featuredGame.title}</Text>
                  <Text style={styles.heroSub}>{featuredGame.subtitle}</Text>

                  <View style={styles.tagRow}>
                    {featuredGame.tags.map((tag) => (
                      <View key={tag} style={styles.tagChip}>
                        <Text style={styles.tagText}>{tag}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.heroButtonRow}>
                    <SketchButton
                      label="Play Now →"
                      tone="green"
                      onPress={() => {
                        playSound('tap');
                        onLaunchGame(featuredGame.id);
                      }}
                    />
                  </View>
                </View>

                <View style={styles.heroArt}>
                  <featuredGame.IconComponent size={wide ? 148 : 112} />
                </View>
              </View>
            </SketchPanel>
          </View>
        ) : null}

        {/* Game Grid Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>ALL NOTEBOOK GAMES</Text>
          <CrayonUnderline color={colors.red} width={160} height={5} />
        </View>

        <View style={styles.grid}>
          {filteredGames.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              widthStyle={cardWidthStyle}
              onLaunch={onLaunchGame}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 28,
  },
  container: {
    width: '100%',
    maxWidth: 1040,
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTopRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  arcadeTag: {
    ...sketchBorder(colors.purple),
    borderWidth: 1.6,
    backgroundColor: colors.purpleTint,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  arcadeTagText: {
    fontFamily: fonts.hand,
    fontSize: 12,
    color: colors.purple,
    letterSpacing: 0.8,
  },
  titleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  titleSwipe: {
    position: 'absolute',
    width: '94%',
    left: '3%',
    bottom: 8,
  },
  titleSwipeAlt: {
    position: 'absolute',
    width: '80%',
    height: 15,
    left: '10%',
    top: 6,
  },
  title: {
    fontFamily: fonts.hand,
    textAlign: 'center',
    transform: [{ rotate: '-1.5deg' }],
    textShadowColor: 'rgba(212,42,42,0.2)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  dots: {
    marginTop: 8,
  },
  subtitle: {
    fontFamily: fonts.hand,
    fontSize: 16,
    lineHeight: 22,
    color: colors.pencil,
    textAlign: 'center',
    maxWidth: 500,
    marginTop: 6,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  heroWrap: {
    marginBottom: 18,
  },
  heroCard: {
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.88)',
  },
  heroInner: {
    flexDirection: 'column-reverse',
    alignItems: 'center',
    gap: 12,
  },
  heroWide: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroCopy: {
    flex: 1,
    alignItems: 'flex-start',
  },
  heroBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  heroTitle: {
    fontFamily: fonts.hand,
    fontSize: 30,
    color: colors.blue,
    marginBottom: 4,
  },
  heroSub: {
    fontFamily: fonts.hand,
    fontSize: 16,
    lineHeight: 22,
    color: colors.pencil,
    marginBottom: 10,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  tagChip: {
    borderWidth: 1.4,
    borderColor: colors.rule,
    backgroundColor: colors.paper,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 2,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: {
    fontFamily: fonts.hand,
    fontSize: 13,
    color: colors.blue,
  },
  heroButtonRow: {
    alignSelf: 'flex-start',
  },
  heroArt: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  sectionHeader: {
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: fonts.hand,
    fontSize: 18,
    color: colors.red,
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  col1: {
    width: '100%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  col2: {
    width: '50%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  col3: {
    width: '33.3333%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  card: {
    padding: 14,
    minHeight: 220,
  },
  cardDim: {
    opacity: 0.86,
    backgroundColor: 'rgba(255,255,255,0.64)',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  iconBox: {
    width: 68,
    height: 68,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  statusText: {
    fontFamily: fonts.hand,
    fontSize: 11,
    letterSpacing: 0.6,
  },
  cardTitle: {
    fontFamily: fonts.hand,
    fontSize: 22,
    marginBottom: 4,
  },
  cardSub: {
    fontFamily: fonts.hand,
    fontSize: 14,
    lineHeight: 19,
    color: colors.pencil,
    marginBottom: 10,
    minHeight: 54,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  pill: {
    borderWidth: 1.4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 1,
    marginRight: 6,
    marginBottom: 4,
  },
  pillText: {
    fontFamily: fonts.hand,
    fontSize: 12,
  },
  cardAction: {
    alignItems: 'flex-start',
    marginTop: 2,
  },
  soonNote: {
    fontFamily: fonts.hand,
    fontSize: 14,
    color: colors.muted,
    marginTop: 6,
  },
});
