import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !age.trim() || !city.trim() || !email.trim() || !password) {
      Alert.alert('Помилка', 'Заповніть усі поля форми.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Помилка', 'Пароль має містити щонайменше 6 символів.');
      return;
    }

    setSubmitting(true);
    try {
      await register(email, password, { name, age, city });
    } catch (error: any) {
      Alert.alert('Помилка реєстрації', error?.message || 'Не вдалося створити акаунт.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.kicker}>НОВИЙ КОРИСТУВАЧ // FIRESTORE</Text>
            <Text style={styles.title}>РЕЄСТРАЦІЯ</Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.label}>ІМʼЯ</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Ім'я"
              placeholderTextColor="#A1A1AA"
              style={styles.input}
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>ВІК</Text>
                <TextInput
                  value={age}
                  onChangeText={setAge}
                  placeholder="Вік"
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
                  placeholder="Місто"
                  placeholderTextColor="#A1A1AA"
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.label}>EMAIL</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Пошта"
              placeholderTextColor="#A1A1AA"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />

            <Text style={styles.label}>ПАРОЛЬ (МІН. 6 СИМВОЛІВ)</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor="#A1A1AA"
              secureTextEntry
              style={styles.input}
            />

            <Pressable
              onPress={handleRegister}
              disabled={submitting}
              style={[styles.primaryBtn, submitting && styles.btnDisabled]}
            >
              <Text style={styles.primaryBtnText}>
                {submitting ? 'СТВОРЕННЯ ПРОФІЛЮ...' : 'ЗАРЕЄСТРУВАТИСЯ'}
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Text style={styles.backBtnText}>← ПОВЕРНУТИСЯ ДО ВХОДУ</Text>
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
    paddingHorizontal: 18,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 18,
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: '#18181B',
    paddingBottom: 12,
    marginBottom: 16,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EA580C',
    letterSpacing: 1,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: '#18181B',
    marginTop: 2,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 16,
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
    marginBottom: 12,
  },
  primaryBtn: {
    backgroundColor: '#EA580C',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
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