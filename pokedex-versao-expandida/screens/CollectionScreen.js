import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  TextInput,
  ActivityIndicator,
  SafeAreaView
} from 'react-native';
import { useCollection } from '../hooks/useCollection';
import { formatName, formatId } from '../utils/utils';
import TypeBadge from '../components/TypeBadge';
import { searchPokemon, getPokemonList } from '../utils/api/graphqlClient';

const CollectionScreen = ({ navigation }) => {
  const { 
    collection,
    isPokemonInCollection, 
    addToCollection, 
    removeFromCollection 
  } = useCollection();
  
  const [activeTab, setActiveTab] = useState('caught');
  const [searchQuery, setSearchQuery] = useState('');
  const [pokemonList, setPokemonList] = useState([]);
  const [filteredPokemon, setFilteredPokemon] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  
  // Carregar lista de Pokémon
  useEffect(() => {
    const loadPokemon = async () => {
      try {
        setIsLoading(true);
        
        // Se temos Pokémon na coleção, mostrar eles primeiro
        if (collection && collection[activeTab] && collection[activeTab].length > 0) {
          const pokemonIds = collection[activeTab];
          const pokemonDetails = await Promise.all(
            pokemonIds.map(id => searchPokemon(id.toString(), 1).then(res => res[0]))
          );
          setPokemonList(pokemonDetails.filter(Boolean));
        } else {
          // Se não tem na coleção, mostrar lista padrão
          const defaultList = await getPokemonList(0, 20);
          setPokemonList(defaultList || []);
        }
      } catch (error) {
        console.error('Erro ao carregar Pokémon:', error);
        setPokemonList([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadPokemon();
  }, [collection, activeTab]);
  
  // Filtrar Pokémon quando a busca mudar
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredPokemon(pokemonList);
      return;
    }
    
    const query = searchQuery.toLowerCase();
    const filtered = pokemonList.filter(pokemon => 
      pokemon.name.toLowerCase().includes(query) || 
      pokemon.id.toString().includes(query) ||
      pokemon.types.some(type => type.toLowerCase().includes(query))
    );
    
    setFilteredPokemon(filtered);
  }, [searchQuery, pokemonList]);
  
  // Pesquisar Pokémon na API
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    try {
      setIsSearching(true);
      const results = await searchPokemon(searchQuery, 20);
      setFilteredPokemon(results || []);
    } catch (error) {
      console.error('Erro ao pesquisar Pokémon:', error);
    } finally {
      setIsSearching(false);
    }
  };
  
  // Alternar captura de Pokémon
  const toggleCaptured = async (pokemon) => {
    if (isPokemonInCollection(pokemon.id, 'caught')) {
      await removeFromCollection(pokemon.id, 'caught');
    } else {
      await addToCollection(pokemon.id, 'caught');
    }
  };
  
  // Alternar favorito
  const toggleFavorite = async (pokemon) => {
    if (isPokemonInCollection(pokemon.id, 'favorites')) {
      await removeFromCollection(pokemon.id, 'favorites');
    } else {
      await addToCollection(pokemon.id, 'favorites');
    }
  };
  
  // Mostrar detalhes do Pokémon
  const showPokemonDetails = (pokemon) => {
    // Navegação para tela de detalhes
    console.log('Ver detalhes de:', pokemon.name);
  };
  
  // Renderizar item de Pokémon
  const renderPokemonItem = ({ item }) => {
    const isCaught = isPokemonInCollection(item.id, 'caught');
    const isFavorite = isPokemonInCollection(item.id, 'favorites');
    
    return (
      <TouchableOpacity 
        style={styles.pokemonCard}
        onPress={() => showPokemonDetails(item)}
      >
        <Image 
          source={{ uri: item.artwork || item.sprite }} 
          style={styles.pokemonImage} 
        />
        
        <View style={styles.pokemonInfo}>
          <Text style={styles.pokemonName}>{formatName(item.name)}</Text>
          <Text style={styles.pokemonId}>#{formatId(item.id)}</Text>
          
          <View style={styles.typesContainer}>
            {item.types.map(type => (
              <TypeBadge key={type} type={type} size="sm" />
            ))}
          </View>
        </View>
        
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={[styles.actionButton, isCaught ? styles.actionActive : {}]}
            onPress={() => toggleCaptured(item)}
          >
            <Text style={styles.actionIcon}>{isCaught ? '✓' : '+'}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, isFavorite ? styles.favoriteActive : {}]}
            onPress={() => toggleFavorite(item)}
          >
            <Text style={styles.actionIcon}>♥</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };
  
  // Contar Pokémon por categoria
  const caughtCount = collection?.caught?.length || 0;
  const seenCount = collection?.seen?.length || 0;
  const favoriteCount = collection?.favorites?.length || 0;
  
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Cabeçalho */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          
          <Text style={styles.title}>Sua Coleção</Text>
        </View>
        
        {/* Barra de pesquisa */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nome, número ou tipo..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {isSearching && <ActivityIndicator size="small" color="#e53935" />}
        </View>
        
        {/* Abas */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'caught' && styles.activeTab]}
            onPress={() => setActiveTab('caught')}
          >
            <Text style={[styles.tabText, activeTab === 'caught' && styles.activeTabText]}>
              Capturados ({caughtCount})
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'seen' && styles.activeTab]}
            onPress={() => setActiveTab('seen')}
          >
            <Text style={[styles.tabText, activeTab === 'seen' && styles.activeTabText]}>
              Vistos ({seenCount})
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'favorites' && styles.activeTab]}
            onPress={() => setActiveTab('favorites')}
          >
            <Text style={[styles.tabText, activeTab === 'favorites' && styles.activeTabText]}>
              Favoritos ({favoriteCount})
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Lista de Pokémon */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#e53935" />
            <Text style={styles.loadingText}>Carregando Pokémon...</Text>
          </View>
        ) : filteredPokemon.length > 0 ? (
          <FlatList
            data={filteredPokemon}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderPokemonItem}
            contentContainerStyle={styles.listContent}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {searchQuery ? `Nenhum resultado encontrado para "${searchQuery}".` : `Nenhum Pokémon ${activeTab === 'caught' ? 'capturado' : activeTab === 'seen' ? 'visto' : 'favorito'} ainda.`}
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
  },
  header: {
    backgroundColor: '#e53935',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  backButtonText: {
    fontSize: 20,
    color: 'white',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  searchContainer: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  searchInput: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    marginRight: 8,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#e53935',
  },
  tabText: {
    color: '#666',
  },
  activeTabText: {
    color: '#e53935',
    fontWeight: 'bold',
  },
  listContent: {
    padding: 12,
  },
  pokemonCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  pokemonImage: {
    width: 70,
    height: 70,
    marginRight: 12,
  },
  pokemonInfo: {
    flex: 1,
  },
  pokemonName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  pokemonId: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  typesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  actionActive: {
    backgroundColor: '#a5d6a7',
  },
  favoriteActive: {
    backgroundColor: '#ffcdd2',
  },
  actionIcon: {
    fontSize: 18,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
  },
});

export default CollectionScreen;