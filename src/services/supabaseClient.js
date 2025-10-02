import { AppState, Platform } from 'react-native';
// Se requiere este polyfill en React Native (si no lo has instalado, hazlo: npm i react-native-url-polyfill)
import 'react-native-url-polyfill/auto'; 
import { createClient, processLock } from '@supabase/supabase-js'; 

// CLAVE: Importamos las variables de entorno de tu archivo .env
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@env'; 

// 🚨 LÓGICA DE ALMACENAMIENTO CONDICIONAL 🚨
// Usamos require condicionalmente para evitar errores de bundling,
// tal como lo hemos venido haciendo, pero ahora en el bloque de auth.
let storage = undefined; 
try {
  // Intentamos cargar AsyncStorage si no estamos en web.
  if (Platform.OS !== 'web') {
    // Nota: El .default es necesario para algunos bundlers
    storage = require('@react-native-async-storage/async-storage').default; 
  }
} catch (e) {
  // Esto manejará el caso donde no se encuentre en tiempo de compilación/SSR
  console.warn("AsyncStorage no pudo ser cargado:", e.message);
}


if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error('Las variables de entorno de Supabase no están definidas en .env. Revisa babel.config.js.');
}


export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    // Usamos el storage que será AsyncStorage o undefined
    storage: storage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    lock: processLock, // Añadido de la documentación
  },
});

// CLAVE: Lógica de refresh de sesión con AppState (solo en móvil)
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}