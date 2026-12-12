import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

export default function ProfileScreen() {
  const { user, profile, saveProfile, logout, deleteAccountWithPassword } = useAuth();

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [saving, setSaving] = useState(false);
  const [reauthVisible, setReauthVisible] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setAge(profile.age);
      setCity(profile.city);
    }
  }, [profile]);

  const handleUpdateProfile = async () => {
    if (!name.trim() || !age.trim() || !city.trim()) {
      Alert.alert('Помилка', 'Заповніть усі поля профілю (Імʼя, Вік, Місто).');
      return;
    }

    setSaving(true);
    try {
      await saveProfile({ name, age, city });
      Alert.alert('Збережено', 'Дані профілю успішно оновлено у Cloud Firestore.');
    } catch (error: any) {
      Alert.alert('Помилка оновлення', error?.message || 'Не вдалося зберегти дані.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error: any) {
      Alert.alert('Помилка виходу', error?.message);
    }
  };

  const promptDeleteAccount = () => {
    Alert.alert(
      'Видалення облікового запису',
      'Ця дія незворотна: ваш профіль у Firestore та обліковий запис Firebase будуть видалені назавжди. Продовжити?',
      [
        { text: 'Скасувати', style: 'cancel' },
        {
          text: 'Продовжити',
          style: 'destructive',
          onPress: () => {
            setConfirmPassword('');
            setReauthVisible(true);
          },
        },
      ]
    );
  };

  const handleConfirmDelete = async () => {
    if (!confirmPassword) {
      Alert.alert('Помилка', 'Введіть поточний пароль для підтвердження.');
      return;
    }

    setDeleting(true);
    try {
      await deleteAccountWithPassword(confirmPassword);
      setReauthVisible(false);
    } catch (error: any) {
      Alert.alert(
        'Помилка автентифікації',
        error?.message || 'Невірний пароль. Видалення скасовано.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View>
              <Text style={styles.kicker}>CLOUD FIRESTORE // USERS</Text>
              <Text style={styles.title}>ПРОФІЛЬ</Text>
            </View>

            <Pressable onPress={handleLogout} style={styles.logoutBtn}>
              <Ionicons name="log-out-outline" size={16} color="#F4F1EA" />
              <Text style={styles.logoutBtnText}>ВИЙТИ</Text>
            </Pressable>
          </View>

          <View style={styles.uidCard}>
            <View style={styles.uidTop}>
              <View style={styles.activeDot} />
              <Text style={styles.uidStatus}>АКТИВНА СЕСІЯ • ЗАХИЩЕНО UID</Text>
            </View>
            <Text style={styles.emailText}>{user?.email}</Text>
            <Text style={styles.uidText} numberOfLines={1}>
              DOC ID: users/{user?.uid}
            </Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>ПЕРСОНАЛЬНІ ДАНІ</Text>

            <Text style={styles.label}>ІМʼЯ КОРИСТУВАЧА</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Введіть імʼя"
              placeholderTextColor="#A1A1AA"
              style={styles.input}
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>ВІК</Text>
                <TextInput
                  value={age}
                  onChangeText={setAge}
                  placeholder="20"
                  placeholderTextColor="#A1A1AA"
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>

              <View style={{ flex: 2 }}>
                <Text style={styles.label}>МІСТО</Text>
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="Житомир"
                  placeholderTextColor="#A1A1AA"
                  style={styles.input}
                />
              </View>
            </View>

            <Pressable
              onPress={handleUpdateProfile}
              disabled={saving}
              style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            >
              <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>
                {saving ? 'ОНОВЛЕННЯ...' : 'ЗБЕРЕГТИ В FIRESTORE'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.dangerCard}>
            <Text style={styles.dangerTitle}>КЕРУВАННЯ ОБЛІКОВИМ ЗАПИСОМ</Text>
            <Text style={styles.dangerDesc}>
              Видалення акаунту знищить документ користувача у колекції users та закриє доступ до системи.
            </Text>
            <Pressable onPress={promptDeleteAccount} style={styles.deleteBtn}>
              <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
              <Text style={styles.deleteBtnText}>ВИДАЛИТИ АКАУНТ</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={reauthVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setReauthVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalKicker}>ПІДТВЕРДЖЕННЯ БЕЗПЕКИ</Text>
            <Text style={styles.modalTitle}>ПОВТОРНА АВТЕНТИФІКАЦІЯ</Text>
            <Text style={styles.modalDesc}>
              Для видалення облікового запису введіть ваш поточний пароль від {user?.email}:
            </Text>

            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Ваш пароль"
              placeholderTextColor="#A1A1AA"
              secureTextEntry
              style={styles.input}
              autoFocus
            />

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setReauthVisible(false)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>СКАСУВАТИ</Text>
              </Pressable>

              <Pressable
                onPress={handleConfirmDelete}
                disabled={deleting}
                style={[styles.modalDeleteBtn, deleting && { opacity: 0.6 }]}
              >
                <Text style={styles.modalDeleteText}>
                  {deleting ? 'ВИДАЛЕННЯ...' : 'ПІДТВЕРДИТИ'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F1EA',
    paddingHorizontal: 18,
  },
  scrollBody: {
    paddingVertical: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#18181B',
    paddingBottom: 12,
  },
  kicker: {
    fontSize: 10,
    fontWeight: '800',
    color: '#71717A',
    letterSpacing: 1,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: '#18181B',
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#18181B',
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 6,
  },
  logoutBtnText: {
    color: '#F4F1EA',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  uidCard: {
    backgroundColor: '#18181B',
    padding: 14,
    marginTop: 14,
  },
  uidTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  activeDot: {
    width: 8,
    height: 8,
    backgroundColor: '#22C55E',
  },
  uidStatus: {
    fontSize: 10,
    fontWeight: '800',
    color: '#A1A1AA',
    letterSpacing: 0.8,
  },
  emailText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  uidText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#EA580C',
    marginTop: 4,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 16,
    marginTop: 14,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#71717A',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: '#18181B',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F4F1EA',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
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
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  dangerCard: {
    backgroundColor: '#EFECE4',
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 16,
    marginTop: 16,
  },
  dangerTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#DC2626',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  dangerDesc: {
    fontSize: 12,
    color: '#3F3F46',
    lineHeight: 17,
    marginBottom: 12,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 13,
    gap: 8,
  },
  deleteBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 24, 27, 0.7)',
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
    color: '#DC2626',
    letterSpacing: 0.8,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#18181B',
    marginTop: 2,
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 13,
    color: '#3F3F46',
    lineHeight: 18,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalCancelBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#E7E2D8',
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#18181B',
  },
  modalDeleteBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#DC2626',
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDeleteText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
  },
});