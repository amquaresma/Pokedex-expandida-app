import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
  FlatList
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { getPokemonByIds } from '../utils/api/graphqlClient';
import PokemonCard from '../components/PokemonCard';

const { width } = Dimensions.get('window');

const regions = [
  {
    id: 1,
    name: 'Kanto',
    description: 'A região original dos jogos Pokémon Red e Blue, inspirada na região de Kanto no Japão.',
    mapImage: 'https://archives.bulbagarden.net/media/upload/2/25/LGPE_Kanto_Map.png',
    locations: [
      {
        id: 1,
        name: 'Pallet Town',
        description: 'Cidade natal do protagonista, onde começa sua jornada.',
        pokemon: [1, 4, 7], // IDs dos Pokémon disponíveis nesta localização
        position: { x: 50, y: 80 }
      },
      {
        id: 2,
        name: 'Viridian Forest',
        description: 'Uma densa floresta cheia de Pokémon do tipo Bug e Grass.',
        pokemon: [10, 11, 13, 14, 16, 17, 25], // Caterpie, Metapod, Weedle, Kakuna, Pidgey, Pidgeotto, Pikachu
        position: { x: 50, y: 40 }
      },
      {
        id: 3,
        name: 'Mt. Moon',
        description: 'Uma montanha misteriosa onde fósseis podem ser encontrados.',
        pokemon: [35, 36, 39, 40, 41, 74], // Clefairy, Clefable, Jigglypuff, Wigglytuff, Zubat, Geodude
        position: { x: 75, y: 30 }
      }
    ]
  },
  {
    id: 2,
    name: 'Johto',
    description: 'A região introduzida em Pokémon Gold e Silver, inspirada na região de Kansai no Japão.',
    mapImage: 'https://archives.bulbagarden.net/media/upload/6/64/JohtoMap.png',
    locations: [
      {
        id: 1,
        name: 'New Bark Town',
        description: 'Cidade natal do protagonista em Johto.',
        pokemon: [152, 155, 158], // Chikorita, Cyndaquil, Totodile
        position: { x: 85, y: 65 }
      },
      {
        id: 2,
        name: 'Ilex Forest',
        description: 'Uma floresta sagrada protegida pelo Pokémon lendário Celebi.',
        pokemon: [46, 47, 102, 163, 164, 165], // Paras, Parasect, Exeggcute, Hoothoot, Noctowl, Ledyba
        position: { x: 45, y: 60 }
      }
    ]
  },
  {
    id: 3,
    name: 'Hoenn',
    description: 'A região tropical introduzida em Pokémon Ruby e Sapphire.',
    mapImage: 'https://archives.bulbagarden.net/media/upload/8/85/Hoenn_ORAS.png',
    locations: [
      {
        id: 1,
        name: 'Littleroot Town',
        description: 'A cidade onde o Professor Birch tem seu laboratório.',
        pokemon: [252, 255, 258], // Treecko, Torchic, Mudkip
        position: { x: 50, y: 85 }
      }
    ]
  }
];

