/// src/navigation/AppTabs.tsx
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Button, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

// 🚨 Importar el Hook de Contexto
import { useAppContext } from '../hooks/useAppContext';

// 🚨 Importar las pantallas (solo creamos ChatListScreen por ahora)
import ChatListScreen from '../screens/ChatListScreen';
import SettingsScreen from '../screens/SettingsScreen'; // Placeholder

// Definir el tipo de los parámetros de navegación
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { RouteProp } from '@react-navigation/native';

// Definir el tipo de las rutas del Tab Navigator
export type AppTabParamList = {
  Chats: undefined;
  Settings: undefined;
};

// Tipar las props de las pantallas
type AppTabScreenProps<T extends keyof AppTabParamList> = BottomTabScreenProps<AppTabParamList, T>;

// --- Componente de Pestañas ---
const Tab = createBottomTabNavigator<AppTabParamList>();

export default function AppTabs() {
  // Tipar el retorno de useAppContext
  const { handleLogout, pendingRequests } = useAppContext();

  // Función para manejar el cierre de sesión desde el header
  const LogoutButton = () => (
    <Button
      onPress={() => {
        Alert.alert(
          'Cerrar Sesión',
          '¿Estás seguro de que quieres cerrar tu sesión?',
          [
            {
              text: 'Cancelar',
              style: 'cancel',
            },
            {
              text: 'Sí, Cerrar',
              onPress: handleLogout,
            },
          ],
        );
      }}
      title="Salir"
      color="#FF0000" // Color de peligro
    />
  );

  return (
    <Tab.Navigator
      initialRouteName="Chats"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: string | undefined;
          if (route.name === 'Chats') {
            iconName = 'chat';
          } else if (route.name === 'Settings') {
            iconName = 'settings';
          }
          return iconName ? <Icon name={iconName} size={size} color={color} /> : null;
        },
        tabBarActiveTintColor: '#075E54', // Estilo de WhatsApp
        tabBarInactiveTintColor: 'gray',
        headerRight: () => <LogoutButton />, // Botón de Cerrar Sesión
        headerStyle: {
          backgroundColor: '#075E54', // Barra superior
        },
        headerTintColor: '#fff', // Texto blanco
      })}
    >
      <Tab.Screen
        name="Chats"
        component={ChatListScreen}
        options={{
          title: 'Chats',
          tabBarBadge: pendingRequests.length > 0 ? pendingRequests.length : undefined,
        }}
      />
      {/* Placeholder para otras pestañas */}
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Configuración' }}
      />
    </Tab.Navigator>
  );
}