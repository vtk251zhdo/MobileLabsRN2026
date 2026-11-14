import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAdmin } from '../../context/AdminContext';

export default function DashboardScreen() {
  const { news, users, logs } = useAdmin();

  const [stats, setStats] = useState({
    totalNews: 0,
    publishedNews: 0,
    draftNews: 0,
    reviewNews: 0,
    totalUsers: 0,
    activeUsers: 0,
    blockedUsers: 0,
    totalLogs: 0,
    lastUpdated: '',
  });

  // Автоматична актуалізація показників при кожному фокусуванні на екрані
  useFocusEffect(
    useCallback(() => {
      setStats({
        totalNews: news.length,
        publishedNews: news.filter((n) => n.status === 'Опубліковано').length,
        draftNews: news.filter((n) => n.status === 'Чернетка').length,
        reviewNews: news.filter((n) => n.status === 'На перевірці').length,
        totalUsers: users.length,
        activeUsers: users.filter((u) => u.status === 'Активний').length,
        blockedUsers: users.filter((u) => u.status === 'Заблокований').length,
        totalLogs: logs.length,
        lastUpdated: new Date().toLocaleTimeString('uk-UA'),
      });
    }, [news, users, logs])
  );

  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>Зведена аналітика порталу</Text>
        <Text style={styles.subHeading}>Оновлено при фокусі: {stats.lastUpdated}</Text>

        {/* Основні картки метрик */}
        <View style={styles.grid}>
          <View style={[styles.metricCard, { borderLeftColor: '#2563EB' }]}>
            <Ionicons name="newspaper-outline" size={24} color="#2563EB" />
            <Text style={styles.metricValue}>{stats.totalNews}</Text>
            <Text style={styles.metricLabel}>Усього новин</Text>
          </View>

          <View style={[styles.metricCard, { borderLeftColor: '#16A34A' }]}>
            <Ionicons name="people-outline" size={24} color="#16A34A" />
            <Text style={styles.metricValue}>{stats.totalUsers}</Text>
            <Text style={styles.metricLabel}>Користувачів</Text>
          </View>

          <View style={[styles.metricCard, { borderLeftColor: '#9333EA' }]}>
            <Ionicons name="document-text-outline" size={24} color="#9333EA" />
            <Text style={styles.metricValue}>{stats.totalLogs}</Text>
            <Text style={styles.metricLabel}>Системних логів</Text>
          </View>
        </View>

        {/* Деталізація по статусах */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Статуси публікацій</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Опубліковано</Text>
            <Text style={[styles.rowValue, { color: '#16A34A' }]}>{stats.publishedNews}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>На перевірці</Text>
            <Text style={[styles.rowValue, { color: '#D97706' }]}>{stats.reviewNews}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Чернетки</Text>
            <Text style={[styles.rowValue, { color: '#64748B' }]}>{stats.draftNews}</Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Стан облікових записів</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Активні користувачі</Text>
            <Text style={[styles.rowValue, { color: '#16A34A' }]}>{stats.activeUsers}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Заблоковані користувачі</Text>
            <Text style={[styles.rowValue, { color: '#DC2626' }]}>{stats.blockedUsers}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F5F9' },
  container: { padding: 16, gap: 14 },
  heading: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  subHeading: { fontSize: 12, color: '#64748B', marginTop: -8 },
  grid: { gap: 12 },
  metricCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 5,
    elevation: 2,
  },
  metricValue: { fontSize: 28, fontWeight: '800', color: '#0F172A', marginTop: 6 },
  metricLabel: { fontSize: 14, color: '#475569', fontWeight: '600' },
  sectionCard: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, elevation: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 10 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  rowLabel: { fontSize: 14, color: '#334155' },
  rowValue: { fontSize: 15, fontWeight: '700' },
});