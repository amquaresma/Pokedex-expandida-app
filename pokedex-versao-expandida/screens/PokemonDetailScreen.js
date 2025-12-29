import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { getPokemon } from '../utils/api/graphqlClient';
import { useCollection } from '../hooks/useCollection';
import TypeBadge from '../components/TypeBadge';
import StatBar from '../components/StatBar';
import { getTypeColor } from '../utils/utils';

const { width } = Dimensions.get('window');

const PokemonDetailScreen = ({ route, navigation }) => {
  const { pokemon: routePokemon, pokemonId } = route.params;
  const [activeTab, setActiveTab] = useState('info');
  
  const {
    toggleInCollection,
    addToCollection
  } = useCollection();

  const { data: fetchedPokemon, isLoading } = useQuery({
    queryKey: ['/api/pokemon-detail', pokemonId],
    queryFn: () => getPokemon(pokemonId),
    enabled: !!pokemonId && !routePokemon,
  });

  // Usar o Pokémon passado pela rota ou o obtido pela consulta
  const pokemon = routePokemon || fetchedPokemon;

  // Marcar como visto quando o Pokémon for visualizado
  useEffect(() => {
    if (pokemon) {
      addToCollection(pokemon.id, 'seen');
    }
  }, [pokemon]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ef4444" />
        <Text style={styles.loadingText}>Carregando Pokémon...</Text>
      </View>
    );
  }

  if (!pokemon) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          Não foi possível encontrar os dados deste Pokémon.
        </Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Formatar altura para metros
  const formattedHeight = pokemon.height ? `${pokemon.height} m` : 'Desconhecido';
  
  // Formatar peso para kg
  const formattedWeight = pokemon.weight ? `${pokemon.weight} kg` : 'Desconhecido';

  // Obter a principal cor do tipo
  const primaryType = pokemon.types[0];
  const primaryColor = getTypeColor(primaryType);

  return (
    <ScrollView style={styles.container}>
      {/* Cabeçalho */}
      <View style={[styles.header, { backgroundColor: primaryColor }]}>
        <View style={styles.idContainer}>
          <Text style={styles.pokemonId}>#{String(pokemon.id).padStart(3, '0')}</Text>
        </View>
        <Text style={styles.pokemonName}>
          {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
        </Text>
        <View style={styles.typesContainer}>
          {pokemon.types.map(type => (
            <TypeBadge key={type} type={type} size="large" />
          ))}
        </View>
      </View>

      {/* Imagem */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: pokemon.artwork }}
          style={styles.pokemonImage}
          resizeMode="contain"
        />
      </View>

      {/* Botões de coleção */}
      <View style={styles.collectionButtons}>
        <TouchableOpacity
          style={[
            styles.collectionButton,
            isInCollection(pokemon.id, 'caught') ? styles.activeButton : {}
          ]}
          onPress={() => toggleInCollection(pokemon.id, 'caught')}
        >
          <Text style={styles.buttonText}>
            {isInCollection(pokemon.id, 'caught') ? '✓ Capturado' : 'Marcar como Capturado'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.collectionButton,
            isInCollection(pokemon.id, 'favorites') ? styles.favoriteButton : {}
          ]}
          onPress={() => toggleInCollection(pokemon.id, 'favorites')}
        >
          <Text style={styles.buttonText}>
            {isInCollection(pokemon.id, 'favorites') ? '❤️ Favorito' : 'Adicionar aos Favoritos'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Abas */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'info' && styles.activeTab]}
          onPress={() => setActiveTab('info')}
        >
          <Text style={[styles.tabText, activeTab === 'info' && styles.activeTabText]}>
            Informações
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'stats' && styles.activeTab]}
          onPress={() => setActiveTab('stats')}
        >
          <Text style={[styles.tabText, activeTab === 'stats' && styles.activeTabText]}>
            Status
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'abilities' && styles.activeTab]}
          onPress={() => setActiveTab('abilities')}
        >
          <Text style={[styles.tabText, activeTab === 'abilities' && styles.activeTabText]}>
            Habilidades
          </Text>
        </TouchableOpacity>
      </View>

      {/* Conteúdo da aba */}
      <View style={styles.tabContent}>
        {activeTab === 'info' && (
          <View>
            {pokemon.description && (
              <View style={styles.section}>
                <Text style={styles.description}>{pokemon.description}</Text>
              </View>
            )}
            
            <View style={styles.section}>
              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Altura</Text>
                  <Text style={styles.infoValue}>{formattedHeight}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Peso</Text>
                  <Text style={styles.infoValue}>{formattedWeight}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Tipo Primário</Text>
                  <Text style={styles.infoValue}>
                    {primaryType.charAt(0).toUpperCase() + primaryType.slice(1)}
                  </Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Número</Text>
                  <Text style={styles.infoValue}>#{String(pokemon.id).padStart(3, '0')}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {activeTab === 'stats' && (
          <View style={styles.section}>
            <StatBar name="HP" value={pokemon.stats.hp} />
            <StatBar name="Ataque" value={pokemon.stats.attack} />
            <StatBar name="Defesa" value={pokemon.stats.defense} />
            <StatBar name="Ataque Especial" value={pokemon.stats.specialAttack} />
            <StatBar name="Defesa Especial" value={pokemon.stats.specialDefense} />
            <StatBar name="Velocidade" value={pokemon.stats.speed} />
            
            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>
                {pokemon.stats.hp +
                  pokemon.stats.attack +
                  pokemon.stats.defense +
                  pokemon.stats.specialAttack +
                  pokemon.stats.specialDefense +
                  pokemon.stats.speed}
              </Text>
            </View>
          </View>
        )}

        {activeTab === 'abilities' && (
          <View style={styles.section}>
            {pokemon.abilities && pokemon.abilities.length > 0 ? (
              pokemon.abilities.map((ability, index) => (
                <View key={index} style={styles.abilityItem}>
                  <Text style={styles.abilityName}>
                    {ability.charAt(0).toUpperCase() + ability.slice(1).replace('-', ' ')}
                  </Text>
                  <Text style={styles.abilityDescription}>
                    Esta habilidade confere poderes especiais ao Pokémon durante as batalhas.
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>
                Não há informações disponíveis sobre as habilidades deste Pokémon.
              </Text>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
};


export default PokemonDetailScreen;