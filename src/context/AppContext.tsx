// src/context/AppContext.tsx
import React, { createContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../services/supabaseClient';
import { initializeSocket } from '../services/socketService';
import { Alert } from 'react-native';
import { Socket } from 'socket.io-client';
import { Session, User } from '@supabase/supabase-js'; // Importar tipos de Supabase

// Definir UserProfile (basado en datos de la tabla profiles)
interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar_url?: string;
}

// Definir Friend
interface Friend {
  id: string;
  username: string;
  avatar_url?: string;
  chat_id: string;
  relation_id: string;
  isOnline: boolean;
}

// Definir PendingRequest
interface PendingRequest {
  id: string;
  user_id: string;
  friend_email: string;
  friend_username: string;
  status: string;
  senderProfile: UserProfile;
}

export interface AppContextValue {
  session: Session | null; // Usar el tipo de Supabase
  userProfile: UserProfile | null;
  loadingProfile: boolean;
  friendsList: Friend[];
  pendingRequests: PendingRequest[];
  onlineUsers: Record<string, boolean>;
  isLoadingInitial: boolean;
  handleLogout: () => Promise<void>;
  loadUserData: (user: User | null, session: Session | null) => Promise<void>;
  socket: Socket | null;
}

export const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null); // Usar tipo de Supabase
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(false);
  const [friendsList, setFriendsList] = useState<Friend[]>([]);
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Record<string, boolean>>({});
  const [isLoadingInitial, setIsLoadingInitial] = useState<boolean>(true);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) loadUserData(session.user, session);
      setIsLoadingInitial(false);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) loadUserData(session.user, session);
    });
  }, []);

  const loadUserData = async (user: User | null, session: Session | null) => {
    if (!user?.id) return;

    setLoadingProfile(true);
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      setUserProfile(profile);

      if (session?.access_token) {
        socketRef.current = initializeSocket(session);
        if (socketRef.current) {
          socketRef.current.on('friendStatusUpdate', (data: { userId: string; isOnline: boolean }) => {
            setOnlineUsers((prev) => ({ ...prev, [data.userId]: data.isOnline }));
          });
          socketRef.current.on('initialOnlineFriends', (friendStatuses: Record<string, boolean>) => {
            setOnlineUsers((prev) => ({ ...prev, ...friendStatuses }));
          });
        }
      }

      if (profile) {
        fetchPendingRequests(profile.email);
        fetchAcceptedFriends(profile.id, profile.email);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleLogout = async (): Promise<void> => {
    await supabase.auth.signOut();
    setSession(null);
    setUserProfile(null);
    setFriendsList([]);
    setPendingRequests([]);
    setOnlineUsers({});
    if (socketRef.current) socketRef.current.disconnect();
  };

  const fetchPendingRequests = useCallback(async (email: string): Promise<void> => {
    try {
      const { data, error } = await supabase
        .from('friends')
        .select(`
          id,
          user_id,
          friend_email,
          friend_username,
          status,
          profiles:user_id (id, username, avatar_url, email)
        `)
        .or(`friend_email.eq.${email}, friend_email_received.eq.${email}`)
        .eq('status', 'pending');
      if (error) throw error;
      const enrichedData = (data || []).map((req: any) => ({
        ...req,
        senderProfile: req.profiles as UserProfile,
      }));
      setPendingRequests(enrichedData as PendingRequest[]);
    } catch (err) {
      console.error('fetchPendingRequests error:', err);
      setPendingRequests([]);
    }
  }, []);

  const fetchAcceptedFriends = useCallback(async (userId: string, userEmail: string): Promise<void> => {
    try {
      const { data: friendsRaw, error } = await supabase
        .from('friends')
        .select(`
          id,
          user_id,
          friend_email,
          user_username,
          friend_username,
          status,
          chat_id,
          friend_email_received
        `)
        .or(`user_id.eq.${userId}, friend_email_received.eq.${userEmail}`)
        .eq('status', 'accepted');
      if (error) throw error;
      const mappedFriends = await Promise.all(
        (friendsRaw || []).map(async (f: any) => {
          const friendEmail = f.user_id === userId ? f.friend_email : f.friend_email_received;
          const { data: profile } = await supabase
            .from('profiles')
            .select('id, username, avatar_url')
            .eq('email', friendEmail)
            .single();
          if (!profile || profile.id === userId) return null;
          return {
            id: profile.id,
            username: profile.username,
            avatar_url: profile.avatar_url,
            chat_id: f.chat_id,
            relation_id: f.id,
            isOnline: !!onlineUsers[profile.id],
          } as Friend;
        })
      );
      setFriendsList(mappedFriends.filter((f): f is Friend => f !== null));
    } catch (err) {
      console.error('fetchAcceptedFriends error:', err);
      setFriendsList([]);
    }
  }, [onlineUsers]);

  const value: AppContextValue = {
    session,
    userProfile,
    loadingProfile,
    friendsList,
    pendingRequests,
    onlineUsers,
    isLoadingInitial,
    handleLogout,
    loadUserData,
    socket: socketRef.current,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextValue => {
  const context = React.useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};