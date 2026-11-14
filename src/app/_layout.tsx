import { Stack } from 'expo-router';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AdminProvider } from '../context/AdminContext';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AdminProvider>
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: '#1E293B' },
              headerTintColor: '#FFFFFF',
              headerTitleStyle: { fontWeight: '700' },
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)/login" options={{ headerShown: false }} />
            <Stack.Screen name="(admin)" options={{ headerShown: false }} />

            {/* Детальний перегляд новини */}
            <Stack.Screen
              name="news/[id]"
              options={{ title: 'Перегляд новини', headerBackTitle: 'Назад' }}
            />

            {/* Нативне модальне вікно створення / редагування новини */}
            <Stack.Screen
              name="news/modal"
              options={{
                presentation: 'modal',
                title: 'Редактор новини',
              }}
            />

            {/* Нативні formSheet панелі фільтрації */}
            <Stack.Screen
              name="news/filter"
              options={{
                presentation: 'formSheet',
                sheetAllowedDetents: [0.45, 0.75],
                sheetGrabberVisible: true,
                title: 'Фільтрація новин',
              }}
            />
            <Stack.Screen
              name="users/filter"
              options={{
                presentation: 'formSheet',
                sheetAllowedDetents: [0.45, 0.75],
                sheetGrabberVisible: true,
                title: 'Фільтрація користувачів',
              }}
            />
          </Stack>
        </AdminProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}