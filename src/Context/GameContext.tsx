import React, { createContext, useContext, useState, useMemo } from 'react';

export interface GameStats {
  score: number;
  singleTaps: number;
  doubleTaps: number;
  longPressesCompleted: number;
  hasDragged: boolean;
  flingsRight: number;
  flingsLeft: number;
  hasPinched: boolean;
  comboCompleted: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  progressText: string;
  completed: boolean;
}

interface GameContextType {
  stats: GameStats;
  tasks: TaskItem[];
  hapticsEnabled: boolean;
  setHapticsEnabled: (val: boolean) => void;
  lastActionLog: string;
  registerSingleTap: () => void;
  registerDoubleTap: () => void;
  registerLongPress: (durationMs: number) => void;
  registerDrag: () => void;
  registerFling: (direction: 'LEFT' | 'RIGHT') => number;
  registerPinch: () => void;
  resetProgress: () => void;
}

const initialStats: GameStats = {
  score: 0,
  singleTaps: 0,
  doubleTaps: 0,
  longPressesCompleted: 0,
  hasDragged: false,
  flingsRight: 0,
  flingsLeft: 0,
  hasPinched: false,
  comboCompleted: false,
};

const GameContext = createContext<GameContextType | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stats, setStats] = useState<GameStats>(initialStats);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(true);
  const [lastActionLog, setLastActionLog] = useState<string>('Очікування жесту...');
  const [lastLongPressTime, setLastLongPressTime] = useState<number>(0);

  const registerSingleTap = () => {
    setStats((prev) => ({
      ...prev,
      score: prev.score + 1,
      singleTaps: prev.singleTaps + 1,
    }));
    setLastActionLog('TAP: +1 очко');
  };

  const registerDoubleTap = () => {
    setStats((prev) => ({
      ...prev,
      score: prev.score + 2,
      doubleTaps: prev.doubleTaps + 1,
    }));
    setLastActionLog('DOUBLE TAP: +2 очки');
  };

  const registerLongPress = (durationMs: number) => {
    const bonus = durationMs >= 3000 ? 15 : 5;
    const isThreeSec = durationMs >= 3000;
    if (isThreeSec) {
      setLastLongPressTime(Date.now());
    }
    setStats((prev) => ({
      ...prev,
      score: prev.score + bonus,
      longPressesCompleted: isThreeSec ? prev.longPressesCompleted + 1 : prev.longPressesCompleted,
    }));
    setLastActionLog(`LONG PRESS (${(durationMs / 1000).toFixed(1)}с): +${bonus} очок`);
  };

  const registerDrag = () => {
    setStats((prev) => ({
      ...prev,
      hasDragged: true,
    }));
    setLastActionLog('PAN: Обʼєкт переміщено');
  };

  const registerFling = (direction: 'LEFT' | 'RIGHT') => {
    const randomPoints = Math.floor(Math.random() * 10) + 3; // від 3 до 12 очок
    const now = Date.now();
    // Перевірка власного комбінованого завдання: свайп одразу після 3-секундного утримання
    const isCombo = now - lastLongPressTime <= 4000 && lastLongPressTime > 0;

    setStats((prev) => ({
      ...prev,
      score: prev.score + randomPoints + (isCombo && !prev.comboCompleted ? 25 : 0),
      flingsRight: direction === 'RIGHT' ? prev.flingsRight + 1 : prev.flingsRight,
      flingsLeft: direction === 'LEFT' ? prev.flingsLeft + 1 : prev.flingsLeft,
      comboCompleted: prev.comboCompleted || isCombo,
    }));

    if (isCombo) {
      setLastActionLog(`КОМБО! Свайп після утримання: +${randomPoints + 25} очок`);
      setLastLongPressTime(0);
    } else {
      setLastActionLog(`FLING ${direction === 'RIGHT' ? '→' : '←'}: +${randomPoints} очок`);
    }
    return randomPoints;
  };

  const registerPinch = () => {
    setStats((prev) => ({
      ...prev,
      score: prev.score + 5,
      hasPinched: true,
    }));
    setLastActionLog('PINCH: Масштаб змінено (+5 очок)');
  };

  const resetProgress = () => {
    setStats(initialStats);
    setLastLongPressTime(0);
    setLastActionLog('Прогрес скинуто до нуля');
  };

  const tasks: TaskItem[] = useMemo(
    () => [
      {
        id: 't1',
        title: 'Перші кроки',
        description: 'Зробити 10 одиночних кліків по обʼєкту',
        progressText: `${Math.min(stats.singleTaps, 10)} / 10`,
        completed: stats.singleTaps >= 10,
      },
      {
        id: 't2',
        title: 'Подвійний удар',
        description: 'Зробити подвійний клік 5 разів',
        progressText: `${Math.min(stats.doubleTaps, 5)} / 5`,
        completed: stats.doubleTaps >= 5,
      },
      {
        id: 't3',
        title: 'Витримка',
        description: 'Утримувати обʼєкт протягом 3 секунд',
        progressText: stats.longPressesCompleted > 0 ? 'Виконано' : '0 / 1',
        completed: stats.longPressesCompleted > 0,
      },
      {
        id: 't4',
        title: 'Вільний рух',
        description: 'Перетягнути обʼєкт по екрану (Pan)',
        progressText: stats.hasDragged ? 'Виконано' : 'Очікується',
        completed: stats.hasDragged,
      },
      {
        id: 't5',
        title: 'Маятник',
        description: 'Зробити швидкий свайп вправо та свайп вліво',
        progressText: `← ${stats.flingsLeft > 0 ? '✓' : '✗'} | → ${stats.flingsRight > 0 ? '✓' : '✗'}`,
        completed: stats.flingsLeft > 0 && stats.flingsRight > 0,
      },
      {
        id: 't6',
        title: 'Зміна масштабу',
        description: 'Збільшити або зменшити розмір обʼєкта двома пальцями',
        progressText: stats.hasPinched ? 'Виконано' : 'Очікується',
        completed: stats.hasPinched,
      },
      {
        id: 't7',
        title: 'Перша сотня',
        description: 'Накопичити 100 очок на рахунку',
        progressText: `${Math.min(stats.score, 100)} / 100`,
        completed: stats.score >= 100,
      },
      {
        id: 't8',
        title: 'Тактичне комбо (Власне)',
        description: 'Утримати обʼєкт 3 сек, а потім зробити швидкий свайп (протягом 4 сек)',
        progressText: stats.comboCompleted ? 'Виконано (+25 бонус)' : 'Не виконано',
        completed: stats.comboCompleted,
      },
    ],
    [stats]
  );

  return (
    <GameContext.Provider
      value={{
        stats,
        tasks,
        hapticsEnabled,
        setHapticsEnabled,
        lastActionLog,
        registerSingleTap,
        registerDoubleTap,
        registerLongPress,
        registerDrag,
        registerFling,
        registerPinch,
        resetProgress,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
};