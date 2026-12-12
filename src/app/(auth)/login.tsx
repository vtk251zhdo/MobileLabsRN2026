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

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Помилка', 'Введіть email та пароль.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
    } catch (error: any) {
      Alert.alert('Помилка входу', error?.message || 'Невірний email або пароль.');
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
            <Text style={styles.kicker}>FIREBASE AUTH // LAB 06</Text>
            <Text style={styles.title}>АВТОРИЗАЦІЯ</Text>
            <Text style={styles.subtitle}>
              Увійдіть у свій обліковий запис для доступу до персонального профілю
            </Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.label}>ЕЛЕКТРОННА ПОШТА (EMAIL)</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Пошта"
              placeholderTextColor="#A1A1AA"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />

            <Text style={styles.label}>ПАРОЛЬ</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor="#A1A1AA"
              secureTextEntry
              style={styles.input}
            />

            <Pressable
              onPress={() => router.push('/(auth)/forgot-password')}
              style={styles.forgotLink}
            >
              <Text style={styles.forgotLinkText}>Забули пароль?</Text>
            </Pressable>

            <Pressable
              onPress={handleLogin}
              disabled={submitting}
              style={[styles.primaryBtn, submitting && styles.btnDisabled]}
            >
              <Text style={styles.primaryBtnText}>
                {submitting ? 'ПЕРЕВІРКА...' : 'УВІЙТИ В СИСТЕМУ'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.footerBox}>
            <Text style={styles.footerText}>Ще не маєте облікового запису?</Text>
            <Pressable
              onPress={() => router.push('/(auth)/register')}
              style={styles.secondaryBtn}
            >
              <Text style={styles.secondaryBtnText}>СТВОРИТИ АКАУНТ</Text>
            </Pressable>
          </View>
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
    paddingVertical: 20,
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: '#18181B',
    paddingBottom: 14,
    marginBottom: 20,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EA580C',
    letterSpacing: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#18181B',
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#52525B',
    marginTop: 4,
    lineHeight: 18,
  },
  formCard: {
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
    marginBottom: 14,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginBottom: 16,
  },
  forgotLinkText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#EA580C',
    textDecorationLine: 'underline',
  },
  primaryBtn: {
    backgroundColor: '#EA580C',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 14,
    alignItems: 'center',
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
  footerBox: {
    marginTop: 22,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: '#52525B',
    fontWeight: '600',
    marginBottom: 10,
  },
  secondaryBtn: {
    width: '100%',
    backgroundColor: '#E7E2D8',
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: '#18181B',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
});