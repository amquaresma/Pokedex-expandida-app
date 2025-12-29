import AsyncStorage from '@react-native-async-storage/async-storage';

// Chaves para armazenamento local
export const STORAGE_KEYS = {
  TEAMS: 'pokedex_teams',
  COLLECTION: 'pokedex_collection',
  RECENT: 'pokedex_recent_pokemon',
  QUIZ_RESULTS: 'pokedex_quiz_results',
  USER_PROFILE: 'pokedex_user_profile',
};

/**
 * Salvar dados no armazenamento local
 * @param {string} key - Chave para armazenar os dados
 * @param {any} data - Dados a serem armazenados
 */
export const saveToLocalStorage = async (key, data) => {
  try {
    const jsonValue = JSON.stringify(data);
    await AsyncStorage.setItem(key, jsonValue);
    return true;
  } catch (error) {
    console.error(`Erro ao salvar dados para ${key}:`, error);
    return false;
  }
};

/**
 * Carregar dados do armazenamento local
 * @param {string} key - Chave dos dados a serem carregados
 * @param {any} defaultValue - Valor padrão caso não haja dados
 * @returns {any} - Dados carregados ou valor padrão
 */
export const loadFromLocalStorage = async (key, defaultValue = null) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue !== null ? JSON.parse(jsonValue) : defaultValue;
  } catch (error) {
    console.error(`Erro ao carregar dados de ${key}:`, error);
    return defaultValue;
  }
};

/**
 * Remover dados do armazenamento local
 * @param {string} key - Chave dos dados a serem removidos
 */
export const removeFromLocalStorage = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Erro ao remover dados de ${key}:`, error);
    return false;
  }
};

/**
 * Obter cor em hexadecimal para um tipo de Pokémon
 * @param {string} type - Nome do tipo
 * @returns {string} - Código de cor em hexadecimal
 */
export const getTypeColor = (type) => {
  const typeColors = {
    normal: '#A8A878',
    fire: '#F08030',
    water: '#6890F0',
    electric: '#F8D030',
    grass: '#78C850',
    ice: '#98D8D8',
    fighting: '#C03028',
    poison: '#A040A0',
    ground: '#E0C068',
    flying: '#A890F0',
    psychic: '#F85888',
    bug: '#A8B820',
    rock: '#B8A038',
    ghost: '#705898',
    dragon: '#7038F8',
    dark: '#705848',
    steel: '#B8B8D0',
    fairy: '#EE99AC'
  };
  
  return typeColors[type.toLowerCase()] || '#777777';
};

/**
 * Formatar nome de Pokémon com primeira letra maiúscula
 * @param {string} name - Nome do Pokémon
 * @returns {string} - Nome formatado
 */
export const formatName = (name) => {
  if (!name) return '';
  return name.charAt(0).toUpperCase() + name.slice(1);
};

/**
 * Formatar ID de Pokémon com zeros à esquerda (#001, #025, etc.)
 * @param {number} id - ID do Pokémon
 * @returns {string} - ID formatado
 */
export const formatId = (id) => {
  return `#${String(id).padStart(3, '0')}`;
};

/**
 * Criar um novo ID único
 * @returns {string} - ID único
 */
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
};