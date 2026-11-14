import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  VirtualizedList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAdmin } from '../../context/AdminContext';
import { UserItem } from '../../types';

const ITEM_HEIGHT = 96;

export default function UsersScreen() {
  const router = useRouter();
  const { filteredUsers, usersFilter, toggleUserStatus } = useAdmin();

  const getItem = useCallback((data: UserItem[], index: number) => data[index], []);
  const getItemCount = useCallback((data: UserItem[]) => data.length, []);
  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    []
  );

  const renderItem = ({ item }: { item: UserItem }) => {
    const isActive = item.status === 'Активний';
    return (
      <View style={styles.card}>
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.email}>{item.email}</Text>
          <View style={styles.badges}>
            <Text style={styles.roleBadge}>{item.role}</Text>
            <Text
              style={[
                styles.statusBadge,
                { backgroundColor: isActive ? '#DCFCE7' : '#FEE2E2', color: isActive ? '#15803D' : '#B91C1C' },
              ]}
            >
              {item.status}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.toggleBtn, { backgroundColor: isActive ? '#FEF2F2' : '#F0FDF4' }]}
          onPress={() => toggleUserStatus(item.id)}
        >
          <Ionicons
            name={isActive ? 'ban-outline' : 'checkmark-circle-outline'}
            size={18}
            color={isActive ? '#DC2626' : '#16A34A'}
          />
          <Text style={[styles.toggleText, { color: isActive ? '#DC2626' : '#16A34A' }]}>
            {isActive ? 'Блокувати' : 'Активувати'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const hasFilter = usersFilter.role !== 'Усі' || usersFilter.status !== 'Усі';

  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      <View style={styles.toolbar}>
        <Text style={styles.countText}>Знайдено записів: {filteredUsers.length}</Text>
        <TouchableOpacity
          style={[styles.filterBtn, hasFilter && styles.filterBtnActive]}
          onPress={() => router.push('/users/filter')}
        >
          <Ionicons name="filter-outline" size={16} color={hasFilter ? '#FFFFFF' : '#0F172A'} />
          <Text style={[styles.filterText, hasFilter && { color: '#FFFFFF' }]}>Фільтрувати</Text>
        </TouchableOpacity>
      </View>

      <VirtualizedList<UserItem>
        data={filteredUsers}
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
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  countText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  filterBtnActive: { backgroundColor: '#0F172A' },
  filterText: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
  list: { padding: 12 },
  card: {
    height: ITEM_HEIGHT - 10,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
  },
  info: { flex: 1, paddingRight: 8 },
  name: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  email: { fontSize: 12, color: '#64748B', marginTop: 2 },
  badges: { flexDirection: 'row', gap: 6, marginTop: 6 },
  roleBadge: {
    fontSize: 11,
    fontWeight: '600',
    backgroundColor: '#EFF6FF',
    color: '#1D4ED8',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusBadge: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  toggleText: { fontSize: 12, fontWeight: '700' },
});