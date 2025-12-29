import { loadFromLocalStorage, saveToLocalStorage, STORAGE_KEYS, generateId } from './utils';

/**
 * Obter todos os times salvos
 * @returns {Array} - Lista de times salvos
 */
export const getTeams = async () => {
  try {
    const teams = await loadFromLocalStorage(STORAGE_KEYS.TEAMS, []);
    // Garantir que sempre retorne um array
    return Array.isArray(teams) ? teams : [];
  } catch (error) {
    console.error('Erro ao carregar times:', error);
    return []; // Retornar array vazio em caso de erro
  }
};

/**
 * Obter um time específico por ID
 * @param {string} teamId - ID do time a ser obtido
 * @returns {Object|null} - Time encontrado ou null
 */
export const getTeam = async (teamId) => {
  const teams = await getTeams();
  return teams.find(team => team.id === teamId) || null;
};

/**
 * Criar um novo time
 * @param {string} name - Nome do time
 * @param {Array} pokemon - Lista de Pokémon no time
 * @returns {Object} - Time criado
 */
export const createTeam = async (name, pokemon = []) => {
  const teams = await getTeams();
  
  // Validar número máximo de Pokémon (6)
  const validPokemon = pokemon.slice(0, 6);
  
  const newTeam = {
    id: generateId(),
    name,
    pokemon: validPokemon,
    createdAt: new Date().toISOString()
  };
  
  const updatedTeams = [...teams, newTeam];
  await saveToLocalStorage(STORAGE_KEYS.TEAMS, updatedTeams);
  
  return newTeam;
};

/**
 * Atualizar um time existente
 * @param {string} teamId - ID do time a ser atualizado
 * @param {string} name - Novo nome do time
 * @param {Array} pokemon - Nova lista de Pokémon
 * @returns {Object|null} - Time atualizado ou null se não encontrado
 */
export const updateTeam = async (teamId, name, pokemon = []) => {
  const teams = await getTeams();
  const teamIndex = teams.findIndex(team => team.id === teamId);
  
  if (teamIndex === -1) {
    return null;
  }
  
  // Validar número máximo de Pokémon (6)
  const validPokemon = pokemon.slice(0, 6);
  
  const updatedTeam = {
    ...teams[teamIndex],
    name,
    pokemon: validPokemon,
  };
  
  const updatedTeams = [
    ...teams.slice(0, teamIndex),
    updatedTeam,
    ...teams.slice(teamIndex + 1)
  ];
  
  await saveToLocalStorage(STORAGE_KEYS.TEAMS, updatedTeams);
  
  return updatedTeam;
};

/**
 * Excluir um time por ID
 * @param {string} teamId - ID do time a ser excluído
 * @returns {boolean} - Indica se a operação foi bem-sucedida
 */
export const deleteTeam = async (teamId) => {
  const teams = await getTeams();
  const updatedTeams = teams.filter(team => team.id !== teamId);
  
  if (updatedTeams.length === teams.length) {
    return false; // Nenhum time foi removido
  }
  
  await saveToLocalStorage(STORAGE_KEYS.TEAMS, updatedTeams);
  return true;
};

/**
 * Adicionar um Pokémon a um time existente
 * @param {string} teamId - ID do time
 * @param {Object} pokemon - Pokémon a ser adicionado
 * @returns {Object|null} - Time atualizado ou null se não encontrado/cheio
 */
export const addPokemonToTeam = async (teamId, pokemon) => {
  const team = await getTeam(teamId);
  
  if (!team) {
    return null;
  }
  
  // Verificar se o time já está cheio
  if (team.pokemon.length >= 6) {
    return null;
  }
  
  // Verificar se o Pokémon já está no time
  if (team.pokemon.some(p => p.id === pokemon.id)) {
    return team;
  }
  
  return updateTeam(teamId, team.name, [...team.pokemon, pokemon]);
};

/**
 * Remover um Pokémon de um time existente
 * @param {string} teamId - ID do time
 * @param {number} pokemonId - ID do Pokémon a ser removido
 * @returns {Object|null} - Time atualizado ou null se não encontrado
 */
