import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions
} from 'react-native';
import { Radar } from 'react-native-chart-kit';
import PokemonSelector from '../components/PokemonSelector';
import StatBar from '../components/StatBar';
import TypeBadge from '../components/TypeBadge';
import { getTypeColor } from '../utils/utils';

const { width } = Dimensions.get('window');

const StatsComparerScreen = ({ navigation }) => {
  const [pokemonA, setPokemonA] = useState(null);
  const [pokemonB, setPokemonB] = useState(null);
  
  // Selecionar Pokémon A
  const handleSelectPokemonA = (pokemon) => {
    setPokemonA(pokemon);
  };
  
  // Selecionar Pokémon B
  const handleSelectPokemonB = (pokemon) => {
    setPokemonB(pokemon);
  };
  
  // Limpar seleção
  const handleClearSelection = () => {
    setPokemonA(null);
    setPokemonB(null);
  };
  
  // Calcular diferença percentual entre stats
  const calculateStatDifference = (statA, statB) => {
    if (statA === statB) return 0;
    const diff = ((statA - statB) / Math.max(statA, statB)) * 100;
    return Math.round(diff);
  };
  
  // Determinar vencedor em cada stat
  const getStatWinner = (statA, statB) => {
    if (statA > statB) return 'A';
    if (statB > statA) return 'B';
    return 'tie';
  };
  
  // Calcular total de stats
  const calculateTotal = (pokemon) => {
    if (!pokemon) return 0;
    const { hp, attack, defense, specialAttack, specialDefense, speed } = pokemon.stats;
    return hp + attack + defense + specialAttack + specialDefense + speed;
  };
  
  // Preparar dados para o gráfico de radar
  const getRadarChartData = () => {
    if (!pokemonA || !pokemonB) return null;
    
    // Normalizar valores para o gráfico
    const maxValue = 150; // Valor máximo para normalização
    const normalize = (value) => Math.min(value, maxValue);
    
    return {
      labels: ['HP', 'Atq', 'Def', 'Atq.E', 'Def.E', 'Vel'],
      datasets: [
        {
          data: [
            normalize(pokemonA.stats.hp),
            normalize(pokemonA.stats.attack),
            normalize(pokemonA.stats.defense),
            normalize(pokemonA.stats.specialAttack),
            normalize(pokemonA.stats.specialDefense),
            normalize(pokemonA.stats.speed)
          ],
          color: () => getTypeColor(pokemonA.types[0]),
          strokeWidth: 2
        },
        {
          data: [
            normalize(pokemonB.stats.hp),
            normalize(pokemonB.stats.attack),
            normalize(pokemonB.stats.defense),
            normalize(pokemonB.stats.specialAttack),
            normalize(pokemonB.stats.specialDefense),
            normalize(pokemonB.stats.speed)
          ],
          color: () => getTypeColor(pokemonB.types[0]),
          strokeWidth: 2
        }
      ]
    };
  };
  
  const chartData = pokemonA && pokemonB ? getRadarChartData() : null;
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Comparador de Status</Text>
        <Text style={styles.headerSubtitle}>
          Selecione dois Pokémon para comparar suas estatísticas
        </Text>
      </View>
      
      <View style={styles.selectionContainer}>
        <View style={styles.selectionColumn}>
          <Text style={styles.selectionTitle}>Pokémon A</Text>
          {pokemonA ? (
            <TouchableOpacity
              style={styles.selectedPokemon}
              onPress={() => navigation.navigate('PokemonDetail', { pokemon: pokemonA })}
            >
              <Image
                source={{ uri: pokemonA.artwork }}
                style={styles.pokemonImage}
                resizeMode="contain"
              />
              <Text style={styles.pokemonName}>
                {pokemonA.name.charAt(0).toUpperCase() + pokemonA.name.slice(1)}
              </Text>
              <View style={styles.typesContainer}>
                {pokemonA.types.map(type => (
                  <TypeBadge key={type} type={type} size="small" />
                ))}
              </View>
            </TouchableOpacity>
          ) : (
            <View style={styles.selectorContainer}>
              <PokemonSelector
                onSelect={handleSelectPokemonA}
                buttonText="Selecionar Pokémon A"
              />
            </View>
          )}
        </View>
        
        <View style={styles.vsContainer}>
          <Text style={styles.vsText}>VS</Text>
        </View>
        
        <View style={styles.selectionColumn}>
          <Text style={styles.selectionTitle}>Pokémon B</Text>
          {pokemonB ? (
            <TouchableOpacity
              style={styles.selectedPokemon}
              onPress={() => navigation.navigate('PokemonDetail', { pokemon: pokemonB })}
            >
              <Image
                source={{ uri: pokemonB.artwork }}
                style={styles.pokemonImage}
                resizeMode="contain"
              />
              <Text style={styles.pokemonName}>
                {pokemonB.name.charAt(0).toUpperCase() + pokemonB.name.slice(1)}
              </Text>
              <View style={styles.typesContainer}>
                {pokemonB.types.map(type => (
                  <TypeBadge key={type} type={type} size="small" />
                ))}
              </View>
            </TouchableOpacity>
          ) : (
            <View style={styles.selectorContainer}>
              <PokemonSelector
                onSelect={handleSelectPokemonB}
                buttonText="Selecionar Pokémon B"
                excludeIds={pokemonA ? [pokemonA.id] : []}
              />
            </View>
          )}
        </View>
      </View>
      
      {pokemonA && pokemonB && (
        <View>
          <View style={styles.clearButtonContainer}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearSelection}
            >
              <Text style={styles.clearButtonText}>Limpar Seleção</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Gráfico Comparativo</Text>
            <View style={styles.radarContainer}>
              <Radar
                data={chartData}
                width={width - 40}
                height={300}
                chartConfig={{
                  backgroundColor: 'white',
                  backgroundGradientFrom: 'white',
                  backgroundGradientTo: 'white',
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                }}
                style={styles.radar}
              />
            </View>
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendColor,
                    { backgroundColor: getTypeColor(pokemonA.types[0]) }
                  ]}
                />
                <Text style={styles.legendText}>{pokemonA.name}</Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendColor,
                    { backgroundColor: getTypeColor(pokemonB.types[0]) }
                  ]}
                />
                <Text style={styles.legendText}>{pokemonB.name}</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.statsContainer}>
            <Text style={styles.statsTitle}>Comparação Detalhada</Text>
            
            <View style={styles.statRow}>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonA.stats.hp}</Text>
              </View>
              <View style={styles.statLabelCell}>
                <Text style={styles.statLabel}>HP</Text>
                <View style={[
                  styles.statIndicator,
                  {
                    backgroundColor:
                      getStatWinner(pokemonA.stats.hp, pokemonB.stats.hp) === 'A'
                        ? '#bbf7d0'
                        : getStatWinner(pokemonA.stats.hp, pokemonB.stats.hp) === 'B'
                        ? '#fecdd3'
                        : '#e5e7eb'
                  }
                ]}>
                  <Text style={styles.diffText}>
                    {calculateStatDifference(pokemonA.stats.hp, pokemonB.stats.hp)}%
                  </Text>
                </View>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonB.stats.hp}</Text>
              </View>
            </View>
            
            <View style={styles.statRow}>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonA.stats.attack}</Text>
              </View>
              <View style={styles.statLabelCell}>
                <Text style={styles.statLabel}>Ataque</Text>
                <View style={[
                  styles.statIndicator,
                  {
                    backgroundColor:
                      getStatWinner(pokemonA.stats.attack, pokemonB.stats.attack) === 'A'
                        ? '#bbf7d0'
                        : getStatWinner(pokemonA.stats.attack, pokemonB.stats.attack) === 'B'
                        ? '#fecdd3'
                        : '#e5e7eb'
                  }
                ]}>
                  <Text style={styles.diffText}>
                    {calculateStatDifference(pokemonA.stats.attack, pokemonB.stats.attack)}%
                  </Text>
                </View>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonB.stats.attack}</Text>
              </View>
            </View>
            
            <View style={styles.statRow}>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonA.stats.defense}</Text>
              </View>
              <View style={styles.statLabelCell}>
                <Text style={styles.statLabel}>Defesa</Text>
                <View style={[
                  styles.statIndicator,
                  {
                    backgroundColor:
                      getStatWinner(pokemonA.stats.defense, pokemonB.stats.defense) === 'A'
                        ? '#bbf7d0'
                        : getStatWinner(pokemonA.stats.defense, pokemonB.stats.defense) === 'B'
                        ? '#fecdd3'
                        : '#e5e7eb'
                  }
                ]}>
                  <Text style={styles.diffText}>
                    {calculateStatDifference(pokemonA.stats.defense, pokemonB.stats.defense)}%
                  </Text>
                </View>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonB.stats.defense}</Text>
              </View>
            </View>
            
            <View style={styles.statRow}>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonA.stats.specialAttack}</Text>
              </View>
              <View style={styles.statLabelCell}>
                <Text style={styles.statLabel}>Ataque Esp.</Text>
                <View style={[
                  styles.statIndicator,
                  {
                    backgroundColor:
                      getStatWinner(pokemonA.stats.specialAttack, pokemonB.stats.specialAttack) === 'A'
                        ? '#bbf7d0'
                        : getStatWinner(pokemonA.stats.specialAttack, pokemonB.stats.specialAttack) === 'B'
                        ? '#fecdd3'
                        : '#e5e7eb'
                  }
                ]}>
                  <Text style={styles.diffText}>
                    {calculateStatDifference(pokemonA.stats.specialAttack, pokemonB.stats.specialAttack)}%
                  </Text>
                </View>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonB.stats.specialAttack}</Text>
              </View>
            </View>
            
            <View style={styles.statRow}>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonA.stats.specialDefense}</Text>
              </View>
              <View style={styles.statLabelCell}>
                <Text style={styles.statLabel}>Defesa Esp.</Text>
                <View style={[
                  styles.statIndicator,
                  {
                    backgroundColor:
                      getStatWinner(pokemonA.stats.specialDefense, pokemonB.stats.specialDefense) === 'A'
                        ? '#bbf7d0'
                        : getStatWinner(pokemonA.stats.specialDefense, pokemonB.stats.specialDefense) === 'B'
                        ? '#fecdd3'
                        : '#e5e7eb'
                  }
                ]}>
                  <Text style={styles.diffText}>
                    {calculateStatDifference(pokemonA.stats.specialDefense, pokemonB.stats.specialDefense)}%
                  </Text>
                </View>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonB.stats.specialDefense}</Text>
              </View>
            </View>
            
            <View style={styles.statRow}>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonA.stats.speed}</Text>
              </View>
              <View style={styles.statLabelCell}>
                <Text style={styles.statLabel}>Velocidade</Text>
                <View style={[
                  styles.statIndicator,
                  {
                    backgroundColor:
                      getStatWinner(pokemonA.stats.speed, pokemonB.stats.speed) === 'A'
                        ? '#bbf7d0'
                        : getStatWinner(pokemonA.stats.speed, pokemonB.stats.speed) === 'B'
                        ? '#fecdd3'
                        : '#e5e7eb'
                  }
                ]}>
                  <Text style={styles.diffText}>
                    {calculateStatDifference(pokemonA.stats.speed, pokemonB.stats.speed)}%
                  </Text>
                </View>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>{pokemonB.stats.speed}</Text>
              </View>
            </View>
            
            <View style={styles.totalRow}>
              <View style={styles.statCell}>
                <Text style={styles.totalValue}>{calculateTotal(pokemonA)}</Text>
              </View>
              <View style={styles.statLabelCell}>
                <Text style={styles.totalLabel}>TOTAL</Text>
                <View style={[
                  styles.statIndicator,
                  {
                    backgroundColor:
                      getStatWinner(calculateTotal(pokemonA), calculateTotal(pokemonB)) === 'A'
                        ? '#bbf7d0'
                        : getStatWinner(calculateTotal(pokemonA), calculateTotal(pokemonB)) === 'B'
                        ? '#fecdd3'
                        : '#e5e7eb'
                  }
                ]}>
                  <Text style={styles.diffText}>
                    {calculateStatDifference(calculateTotal(pokemonA), calculateTotal(pokemonB))}%
                  </Text>
                </View>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.totalValue}>{calculateTotal(pokemonB)}</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.analysisContainer}>
            <Text style={styles.analysisTitle}>Análise Comparativa</Text>
            <Text style={styles.analysisText}>
              {pokemonA.name.charAt(0).toUpperCase() + pokemonA.name.slice(1)} é 
              {calculateTotal(pokemonA) > calculateTotal(pokemonB) 
                ? ` superior a ${pokemonB.name} em estatísticas totais, com uma diferença de ${Math.abs(calculateStatDifference(calculateTotal(pokemonA), calculateTotal(pokemonB)))}%.` 
                : calculateTotal(pokemonA) < calculateTotal(pokemonB)
                ? ` inferior a ${pokemonB.name} em estatísticas totais, com uma diferença de ${Math.abs(calculateStatDifference(calculateTotal(pokemonA), calculateTotal(pokemonB)))}%.`
                : ` igual a ${pokemonB.name} em estatísticas totais.`
              }
              
              {pokemonA.stats.attack > pokemonB.stats.attack && pokemonA.stats.specialAttack > pokemonB.stats.specialAttack
                ? `\n\n${pokemonA.name.charAt(0).toUpperCase() + pokemonA.name.slice(1)} possui melhores estatísticas ofensivas.`
                : pokemonB.stats.attack > pokemonA.stats.attack && pokemonB.stats.specialAttack > pokemonA.stats.specialAttack
                ? `\n\n${pokemonB.name.charAt(0).toUpperCase() + pokemonB.name.slice(1)} possui melhores estatísticas ofensivas.`
                : ''
              }
              
              {pokemonA.stats.defense > pokemonB.stats.defense && pokemonA.stats.specialDefense > pokemonB.stats.specialDefense
                ? `\n\n${pokemonA.name.charAt(0).toUpperCase() + pokemonA.name.slice(1)} possui melhores estatísticas defensivas.`
                : pokemonB.stats.defense > pokemonA.stats.defense && pokemonB.stats.specialDefense > pokemonA.stats.specialDefense
                ? `\n\n${pokemonB.name.charAt(0).toUpperCase() + pokemonB.name.slice(1)} possui melhores estatísticas defensivas.`
                : ''
              }
              
              {pokemonA.stats.speed > pokemonB.stats.speed
                ? `\n\n${pokemonA.name.charAt(0).toUpperCase() + pokemonA.name.slice(1)} é mais rápido e provavelmente atacará primeiro em batalhas.`
                : pokemonB.stats.speed > pokemonA.stats.speed
                ? `\n\n${pokemonB.name.charAt(0).toUpperCase() + pokemonB.name.slice(1)} é mais rápido e provavelmente atacará primeiro em batalhas.`
                : `\n\nAmbos os Pokémon têm a mesma velocidade.`
              }
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    backgroundColor: '#ef4444',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  selectionContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  selectionColumn: {
    flex: 2,
    alignItems: 'center',
  },
  vsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vsText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ef4444',
  },
  selectionTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  selectedPokemon: {
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    width: '100%',
  },
  pokemonImage: {
    width: 100,
    height: 100,
  },
  pokemonName: {
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  typesContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  selectorContainer: {
    width: '100%',
  },
  clearButtonContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  clearButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  clearButtonText: {
    color: '#555',
  },
  chartContainer: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  radarContainer: {
    alignItems: 'center',
  },
  radar: {
    marginVertical: 8,
    borderRadius: 8,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
  },
  statsContainer: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  statRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  statCell: {
    flex: 2,
    alignItems: 'center',
  },
  statLabelCell: {
    flex: 3,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  statIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  diffText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  totalRow: {
    flexDirection: 'row',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ef4444',
  },
  analysisContainer: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
    marginBottom: 32,
    padding: 16,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  analysisTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  analysisText: {
    color: '#555',
    lineHeight: 20,
  },
});

export default StatsComparerScreen;