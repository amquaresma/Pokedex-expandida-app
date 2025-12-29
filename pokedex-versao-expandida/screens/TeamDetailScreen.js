import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { getTeam, deleteTeam } from '../utils/teamBuilder';
import TypeBadge from '../components/TypeBadge';
import StatBar from '../components/StatBar';
import { getTypeColor } from '../utils/utils';

const TeamDetailScreen = ({ navigation, route }) => {
  const { team: routeTeam, teamId } = route.params;
  
  // Buscar time por ID se necessário
  const { data: fetchedTeam, isLoading } = useQuery({
    queryKey: ['/api/team', teamId],
    queryFn: () => getTeam(teamId),
    enabled: !!teamId && !routeTeam,
  });
  
  const team = routeTeam || fetchedTeam;
  
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Carregando detalhes do time...</Text>
      </View>
    );
  }
  
  if (!team) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Time não encontrado</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  // Calcular estatísticas médias do time
  const calculateTeamAverageStats = () => {
    if (!team.pokemon || team.pokemon.length === 0) {
      return {
        hp: 0,
        attack: 0,
        defense: 0,
        specialAttack: 0,
        specialDefense: 0,
        speed: 0,
      };
    }
    
    const totalStats = team.pokemon.reduce(
      (acc, pokemon) => ({
        hp: acc.hp + pokemon.stats.hp,
        attack: acc.attack + pokemon.stats.attack,
        defense: acc.defense + pokemon.stats.defense,
        specialAttack: acc.specialAttack + pokemon.stats.specialAttack,
        specialDefense: acc.specialDefense + pokemon.stats.specialDefense,
        speed: acc.speed + pokemon.stats.speed,
      }),
      {
        hp: 0,
        attack: 0,
        defense: 0,
        specialAttack: 0,
        specialDefense: 0,
        speed: 0,
      }
    );
    
    const count = team.pokemon.length;
    
    return {
      hp: Math.round(totalStats.hp / count),
      attack: Math.round(totalStats.attack / count),
      defense: Math.round(totalStats.defense / count),
      specialAttack: Math.round(totalStats.specialAttack / count),
      specialDefense: Math.round(totalStats.specialDefense / count),
      speed: Math.round(totalStats.speed / count),
    };
  };
  
  // Obter contagem de tipos no time
  const getTypeCount = () => {
    const typeCount = {};
    
    team.pokemon.forEach(pokemon => {
      pokemon.types.forEach(type => {
        typeCount[type] = (typeCount[type] || 0) + 1;
      });
    });
    
    // Ordenar por contagem
    return Object.entries(typeCount)
      .sort((a, b) => b[1] - a[1])
      .map(([type, count]) => ({ type, count }));
  };
  
  const averageStats = calculateTeamAverageStats();
  const typeDistribution = getTypeCount();
  
  // Confirmar exclusão do time
  const handleDeleteTeam = () => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza de que deseja excluir o time "${team.name}"?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTeam(team.id);
              navigation.goBack();
            } catch (error) {
              console.error('Erro ao excluir time:', error);
              Alert.alert('Erro', 'Não foi possível excluir o time.');
            }
          },
        },
      ]
    );
  };
  
  // Ir para a edição do time
  const handleEditTeam = () => {
    navigation.navigate('TeamBuilder', { teamId: team.id });
  };
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.teamName}>{team.name}</Text>
        <Text style={styles.teamDate}>
          Criado em: {new Date(team.createdAt).toLocaleDateString('pt-BR')}
        </Text>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]}
          onPress={handleEditTeam}
        >
          <Text style={styles.actionButtonText}>Editar Time</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={handleDeleteTeam}
        >
          <Text style={styles.actionButtonText}>Excluir Time</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pokémon na Equipe</Text>
        {team.pokemon.length === 0 ? (
          <Text style={styles.emptyText}>Este time não possui Pokémon.</Text>
        ) : (
          team.pokemon.map((pokemon, index) => (
            <TouchableOpacity
              key={index}
              style={styles.pokemonCard}
              onPress={() => navigation.navigate('PokemonDetail', { pokemon })}
            >
              <View style={[
                styles.pokemonIndexContainer,
                { backgroundColor: getTypeColor(pokemon.types[0]) }
              ]}>
                <Text style={styles.pokemonIndex}>{index + 1}</Text>
              </View>
              <Image 
                source={{ uri: pokemon.sprite }}
                style={styles.pokemonSprite}
              />
              <View style={styles.pokemonInfo}>
                <Text style={styles.pokemonName}>
                  {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
                </Text>
                <View style={styles.typesContainer}>
                  {pokemon.types.map(type => (
                    <TypeBadge key={type} type={type} size="small" />
                  ))}
                </View>
              </View>
              <View style={styles.statsPreview}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>ATQ</Text>
                  <Text style={styles.statValue}>{pokemon.stats.attack}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>DEF</Text>
                  <Text style={styles.statValue}>{pokemon.stats.defense}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Estatísticas da Equipe</Text>
        <View style={styles.statsContainer}>
          <StatBar name="HP Médio" value={averageStats.hp} />
          <StatBar name="Ataque Médio" value={averageStats.attack} />
          <StatBar name="Defesa Média" value={averageStats.defense} />
          <StatBar name="Atq. Esp. Médio" value={averageStats.specialAttack} />
          <StatBar name="Def. Esp. Média" value={averageStats.specialDefense} />
          <StatBar name="Velocidade Média" value={averageStats.speed} />
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Distribuição de Tipos</Text>
        <View style={styles.typeDistribution}>
          {typeDistribution.map(({ type, count }) => (
            <View key={type} style={styles.typeBar}>
              <TypeBadge type={type} />
              <View style={styles.typeBarContainer}>
                <View 
                  style={[
                    styles.typeBarFill,
                    {
                      width: `${(count / team.pokemon.length) * 100}%`,
                      backgroundColor: getTypeColor(type)
                    }
                  ]}
                />
              </View>
              <Text style={styles.typeCount}>{count}</Text>
            </View>
          ))}
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Análise da Equipe</Text>
        <Text style={styles.analysisText}>
          Este time tem predominância de Pokémon do tipo {typeDistribution[0]?.type}, 
          o que pode ser {typeDistribution[0]?.count > 2 ? 'uma vulnerabilidade' : 'uma vantagem'} 
          dependendo do oponente.
          
          {averageStats.attack > averageStats.defense ? 
            '\n\nSeu time é mais ofensivo, focado em ataques fortes.' : 
            '\n\nSeu time é mais defensivo, bom para resistir a ataques.'
          }
          
          {averageStats.speed > 70 ?
            '\n\nA velocidade média é boa, aumentando suas chances de atacar primeiro.' :
            '\n\nA velocidade média é baixa, o que pode ser um problema em algumas batalhas.'
          }
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 18,
    marginBottom: 16,
    color: '#555',
  },
  backButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  backButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  header: {
    backgroundColor: '#ef4444',
    padding: 24,
    alignItems: 'center',
  },
  teamName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  teamDate: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    padding: 16,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#3b82f6',
    marginRight: 8,
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    marginLeft: 8,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  section: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
    borderRadius: 8,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  emptyText: {
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
    padding: 16,
  },
  pokemonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  pokemonIndexContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  pokemonIndex: {
    color: 'white',
    fontWeight: 'bold',
  },
  pokemonSprite: {
    width: 50,
    height: 50,
  },
  pokemonInfo: {
    flex: 1,
    marginLeft: 12,
  },
  pokemonName: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  typesContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  statsPreview: {
    flexDirection: 'row',
  },
  statItem: {
    alignItems: 'center',
    marginLeft: 8,
    minWidth: 40,
  },
  statLabel: {
    fontSize: 10,
    color: '#666',
  },
  statValue: {
    fontWeight: 'bold',
  },
  statsContainer: {
    marginBottom: 16,
  },
  typeDistribution: {
    gap: 8,
  },
  typeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeBarContainer: {
    flex: 1,
    height: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  typeBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  typeCount: {
    fontWeight: 'bold',
    minWidth: 24,
    textAlign: 'center',
  },
  analysisText: {
    color: '#555',
    lineHeight: 22,
  },
});

export default TeamDetailScreen;