const RegionMapScreen = ({ navigation }) => {
  const [selectedRegion, setSelectedRegion] = useState(regions[0]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  
  // Buscar Pokémon da localização selecionada
  const { data: locationPokemon, isLoading } = useQuery({
    queryKey: ['/api/location-pokemon', selectedLocation?.pokemon],
    queryFn: () => getPokemonByIds(selectedLocation?.pokemon || []),
    enabled: !!selectedLocation && selectedLocation.pokemon.length > 0,
  });
  
  // Selecionar região
  const handleSelectRegion = (region) => {
    setSelectedRegion(region);
    setSelectedLocation(null);
  };
  
  // Selecionar localização no mapa
  const handleSelectLocation = (location) => {
    setSelectedLocation(location);
    setLocationModalVisible(true);
  };
  
  // Fechar modal da localização
  const handleCloseLocationModal = () => {
    setLocationModalVisible(false);
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.regionSelector}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {regions.map(region => (
            <TouchableOpacity
              key={region.id}
              style={[
                styles.regionTab,
                selectedRegion.id === region.id && styles.selectedRegionTab
              ]}
              onPress={() => handleSelectRegion(region)}
            >
              <Text style={[
                styles.regionTabText,
                selectedRegion.id === region.id && styles.selectedRegionTabText
              ]}>
                {region.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      
      <View style={styles.regionInfo}>
        <Text style={styles.regionName}>{selectedRegion.name}</Text>
        <Text style={styles.regionDescription}>{selectedRegion.description}</Text>
      </View>
      
      <ScrollView style={styles.mapContainer}>
        <View>
          <Image
            source={{ uri: selectedRegion.mapImage }}
            style={styles.mapImage}
            resizeMode="contain"
          />
          
          {/* Marcadores de localização no mapa */}
          {selectedRegion.locations.map(location => (
            <TouchableOpacity
              key={location.id}
              style={[
                styles.locationMarker,
                {
                  left: `${location.position.x}%`,
                  top: `${location.position.y}%`
                }
              ]}
              onPress={() => handleSelectLocation(location)}
            >
              <View style={styles.markerDot} />
              <Text style={styles.markerText}>{location.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      
      <View style={styles.locationsContainer}>
        <Text style={styles.locationsTitle}>Locais da Região</Text>
        <FlatList
          data={selectedRegion.locations}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.locationItem}
              onPress={() => handleSelectLocation(item)}
            >
              <Text style={styles.locationName}>{item.name}</Text>
              <Text style={styles.locationDescription}>{item.description}</Text>
            </TouchableOpacity>
          )}
          keyExtractor={item => item.id.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.locationsList}
        />
      </View>
      
      {/* Modal de detalhes da localização */}
      <Modal
        visible={locationModalVisible}
        transparent
        animationType="slide"
        onRequestClose={handleCloseLocationModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedLocation?.name}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleCloseLocationModal}
              >
                <Text style={styles.closeButtonText}>X</Text>
              </TouchableOpacity>
            </View>
            
            <Text style={styles.locationModalDescription}>
              {selectedLocation?.description}
            </Text>
            
            <Text style={styles.pokemonListTitle}>
              Pokémon nesta Área
            </Text>
            
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <Text>Carregando Pokémon...</Text>
              </View>
            ) : locationPokemon && locationPokemon.length > 0 ? (
              <FlatList
                data={locationPokemon}
                renderItem={({ item }) => (
                  <PokemonCard
                    pokemon={item}
                    onPress={() => {
                      handleCloseLocationModal();
                      navigation.navigate('PokemonDetail', { pokemon: item });
                    }}
                  />
                )}
                keyExtractor={item => item.id.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pokemonList}
              />
            ) : (
              <Text style={styles.noPokemonText}>
                Não há dados sobre Pokémon nesta área.
              </Text>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  regionSelector: {
    backgroundColor: '#ef4444',
    paddingVertical: 12,
  },
  regionTab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 16,
  },
  selectedRegionTab: {
    backgroundColor: 'white',
  },
  regionTabText: {
    color: 'white',
    fontWeight: 'bold',
  },
  selectedRegionTabText: {
    color: '#ef4444',
  },
  regionInfo: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  regionName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  regionDescription: {
    color: '#666',
    lineHeight: 20,
  },
  mapContainer: {
    flex: 1,
  },
  mapImage: {
    width: width,
    height: width * 0.75,
  },
  locationMarker: {
    position: 'absolute',
    alignItems: 'center',
  },
  markerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ef4444',
    borderWidth: 2,
    borderColor: 'white',
  },
  markerText: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 2,
  },
  locationsContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  locationsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  locationsList: {
    paddingBottom: 8,
  },
  locationItem: {
    width: 220,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  locationName: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  locationDescription: {
    fontSize: 12,
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontWeight: 'bold',
    color: '#555',
  },
  locationModalDescription: {
    marginBottom: 16,
    color: '#555',
    lineHeight: 20,
  },
  pokemonListTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  loadingContainer: {
    padding: 24,
    alignItems: 'center',
  },
  pokemonList: {
    paddingBottom: 24,
  },
  noPokemonText: {
    color: '#777',
    textAlign: 'center',
    fontStyle: 'italic',
    padding: 24,
  },
});

export default RegionMapScreen;