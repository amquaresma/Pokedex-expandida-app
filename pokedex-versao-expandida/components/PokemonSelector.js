import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  FlatList, 
  TextInput,
  Modal,
  Image
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { getPokemonList, searchPokemon } from '../utils/api/graphqlClient';
import TypeBadge from './TypeBadge';

const PokemonSelector = ({ onSelect, excludeIds = [], buttonText = "Selecionar Pokémon" }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  
  const { data: pokemonList, isLoading } = useQuery({
    queryKey: ['/api/pokemon-list'],
    queryFn: () => getPokemonList(0, 50),
    enabled: modalVisible,
  });
  
  const { data: searchResults, isLoading: isSearching } = useQuery({
    queryKey: ['/api/pokemon-search', searchTerm],
    queryFn: () => searchPokemon(searchTerm),
    enabled: !!searchTerm && modalVisible,
  });
  
  const displayList = searchTerm ? searchResults : pokemonList;
  
  
  const filteredList = displayList?.filter(p => !excludeIds.includes(p.id)) || [];
  
  const renderPokemonItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.pokemonItem}
      onPress={() => {
        onSelect(item);
        setModalVisible(false);
      }}
    >
      <Image 
        source={{ uri: item.sprite }}
        style={styles.sprite}
      />
      <View style={styles.pokemonInfo}>
        <Text style={styles.pokemonNumber}>#{String(item.id).padStart(3, '0')}</Text>
        <Text style={styles.pokemonName}>
          {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
        </Text>
        <View style={styles.typeContainer}>
          {item.types.map(type => (
            <TypeBadge key={type} type={type} size="small" />
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View>
      <TouchableOpacity 
        style={styles.selectButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.selectButtonText}>{buttonText}</Text>
      </TouchableOpacity>
      
      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Selecionar Pokémon</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => {
                setModalVisible(false);
                setSearchTerm('');
              }}
            >
              <Text style={styles.closeButtonText}>Fechar</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.toolbar}>
            {showSearch ? (
              <View style={styles.searchContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Digite o nome ou número..."
                  value={searchTerm}
                  onChangeText={setSearchTerm}
                  autoFocus
                />
                <TouchableOpacity 
                  style={styles.cancelButton}
                  onPress={() => {
                    setSearchTerm('');
                    setShowSearch(false);
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity 
                style={styles.searchButton}
                onPress={() => setShowSearch(true)}
              >
                <Text style={styles.searchButtonText}>Pesquisar</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {isLoading || isSearching ? (
            <View style={styles.loadingContainer}>
              <Text>Carregando Pokémon...</Text>
            </View>
          ) : filteredList.length > 0 ? (
            <FlatList
              data={filteredList}
              renderItem={renderPokemonItem}
              keyExtractor={item => item.id.toString()}
              contentContainerStyle={styles.listContainer}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {searchTerm 
                  ? "Nenhum Pokémon encontrado para esta pesquisa."
                  : "Nenhum Pokémon disponível."
                }
              </Text>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  selectButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  selectButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ef4444',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 14,
  },
  toolbar: {
    padding: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
  },
  searchButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  searchButtonText: {
    color: '#555',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginRight: 8,
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  cancelButtonText: {
    color: '#ef4444',
  },
  listContainer: {
    padding: 12,
  },
  pokemonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  sprite: {
    width: 60,
    height: 60,
    marginRight: 12,
  },
  pokemonInfo: {
    flex: 1,
  },
  pokemonNumber: {
    fontSize: 12,
    color: '#777',
  },
  pokemonName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    color: '#777',
    textAlign: 'center',
  },
});

export default PokemonSelector;