import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
  SafeAreaView,
  ActivityIndicator
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getTeams } from '../utils/teamBuilder';
import { useCollection } from '../hooks/useCollection';
import TeamCard from '../components/TeamCard';
import TypeBadge from '../components/TypeBadge';
import { getPokemonList, searchPokemon } from '../utils/api/graphqlClient';
import { formatName, formatId } from '../utils/utils';

const HomeScreen = () => {
  const navigation = useNavigation();
  const [teams, setTeams] = useState([]);
  const [recentPokemon, setRecentPokemon] = useState([]);
  const [featuredPokemon, setFeaturedPokemon] = useState(null);
  const [loading, setLoading] = useState(true);
  const { collection, getCollectionStats } = useCollection();
  
  const navigateToSearch = () => navigation.navigate('Search');
  const navigateToCollection = () => navigation.navigate('Collection');
  const navigateToTeams = () => navigation.navigate('TeamBuilder');
  const navigateToBattle = () => navigation.navigate('Battle');
  const navigateToQuiz = () => navigation.navigate('PokemonQuiz');
  const navigateToMap = () => navigation.navigate('RegionMap');
  const navigateToProfile = () => navigation.navigate('Profile');
  const navigateToPokemonDetails = (pokemon) => navigation.navigate('PokemonDetail', { pokemonId: pokemon.id });
  const navigateToTeam = (team) => navigation.navigate('TeamDetail', { teamId: team.id });

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const loadTeams = async () => {
          try {
            const loadedTeams = await getTeams();
            setTeams(Array.isArray(loadedTeams) ? loadedTeams.slice(0, 3) : []);
          } catch (error) {
            console.error("Erro ao carregar times:", error);
            setTeams([]);
          }
        };
        
        const loadRecentPokemon = async () => {
          try {
            if (collection.seen && collection.seen.length > 0) {
              const recentIds = collection.seen.slice(-5).reverse();
              const pokemonPromises = recentIds.map(id => getPokemonById(id));
              const results = await Promise.all(pokemonPromises);
              return results.filter(Boolean);
            } else {
              const randomOffset = Math.floor(Math.random() * 150);
              const pokemonList = await getPokemonList(randomOffset, 5);
              return pokemonList || [];
            }
          } catch (error) {
            console.error("Erro ao carregar Pokémon recentes:", error);
            return [];
          }
        };
        
        const loadFeaturedPokemon = async () => {
          try {
            if (collection.favorites && collection.favorites.length > 0) {
              const randomFavorite = collection.favorites[
                Math.floor(Math.random() * collection.favorites.length)
              ];
              return await getPokemonById(randomFavorite);
            }
            
            const randomId = Math.floor(Math.random() * 898) + 1;
            return await getPokemonById(randomId);
          } catch (error) {
            console.error("Erro ao carregar Pokémon em destaque:", error);
            return null;
          }
        };
        
        const [loadedRecentPokemon, loadedFeaturedPokemon] = await Promise.all([
          loadRecentPokemon(),
          loadFeaturedPokemon(),
          loadTeams()
        ]);
        
        setRecentPokemon(loadedRecentPokemon);
        setFeaturedPokemon(loadedFeaturedPokemon);
      } catch (error) {
        console.error("Erro ao carregar dados iniciais:", error);
      } finally {
        setLoading(false);
      }
    };
    
    loadInitialData();
  }, [collection]);

  const getPokemonById = async (id) => {
    try {
      const result = await searchPokemon(id.toString(), 1);
      return result && result.length > 0 ? result[0] : null;
    } catch (error) {
      console.error(`Erro ao buscar Pokémon #${id}:`, error);
      return null;
    }
  };

  const collectionStats = getCollectionStats();
  
  const StatCard = ({ title, value, icon, color, onPress }) => {
    return (
      <TouchableOpacity style={[styles.statCard, { borderLeftColor: color }]} onPress={onPress}>
        <View style={styles.statContent}>
          <Text style={styles.statValue}>{value}</Text>
          <Text style={styles.statTitle}>{title}</Text>
        </View>
        {icon && (
          <View style={styles.statIconContainer}>
            <Text style={[styles.statIcon, { color }]}>{icon}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };
  
  const MenuCard = ({ title, subtitle, icon, color, onPress }) => {
    return (
      <TouchableOpacity style={[styles.menuCard, { backgroundColor: color }]} onPress={onPress}>
        <View style={styles.menuContent}>
          <Text style={styles.menuTitle}>{title}</Text>
          <Text style={styles.menuSubtitle}>{subtitle}</Text>
        </View>
        {icon && (
          <View style={styles.menuIconContainer}>
            <Text style={styles.menuIcon}>{icon}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#e53935" />
        <Text style={styles.loadingText}>Carregando Pokédex...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#e53935" />
      
      <ScrollView style={styles.container}>
        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Pokédex</Text>
            <Text style={styles.subtitle}>Sua coleção de Pokémon</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.searchButton} 
            onPress={navigateToSearch}
          >
            <Text style={styles.searchIcon}>🔍</Text>
          </TouchableOpacity>
        </View>
        
        {/* Estatísticas de coleção */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sua Coleção</Text>
          
          <View style={styles.statsGrid}>
            <StatCard
              title="Capturados"
              value={collectionStats.caughtCount}
              icon="🎯"
              color="#4caf50"
              onPress={navigateToCollection}
            />
            
            <StatCard
              title="Vistos"
              value={collectionStats.seenCount}
              icon="👁️"
              color="#2196f3"
              onPress={navigateToCollection}
            />
            
            <StatCard
              title="Favoritos"
              value={collectionStats.favoritesCount}
              icon="⭐"
              color="#ff9800"
              onPress={navigateToCollection}
            />
            
            <StatCard
              title="Completo"
              value={`${collectionStats.completion}%`}
              icon="📊"
              color="#9c27b0"
              onPress={navigateToCollection}
            />
          </View>
        </View>
        
        {/* Pokémon em destaque */}
        {featuredPokemon && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pokémon em Destaque</Text>
            
            <TouchableOpacity 
              style={styles.featuredCard}
              onPress={() => navigateToPokemonDetails(featuredPokemon)}
            >
              <View style={styles.featuredContent}>
                <View style={styles.featuredInfo}>
                  <Text style={styles.featuredName}>{formatName(featuredPokemon.name)}</Text>
                  <Text style={styles.featuredId}>#{formatId(featuredPokemon.id)}</Text>
                  
                  <View style={styles.typesContainer}>
                    {featuredPokemon.types.map(type => (
                      <TypeBadge key={`type-${type}`} type={type} size="md" />
                    ))}
                  </View>
                  
                  <Text style={styles.featuredCta}>Toque para ver detalhes →</Text>
                </View>
                
                <Image
                  source={{ uri: featuredPokemon.artwork }}
                  style={styles.featuredImage}
                />
              </View>
            </TouchableOpacity>
          </View>
        )}
        
        {/* Pokémon recentes */}
        {recentPokemon.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Pokémon Recentes</Text>
              <TouchableOpacity onPress={navigateToCollection}>
                <Text style={styles.viewAllText}>Ver todos</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.horizontalScroll}
            >
              {recentPokemon.map(pokemon => (
                <TouchableOpacity
                  key={`recent-${pokemon.id}`}
                  style={styles.pokemonCard}
                  onPress={() => navigateToPokemonDetails(pokemon)}
                >
                  <Image
                    source={{ uri: pokemon.sprite }}
                    style={styles.pokemonImage}
                  />
                  <Text style={styles.pokemonName}>{formatName(pokemon.name)}</Text>
                  <Text style={styles.pokemonId}>#{formatId(pokemon.id)}</Text>
                  
                  <View style={styles.typesContainer}>
                    {pokemon.types.map(type => (
                      <TypeBadge key={`type-${type}`} type={type} size="sm" />
                    ))}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
        
        {/* Times */}
        {teams.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Seus Times</Text>
              <TouchableOpacity onPress={navigateToTeams}>
                <Text style={styles.viewAllText}>Ver todos</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.horizontalScroll}
            >
              {teams.map(team => (
                <TeamCard
                  key={`team-${team.id}`}
                  team={team}
                  onClick={() => navigateToTeam(team)}
                />
              ))}
            </ScrollView>
          </View>
        )}
        
        {/* Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menu Principal</Text>
          
          <View style={styles.menuGrid}>
            <MenuCard
              title="Pokédex"
              subtitle="Explorar todos os Pokémon"
              icon="📱"
              color="#e53935"
              onPress={navigateToSearch}
            />
            
            <MenuCard
              title="Coleção"
              subtitle="Gerenciar sua coleção"
              icon="📚"
              color="#43a047"
              onPress={navigateToCollection}
            />
            
            <MenuCard
              title="Times"
              subtitle="Criar e editar times"
              icon="👥"
              color="#1e88e5"
              onPress={navigateToTeams}
            />
            
            <MenuCard
              title="Batalha"
              subtitle="Simular batalhas"
              icon="⚔️"
              color="#f4511e"
              onPress={navigateToBattle}
            />
            
            <MenuCard
              title="Quiz"
              subtitle="Teste seus conhecimentos"
              icon="❓"
              color="#6d4c41"
              onPress={navigateToQuiz}
            />
            
            <MenuCard
              title="Mapa"
              subtitle="Explore regiões de Pokémon"
              icon="🗺️"
              color="#00897b"
              onPress={navigateToMap}
            />
          </View>
        </View>
        
        {/* Rodapé */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Pokédex v1.0.0 • Desenvolvido por Matheus Quaresma © - Todos direitos reservados
          </Text>
        </View>
      </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchIcon: {
    fontSize: 20,
  },
  section: {
    padding: 16,
    marginBottom: 8,
    backgroundColor: 'white',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  viewAllText: {
    color: '#e53935',
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    width: '48%',
    marginBottom: 8,
    flexDirection: 'row',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
  },
  statIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
  },
  statIcon: {
    fontSize: 24,
  },
  featuredCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    overflow: 'hidden',
  },
  featuredContent: {
    flexDirection: 'row',
    padding: 16,
  },
  featuredInfo: {
    flex: 1,
    paddingRight: 16,
  },
  featuredName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  featuredId: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  typesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 12,
  },
  featuredCta: {
    color: '#e53935',
    fontWeight: '600',
    marginTop: 8,
  },
  featuredImage: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
  },
  horizontalScroll: {
    flexDirection: 'row',
  },
  pokemonCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
    width: 120,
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
    width: 80,
    height: 80,
    marginBottom: 8,
  },
  pokemonName: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  pokemonId: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  menuCard: {
    borderRadius: 8,
    padding: 16,
    width: '48%',
    marginBottom: 8,
    minHeight: 100,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  menuSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  menuIconContainer: {
    position: 'absolute',
    bottom: 12,
    right: 12,
  },
  menuIcon: {
    fontSize: 24,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
  footerText: {
    color: '#666',
    fontSize: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
});

export default HomeScreen;