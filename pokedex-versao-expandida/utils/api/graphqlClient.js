/**
 * Cliente simples para executar consultas GraphQL
 * @param {string} query - Consulta GraphQL
 * @param {Object} variables - Variáveis para a consulta
 * @returns {Promise<any>} - Resultado da consulta
 */
async function executeQuery(query, variables = {}) {
  try {
    const response = await fetch('https://beta.pokeapi.co/graphql/v1beta', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables
      }),
    });

    const result = await response.json();
    
    if (result.errors) {
      console.error('Erros GraphQL:', result.errors);
      throw new Error(result.errors[0].message);
    }
    
    return result.data;
  } catch (error) {
    console.error('Erro na execução da consulta GraphQL:', error);
    throw error;
  }
}

/**
 * Obter detalhes de um Pokémon por ID ou nome
 * @param {number|string} idOrName - ID ou nome do Pokémon
 * @returns {Promise<Object>} - Dados do Pokémon
 */
export async function getPokemon(idOrName) {
  const isNumber = !isNaN(Number(idOrName));
  
  const query = `
    query getPokemon($id: Int, $name: String) {
      pokemon: pokemon_v2_pokemon(where: {${isNumber ? "id: {_eq: $id}" : "name: {_eq: $name}"}}, limit: 1) {
        id
        name
        height
        weight
        types: pokemon_v2_pokemontypes {
          type: pokemon_v2_type {
            name
          }
        }
        stats: pokemon_v2_pokemonstats {
          base_stat
          stat: pokemon_v2_stat {
            name
          }
        }
        abilities: pokemon_v2_pokemonabilities {
          ability: pokemon_v2_ability {
            name
          }
        }
        species: pokemon_v2_pokemonspecy {
          flavor_texts: pokemon_v2_pokemonspeciesflavortexts(where: {language_id: {_eq: 9}}, limit: 1) {
            flavor_text
          }
        }
      }
    }
  `;
  
  const variables = isNumber 
    ? { id: Number(idOrName) } 
    : { name: String(idOrName).toLowerCase() };
  
  try {
    const data = await executeQuery(query, variables);
    
    if (!data.pokemon || data.pokemon.length === 0) {
      throw new Error(`Pokémon não encontrado: ${idOrName}`);
    }
    
    const pokemon = data.pokemon[0];
    
    // Processar dados para formato simplificado
    return {
      id: pokemon.id,
      name: pokemon.name,
      height: pokemon.height / 10, // Converter para metros
      weight: pokemon.weight / 10, // Converter para kg
      types: pokemon.types.map(t => t.type.name),
      stats: {
        hp: pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat || 0,
        attack: pokemon.stats.find(s => s.stat.name === 'attack')?.base_stat || 0,
        defense: pokemon.stats.find(s => s.stat.name === 'defense')?.base_stat || 0,
        specialAttack: pokemon.stats.find(s => s.stat.name === 'special-attack')?.base_stat || 0,
        specialDefense: pokemon.stats.find(s => s.stat.name === 'special-defense')?.base_stat || 0,
        speed: pokemon.stats.find(s => s.stat.name === 'speed')?.base_stat || 0
      },
      abilities: pokemon.abilities.map(a => a.ability.name),
      description: pokemon.species?.flavor_texts[0]?.flavor_text.replace(/\\n|\\f/g, ' ') || '',
      // URLs para sprites e artwork
      sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`,
      artwork: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`
    };
    
  } catch (error) {
    console.error(`Erro ao buscar Pokémon ${idOrName}:`, error);
    throw error;
  }
}

/**
 * Obter múltiplos Pokémon por IDs
 * @param {number[]} ids - Lista de IDs
 * @returns {Promise<Object[]>} - Lista de dados de Pokémon
 */
export async function getPokemonByIds(ids) {
  if (!ids || ids.length === 0) {
    return [];
  }
  
  try {
    // Buscar cada Pokémon individualmente
    const promises = ids.map(id => getPokemon(id));
    return await Promise.all(promises);
  } catch (error) {
    console.error('Erro ao buscar múltiplos Pokémon:', error);
    throw error;
  }
}

