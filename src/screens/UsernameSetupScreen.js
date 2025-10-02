/**
 * @file src/screens/UsernameSetupScreen.js (FINAL)
 * @description Pantalla para que el usuario autenticado elija y guarde su nombre de usuario.
 */
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
// Asegúrate de que este archivo no tiene la importación 'type { Profile }'
// ya que es un archivo .js.

import { supabase } from '../services/supabaseClient'; 
import { useAppContext } from '../hooks/useAppContext'; 
//const { loadUserData } = useAppContext();
export default function UsernameSetupScreen() {
    // 🚨 Extraemos la sesión, logout, y LAS CLAVES: loadUserData y userProfile
    const { session, handleLogout, loadUserData, userProfile } = useAppContext(); 
    
    // Si ya tiene nombre de usuario por alguna razón, se va (FALLBACK)
    // Esto es CLAVE para que no se quede en la pantalla si App.tsx aún no navega.
    if (userProfile && userProfile.username) {
        return null; 
    }

    const user = session?.user; 
    const [newUsername, setNewUsername] = useState('');
    const [isSettingUsername, setIsSettingUsername] = useState(false);

    // Lógica que se ejecuta al presionar "Comenzar"
    const handleSetUsername = async () => {
        if (!newUsername.trim() || !user) {
            Alert.alert('Error', 'Ingresa un nombre de usuario y asegúrate de estar logueado.');
            return;
        }

        setIsSettingUsername(true);
        
        try {
            // 1. Guardar/Actualizar el perfil en Supabase
            const { error } = await supabase
                .from('profiles')
                .upsert(
                    { id: user.id, username: newUsername.trim(), email: user.email }, 
                    { onConflict: 'id' }
                );

            if (error) {
                if (error.code === '23505') {
                    Alert.alert('Error', 'Nombre de usuario ya en uso');
                } else {
                    Alert.alert('Error', 'Error al guardar.');
                }
            } else {
                Alert.alert('Éxito', '¡Nombre guardado! Entrando a la aplicación...');
                
                // 🚨 CORRECCIÓN CLAVE: Forzar la recarga del perfil.
                // Esto actualiza el 'userProfile' global, lo que hará que App.tsx redirija.
                await loadUserData(user); 
            }
        } catch(e) {
            console.error('Error en handleSetUsername:', e);
            Alert.alert('Error', 'Ocurrió un error inesperado.');
        } finally {
            // Se apaga el loading del botón (si todo salió bien en Supabase)
            // Nota: El loading global (en AppContext) se apagará cuando loadUserData termine.
            setIsSettingUsername(false); 
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Elige tu Nombre de Usuario</Text>
            <Text style={styles.subtitle}>Este será tu nombre público en la aplicación.</Text>

            <TextInput
                style={styles.input}
                placeholder="Tu nombre de usuario único"
                placeholderTextColor="#999"
                value={newUsername} 
                onChangeText={setNewUsername} 
                autoCapitalize="none"
                maxLength={30}
                editable={!isSettingUsername} 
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
            
            <TouchableOpacity onPress={handleLogout} style={{marginTop: 20}}>
                <Text style={{color: '#D32F2F', fontWeight: 'bold'}}>Cerrar Sesión</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    // ... (Usa los estilos que tenías)
    container: { flex: 1, padding: 30, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10, color: '#333' },
    subtitle: { fontSize: 16, color: '#666', marginBottom: 40, textAlign: 'center' },
    input: { width: '100%', padding: 15, borderWidth: 1, borderColor: '#CCC', borderRadius: 8, marginBottom: 20, fontSize: 18, backgroundColor: '#F9F9F9' },
    button: { width: '100%', backgroundColor: '#075E54', padding: 15, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginTop: 10, minHeight: 50 },
    buttonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});