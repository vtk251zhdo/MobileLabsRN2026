import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) {
      Alert.alert('Помилка', 'Введіть вашу електронну пошту.');
      return;
    }

    setSending(true);
    try {
      await resetPassword(email);
      Alert.alert(
        'Лист надіслано',
        `Інструкцію зі скидання пароля відправлено на адресу ${email.trim()}. Перевірте вхідні повідомлення або папку «Спам».`,
        [{ text: 'До входу', onPress: () => router.back() }]
      );
    } catch (error: any) {
      Alert.alert('Помилка', error?.message || 'Не вдалося надіслати лист.');
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.kicker}>ВІДНОВЛЕННЯ ДОСТУПУ</Text>
          <Text style={styles.title}>СКИДАННЯ ПАРОЛЯ</Text>
          <Text style={styles.subtitle}>
            Вкажіть email, привʼязаний до облікового запису Firebase. Ми надішлемо посилання для зміни пароля.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>ВАШ EMAIL</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="student@ztu.edu.ua"
            placeholderTextColor="#A1A1AA"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <Pressable
            onPress={handleReset}
            disabled={sending}
            style={[styles.primaryBtn, sending && { opacity: 0.6 }]}
          >
            <Text style={styles.primaryBtnText}>
              {sending ? 'НАДСИЛАННЯ...' : 'НАДІСЛАТИ ЛИСТ ДЛЯ СКИДАННЯ'}
            </Text>
          </Pressable>
        </View>

        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← НАЗАД ДО ВХОДУ</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F1EA',
    paddingHorizontal: 18,
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: '#18181B',
    paddingBottom: 14,
    marginBottom: 18,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EA580C',
    letterSpacing: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#18181B',
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#52525B',
    marginTop: 6,
    lineHeight: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 16,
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
    paddingVertical: 11,
    fontSize: 15,
    color: '#18181B',
    marginBottom: 16,
  },
  primaryBtn: {
    backgroundColor: '#EA580C',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  backBtn: {
    marginTop: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#E7E2D8',
  },
  backBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#18181B',
  },
});