/**
 * Buscar Pokémon por termo de pesquisa
 * @param {string} searchTerm - Termo para busca
 * @param {number} limit - Limite de resultados
 * @returns {Promise<Object[]>} - Lista de Pokémon correspondentes à busca
 */
export async function searchPokemon(searchTerm, limit = 20) {
  if (!searchTerm) {
    return [];
  }
  
  const term = searchTerm.toLowerCase();
  const isNumeric = !isNaN(Number(term));
  
  const query = `
    query searchPokemon($term: String, $id: Int, $limit: Int!) {
      pokemon: pokemon_v2_pokemon(
        where: {
          _or: [
            {name: {_ilike: $term}},
            ${isNumeric ? '{id: {_eq: $id}},' : ''}
          ]
        },
        limit: $limit
      ) {
        id
        name
        types: pokemon_v2_pokemontypes {
          type: pokemon_v2_type {
            name
          }
        }
        stats: pokemon_v2_pokemonstats {
          base_stat
          stat: pokemon_v2_stat {
            name
          }
        }
      }
    }
  `;
  
  const variables = {
    term: `%${term}%`,
    limit,
    ...(isNumeric && { id: Number(term) })
  };
  
  try {
    const data = await executeQuery(query, variables);
    
    return data.pokemon.map(p => ({
      id: p.id,
      name: p.name,
      types: p.types.map(t => t.type.name),
      stats: {
        hp: p.stats.find(s => s.stat.name === 'hp')?.base_stat || 0,
        attack: p.stats.find(s => s.stat.name === 'attack')?.base_stat || 0,
        defense: p.stats.find(s => s.stat.name === 'defense')?.base_stat || 0,
        specialAttack: p.stats.find(s => s.stat.name === 'special-attack')?.base_stat || 0,
        specialDefense: p.stats.find(s => s.stat.name === 'special-defense')?.base_stat || 0,
        speed: p.stats.find(s => s.stat.name === 'speed')?.base_stat || 0
      },
      sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`,
      artwork: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.id}.png`
    }));
    
  } catch (error) {
    console.error(`Erro ao buscar Pokémon com termo "${searchTerm}":`, error);
    throw error;
  }
}

/**
 * Obter lista paginada de Pokémon
 * @param {number} offset - Deslocamento para paginação
 * @param {number} limit - Limite de resultados
 * @returns {Promise<Object[]>} - Lista paginada de Pokémon
 */
export async function getPokemonList(offset = 0, limit = 20) {
  const query = `
    query getPokemonList($offset: Int!, $limit: Int!) {
      pokemon: pokemon_v2_pokemon(
        limit: $limit, 
        offset: $offset,
        order_by: {id: asc}
      ) {
        id
        name
        types: pokemon_v2_pokemontypes {
          type: pokemon_v2_type {
            name
          }
        }
        stats: pokemon_v2_pokemonstats {
          base_stat
          stat: pokemon_v2_stat {
            name
          }
        }
      }
      pokemon_aggregate: pokemon_v2_pokemon_aggregate {
        aggregate {
          count
        }
      }
    }
  `;
  
  const variables = {
    offset,
    limit
  };
  
  try {
    const data = await executeQuery(query, variables);
    
    const pokemon = data.pokemon.map(p => ({
      id: p.id,
      name: p.name,
      types: p.types.map(t => t.type.name),
      stats: {
        hp: p.stats.find(s => s.stat.name === 'hp')?.base_stat || 0,
        attack: p.stats.find(s => s.stat.name === 'attack')?.base_stat || 0,
        defense: p.stats.find(s => s.stat.name === 'defense')?.base_stat || 0,
        specialAttack: p.stats.find(s => s.stat.name === 'special-attack')?.base_stat || 0,
        specialDefense: p.stats.find(s => s.stat.name === 'special-defense')?.base_stat || 0,
        speed: p.stats.find(s => s.stat.name === 'speed')?.base_stat || 0
      },
      sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`,
      artwork: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.id}.png`
    }));
    
    return pokemon;
    
  } catch (error) {
    console.error('Erro ao buscar lista de Pokémon:', error);
    throw error;
  }
}