export const removePokemonFromTeam = async (teamId, pokemonId) => {
  const team = await getTeam(teamId);
  
  if (!team) {
    return null;
  }
  
  const updatedPokemon = team.pokemon.filter(p => p.id !== pokemonId);
  
  return updateTeam(teamId, team.name, updatedPokemon);
};

/**
 * Salvar um time
 * @param {Object} team - Time a ser salvo
 * @returns {boolean} - Indica se a operação foi bem-sucedida
 */
export const saveTeam = async (team) => {
  try {
    if (!team || !team.id) {
      return false;
    }
    
    const teams = await getTeams();
    const teamIndex = teams.findIndex(t => t.id === team.id);
    
    let updatedTeams;
    
    if (teamIndex >= 0) {
      // Atualizar time existente
      updatedTeams = [
        ...teams.slice(0, teamIndex),
        team,
        ...teams.slice(teamIndex + 1)
      ];
    } else {
      // Adicionar novo time
      updatedTeams = [...teams, team];
    }
    
    await saveToLocalStorage(STORAGE_KEYS.TEAMS, updatedTeams);
    return true;
  } catch (error) {
    console.error('Erro ao salvar time:', error);
    return false;
  }
};

/**
 * Calcular estatísticas gerais de um time
 * @param {Array} pokemon - Lista de Pokémon no time
 * @returns {Object} - Estatísticas calculadas do time
 */
export const calculateTeamStats = (pokemon) => {
  if (!pokemon || pokemon.length === 0) {
    return {
      attack: 0,
      defense: 0,
      specialAttack: 0,
      specialDefense: 0,
      speed: 0,
      hp: 0,
      total: 0,
      typeCount: {}
    };
  }

  let stats = {
    attack: 0,
    defense: 0,
    specialAttack: 0,
    specialDefense: 0,
    speed: 0,
    hp: 0,
    total: 0
  };
  
  // Contagem de tipos
  let typeCount = {};
  
  pokemon.forEach(p => {
    if (!p || !p.stats) return;
    
    stats.attack += p.stats.attack || 0;
    stats.defense += p.stats.defense || 0;
    stats.specialAttack += p.stats.specialAttack || 0;
    stats.specialDefense += p.stats.specialDefense || 0;
    stats.speed += p.stats.speed || 0;
    stats.hp += p.stats.hp || 0;
    
    // Contar tipos
    p.types.forEach(type => {
      typeCount[type] = (typeCount[type] || 0) + 1;
    });
  });
  
  // Calcular média das estatísticas
  const count = pokemon.length;
  if (count > 0) {
    stats.attack = Math.round(stats.attack / count);
    stats.defense = Math.round(stats.defense / count);
    stats.specialAttack = Math.round(stats.specialAttack / count);
    stats.specialDefense = Math.round(stats.specialDefense / count);
    stats.speed = Math.round(stats.speed / count);
    stats.hp = Math.round(stats.hp / count);
  }
  
  // Pontuação total
  stats.total = stats.attack + stats.defense + stats.specialAttack + 
                stats.specialDefense + stats.speed + stats.hp;
  
  return {
    ...stats,
    typeCount
  };
};

/**
 * Analisar fraquezas e resistências de um time
 * @param {Array} pokemon - Lista de Pokémon no time
 * @returns {Object} - Análise de fraquezas e resistências
 */
