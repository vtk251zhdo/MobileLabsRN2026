import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAdmin } from '../../context/AdminContext';

export default function NewsDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { news, deleteNews } = useAdmin();

  const item = news.find((n) => n.id === id);

  if (!item) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.notFound}>Новину не знайдено або її було видалено.</Text>
      </SafeAreaView>
    );
  }

  const confirmDelete = () => {
    Alert.alert(
      'Видалення новини',
      `Ви дійсно бажаєте видалити новину «${item.title}»?`,
      [
        { text: 'Скасувати', style: 'cancel' },
        {
          text: 'Видалити',
          style: 'destructive',
          onPress: () => {
            deleteNews(item.id);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Image source={{ uri: item.imageUrl }} style={styles.cover} />

        <View style={styles.metaRow}>
          <Text style={styles.category}>{item.category}</Text>
          <Text style={styles.status}>{item.status}</Text>
        </View>

        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.date}>Дата створення: {item.createdAt}</Text>

        <Text style={styles.body}>{item.content}</Text>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => router.push({ pathname: '/news/modal', params: { id: item.id } })}
          >
            <Ionicons name="create-outline" size={18} color="#FFFFFF" />
            <Text style={styles.btnText}>Редагувати</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.deleteBtn} onPress={confirmDelete}>
            <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
            <Text style={styles.btnText}>Видалити</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  notFound: { fontSize: 16, color: '#64748B' },
  container: { padding: 16 },
  cover: { width: '100%', height: 210, borderRadius: 12, backgroundColor: '#E2E8F0', marginBottom: 14 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  category: { fontSize: 13, fontWeight: '700', color: '#2563EB' },
  status: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  title: { fontSize: 20, fontWeight: '800', color: '#0F172A', marginBottom: 6 },
  date: { fontSize: 12, color: '#64748B', marginBottom: 14 },
  body: { fontSize: 15, lineHeight: 22, color: '#334155', marginBottom: 24 },
  actions: { flexDirection: 'row', gap: 12 },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#2563EB',
    paddingVertical: 13,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#DC2626',
    paddingVertical: 13,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});