import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient'; 
import { Session, User } from '@supabase/supabase-js'; 
import { FriendOrRequest } from '../context/SessionContext';
// Define el tipo de tu perfil (ajusta según tu tabla 'profiles')
interface UserProfile {
  id: string;
  email: string;
  username: string | null;
}

export const useSession = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 🚀 PROPIEDADES Y FUNCIONES FALTANTES
  // Estas serán sustituidas más tarde con tu lógica de Supabase (tablas 'friends'/'requests')
   // Debe implementarse la lógica de fetch
  const amigos: FriendOrRequest[] = []; 
  const pendingRequests: FriendOrRequest[] = []; 
  const handleAcceptRequest = (userId: string) => { 
      console.log(`Accepting request for user: ${userId}`);
      // Lógica de Supabase: actualizar tabla de requests o friends
  };
  
  const handleRejectRequest = (userId: string) => { 
      console.log(`Rejecting request for user: ${userId}`);
      // Lógica de Supabase: eliminar de tabla de requests
  };
  
  const onLogout = async () => {
      setIsLoading(true);
      const { error } = await supabase.auth.signOut();
      if (error) {
          console.error("Logout Error:", error);
      }
      setSession(null);
      setUserProfile(null);
      setIsLoading(false);
  };
  // ------------------------------------

  // 1. Obtiene la sesión y se suscribe a los cambios (Login/Logout)
  useEffect(() => {
    // Escucha el evento de autenticación de Supabase
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        setSession(newSession);
        // Si hay una sesión, cargamos el perfil
        if (newSession?.user) {
          fetchProfile(newSession.user);
        } else {
          setUserProfile(null);
          setIsLoading(false);
        }
      }
    );

    // Intenta obtener la sesión inicial
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
        setSession(initialSession);
        if (initialSession?.user) {
            fetchProfile(initialSession.user);
        } else {
            setIsLoading(false);
        }
    });

    // Limpieza al desmontar
    return () => {
        authListener.subscription.unsubscribe();
    };
  }, []);

  // 2. Carga el perfil del usuario autenticado
  const fetchProfile = async (user: User) => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select(`id, email, username`)
      .eq('id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error al cargar perfil:', error);
      setUserProfile({ id: user.id, email: user.email || '', username: null });
    } else if (data) {
      setUserProfile(data as UserProfile);
    } else {
      // Si no hay datos (registro nuevo), forzamos el setup
      setUserProfile({ id: user.id, email: user.email || '', username: null });
    }
    
    setIsLoading(false);
  };
  
  // Función para actualizar el perfil desde otras pantallas (ej. UsernameSetupScreen)
  const updateProfile = (profile: UserProfile) => {
    setUserProfile(profile);
  };

  // 3. 🚀 DEVOLVER TODO EL OBJETO REQUERIDO POR SessionContextType
  return { 
    session, 
    userProfile, 
    isLoading, 
    updateProfile,
    // 🚨 PROPIEDADES/FUNCIONES FALTANTES AÑADIDAS:
    amigos,
    pendingRequests,
    handleAcceptRequest,
    handleRejectRequest,
    onLogout,
  };
};