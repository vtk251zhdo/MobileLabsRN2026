import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAdmin } from '../../context/AdminContext';
import { NewsCategory, NewsStatus } from '../../types';

const CATEGORIES: NewsCategory[] = ['Політика', 'Економіка', 'Технології', 'Спорт', 'Культура', 'Наука'];
const STATUSES: NewsStatus[] = ['Опубліковано', 'Чернетка', 'На перевірці'];

export default function NewsEditorModal() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const { news, addNews, updateNews } = useAdmin();

  const existing = id ? news.find((n) => n.id === id) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<NewsCategory>(existing?.category ?? 'Технології');
  const [status, setStatus] = useState<NewsStatus>(existing?.status ?? 'Чернетка');
  const [imageUrl, setImageUrl] = useState(
    existing?.imageUrl ?? 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80'
  );
  const [content, setContent] = useState(existing?.content ?? '');

  useEffect(() => {
    navigation.setOptions({
      title: existing ? 'Редагування новини' : 'Нова публікація',
    });
  }, [existing, navigation]);

  const handleSave = () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Заповніть обовʼязкові поля', 'Вкажіть заголовок та текст новини.');
      return;
    }

    const payload = {
      title: title.trim(),
      category,
      status,
      imageUrl: imageUrl.trim() || 'https://picsum.photos/seed/default/800/450',
      content: content.trim(),
    };

    if (existing) {
      updateNews(existing.id, payload);
    } else {
      addNews(payload);
    }
    router.back();
  };

  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.label}>Заголовок новини *</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Введіть заголовок..."
        />

        <Text style={styles.label}>Категорія</Text>
        <View style={styles.chipGroup}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, category === cat && styles.chipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Статус публікації</Text>
        <View style={styles.chipGroup}>
          {STATUSES.map((st) => (
            <TouchableOpacity
              key={st}
              style={[styles.chip, status === st && styles.chipActive]}
              onPress={() => setStatus(st)}
            >
              <Text style={[styles.chipText, status === st && styles.chipTextActive]}>
                {st}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Посилання на зображення (URL)</Text>
        <TextInput
          style={styles.input}
          value={imageUrl}
          onChangeText={setImageUrl}
          autoCapitalize="none"
          placeholder="https://..."
        />

        <Text style={styles.label}>Текст новини *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
          placeholder="Основний текст статті..."
        />

        <View style={styles.footerBtns}>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
            <Text style={styles.cancelText}>Скасувати</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveText}>Зберегти</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { padding: 16 },
  label: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    backgroundColor: '#F8FAFC',
  },
  textArea: { minHeight: 120 },
  chipGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  chipActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  chipText: { fontSize: 13, color: '#334155', fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
  footerBtns: { flexDirection: 'row', gap: 12, marginTop: 22 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  cancelText: { fontWeight: '700', color: '#1E293B' },
  saveBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: '#16A34A',
    alignItems: 'center',
  },
  saveText: { fontWeight: '700', color: '#FFFFFF' },
});