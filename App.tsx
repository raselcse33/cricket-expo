import { useEffect, useState } from 'react';
import { PatrickHand_400Regular } from '@expo-google-fonts/patrick-hand';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { BackHandler, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { useCricketGame } from './src/game/useCricketGame';
import { initSound, playIntroOnce } from './src/game/sound';
import { colors } from './src/theme';
import { MenuScreen } from './src/screens/MenuScreen';
import { SetupScreen } from './src/screens/SetupScreen';
import { TossScreen } from './src/screens/TossScreen';
import { GameScreen } from './src/screens/GameScreen';
import { ResultScreen } from './src/screens/ResultScreen';
import { IntroSplash } from './src/ui/IntroSplash';
import { ModalHost } from './src/ui/ModalHost';
import { NotebookPaper } from './src/ui/NotebookPaper';
import { ScreenFade } from './src/ui/ScreenFade';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ PatrickHand_400Regular });
  const [showIntro, setShowIntro] = useState(true);
  const { state, engine } = useCricketGame();

  const ready = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    initSound();
  }, []);

  useEffect(() => {
    if (!ready) return;
    playIntroOnce();
  }, [ready]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showIntro) {
        setShowIntro(false);
        return true;
      }
      if (state.modal) return true; // the modal handles back itself
      switch (state.screen) {
        case 'game':
          engine.openQuit();
          return true;
        case 'setup':
        case 'toss':
          engine.backToMenu();
          return true;
        case 'result':
          engine.showMenu();
          return true;
        default:
          return false;
      }
    });
    return () => subscription.remove();
  }, [engine, showIntro, state.modal, state.screen]);

  if (!ready) {
    return <View style={styles.loading} />;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={styles.root}>
        <NotebookPaper>
          <SafeAreaView style={styles.flex} edges={['top', 'bottom', 'left', 'right']}>
            <ScreenFade key={state.screen}>
              {state.screen === 'menu' ? (
                <MenuScreen state={state} engine={engine} />
              ) : null}
              {state.screen === 'setup' ? <SetupScreen state={state} engine={engine} /> : null}
              {state.screen === 'toss' ? <TossScreen state={state} engine={engine} /> : null}
              {state.screen === 'game' ? <GameScreen state={state} engine={engine} /> : null}
              {state.screen === 'result' ? <ResultScreen state={state} engine={engine} /> : null}
            </ScreenFade>
          </SafeAreaView>
        </NotebookPaper>
        <ModalHost state={state} engine={engine} />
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
