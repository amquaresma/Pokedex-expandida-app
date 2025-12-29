import { useState, useEffect } from 'react';
import { loadFromLocalStorage, saveToLocalStorage, STORAGE_KEYS } from '../utils/utils';

/**
 * Estado padrão da coleção de Pokémon
 */
const DEFAULT_COLLECTION = {
  caught: [],
  seen: [],
  favorites: []
};

/**
 * Hook para gerenciar a coleção de Pokémon do usuário
 * @returns {Object} - Funções e dados da coleção
 */
export function useCollection() {
  const [collection, setCollection] = useState(DEFAULT_COLLECTION);

  // Carregar coleção ao iniciar
  useEffect(() => {
    async function loadCollection() {
      try {
        const savedCollection = await loadFromLocalStorage(STORAGE_KEYS.COLLECTION, DEFAULT_COLLECTION);
        setCollection(savedCollection);
      } catch (error) {
        console.error('Erro ao carregar coleção:', error);
        setCollection(DEFAULT_COLLECTION);
      }
    }
    
    loadCollection();
  }, []);

  /**
   * Salvar coleção no armazenamento local
   * @param {Object} updatedCollection - Coleção atualizada
   */
  const saveCollection = async (updatedCollection) => {
    try {
      await saveToLocalStorage(STORAGE_KEYS.COLLECTION, updatedCollection);
      setCollection(updatedCollection);
    } catch (error) {
      console.error('Erro ao salvar coleção:', error);
    }
  };

  /**
   * Verifica se um Pokémon está na coleção
   * @param {number} pokemonId - ID do Pokémon
   * @param {string} collectionType - Tipo de coleção (caught, seen, favorites)
   * @returns {boolean} - Verdadeiro se o Pokémon estiver na coleção
   */
  const isPokemonInCollection = (pokemonId, collectionType = 'caught') => {
    if (!collection || !collection[collectionType]) {
      return false;
    }
    return collection[collectionType].includes(Number(pokemonId));
  };

  /**
   * Adiciona um Pokémon à coleção
   * @param {number} pokemonId - ID do Pokémon
   * @param {string} collectionType - Tipo de coleção (caught, seen, favorites)
   */
  const addToCollection = async (pokemonId, collectionType = 'caught') => {
    if (!collection[collectionType]) {
      return;
    }

    const numId = Number(pokemonId);

    // Verificar se o Pokémon já está na coleção
    if (collection[collectionType].includes(numId)) {
      return;
    }

    const updatedCollection = {
      ...collection,
      [collectionType]: [...collection[collectionType], numId]
    };

    // Se o Pokémon foi marcado como capturado, também marcar como visto
    if (collectionType === 'caught' && !collection.seen.includes(numId)) {
      updatedCollection.seen = [...updatedCollection.seen, numId];
    }

    await saveCollection(updatedCollection);
  };

  /**
   * Remove um Pokémon da coleção
   * @param {number} pokemonId - ID do Pokémon
   * @param {string} collectionType - Tipo de coleção (caught, seen, favorites)
   */
  const removeFromCollection = async (pokemonId, collectionType = 'caught') => {
    if (!collection[collectionType]) {
      return;
    }

    const numId = Number(pokemonId);

    // Verificar se o Pokémon está na coleção
    if (!collection[collectionType].includes(numId)) {
      return;
    }

    const updatedCollection = {
      ...collection,
      [collectionType]: collection[collectionType].filter(id => id !== numId)
    };

    // Se o Pokémon foi removido de 'caught', também remover de 'favorites'
    if (collectionType === 'caught' && collection.favorites.includes(numId)) {
      updatedCollection.favorites = updatedCollection.favorites.filter(id => id !== numId);
    }

    await saveCollection(updatedCollection);
  };

  /**
   * Alterna a presença de um Pokémon na coleção
   * @param {number} pokemonId - ID do Pokémon
   * @param {string} collectionType - Tipo de coleção (caught, seen, favorites)
   */
  const toggleInCollection = async (pokemonId, collectionType = 'caught') => {
    if (isPokemonInCollection(pokemonId, collectionType)) {
      await removeFromCollection(pokemonId, collectionType);
    } else {
      await addToCollection(pokemonId, collectionType);
    }
  };

  /**
   * Obtém estatísticas da coleção
   * @returns {Object} - Estatísticas da coleção
   */
  const getCollectionStats = () => {
    return {
      caughtCount: collection.caught.length,
      seenCount: collection.seen.length,
      favoritesCount: collection.favorites.length,
      completion: Math.round((collection.caught.length / 898) * 100) // 898 é o número total de Pokémon
    };
  };

  /**
   * Limpa completamente a coleção
   */
  const clearCollection = async () => {
    await saveCollection(DEFAULT_COLLECTION);
  };

  return {
    collection,
    caught: collection.caught,
    seen: collection.seen,
    favorites: collection.favorites,
    isPokemonInCollection,
    addToCollection,
    removeFromCollection,
    toggleInCollection,
    getCollectionStats,
    clearCollection
  };
}