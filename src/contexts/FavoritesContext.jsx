import React, { createContext, useContext, useState, useEffect } from 'react';
import { demoRepository } from '../repositories/demoRepository';
import toast from 'react-hot-toast';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    setFavorites(demoRepository.getFavorites());
  }, []);

  const toggleFavorite = (cropId, cropTitle = 'Produce') => {
    const updated = demoRepository.toggleFavorite(cropId);
    setFavorites([...updated]);
    const isNowFav = updated.includes(cropId);
    if (isNowFav) {
      toast.success(`Added ${cropTitle} to saved favorites!`);
    } else {
      toast.info(`Removed ${cropTitle} from saved favorites.`);
    }
  };

  const isFavorite = (cropId) => favorites.includes(cropId);

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        toggleFavorite,
        isFavorite,
        count: favorites.length
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
