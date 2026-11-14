import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  VirtualizedList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAdmin } from '../../context/AdminContext';
import { NewsItem } from '../../types';

const ITEM_HEIGHT = 112;

export default function NewsListScreen() {
  const router = useRouter();
  const { filteredNews, newsFilter } = useAdmin();

  const getItem = useCallback((data: NewsItem[], index: number) => data[index], []);
  const getItemCount = useCallback((data: NewsItem[]) => data.length, []);
  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    []
  );

  const getStatusColor = (status: NewsItem['status']) => {
    if (status === 'Опубліковано') return '#16A34A';
    if (status === 'На перевірці') return '#D97706';
    return '#64748B';
  };

  const renderItem = ({ item }: { item: NewsItem }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => router.push({ pathname: '/news/[id]', params: { id: item.id } })}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
      <View style={styles.cardBody}>
        <View style={styles.topRow}>
          <Text style={styles.category}>{item.category}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.date}>{item.createdAt}</Text>
      </View>
    </TouchableOpacity>
  );

  const hasActiveFilter = newsFilter.category !== 'Усі' || newsFilter.status !== 'Усі';

  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      {/* Панель дій */}
      <View style={styles.toolbar}>
        <TouchableOpacity
          style={[styles.filterBtn, hasActiveFilter && styles.filterBtnActive]}
          onPress={() => router.push('/news/filter')}
        >
          <Ionicons
            name="filter-outline"
            size={18}
            color={hasActiveFilter ? '#FFFFFF' : '#1E293B'}
          />
          <Text style={[styles.filterText, hasActiveFilter && { color: '#FFFFFF' }]}>
            Фільтр ({filteredNews.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/news/modal')}
        >
          <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
          <Text style={styles.addText}>Створити новину</Text>
        </TouchableOpacity>
      </View>

      <VirtualizedList<NewsItem>
        data={filteredNews}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        getItem={getItem}
        getItemCount={getItemCount}
        getItemLayout={getItemLayout}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.empty}>За вибраними фільтрами новин не знайдено.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F5F9' },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 10,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    gap: 6,
  },
  filterBtnActive: { backgroundColor: '#0F172A' },
  filterText: { fontWeight: '600', color: '#1E293B', fontSize: 13 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    gap: 6,
  },
  addText: { fontWeight: '700', color: '#FFFFFF', fontSize: 13 },
  listContent: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 20 },
  card: {
    height: ITEM_HEIGHT - 10,
    marginBottom: 10,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
  },
  thumb: { width: 96, height: ITEM_HEIGHT - 10, backgroundColor: '#CBD5E1' },
  cardBody: { flex: 1, padding: 10, justifyContent: 'space-between' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  category: { fontSize: 11, fontWeight: '700', color: '#2563EB', textTransform: 'uppercase' },
  statusBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  statusText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  title: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  date: { fontSize: 11, color: '#64748B' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B', fontSize: 15 },
});