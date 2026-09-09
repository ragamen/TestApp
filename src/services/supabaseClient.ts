// src/services/supabaseClient.ts
import { AppState, Platform } from 'react-native';
// Se requiere este polyfill en React Native (si no lo has instalado, hazlo: npm i react-native-url-polyfill)
import 'react-native-url-polyfill/auto';
import { createClient, SupabaseClient, processLock } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// CLAVE: Importamos las variables de entorno de tu archivo .env
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@env';

// Definir el tipo para las opciones de autenticación
interface AuthOptions {
  storage: typeof AsyncStorage | undefined;
  autoRefreshToken: boolean;
  persistSession: boolean;
  detectSessionInUrl: boolean;
  lock: typeof processLock;
}

// 🚨 LÓGICA DE ALMACENAMIENTO CONDICIONAL 🚨
let storage: typeof AsyncStorage | undefined = undefined;
try {
  // Intentamos cargar AsyncStorage si no estamos en web.
  if (Platform.OS !== 'web') {
    // Nota: El .default es necesario para algunos bundlers
    storage = require('@react-native-async-storage/async-storage').default;
  }
} catch (e: any) {
  // Esto manejará el caso donde no se encuentre en tiempo de compilación/SSR
  console.warn('AsyncStorage no pudo ser cargado:', e.message);
}

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error('Las variables de entorno de Supabase no están definidas en .env. Revisa babel.config.js.');
}

// Crear y exportar el cliente Supabase
export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    lock: processLock,
  } as AuthOptions, // Forzar tipo para compatibilidad
});

// CLAVE: Lógica de refresh de sesión con AppState (solo en móvil)
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state: string) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}

// Exportación predeterminada para compatibilidad con CommonJS
export default supabase;