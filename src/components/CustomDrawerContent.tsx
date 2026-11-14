import { Ionicons } from '@expo/vector-icons';
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAdmin } from '../context/AdminContext';

export default function CustomDrawerContent(props: DrawerContentComponentProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { admin, logout } = useAdmin();

  const handleLogout = () => {
    logout();
    router.replace('/(auth)/login');
  };

  return (
    <View style={styles.container}>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={{ paddingTop: insets.top + 12 }}
      >
        {/* Блок профілю адміністратора */}
        <View style={styles.profileCard}>
          <Image source={{ uri: admin.avatarUrl }} style={styles.avatar} />
          <View style={styles.profileInfo}>
            <Text style={styles.name} numberOfLines={1}>
              {admin.name}
            </Text>
            <Text style={styles.email} numberOfLines={1}>
              {admin.email}
            </Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Головний адміністратор</Text>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Навігаційні пункти (Дашборд, Новини, Користувачі, Системні логи) */}
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* Кнопка "Вийти" в нижній частині з урахуванням Safe Area */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={20} color="#DC2626" />
          <Text style={styles.logoutText}>Вийти</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
  },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#CBD5E1' },
  profileInfo: { flex: 1, marginLeft: 12 },
  name: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  email: { fontSize: 12, color: '#475569', marginTop: 2 },
  badge: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: { fontSize: 11, fontWeight: '600', color: '#1D4ED8' },
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 12, marginHorizontal: 16 },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  logoutText: { fontSize: 15, fontWeight: '600', color: '#DC2626' },
});