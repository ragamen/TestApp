/**
 * @file ChatListScreen.js
 * @description Muestra la lista de amigos/chats y las solicitudes pendientes. 
 * Obtiene todos los datos relevantes del useAppContext, adaptando el diseño existente.
 */
import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native'; 
import { LogOut, UserPlus, BellRing } from 'lucide-react-native'; 
// 🚨 Asegura que estas rutas sean correctas
import { useAppContext } from '../hooks/useAppContext'; // CLAVE: Usamos el hook
import Avatar from '../components/Avatar'; 
import PendingRequestsSection from '../components/PendingRequestsSection'; 

// El componente ya no recibe props de datos, solo la prop 'navigation' si la usas
const ChatListScreen = () => {
    
    const navigation = useNavigation();

    // 🚨 1. CONSUMO DEL CONTEXTO: Reemplazamos todos los props de datos
    const {
        userProfile, 
        friendsList, // Reemplaza 'amigos'
        pendingRequests,
        loadingProfile,
        handleLogout, 
        handleAcceptRequest,
        handleRejectRequest,
        onlineUsers // Usamos la lista de onlineUsers del Contexto
    } = useAppContext(); 

    // --- Validación de Estado de Carga ---
    if (loadingProfile || !userProfile) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#075E54" />
                <Text style={styles.loadingText}>Cargando perfil y amigos...</Text>
            </View>
        );
    }

    // ------------------------------------------------------------------
    // 1. Manejadores de Interacción
    // ------------------------------------------------------------------
    
    // Función para navegar a un chat
    const handleSelectChat = (amigo) => {
        // Asumiendo que existe una ruta 'ChatDetail'
        navigation.navigate('ChatDetail', { 
            chatId: amigo.chat_id, 
            partnerId: amigo.id,
            partnerUsername: amigo.username 
        }); 
    };

    // Función para manejar el cierre de sesión (usando la función del contexto)
    const handleAppLogout = () => {
        Alert.alert(
            "Cerrar Sesión",
            "¿Estás seguro de que quieres cerrar tu sesión?",
            [
                { text: "Cancelar", style: "cancel" },
                { text: "Sí, Cerrar", onPress: handleLogout } // Llama a la función del Contexto
            ]
        );
    };

    // Función para navegar a la pantalla de añadir amigo (debes crearla)
    const handleAddFriend = () => {
        // Asumiendo que existe una pantalla 'AddFriendModal' o 'AddFriendScreen'
        navigation.navigate('AddFriendScreen'); 
    };

    // ------------------------------------------------------------------
    // 2. Componente de Fila para cada Chat
    // ------------------------------------------------------------------

    const ChatRow = ({ item }) => {
        // La lista 'friendsList' ya incluye 'isOnline' gracias a la lógica en AppContext.js
        const isFriendOnline = item.isOnline; 

        return (
            <TouchableOpacity style={styles.chatRow} onPress={() => handleSelectChat(item)}>
                <Avatar username={item.username} avatarUrl={item.avatar_url} size="md" />
                <View style={styles.chatInfo}>
                    <Text style={styles.chatUsername} numberOfLines={1}>{item.username}</Text>
                    <Text style={styles.lastMessage} numberOfLines={1}>
                        {isFriendOnline ? '🟢 En línea' : '⚫ Desconectado'}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };
        
    // ------------------------------------------------------------------
    // 3. Renderizado Principal (Adaptado)
    // ------------------------------------------------------------------

    return (
        <View style={styles.container}>
            
            {/* El Header con Logout y AddFriend es mejor gestionarlo con 'options' en AppTabs.js, 
                pero si insistes en el diseño personalizado, lo dejamos aquí, 
                pero eliminamos 'onLogout' y 'handleAddFriend' de los props de fuera. */}
            <View style={styles.header}>
                {/* Perfil de Usuario y Logout */}
                <View style={styles.profileContainer}>
                    {/* Se asume que Avatar es un componente funcional */}
                    <Avatar username={userProfile.username} avatarUrl={userProfile.avatar_url} size="lg" />
                    <Text style={styles.profileUsername}>{userProfile.username}</Text>
                    <TouchableOpacity onPress={handleAppLogout} style={styles.logoutButton}>
                        <LogOut color="red" size={20} />
                    </TouchableOpacity>
                </View>

                {/* Botón Agregar Amigo */}
                <TouchableOpacity onPress={handleAddFriend} style={styles.addFriendButton}>
                    <UserPlus color="#3B82F6" size={24} />
                </TouchableOpacity>
            </View>

            {/* 4.2. Solicitudes Pendientes */}
            {pendingRequests && pendingRequests.length > 0 && (
                <PendingRequestsSection 
                    pendingRequests={pendingRequests}
                    handleAcceptRequest={handleAcceptRequest}
                    handleRejectRequest={handleRejectRequest}
                    // Necesitas crear el componente PendingRequestsSection
                />
            )}
            
            {/* 4.3. Lista de Chats (Amigos) */}
            <FlatList
                data={friendsList} // 🚨 Usamos friendsList del contexto
                renderItem={ChatRow}
                keyExtractor={(item) => item.id.toString()}
                style={styles.list}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                ListEmptyComponent={<Text style={styles.emptyText}>Aún no tienes amigos. ¡Agrega uno!</Text>}
            />
            
        </View>
    );
};

// ... (El StyleSheet permanece sin cambios)
const styles = StyleSheet.create({
    // ... (Mantén todos los estilos que proporcionaste)
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6', // Un gris claro para el fondo
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        paddingTop: 0, 
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    // ... (Resto de estilos)
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 10,
        color: '#075E54',
    },
});

export default ChatListScreen;