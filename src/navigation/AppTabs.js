/**
 * @file AppTabs.js
 * @description Define la navegación principal con pestañas (ChatList, Settings, etc.). 
 * Usa useAppContext para acceder a los datos globales.
 */
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Button, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

// 🚨 Importar el Hook de Contexto
import { useAppContext } from '../hooks/useAppContext';

// 🚨 Importar las pantallas (solo creamos ChatListScreen por ahora)
import ChatListScreen from '../screens/ChatListScreen';
import SettingsScreen from '../screens/SettingsScreen'; // Placeholder

const Tab = createBottomTabNavigator();

// --- Componente de Pestañas ---
export default function AppTabs() {
    const { handleLogout, pendingRequests } = useAppContext();
    
    // Función para manejar el cierre de sesión desde el header
    const LogoutButton = () => (
        <Button 
            onPress={() => {
                Alert.alert(
                    "Cerrar Sesión",
                    "¿Estás seguro de que quieres cerrar tu sesión?",
                    [
                        {
                            text: "Cancelar",
                            style: "cancel"
                        },
                        { 
                            text: "Sí, Cerrar", 
                            onPress: handleLogout 
                        }
                    ]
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
                    let iconName;
                    if (route.name === 'Chats') {
                        iconName = 'chat';
                    } else if (route.name === 'Settings') {
                        iconName = 'settings';
                    }
                    return <Icon name={iconName} size={size} color={color} />;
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
                    tabBarBadge: pendingRequests.length > 0 ? pendingRequests.length : undefined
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