import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import { formatBytes, formatTimestamp, getFileTypeLabel } from '../utils/fileHelper';

export default function FileEditorScreen() {
  const router = useRouter();
  const { relPath, name } = useLocalSearchParams<{ relPath: string; name: string }>();

  const [content, setContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [meta, setMeta] = useState({
    size: 0,
    modificationTime: null as number | null,
  });

  const getTargetFile = () => {
    if (!relPath) return null;
    const segments = decodeURIComponent(relPath).split('/').filter(Boolean);
    return new File(Paths.document, ...segments);
  };

  const loadFile = () => {
    const file = getTargetFile();
    if (!file) return;
    try {
      const text = file.textSync();
      const info = file.info();
      setContent(text);
      setOriginalContent(text);
      setMeta({
        size: info.size ?? 0,
        modificationTime: info.modificationTime ?? null,
      });
    } catch (error) {
      Alert.alert('Помилка відкриття файлу', String(error));
    }
  };

  useEffect(() => {
    loadFile();
  }, [relPath]);

  const handleSave = () => {
    const file = getTargetFile();
    if (!file) return;
    try {
      file.write(content);
      const updatedInfo = file.info();
      setOriginalContent(content);
      setMeta({
        size: updatedInfo.size ?? 0,
        modificationTime: updatedInfo.modificationTime ?? null,
      });
      Alert.alert('Збережено', `Зміни у файлі «${name}» успішно записані.`);
    } catch (error) {
      Alert.alert('Помилка збереження', String(error));
    }
  };

  const hasChanges = content !== originalContent;
  const fileName = name || 'document.txt';

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Верхня панель навігації */}
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={18} color="#18181B" />
          <Text style={styles.backBtnText}>НАЗАД</Text>
        </Pressable>

        <View style={styles.statusPill}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: hasChanges ? '#EA580C' : '#15803D' },
            ]}
          />
          <Text style={styles.statusText}>
            {hasChanges ? 'НЕ ЗБЕРЕЖЕНО' : 'ЗБЕРЕЖЕНО'}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          keyboardShouldPersistTaps="handled"
        >
          {/* Картка детальних атрибутів файлу */}
          <View style={styles.metaCard}>
            <Text style={styles.metaHeader}>АТРИБУТИ ФАЙЛУ</Text>
            <Text style={styles.fileTitle}>{fileName}</Text>

            <View style={styles.metaGrid}>
              <View style={styles.metaItem}>
                <Text style={styles.metaKey}>ТИП</Text>
                <Text style={styles.metaVal}>{getFileTypeLabel(fileName, false)}</Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaKey}>РОЗМІР</Text>
                <Text style={styles.metaVal}>
                  {formatBytes(meta.size)} ({meta.size} Б)
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaKey}>ОСТАННЯ МОДИФІКАЦІЯ</Text>
                <Text style={styles.metaVal}>
                  {formatTimestamp(meta.modificationTime)}
                </Text>
              </View>
            </View>
          </View>

          {/* Редактор вмісту */}
          <Text style={styles.editorLabel}>ВМІСТ ТЕКСТОВОГО ФАЙЛУ:</Text>
          <TextInput
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
            style={styles.editorInput}
            placeholder="Файл порожній..."
            placeholderTextColor="#A1A1AA"
          />

          {/* Кнопка збереження */}
          <Pressable
            onPress={handleSave}
            style={[styles.saveBtn, !hasChanges && styles.saveBtnMuted]}
          >
            <Ionicons name="save-outline" size={18} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>ЗБЕРЕГТИ ЗМІНИ</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F1EA',
    paddingHorizontal: 16,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#18181B',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  backBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#18181B',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#18181B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#F4F1EA',
    letterSpacing: 0.6,
  },
  scrollBody: {
    paddingVertical: 14,
  },
  metaCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 14,
    marginBottom: 14,
  },
  metaHeader: {
    fontSize: 10,
    fontWeight: '800',
    color: '#EA580C',
    letterSpacing: 0.8,
  },
  fileTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#18181B',
    marginTop: 2,
    marginBottom: 10,
  },
  metaGrid: {
    borderTopWidth: 1,
    borderTopColor: '#E4E4E7',
    paddingTop: 10,
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  metaKey: {
    fontSize: 11,
    fontWeight: '700',
    color: '#71717A',
  },
  metaVal: {
    fontSize: 11,
    fontWeight: '800',
    color: '#18181B',
    flexShrink: 1,
    textAlign: 'right',
  },
  editorLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#18181B',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  editorInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    minHeight: 240,
    padding: 14,
    fontSize: 15,
    lineHeight: 22,
    color: '#18181B',
    marginBottom: 14,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EA580C',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 14,
    gap: 8,
  },
  saveBtnMuted: {
    backgroundColor: '#18181B',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
});