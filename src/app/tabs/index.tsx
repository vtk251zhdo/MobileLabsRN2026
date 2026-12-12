import React, { useRef } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Gesture,
  GestureDetector,
  Directions,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useGame } from '../../Context/GameContext.tsx';

export default function ClickerScreen() {
  const {
    stats,
    tasks,
    hapticsEnabled,
    lastActionLog,
    registerSingleTap,
    registerDoubleTap,
    registerLongPress,
    registerDrag,
    registerFling,
    registerPinch,
  } = useGame();

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const pulseScale = useSharedValue(1);

  const pressStartTime = useRef<number>(0);

  const animateBounce = () => {
    pulseScale.value = withSequence(
      withTiming(0.92, { duration: 60 }),
      withSpring(1, { damping: 10, stiffness: 250 })
    );
  };

  const singleTap = Gesture.Tap()
    .maxDuration(250)
    .onEnd(() => {
      runOnJS(animateBounce)();
      runOnJS(registerSingleTap)();
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(300)
    .onEnd(() => {
      runOnJS(animateBounce)();
      runOnJS(registerDoubleTap)();
    });

  const handlePressStart = () => {
    pressStartTime.current = Date.now();
  };

  const handlePressEnd = () => {
    const duration = Date.now() - pressStartTime.current;
    if (duration >= 800) {
      registerLongPress(duration);
    }
  };

  const longPress = Gesture.LongPress()
    .minDuration(800)
    .onStart(() => {
      pulseScale.value = withTiming(1.12, { duration: 300 });
      runOnJS(handlePressStart)();
    })
    .onEnd(() => {
      pulseScale.value = withSpring(1);
      runOnJS(handlePressEnd)();
    })
    .onFinalize(() => {
      pulseScale.value = withSpring(1);
    });

  const panGesture = Gesture.Pan()
    .minDistance(12)
    .onUpdate((e) => {
      translateX.value = savedTranslateX.value + e.translationX;
      translateY.value = savedTranslateY.value + e.translationY;
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
      runOnJS(registerDrag)();
    });

  const flingRight = Gesture.Fling()
    .direction(Directions.RIGHT)
    .onEnd(() => {
      translateX.value = withSequence(
        withTiming(savedTranslateX.value + 35, { duration: 90 }),
        withSpring(savedTranslateX.value)
      );
      runOnJS(registerFling)('RIGHT');
    });

  const flingLeft = Gesture.Fling()
    .direction(Directions.LEFT)
    .onEnd(() => {
      translateX.value = withSequence(
        withTiming(savedTranslateX.value - 35, { duration: 90 }),
        withSpring(savedTranslateX.value)
      );
      runOnJS(registerFling)('LEFT');
    });

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      const nextScale = savedScale.value * e.scale;
      scale.value = Math.min(Math.max(nextScale, 0.6), 1.8);
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      runOnJS(registerPinch)();
    });

  const tapHierarchy = Gesture.Exclusive(doubleTap, singleTap);
  const composedGestures = Gesture.Simultaneous(
    pinchGesture,
    Gesture.Race(flingRight, flingLeft, panGesture),
    longPress,
    tapHierarchy
  );

  const animatedBoxStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value * pulseScale.value },
    ],
  }));

  const resetPosition = () => {
    translateX.value = withSpring(0);
    translateY.value = withSpring(0);
    savedTranslateX.value = 0;
    savedTranslateY.value = 0;
    scale.value = withSpring(1);
    savedScale.value = 1;
  };

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>МОДУЛЬ ЖЕСТІВ // LAB 04</Text>
          <Text style={styles.scoreLabel}>РАХУНОК</Text>
          <Text style={styles.scoreValue}>{String(stats.score).padStart(4, '0')}</Text>
        </View>

        <View style={styles.badgeBox}>
          <Text style={styles.badgeTitle}>КВЕСТИ</Text>
          <Text style={styles.badgeValue}>
            {completedCount}/{tasks.length}
          </Text>
        </View>
      </View>

      <View style={styles.logBar}>
        <View style={styles.logDot} />
        <Text style={styles.logText} numberOfLines={1}>
          {lastActionLog}
        </Text>
        <Pressable onPress={resetPosition} style={styles.centerBtn}>
          <Text style={styles.centerBtnText}>ЦЕНТР</Text>
        </Pressable>
      </View>

      <View style={styles.arena}>
        <View style={styles.crosshairHorizontal} />
        <View style={styles.crosshairVertical} />

        <GestureDetector gesture={composedGestures}>
          <Animated.View style={[styles.targetShadow, animatedBoxStyle]}>
            <View style={styles.targetCore}>
              <Text style={styles.targetCode}>BTN-01</Text>
              <Text style={styles.targetTitle}>НАТИСНИ</Text>
              <Text style={styles.targetHint}>TAP • 2X • HOLD • DRAG • FLING • PINCH</Text>
            </View>
          </Animated.View>
        </GestureDetector>
      </View>

      <View style={styles.legend}>
        <Text style={styles.legendText}>
          • 1x Tap: +1   • 2x Tap: +2   • Hold 3с: +15   • Fling: +3..12   • Pinch: +5
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F1EA',
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 10,
    paddingBottom: 14,
    borderBottomWidth: 2,
    borderBottomColor: '#18181B',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    color: '#71717A',
    letterSpacing: 1,
  },
  scoreLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#18181B',
    marginTop: 6,
  },
  scoreValue: {
    fontSize: 46,
    fontWeight: '900',
    color: '#18181B',
    fontVariant: ['tabular-nums'],
    lineHeight: 50,
  },
  badgeBox: {
    backgroundColor: '#E7E2D8',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  badgeTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#52525B',
    letterSpacing: 0.8,
  },
  badgeValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#EA580C',
    fontVariant: ['tabular-nums'],
  },
  logBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#18181B',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 12,
  },
  logDot: {
    width: 8,
    height: 8,
    backgroundColor: '#EA580C',
    marginRight: 8,
  },
  logText: {
    flex: 1,
    color: '#F4F1EA',
    fontSize: 12,
    fontWeight: '600',
  },
  centerBtn: {
    borderWidth: 1,
    borderColor: '#52525B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: 8,
  },
  centerBtnText: {
    color: '#F4F1EA',
    fontSize: 10,
    fontWeight: '700',
  },
  arena: {
    flex: 1,
    marginVertical: 14,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#EFECE4',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  crosshairHorizontal: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: '#D6D1C4',
  },
  crosshairVertical: {
    position: 'absolute',
    height: '100%',
    width: 1,
    backgroundColor: '#D6D1C4',
  },
  targetShadow: {
    backgroundColor: '#18181B',
    paddingBottom: 6,
    paddingRight: 6,
  },
  targetCore: {
    width: 164,
    height: 164,
    backgroundColor: '#EA580C',
    borderWidth: 2.5,
    borderColor: '#18181B',
    justifyContent: 'space-between',
    padding: 14,
  },
  targetCode: {
    fontSize: 11,
    fontWeight: '800',
    color: '#18181B',
  },
  targetTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  targetHint: {
    fontSize: 9,
    fontWeight: '700',
    color: '#18181B',
    lineHeight: 13,
  },
  legend: {
    paddingBottom: 10,
    alignItems: 'center',
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#52525B',
  },
});