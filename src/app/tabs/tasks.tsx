import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../../Context/GameContext.tsx';

export default function TasksScreen() {
  const { tasks } = useGame();
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.kicker}>ЖУРНАЛ ВИПРОБУВАНЬ</Text>
        <View style={styles.titleRow}>
          <Text style={styles.title}>ЗАВДАННЯ</Text>
          <Text style={styles.counter}>
            {completedCount} / {tasks.length}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {tasks.map((task, index) => (
          <View
            key={task.id}
            style={[
              styles.card,
              task.completed ? styles.cardDone : styles.cardInProgress,
            ]}
          >
            <View style={styles.cardTop}>
              <Text style={styles.indexText}>#{String(index + 1).padStart(2, '0')}</Text>
              <View
                style={[
                  styles.statusBadge,
                  task.completed ? styles.statusBadgeDone : styles.statusBadgeActive,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    task.completed ? styles.statusTextDone : styles.statusTextActive,
                  ]}
                >
                  {task.completed ? 'ВИКОНАНО' : 'В ПРОЦЕСІ'}
                </Text>
              </View>
            </View>

            <Text style={styles.taskTitle}>{task.title}</Text>
            <Text style={styles.taskDesc}>{task.description}</Text>

            <View style={styles.cardFooter}>
              <Text style={styles.progressLabel}>ПРОГРЕС:</Text>
              <Text style={styles.progressValue}>{task.progressText}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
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
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#18181B',
  },
  counter: {
    fontSize: 22,
    fontWeight: '900',
    color: '#EA580C',
    fontVariant: ['tabular-nums'],
  },
  listContent: {
    paddingVertical: 14,
    gap: 12,
  },
  card: {
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 14,
  },
  cardInProgress: {
    backgroundColor: '#FFFFFF',
  },
  cardDone: {
    backgroundColor: '#E5ECE6',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  indexText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#52525B',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1.5,
    borderColor: '#18181B',
  },
  statusBadgeActive: {
    backgroundColor: '#F4F1EA',
  },
  statusBadgeDone: {
    backgroundColor: '#15803D',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statusTextActive: {
    color: '#18181B',
  },
  statusTextDone: {
    color: '#FFFFFF',
  },
  taskTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#18181B',
    marginBottom: 4,
  },
  taskDesc: {
    fontSize: 13,
    color: '#3F3F46',
    lineHeight: 18,
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#D4D4D8',
    paddingTop: 8,
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#71717A',
  },
  progressValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#18181B',
    fontVariant: ['tabular-nums'],
  },
});