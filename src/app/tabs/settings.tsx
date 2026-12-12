import React from 'react';
import { View, Text, StyleSheet, Switch, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../../Context/GameContext.tsx';

export default function SettingsScreen() {
  const { stats, hapticsEnabled, setHapticsEnabled, resetProgress } = useGame();

  const confirmReset = () => {
    Alert.alert(
      'Скидання прогресу',
      'Усі зароблені очки та виконані завдання будуть обнулені. Продовжити?',
      [
        { text: 'Скасувати', style: 'cancel' },
        { text: 'Скинути', style: 'destructive', onPress: resetProgress },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.kicker}>КОНФІГУРАЦІЯ СИСТЕМИ</Text>
        <Text style={styles.title}>ПАРАМЕТРИ</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ТЕЛЕМЕТРІЯ ЖЕСТІВ</Text>
        <View style={styles.statGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{stats.singleTaps}</Text>
            <Text style={styles.statKey}>1x Тaps</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{stats.doubleTaps}</Text>
            <Text style={styles.statKey}>2x Taps</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{stats.longPressesCompleted}</Text>
            <Text style={styles.statKey}>Hold ≥3с</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statVal}>{stats.flingsLeft + stats.flingsRight}</Text>
            <Text style={styles.statKey}>Flings</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>КЕРУВАННЯ ДАНИМИ</Text>
        <Pressable onPress={confirmReset} style={styles.resetButton}>
          <Text style={styles.resetButtonText}>СКИНУТИ ВЕСЬ ПРОГРЕС</Text>
        </Pressable>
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
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#18181B',
    marginTop: 4,
  },
  section: {
    marginTop: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 14,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#71717A',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#18181B',
  },
  rowSub: {
    fontSize: 12,
    color: '#52525B',
    marginTop: 2,
  },
  statGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  statItem: {
    flex: 1,
    backgroundColor: '#F4F1EA',
    borderWidth: 1.5,
    borderColor: '#18181B',
    paddingVertical: 10,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 20,
    fontWeight: '900',
    color: '#18181B',
    fontVariant: ['tabular-nums'],
  },
  statKey: {
    fontSize: 10,
    fontWeight: '700',
    color: '#52525B',
    marginTop: 2,
  },
  resetButton: {
    backgroundColor: '#DC2626',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 14,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  footerInfo: {
    marginTop: 'auto',
    paddingBottom: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 11,
    color: '#71717A',
    fontWeight: '600',
  },
});