import { useCallback, useEffect, useState } from 'react';
import { PatrickHand_400Regular } from '@expo-google-fonts/patrick-hand';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { BackHandler, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { GAME_REGISTRY } from './src/hub/gameRegistry';
import { HubScreen } from './src/hub/HubScreen';
import { initSound, playIntroOnce } from './src/shared/sound';
import { colors } from './src/shared/theme';
import { IntroSplash } from './src/shared/ui/IntroSplash';
import { NotebookPaper } from './src/shared/ui/NotebookPaper';
import { ScreenFade } from './src/shared/ui/ScreenFade';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ PatrickHand_400Regular });
  const [showIntro, setShowIntro] = useState(true);
  const [activeGameId, setActiveGameId] = useState<string | null>(null);

  const ready = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    initSound();
  }, []);

  useEffect(() => {
    if (!ready) return;
    playIntroOnce();
  }, [ready]);

  useEffect(() => {
    if (!showIntro) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setShowIntro(false);
      return true;
    });
    return () => subscription.remove();
  }, [showIntro]);

  const handleExitToHub = useCallback(() => {
    setActiveGameId(null);
  }, []);

  if (!ready) {
    return <View style={styles.loading} />;
  }

  const activeGame = activeGameId
    ? GAME_REGISTRY.find((game) => game.id === activeGameId && game.EntryComponent)
    : null;
  const ActiveEntry = activeGame?.EntryComponent;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={styles.root}>
        <NotebookPaper>
          <SafeAreaView style={styles.flex} edges={['top', 'bottom', 'left', 'right']}>
            {ActiveEntry ? (
              <ActiveEntry onExitToHub={handleExitToHub} />
            ) : (
              <ScreenFade key="hub">
                <HubScreen onLaunchGame={setActiveGameId} />
              </ScreenFade>
            )}
          </SafeAreaView>
        </NotebookPaper>
        {showIntro ? <IntroSplash onDone={() => setShowIntro(false)} /> : null}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  flex: {
    flex: 1,
  },
  loading: {
    flex: 1,
    backgroundColor: colors.paper,
  },
});
