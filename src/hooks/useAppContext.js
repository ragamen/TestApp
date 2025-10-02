/**
 * @file useAppContext.js
 * @description Hook personalizado para acceder de forma sencilla al estado global 
 * y las funciones proporcionadas por AppProvider.
 */
import { useContext } from 'react';
import { AppContext } from '../context/AppContext'; 

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext debe ser usado dentro de un AppProvider');
    }
    return context;
};