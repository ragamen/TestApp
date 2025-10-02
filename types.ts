// src/types.ts

export interface Profile {
  id: string; // El UID de Supabase
  username: string | null; // Puede ser string o null (si no se ha configurado)
  email: string;
  avatar_url: string | null;
  // Puedes agregar más campos si los tienes
}

// Interfaz para el Contexto
export interface AppContextType {
  session: any | null; // Usamos 'any' si no queremos definir todo el tipo Session de Supabase
  user: any | null;
  userProfile: Profile | null; // Puede ser el perfil o null
  friendsList: any[];
  pendingRequests: any[];
  isLoadingInitial: boolean;
  loadingProfile: boolean;
  socketStatus: string;
  socket: any;
  onlineUsers: { [key: string]: boolean };
  handleLogout: () => Promise<void>;
  loadUserData: (user: any) => Promise<void>; // Adaptar 'user'
  handleAcceptRequest: (requestId: number, friendData: any) => Promise<void>;
  handleRejectRequest: (requestId: number) => Promise<void>;
}