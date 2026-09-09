// src/hooks/useAppContext.ts
import { useContext } from 'react';
import { AppContext, AppContextValue } from '../context/AppContext';

export const useAppContext = (): AppContextValue => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext debe ser usado dentro de un AppProvider');
  }
  return context;
};