/**
 * Obter detalhes de um movimento
 * @param {number|string} idOrName - ID ou nome do movimento
 * @returns {Promise<Object>} - Dados do movimento
 */
export async function getMove(idOrName) {
  const isNumber = !isNaN(Number(idOrName));
  
  const query = `
    query getMove($id: Int, $name: String) {
      move: pokemon_v2_move(where: {${isNumber ? "id: {_eq: $id}" : "name: {_eq: $name}"}}, limit: 1) {
        id
        name
        power
        pp
        accuracy
        type: pokemon_v2_type {
          name
        }
        damage_class: pokemon_v2_movedamageclass {
          name
        }
        effect_entries: pokemon_v2_moveeffect {
          effect_texts: pokemon_v2_moveeffecteffecttexts(where: {language_id: {_eq: 9}}, limit: 1) {
            effect
          }
        }
      }
    }
  `;
  
  const variables = isNumber 
    ? { id: Number(idOrName) } 
    : { name: String(idOrName).toLowerCase() };
  
  try {
    const data = await executeQuery(query, variables);
    
    if (!data.move || data.move.length === 0) {
      throw new Error(`Movimento não encontrado: ${idOrName}`);
    }
    
    const move = data.move[0];
    
    // Mapear categoria do movimento
    let category;
    switch (move.damage_class.name) {
      case 'physical':
        category = 'Physical';
        break;
      case 'special':
        category = 'Special';
        break;
      default:
        category = 'Status';
    }
    
    return {
      id: move.id,
      name: move.name,
      type: move.type.name,
      power: move.power,
      accuracy: move.accuracy,
      pp: move.pp,
      category,
      description: move.effect_entries?.effect_texts[0]?.effect.replace(/\$effect_chance%/g, move.effect_chance + '%') || ''
    };
    
  } catch (error) {
    console.error(`Erro ao buscar movimento ${idOrName}:`, error);
    throw error;
  }
}

/**
 * Obter detalhes de um item
 * @param {number|string} idOrName - ID ou nome do item
 * @returns {Promise<Object>} - Dados do item
 */
export async function getItemDetails(idOrName) {
  const isNumber = !isNaN(Number(idOrName));
  
  const query = `
    query getItem($id: Int, $name: String) {
      item: pokemon_v2_item(where: {${isNumber ? "id: {_eq: $id}" : "name: {_eq: $name}"}}, limit: 1) {
        id
        name
        cost
        category: pokemon_v2_itemcategory {
          name
        }
        effect_texts: pokemon_v2_itemeffecttexts(where: {language_id: {_eq: 9}}, limit: 1) {
          effect
          short_effect
        }
        flavor_texts: pokemon_v2_itemflavortexts(where: {language_id: {_eq: 9}}, limit: 1) {
          text
        }
      }
    }
  `;
  
  const variables = isNumber 
    ? { id: Number(idOrName) } 
    : { name: String(idOrName).toLowerCase() };
  
  try {
    const data = await executeQuery(query, variables);
    
    if (!data.item || data.item.length === 0) {
      throw new Error(`Item não encontrado: ${idOrName}`);
    }
    
    const item = data.item[0];
    
    return {
      id: item.id,
      name: item.name,
      category: item.category.name,
      effect: item.effect_texts[0]?.effect || item.effect_texts[0]?.short_effect || '',
      description: item.flavor_texts[0]?.text || '',
      cost: item.cost,
      sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${item.name}.png`
    };
    
  } catch (error) {
    console.error(`Erro ao buscar item ${idOrName}:`, error);
    throw error;
  }
}

export default {
  getPokemon,
  getPokemonByIds,
  searchPokemon,
  getPokemonList,
  getMove,
  getItemDetails
};