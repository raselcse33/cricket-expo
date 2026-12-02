import { useEffect, useRef, useSyncExternalStore } from 'react';
import { CricketEngine } from './CricketEngine';

export function useCricketGame() {
  const engineRef = useRef<CricketEngine | null>(null);
  if (!engineRef.current) engineRef.current = new CricketEngine();
  const engine = engineRef.current;

  const state = useSyncExternalStore(engine.subscribe, engine.getState, engine.getState);

  useEffect(() => {
    return () => engine.dispose();
  }, [engine]);

  return { state, engine };
}
