import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BellRing } from 'lucide-react-native';

const PendingRequestsSection = ({ pendingRequests, handleAcceptRequest, handleRejectRequest }) => {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <BellRing color="#FFF" size={20} />
                <Text style={styles.headerText}>Solicitudes de Amistad Pendientes</Text>
            </View>
            {pendingRequests.map((request) => (
                <View key={request.id} style={styles.requestItem}>
                    <Text style={styles.requestText}>{request.username}</Text>
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.acceptButton} onPress={() => handleAcceptRequest(request.id)}>
                            <Text style={styles.buttonText}>Aceptar</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.rejectButton} onPress={() => handleRejectRequest(request.id)}>
                            <Text style={styles.buttonText}>Rechazar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#10B981', // Un verde fuerte
        marginHorizontal: 16,
        marginVertical: 10,
        borderRadius: 8,
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    headerText: {
        color: 'white',
        marginLeft: 10,
        fontWeight: 'bold',
        fontSize: 16,
    },
    requestItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.3)',
    },
    requestText: {
        color: 'white',
        fontWeight: '500',
        flex: 1,
    },
    buttonContainer: {
        flexDirection: 'row',
    },
    acceptButton: {
        backgroundColor: '#F9FAFB', // Blanco
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
        marginRight: 5,
    },
    rejectButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)', // Blanco semi-transparente
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
    buttonText: {
        color: '#10B981',
        fontWeight: 'bold',
    },
});

export default PendingRequestsSection;