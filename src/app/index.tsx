import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../context/AuthContext';

export default function IndexGate() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#EA580C" />
        <Text style={styles.text}>ПЕРЕВІРКА СЕСІЇ FIREBASE...</Text>
      </View>
    );
  }

  if (user) {
    return <Redirect href="/(app)/profile" />;
  }

  return <Redirect href="/(auth)/login" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F1EA',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  text: {
    fontSize: 11,
    fontWeight: '800',
    color: '#18181B',
    letterSpacing: 1,
  },
});