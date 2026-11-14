import React, { useCallback } from 'react';
import { StyleSheet, Text, View, VirtualizedList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAdmin } from '../../context/AdminContext';
import { LogItem } from '../../types';

const ITEM_HEIGHT = 96;

export default function LogsScreen() {
  const { logs } = useAdmin();

  const getItem = useCallback((data: LogItem[], index: number) => data[index], []);
  const getItemCount = useCallback((data: LogItem[]) => data.length, []);
  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    []
  );

  const renderItem = ({ item }: { item: LogItem }) => (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.event} numberOfLines={1}>
          {item.event}
        </Text>
        <Text style={styles.time}>{item.timestamp}</Text>
      </View>
      <Text style={styles.details} numberOfLines={2}>
        {item.details}
      </Text>
      <Text style={styles.actor}>Виконавець: {item.actor}</Text>
    </View>
  );

  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      <VirtualizedList<LogItem>
        data={logs}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={7}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        getItem={getItem}
        getItemCount={getItemCount}
        getItemLayout={getItemLayout}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F5F9' },
  list: { padding: 12 },
  card: {
    height: ITEM_HEIGHT - 10,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2563EB',
    justifyContent: 'space-between',
    elevation: 1,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  event: { flex: 1, fontSize: 13, fontWeight: '800', color: '#0F172A' },
  time: { fontSize: 11, color: '#64748B' },
  details: { fontSize: 12, color: '#334155' },
  actor: { fontSize: 11, color: '#2563EB', fontWeight: '600' },
});