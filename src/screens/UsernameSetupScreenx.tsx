/**
 * @file src/screens/UsernameSetupScreen.js (CORREGIDO)
 */
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
// 🚨 NO DEBEMOS USAR useNavigation AQUÍ. App.tsx MANEJA LA REDIRECCIÓN.
// import { useNavigation } from '@react-navigation/native'; 
import type { Profile } from '../../types';
import { supabase } from '../services/supabaseClient'; 
import { useAppContext } from '../hooks/useAppContext'; // 🚨 USAMOS EL CONTEXTO GLOBAL
export default function UsernameSetupScreen() {
    // 🚨 Aplicar 'as any' directamente a la desestructuración
    const context = useAppContext() as any;
    const { session, handleLogout, loadUserData, userProfile } = context; 
    
    // Si ya tiene nombre de usuario por alguna razón, se va (FALLBACK)
    if ((userProfile as Profile | null)?.username) {
        // Esto es un FALLBACK por si el App.tsx no lo maneja a tiempo
        return null; 
    }

    const user = (((session as any)?.user) ?? null) as { id: string; email: string | null } | null;
    const [newUsername, setNewUsername] = useState('');
    const [isSettingUsername, setIsSettingUsername] = useState(false);
    
    // ADAPTACIÓN DE LA LÓGICA ANTERIOR (AQUÍ ESTÁ LA CLAVE)
    const handleSetUsername = async () => {
        if (!newUsername.trim()) {
            Alert.alert('Error', 'Ingresa un nombre de usuario');
            return;
        }
        if (!user) {
             Alert.alert('Error', 'No hay usuario para guardar.');
             return;
        }

        setIsSettingUsername(true);
        
        try {
            // Usamos UPSERT (que actualiza si existe y lo crea si no)
            const { error } = await supabase
                .from('profiles')
                .upsert(
                    // userProfile es la variable en el Contexto
                    { id: user.id, username: newUsername.trim(), email: user.email }, 
                    { onConflict: 'id' }
                );

            if (error) {
                if (error.code === '23505') {
                    Alert.alert('Error', 'Nombre de usuario ya en uso');
                } else {
                    Alert.alert('Error', 'Error al guardar');
                }
            } else {
                Alert.alert('Éxito', '¡Nombre guardado! Entrando a la aplicación...');
                
                // 🚨 CLAVE: Forzamos la recarga del perfil. App.tsx lo detectará y navegará.
                await loadUserData(user); 
            }
        } catch(e) {
            console.error('Error:', e);
            Alert.alert('Error', 'Ocurrió un error inesperado.');
        } finally {
            setIsSettingUsername(false);
        }
    };

    // ... (El resto del return es igual, usando newUsername/handleSetUsername)
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Elige tu Nombre de Usuario</Text>
            <Text style={styles.subtitle}>Este será tu nombre público en la aplicación.</Text>

            <TextInput
                style={styles.input}
                placeholder="Tu nombre de usuario único"
                placeholderTextColor="#999"
                value={newUsername} // Usar newUsername
                onChangeText={setNewUsername} // Usar setNewUsername
                autoCapitalize="none"
                maxLength={30}
                editable={!isSettingUsername} // Usar isSettingUsername
            />

            <TouchableOpacity 
                style={styles.button} 
                onPress={handleSetUsername}
                disabled={isSettingUsername || newUsername.trim().length < 3}
            >
                {isSettingUsername ? (
                    <ActivityIndicator color="#FFF" />
                ) : (
                    <Text style={styles.buttonText}>Comenzar a Chatear</Text>
                )}
            </TouchableOpacity>
            
            {/* Opción para cerrar sesión */}
            <TouchableOpacity onPress={handleLogout} style={{marginTop: 20}}>
                <Text style={{color: '#D32F2F', fontWeight: 'bold'}}>Cerrar Sesión</Text>
            </TouchableOpacity>
        </View>
    );
}
const styles = StyleSheet.create({
  // ... (Estilos iguales)
  container: {
    flex: 1,
    padding: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    padding: 15,
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    marginBottom: 20,
    fontSize: 18,
    backgroundColor: '#F9F9F9',
  },
  button: {
    width: '100%',
    backgroundColor: '#075E54', // Color de WhatsApp
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    minHeight: 50,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});