export const analyzeTeamWeaknesses = (pokemon) => {
  if (!pokemon || pokemon.length === 0) {
    return { weaknesses: {}, resistances: {} };
  }
  
  // Tabela de efetividade de tipos (simplificada)
  const typeEffectiveness = {
    normal: { weaknesses: ['fighting'], resistances: [], immunities: ['ghost'] },
    fire: { weaknesses: ['water', 'ground', 'rock'], resistances: ['fire', 'grass', 'ice', 'bug', 'steel', 'fairy'], immunities: [] },
    water: { weaknesses: ['electric', 'grass'], resistances: ['fire', 'water', 'ice', 'steel'], immunities: [] },
    electric: { weaknesses: ['ground'], resistances: ['electric', 'flying', 'steel'], immunities: [] },
    grass: { weaknesses: ['fire', 'ice', 'poison', 'flying', 'bug'], resistances: ['water', 'electric', 'grass', 'ground'], immunities: [] },
    ice: { weaknesses: ['fire', 'fighting', 'rock', 'steel'], resistances: ['ice'], immunities: [] },
    fighting: { weaknesses: ['flying', 'psychic', 'fairy'], resistances: ['bug', 'rock', 'dark'], immunities: [] },
    poison: { weaknesses: ['ground', 'psychic'], resistances: ['grass', 'fighting', 'poison', 'bug', 'fairy'], immunities: [] },
    ground: { weaknesses: ['water', 'grass', 'ice'], resistances: ['poison', 'rock'], immunities: ['electric'] },
    flying: { weaknesses: ['electric', 'ice', 'rock'], resistances: ['grass', 'fighting', 'bug'], immunities: ['ground'] },
    psychic: { weaknesses: ['bug', 'ghost', 'dark'], resistances: ['fighting', 'psychic'], immunities: [] },
    bug: { weaknesses: ['fire', 'flying', 'rock'], resistances: ['grass', 'fighting', 'ground'], immunities: [] },
    rock: { weaknesses: ['water', 'grass', 'fighting', 'ground', 'steel'], resistances: ['normal', 'fire', 'poison', 'flying'], immunities: [] },
    ghost: { weaknesses: ['ghost', 'dark'], resistances: ['poison', 'bug'], immunities: ['normal', 'fighting'] },
    dragon: { weaknesses: ['ice', 'dragon', 'fairy'], resistances: ['fire', 'water', 'electric', 'grass'], immunities: [] },
    dark: { weaknesses: ['fighting', 'bug', 'fairy'], resistances: ['ghost', 'dark'], immunities: ['psychic'] },
    steel: { weaknesses: ['fire', 'fighting', 'ground'], resistances: ['normal', 'grass', 'ice', 'flying', 'psychic', 'bug', 'rock', 'dragon', 'steel', 'fairy'], immunities: ['poison'] },
    fairy: { weaknesses: ['poison', 'steel'], resistances: ['fighting', 'bug', 'dark'], immunities: ['dragon'] }
  };
  
  // Contabilizar fraquezas e resistências
  let weaknessCount = {};
  let resistanceCount = {};
  
  pokemon.forEach(p => {
    if (!p || !p.types || p.types.length === 0) return;
    
    const primaryType = p.types[0].toLowerCase();
    const secondaryType = p.types[1] ? p.types[1].toLowerCase() : null;
    
    // Processar tipo primário
    if (typeEffectiveness[primaryType]) {
      // Fraquezas
      typeEffectiveness[primaryType].weaknesses.forEach(type => {
        weaknessCount[type] = (weaknessCount[type] || 0) + 1;
      });
      
      // Resistências
      typeEffectiveness[primaryType].resistances.forEach(type => {
        resistanceCount[type] = (resistanceCount[type] || 0) + 1;
      });
      
      // Imunidades
      typeEffectiveness[primaryType].immunities.forEach(type => {
        resistanceCount[type] = (resistanceCount[type] || 0) + 2; // Contar imunidades como resistências fortes
      });
    }
    
    // Processar tipo secundário, se existir
    if (secondaryType && typeEffectiveness[secondaryType]) {
      // Fraquezas
      typeEffectiveness[secondaryType].weaknesses.forEach(type => {
        if (!typeEffectiveness[primaryType].immunities.includes(type)) {
          weaknessCount[type] = (weaknessCount[type] || 0) + 1;
        }
      });
      
      // Resistências
      typeEffectiveness[secondaryType].resistances.forEach(type => {
        if (!typeEffectiveness[primaryType].weaknesses.includes(type)) {
          resistanceCount[type] = (resistanceCount[type] || 0) + 1;
        }
      });
      
      // Imunidades
      typeEffectiveness[secondaryType].immunities.forEach(type => {
        resistanceCount[type] = (resistanceCount[type] || 0) + 2; // Contar imunidades como resistências fortes
      });
    }
  });
  
  return {
    weaknesses: weaknessCount,
    resistances: resistanceCount
  };
};