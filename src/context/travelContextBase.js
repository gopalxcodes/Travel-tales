import { createContext, useContext } from 'react';

export const TravelContext = createContext(null);

export function useTravel() {
  const context = useContext(TravelContext);
  if (!context) {
    throw new Error('useTravel must be used within a TravelProvider');
  }
  return context;
}
