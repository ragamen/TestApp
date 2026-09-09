// App.tsx
import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, StackNavigationProp } from '@react-navigation/stack';

import { AppProvider, useAppContext } from './src/context/AppContext';
import { WebRTCProvider } from './src/context/WebRTCContext'; // Importamos el componente proveedor

import AuthScreen from './src/screens/AuthScreen';
import UsernameSetupScreen from './src/screens/UsernameSetupScreen';
import AppTabs from './src/navigation/AppTabs';
import ChatDetailScreen from './src/screens/ChatDetailScreen';
import CallScreen from './src/screens/CallScreen';

// ---------------------------
// 1️⃣ Define RootStackParamList
// ---------------------------
export type RootStackParamList = {
  Auth: undefined;
  UsernameSetup: undefined;
  AppTabs: undefined;
  ChatDetail: { amigo?: { id: string; username: string; chat_id: string } };
  CallScreen: { amigo: { id: string; username: string } };
};

// ---------------------------
// 2️⃣ Crea el Stack tipado
// ---------------------------
const Stack = createStackNavigator<RootStackParamList>();

// ---------------------------
// 3️⃣ Componente RootNavigation
// ---------------------------
function RootNavigation() {
  const { session, userProfile, isLoadingInitial } = useAppContext();

  if (isLoadingInitial) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={{ marginTop: 10 }}>Iniciando...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!session ? (
        <Stack.Screen name="Auth" component={AuthScreen} />
      ) : !userProfile?.username ? (
        <Stack.Screen name="UsernameSetup" component={UsernameSetupScreen} />
      ) : (
        <Stack.Screen name="AppTabs" component={AppTabs} />
      )}
      <Stack.Screen
        name="ChatDetail"
        component={ChatDetailScreen}
        options={({ route }) => ({
          title: route.params?.amigo?.username || 'Chat',
          headerShown: true,
        })}
      />
      <Stack.Screen
        name="CallScreen"
        component={CallScreen}
        options={{ title: 'Llamada', headerShown: true }}
      />
    </Stack.Navigator>
  );
}

// ---------------------------
// 4️⃣ Componente App principal
// ---------------------------
export default function App() {
  return (
    <AppProvider>
      <WebRTCProvider>
        <NavigationContainer>
          <RootNavigation />
        </NavigationContainer>
      </WebRTCProvider>
    </AppProvider>
  );
}