import React, { useState } from 'react';
import { View, Text, TextInput, Button, Image, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const SearchScreen = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [pokemon, setPokemon] = useState(null);
  const navigation = useNavigation();

  const searchPokemon = () => {
    if (!searchTerm.trim()) return;
    
    fetch(`https://pokeapi.co/api/v2/pokemon/${searchTerm.toLowerCase()}`)
      .then(res => res.json())
      .then(json => {
        const poke = {
          id: json.id,
          name: json.name,
          sprite: json.sprites.front_default,
          image: json.sprites.other['official-artwork'].front_default,
          types: json.types.map(t => t.type.name),
          stats: json.stats.map(s => ({
            name: s.stat.name,
            value: s.base_stat
          }))
        };
        setPokemon(poke);
      })
      .catch(() => alert('Pokémon não encontrado!'));
  };

  const navigateToDetails = () => {
    if (pokemon) {
      navigation.navigate('PokemonDetail', { pokemonId: pokemon.id });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Buscar Pokémon</Text>
      
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.input}
          value={searchTerm}
          onChangeText={setSearchTerm}
          placeholder="Digite o nome ou ID do Pokémon"
          onSubmitEditing={searchPokemon}
        />
        <Button title="Buscar" onPress={searchPokemon} color="#e53935" />
      </View>

      {pokemon && (
        <View style={styles.card}>
          <Text style={styles.pokemonName}>{pokemon.name}</Text>
          <Text>#{pokemon.id}</Text>
          
          <Image 
            source={{ uri: pokemon.image }} 
            style={styles.pokemonImage} 
          />
          
          <View style={styles.typesContainer}>
            {pokemon.types.map(type => (
              <Text key={type} style={styles.typeBadge}>
                {type}
              </Text>
            ))}
          </View>
          
          <Button 
            title="Ver Detalhes" 
            onPress={navigateToDetails} 
            color="#4caf50"
          />
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  card: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  pokemonName: {
    fontSize: 20,
    fontWeight: 'bold',
    textTransform: 'capitalize',
    marginBottom: 5,
  },
  pokemonImage: {
    width: 200,
    height: 200,
    marginVertical: 15,
  },
  typesContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 15,
  },
  typeBadge: {
    backgroundColor: '#e53935',
    color: 'white',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginHorizontal: 5,
    textTransform: 'capitalize',
  },
});

export default SearchScreen;
 