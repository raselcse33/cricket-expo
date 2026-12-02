import { useEffect } from 'react';
import { BackHandler } from 'react-native';
import { ScreenFade } from '../../shared/ui/ScreenFade';
import { ModalHost } from './components/ModalHost';
import { useCricketGame } from './engine/useCricketGame';
import { GameScreen } from './screens/GameScreen';
import { MenuScreen } from './screens/MenuScreen';
import { ResultScreen } from './screens/ResultScreen';
import { SetupScreen } from './screens/SetupScreen';
import { TossScreen } from './screens/TossScreen';

export interface NotebookCricketProps {
  onExitToHub: () => void;
}

export function NotebookCricketEntry({ onExitToHub }: NotebookCricketProps) {
  const { state, engine } = useCricketGame();

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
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
        case 'menu':
          onExitToHub();
          return true;
        default:
          return false;
      }
    });
    return () => subscription.remove();
  }, [engine, onExitToHub, state.modal, state.screen]);

  return (
    <>
      <ScreenFade key={state.screen}>
        {state.screen === 'menu' ? (
          <MenuScreen state={state} engine={engine} onExitToHub={onExitToHub} />
        ) : null}
        {state.screen === 'setup' ? <SetupScreen state={state} engine={engine} /> : null}
        {state.screen === 'toss' ? <TossScreen state={state} engine={engine} /> : null}
        {state.screen === 'game' ? <GameScreen state={state} engine={engine} /> : null}
        {state.screen === 'result' ? <ResultScreen state={state} engine={engine} /> : null}
      </ScreenFade>
      <ModalHost state={state} engine={engine} />
    </>
  );
}
