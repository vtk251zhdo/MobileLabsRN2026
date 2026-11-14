// app/users/filter.tsx
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAdmin } from '../../context/AdminContext';
import { UserRole, UserStatus } from '../../types';

const ROLES: (UserRole | 'Усі')[] = ['Усі', 'Адміністратор', 'Редактор', 'Автор', 'Модератор'];
const STATUSES: (UserStatus | 'Усі')[] = ['Усі', 'Активний', 'Заблокований'];

export default function UsersFilterSheet() {
  const router = useRouter();
  const { usersFilter, setUsersFilter } = useAdmin();

  const [role, setRole] = useState<UserRole | 'Усі'>(usersFilter.role);
  const [status, setStatus] = useState<UserStatus | 'Усі'>(usersFilter.status);

  const apply = () => {
    setUsersFilter({ role, status });
    router.back();
  };

  const reset = () => {
    setUsersFilter({ role: 'Усі', status: 'Усі' });
    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Фільтрація користувачів</Text>

      <Text style={styles.label}>Роль у системі</Text>
      <View style={styles.chips}>
        {ROLES.map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.chip, role === r && styles.chipActive]}
            onPress={() => setRole(r)}
          >
            <Text style={[styles.chipText, role === r && styles.chipTextActive]}>{r}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Статус облікового запису</Text>
      <View style={styles.chips}>
        {STATUSES.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.chip, status === s && styles.chipActive]}
            onPress={() => setStatus(s)}
          >
            <Text style={[styles.chipText, status === s && styles.chipTextActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.resetBtn} onPress={reset}>
          <Text style={styles.resetText}>Скинути</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.applyBtn} onPress={apply}>
          <Text style={styles.applyText}>Застосувати</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#FFFFFF' },
  title: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '700', color: '#475569', marginTop: 10, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  chipActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  chipTextActive: { color: '#FFFFFF' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 24 },
  resetBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  resetText: { fontWeight: '700', color: '#1E293B' },
  applyBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#2563EB',
    alignItems: 'center',
  },
  applyText: { fontWeight: '700', color: '#FFFFFF' },
});