import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Directory, File, Paths } from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import {
  FSItem,
  formatBytes,
  formatTimestamp,
  getExtension,
  getFileTypeLabel,
  ensureWorkspaceInitialized,
} from '../utils/fileHelper';

export default function FileManagerScreen() {
  const router = useRouter();

  // Коренева директорія проєкту всередині Paths.document
  const [rootDir] = useState<Directory>(() => ensureWorkspaceInitialized());
  const [currentDir, setCurrentDir] = useState<Directory>(rootDir);
  const [items, setItems] = useState<FSItem[]>([]);

  // Статистика дискового простору
  const [storage, setStorage] = useState({
    total: 0,
    available: 0,
    used: 0,
    usedPercent: 0,
  });

  // Модальне вікно створення папки або файлу
  const [createModalType, setCreateModalType] = useState<'folder' | 'file' | null>(null);
  const [inputName, setInputName] = useState('');
  const [inputContent, setInputContent] = useState('');

  // Модальне вікно детальної інформації про об'єкт
  const [infoItem, setInfoItem] = useState<FSItem | null>(null);

  const loadStorageInfo = useCallback(() => {
    const total = Paths.totalDiskSpace ?? 0;
    const available = Paths.availableDiskSpace ?? 0;
    const used = Math.max(total - available, 0);
    const usedPercent = total > 0 ? Math.min(Math.round((used / total) * 100), 100) : 0;
    setStorage({ total, available, used, usedPercent });
  }, []);

  const loadDirectoryContents = useCallback((dir: Directory) => {
    try {
      if (!dir.exists) {
        dir.create({ intermediates: true });
      }
      const rawEntries = dir.list();
      const mapped: FSItem[] = rawEntries.map((entry) => {
        const isDir = entry instanceof Directory;
        const info = entry.info();
        return {
          name: entry.name,
          uri: entry.uri,
          isDirectory: isDir,
          size: info.size ?? 0,
          modificationTime: info.modificationTime ?? null,
          extension: getExtension(entry.name, isDir),
        };
      });

      // Сортування: спочатку директорії за алфавітом, потім файли
      mapped.sort((a, b) => {
        if (a.isDirectory !== b.isDirectory) {
          return a.isDirectory ? -1 : 1;
        }
        return a.name.localeCompare(b.name, 'uk');
      });

      setItems(mapped);
    } catch (err) {
      Alert.alert('Помилка читання директорії', String(err));
    }
  }, []);

  // Оновлення даних кожного разу при поверненні на головний екран
  useFocusEffect(
    useCallback(() => {
      loadStorageInfo();
      loadDirectoryContents(currentDir);
    }, [currentDir, loadStorageInfo, loadDirectoryContents])
  );

  // Побудова зрозумілого шляху (Breadcrumb) відносно робочої директорії
  const getRelativePath = (): string => {
    const rootUri = rootDir.uri.replace(/\/$/, '');
    const currUri = currentDir.uri.replace(/\/$/, '');
    if (currUri === rootUri) return '/FileManagerLab5';
    const tail = currUri.replace(rootUri, '');
    return `/FileManagerLab5${decodeURIComponent(tail)}`;
  };

  const isAtRoot = currentDir.uri.replace(/\/$/, '') === rootDir.uri.replace(/\/$/, '');

  const handleGoUp = () => {
    if (isAtRoot) return;
    const parent = currentDir.parentDirectory;
    if (parent) {
      setCurrentDir(parent);
    }
  };

  const handleOpenItem = (item: FSItem) => {
    if (item.isDirectory) {
      setCurrentDir(new Directory(item.uri));
      return;
    }

    if (item.name.toLowerCase().endsWith('.txt')) {
      // Передаємо відносний шлях від Paths.document для збереження прав доступу
      const docBaseUri = Paths.document.uri.replace(/\/$/, '');
      const relativePath = item.uri.replace(docBaseUri, '').replace(/^\//, '');

      router.push({
        pathname: '/file-editor',
        params: {
          relPath: relativePath,
          name: item.name,
        },
      });
    } else {
      setInfoItem(item);
    }
  };

  const handleCreateSubmit = () => {
    const trimmedName = inputName.trim();
    if (!trimmedName) {
      Alert.alert('Помилка', 'Введіть назву обʼєкта.');
      return;
    }
    if (trimmedName.includes('/')) {
      Alert.alert('Помилка', 'Назва не може містити символ "/".');
      return;
    }

    try {
      if (createModalType === 'folder') {
        const newDir = new Directory(currentDir, trimmedName);
        if (newDir.exists) {
          Alert.alert('Увага', 'Папка з такою назвою вже існує.');
          return;
        }
        newDir.create();
      } else if (createModalType === 'file') {
        const finalFileName = trimmedName.toLowerCase().endsWith('.txt')
          ? trimmedName
          : `${trimmedName}.txt`;
        const newFile = new File(currentDir, finalFileName);
        if (newFile.exists) {
          Alert.alert('Увага', 'Файл із таким іменем вже існує.');
          return;
        }
        newFile.create();
        newFile.write(inputContent);
      }

      setCreateModalType(null);
      setInputName('');
      setInputContent('');
      loadDirectoryContents(currentDir);
      loadStorageInfo();
    } catch (error) {
      Alert.alert('Помилка створення', String(error));
    }
  };

  const handleDeleteConfirm = (item: FSItem) => {
    Alert.alert(
      'Підтвердження видалення',
      `Ви дійсно бажаєте видалити ${item.isDirectory ? 'папку' : 'файл'} «${item.name}»?${
        item.isDirectory ? '\nУвесь вміст папки також буде видалено.' : ''
      }`,
      [
        { text: 'Скасувати', style: 'cancel' },
        {
          text: 'Видалити',
          style: 'destructive',
          onPress: () => {
            try {
              if (item.isDirectory) {
                const targetDir = new Directory(item.uri);
                targetDir.delete();
              } else {
                const targetFile = new File(item.uri);
                targetFile.delete();
              }
              loadDirectoryContents(currentDir);
              loadStorageInfo();
            } catch (error) {
              Alert.alert('Помилка видалення', String(error));
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: FSItem }) => (
    <Pressable
      onPress={() => handleOpenItem(item)}
      style={({ pressed }) => [
        styles.itemCard,
        item.isDirectory ? styles.dirCard : styles.fileCard,
        pressed && styles.cardPressed,
      ]}
    >
      {/* Іконка типу */}
      <View
        style={[
          styles.iconBox,
          item.isDirectory ? styles.iconBoxDir : styles.iconBoxFile,
        ]}
      >
        <Ionicons
          name={item.isDirectory ? 'folder' : 'document-text'}
          size={20}
          color={item.isDirectory ? '#FFFFFF' : '#18181B'}
        />
      </View>

      {/* Назва та мета-рядок */}
      <View style={styles.itemBody}>
        <Text style={styles.itemName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.itemMeta}>
          {item.isDirectory ? 'ПАПКА' : `${item.extension} • ${formatBytes(item.size)}`}
        </Text>
      </View>

      {/* Кнопка атрибутів (Інфо) */}
      <Pressable
        onPress={() => setInfoItem(item)}
        style={styles.actionIconBtn}
        hitSlop={6}
      >
        <Ionicons name="information-circle-outline" size={20} color="#18181B" />
      </Pressable>

      {/* Кнопка видалення */}
      <Pressable
        onPress={() => handleDeleteConfirm(item)}
        style={[styles.actionIconBtn, styles.deleteIconBtn]}
        hitSlop={6}
      >
        <Ionicons name="trash-outline" size={18} color="#DC2626" />
      </Pressable>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Заголовок */}
      <View style={styles.header}>
        <Text style={styles.kicker}>ФАЙЛОВА СИСТЕМА // LAB 05</Text>
        <Text style={styles.title}>ПРОВІДНИК</Text>
      </View>

      {/* Картка статистики пам'яті пристрою */}
      <View style={styles.storageBox}>
        <View style={styles.storageTopRow}>
          <Text style={styles.storageTitle}>ПАМʼЯТЬ ПРИСТРОЮ</Text>
          <Text style={styles.storagePercent}>{storage.usedPercent}% ЗАЙНЯТО</Text>
        </View>

        {/* Прогрес-бар */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${storage.usedPercent}%` }]} />
        </View>

        {/* Три показники: Загалом / Зайнято / Вільно */}
        <View style={styles.storageStatsRow}>
          <View style={styles.storageCell}>
            <Text style={styles.cellLabel}>ЗАГАЛОМ</Text>
            <Text style={styles.cellValue}>{formatBytes(storage.total)}</Text>
          </View>
          <View style={[styles.storageCell, styles.storageCellBorder]}>
            <Text style={styles.cellLabel}>ЗАЙНЯТО</Text>
            <Text style={styles.cellValue}>{formatBytes(storage.used)}</Text>
          </View>
          <View style={styles.storageCell}>
            <Text style={styles.cellLabel}>ВІЛЬНО</Text>
            <Text style={[styles.cellValue, { color: '#15803D' }]}>
              {formatBytes(storage.available)}
            </Text>
          </View>
        </View>
      </View>

      {/* Панель навігації (Breadcrumb + кнопка Вгору) */}
      <View style={styles.navBar}>
        <Pressable
          onPress={handleGoUp}
          disabled={isAtRoot}
          style={[styles.upButton, isAtRoot && styles.upButtonDisabled]}
        >
          <Ionicons
            name="arrow-up"
            size={16}
            color={isAtRoot ? '#71717A' : '#F4F1EA'}
          />
          <Text style={[styles.upButtonText, isAtRoot && styles.upButtonTextDisabled]}>
            ВГОРУ
          </Text>
        </Pressable>

        <View style={styles.pathBox}>
          <Text style={styles.pathText} numberOfLines={1}>
            {getRelativePath()}
          </Text>
        </View>
      </View>

      {/* Панель дій: створення папки / файлу */}
      <View style={styles.toolbar}>
        <Pressable
          onPress={() => {
            setInputName('');
            setCreateModalType('folder');
          }}
          style={styles.createBtn}
        >
          <Ionicons name="folder-open-outline" size={16} color="#18181B" />
          <Text style={styles.createBtnText}>+ ПАПКА</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            setInputName('');
            setInputContent('');
            setCreateModalType('file');
          }}
          style={[styles.createBtn, styles.createFileBtn]}
        >
          <Ionicons name="document-text-outline" size={16} color="#FFFFFF" />
          <Text style={[styles.createBtnText, { color: '#FFFFFF' }]}>+ ФАЙЛ .TXT</Text>
        </Pressable>
      </View>

      {/* Список файлів і папок (FlatList) */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.uri}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>ДИРЕКТОРІЯ ПОРОЖНЯ</Text>
            <Text style={styles.emptySub}>
              Натисніть «+ ПАПКА» або «+ ФАЙЛ .TXT», щоб створити новий обʼєкт
            </Text>
          </View>
        }
      />

      {/* МОДАЛЬНЕ ВІКНО: Створення папки або .txt файлу */}
      <Modal
        visible={createModalType !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateModalType(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalKicker}>НОВИЙ ОБʼЄКТ</Text>
            <Text style={styles.modalTitle}>
              {createModalType === 'folder' ? 'СТВОРИТИ ПАПКУ' : 'СТВОРИТИ ФАЙЛ .TXT'}
            </Text>

            <Text style={styles.inputLabel}>
              {createModalType === 'folder' ? 'Назва папки:' : 'Імʼя файлу (напр. note.txt):'}
            </Text>
            <TextInput
              value={inputName}
              onChangeText={setInputName}
              placeholder={createModalType === 'folder' ? 'Мої_документи' : 'notes.txt'}
              placeholderTextColor="#A1A1AA"
              style={styles.textInput}
              autoFocus
            />

            {createModalType === 'file' && (
              <>
                <Text style={styles.inputLabel}>Початковий вміст файлу:</Text>
                <TextInput
                  value={inputContent}
                  onChangeText={setInputContent}
                  placeholder="Введіть текст для запису у файл..."
                  placeholderTextColor="#A1A1AA"
                  style={[styles.textInput, styles.textArea]}
                  multiline
                  textAlignVertical="top"
                />
              </>
            )}

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setCreateModalType(null)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>СКАСУВАТИ</Text>
              </Pressable>
              <Pressable onPress={handleCreateSubmit} style={styles.modalConfirmBtn}>
                <Text style={styles.modalConfirmText}>СТВОРИТИ</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* МОДАЛЬНЕ ВІКНО: Детальна інформація про файл/папку */}
      <Modal
        visible={infoItem !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setInfoItem(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalKicker}>МЕТАДАНІ ОБʼЄКТА</Text>
            <Text style={styles.modalTitle}>ВЛАСТИВОСТІ</Text>

            {infoItem && (
              <View style={styles.infoTable}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoKey}>Назва:</Text>
                  <Text style={styles.infoVal}>{infoItem.name}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoKey}>Тип:</Text>
                  <Text style={styles.infoVal}>
                    {getFileTypeLabel(infoItem.name, infoItem.isDirectory)}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoKey}>Розмір:</Text>
                  <Text style={styles.infoVal}>
                    {formatBytes(infoItem.size)} ({infoItem.size} байт)
                  </Text>
                </View>
                <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
                  <Text style={styles.infoKey}>Змінено:</Text>
                  <Text style={styles.infoVal}>
                    {formatTimestamp(infoItem.modificationTime)}
                  </Text>
                </View>
              </View>
            )}

            <Pressable onPress={() => setInfoItem(null)} style={[styles.closeModalBtn, { marginTop: 14 }]}>
              <Text style={styles.modalConfirmText}>ЗАКРИТИ</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F1EA',
    paddingHorizontal: 16,
  },
  header: {
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#18181B',
  },
  kicker: {
    fontSize: 10,
    fontWeight: '700',
    color: '#71717A',
    letterSpacing: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#18181B',
    marginTop: 2,
  },
  storageBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 12,
    marginTop: 12,
  },
  storageTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  storageTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#18181B',
    letterSpacing: 0.6,
  },
  storagePercent: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EA580C',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 10,
    backgroundColor: '#E7E2D8',
    borderWidth: 1.5,
    borderColor: '#18181B',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#EA580C',
  },
  storageStatsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#E4E4E7',
    paddingTop: 8,
  },
  storageCell: {
    flex: 1,
    alignItems: 'center',
  },
  storageCellBorder: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#E4E4E7',
  },
  cellLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#71717A',
  },
  cellValue: {
    fontSize: 12,
    fontWeight: '900',
    color: '#18181B',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  upButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#18181B',
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 4,
  },
  upButtonDisabled: {
    backgroundColor: '#E4E4E7',
  },
  upButtonText: {
    color: '#F4F1EA',
    fontSize: 11,
    fontWeight: '800',
  },
  upButtonTextDisabled: {
    color: '#71717A',
  },
  pathBox: {
    flex: 1,
    backgroundColor: '#E7E2D8',
    borderWidth: 1.5,
    borderColor: '#18181B',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  pathText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#18181B',
  },
  toolbar: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    marginBottom: 8,
  },
  createBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 10,
    gap: 6,
  },
  createFileBtn: {
    backgroundColor: '#EA580C',
  },
  createBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#18181B',
    letterSpacing: 0.5,
  },
  listContainer: {
    paddingTop: 4,
    paddingBottom: 20,
    gap: 8,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 10,
  },
  dirCard: {
    backgroundColor: '#EFECE4',
  },
  fileCard: {
    backgroundColor: '#FFFFFF',
  },
  cardPressed: {
    opacity: 0.85,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderWidth: 1.5,
    borderColor: '#18181B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  iconBoxDir: {
    backgroundColor: '#18181B',
  },
  iconBoxFile: {
    backgroundColor: '#F4F1EA',
  },
  itemBody: {
    flex: 1,
    paddingRight: 6,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#18181B',
  },
  itemMeta: {
    fontSize: 11,
    fontWeight: '600',
    color: '#52525B',
    marginTop: 2,
  },
  actionIconBtn: {
    width: 32,
    height: 32,
    borderWidth: 1.5,
    borderColor: '#18181B',
    backgroundColor: '#F4F1EA',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  deleteIconBtn: {
    backgroundColor: '#FEE2E2',
  },
  emptyBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#A1A1AA',
    padding: 28,
    alignItems: 'center',
    marginTop: 16,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#52525B',
  },
  emptySub: {
    fontSize: 12,
    color: '#71717A',
    textAlign: 'center',
    marginTop: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 24, 27, 0.65)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: '#F4F1EA',
    borderWidth: 2.5,
    borderColor: '#18181B',
    padding: 18,
  },
  modalKicker: {
    fontSize: 10,
    fontWeight: '800',
    color: '#EA580C',
    letterSpacing: 0.8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#18181B',
    marginTop: 2,
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#18181B',
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#18181B',
    marginBottom: 12,
  },
  textArea: {
    height: 110,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  modalCancelBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#E7E2D8',
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#18181B',
  },
  modalConfirmBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#EA580C',
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalConfirmText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  closeModalBtn: {
      borderWidth: 2,
      borderColor: '#18181B',
      backgroundColor: '#EA580C',
      paddingVertical: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 14,
    },
  infoTable: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingHorizontal: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E4E4E7',
    gap: 12,
  },
  infoKey: {
    fontSize: 12,
    fontWeight: '700',
    color: '#71717A',
  },
  infoVal: {
    flex: 1,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '800',
    color: '#18181B',
  },
});