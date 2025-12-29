import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
  Modal,
  Image
} from 'react-native';
import { 
  getTeams, 
  getTeam, 
  createTeam, 
  updateTeam, 
  deleteTeam, 
  addPokemonToTeam, 
  removePokemonFromTeam 
} from '../utils/teamBuilder';
import PokemonSelector from '../components/PokemonSelector';
import TeamCard from '../components/TeamCard';
import TypeBadge from '../components/TypeBadge';
import { getTypeColor } from '../utils/utils';

const TeamBuilderScreen = ({ navigation, route }) => {
  const [teams, setTeams] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [currentTeam, setCurrentTeam] = useState(null);
  const [teamName, setTeamName] = useState('');
  const [teamPokemon, setTeamPokemon] = useState([]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState(null);
  
  // Carregar times
  useEffect(() => {
    loadTeams();
  }, []);
  
  // Verificar se um ID de time foi passado para edição
  useEffect(() => {
    if (route.params?.teamId) {
      handleEditTeam(route.params.teamId);
    }
  }, [route.params?.teamId]);
  
  const loadTeams = async () => {
    try {
      const loadedTeams = await getTeams();
      setTeams(loadedTeams);
    } catch (error) {
      console.error('Erro ao carregar times:', error);
      Alert.alert('Erro', 'Não foi possível carregar os times.');
    }
  };
  
  // Entrar no modo de edição
  const handleEditTeam = async (teamId) => {
    try {
      const team = await getTeam(teamId);
      if (team) {
        setCurrentTeam(team);
        setTeamName(team.name);
        setTeamPokemon(team.pokemon);
        setEditMode(true);
      }
    } catch (error) {
      console.error('Erro ao editar time:', error);
      Alert.alert('Erro', 'Não foi possível editar o time.');
    }
  };
  
  // Entrar no modo de criação
  const handleNewTeam = () => {
    setCurrentTeam(null);
    setTeamName('Novo Time');
    setTeamPokemon([]);
    setEditMode(true);
  };
  
  // Salvar time (criar ou atualizar)
  const handleSaveTeam = async () => {
    if (!teamName.trim()) {
      Alert.alert('Erro', 'Por favor, dê um nome ao seu time.');
      return;
    }
    
    try {
      if (currentTeam) {
        // Atualizar time existente
        await updateTeam(currentTeam.id, teamName, teamPokemon);
      } else {
        // Criar novo time
        await createTeam(teamName, teamPokemon);
      }
      
      // Recarregar times e sair do modo de edição
      await loadTeams();
      setEditMode(false);
    } catch (error) {
      console.error('Erro ao salvar time:', error);
      Alert.alert('Erro', 'Não foi possível salvar o time.');
    }
  };
  
  // Cancelar edição
  const handleCancelEdit = () => {
    setEditMode(false);
  };
  
  // Confirmar exclusão
  const confirmDeleteTeam = (team) => {
    setTeamToDelete(team);
    setDeleteModalVisible(true);
  };
  
  // Excluir time
  const handleDeleteTeam = async () => {
    if (!teamToDelete) return;
    
    try {
      await deleteTeam(teamToDelete.id);
      await loadTeams();
      setDeleteModalVisible(false);
    } catch (error) {
      console.error('Erro ao excluir time:', error);
      Alert.alert('Erro', 'Não foi possível excluir o time.');
    }
  };
  
  // Adicionar Pokémon ao time
  const handleAddPokemon = (pokemon) => {
    if (teamPokemon.length >= 6) {
      Alert.alert('Limite atingido', 'Seu time já possui 6 Pokémon.');
      return;
    }
    
    // Verificar se o Pokémon já está no time
    if (teamPokemon.some(p => p.id === pokemon.id)) {
      Alert.alert('Pokémon duplicado', 'Este Pokémon já está no seu time.');
      return;
    }
    
    setTeamPokemon([...teamPokemon, pokemon]);
  };
  
  // Remover Pokémon do time
  const handleRemovePokemon = (pokemonId) => {
    setTeamPokemon(teamPokemon.filter(p => p.id !== pokemonId));
  };
  
  // Renderizar time para edição
  const renderTeamEditor = () => (
    <ScrollView style={styles.editorContainer}>
      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>Nome do Time</Text>
        <TextInput
          style={styles.input}
          value={teamName}
          onChangeText={setTeamName}
          placeholder="Digite o nome do time"
        />
      </View>
      
      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>Pokémon na Equipe ({teamPokemon.length}/6)</Text>
        <View style={styles.pokemonList}>
          {teamPokemon.map(pokemon => (
            <View key={pokemon.id} style={styles.teamPokemonCard}>
              <Image source={{ uri: pokemon.sprite }} style={styles.pokemonSprite} />
              <View style={styles.pokemonInfo}>
                <Text style={styles.pokemonName}>
                  {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
                </Text>
                <View style={styles.typeContainer}>
                  {pokemon.types.map(type => (
                    <TypeBadge key={type} type={type} size="small" />
                  ))}
                </View>
              </View>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemovePokemon(pokemon.id)}
              >
                <Text style={styles.removeButtonText}>X</Text>
              </TouchableOpacity>
            </View>
          ))}
          
          {teamPokemon.length < 6 && (
            <View style={styles.addPokemonContainer}>
              <Text style={styles.addPokemonText}>
                Adicione {teamPokemon.length === 0 ? 'Pokémon' : 'mais Pokémon'} ao seu time!
              </Text>
              <PokemonSelector 
                onSelect={handleAddPokemon} 
                excludeIds={teamPokemon.map(p => p.id)}
                buttonText="Adicionar Pokémon" 
              />
            </View>
          )}
        </View>
      </View>
      
      <View style={styles.formButtons}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={handleCancelEdit}
        >
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.saveButton]}
          onPress={handleSaveTeam}
        >
          <Text style={styles.saveButtonText}>Salvar Time</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
  
  // Renderizar lista de times
  const renderTeamsList = () => (
    <View style={styles.teamsContainer}>
      <View style={styles.teamsHeader}>
        <Text style={styles.teamsTitle}>Seus Times</Text>
        <TouchableOpacity
          style={styles.newTeamButton}
          onPress={handleNewTeam}
        >
          <Text style={styles.newTeamButtonText}>+ Novo Time</Text>
        </TouchableOpacity>
      </View>
      
      {teams.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            Você ainda não criou nenhum time.
          </Text>
          <Text style={styles.emptySubtext}>
            Crie um time para organizar seus Pokémon para batalhas!
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={handleNewTeam}
          >
            <Text style={styles.emptyButtonText}>Criar Primeiro Time</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={teams}
          renderItem={({ item }) => (
            <TeamCard
              team={item}
              onPress={() => navigation.navigate('TeamDetail', { team: item })}
              onEdit={() => handleEditTeam(item.id)}
            />
          )}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.teamsList}
          numColumns={1}
        />
      )}
      
      {/* Modal de confirmação de exclusão */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Confirmar Exclusão</Text>
            <Text style={styles.modalText}>
              Tem certeza de que deseja excluir o time "{teamToDelete?.name}"? Esta ação não pode ser desfeita.
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelModalButton]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.cancelModalButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteModalButton]}
                onPress={handleDeleteTeam}
              >
                <Text style={styles.deleteModalButtonText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
  
  return (
    <View style={styles.container}>
      {editMode ? renderTeamEditor() : renderTeamsList()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  teamsContainer: {
    flex: 1,
  },
  teamsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#ef4444',
  },
  teamsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  newTeamButton: {
    backgroundColor: 'white',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  newTeamButtonText: {
    color: '#ef4444',
    fontWeight: 'bold',
  },
  teamsList: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  editorContainer: {
    flex: 1,
    padding: 16,
  },
  formGroup: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  pokemonList: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  teamPokemonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  pokemonSprite: {
    width: 50,
    height: 50,
  },
  pokemonInfo: {
    flex: 1,
    marginLeft: 8,
  },
  pokemonName: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  removeButton: {
    backgroundColor: '#fee2e2',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#ef4444',
    fontWeight: 'bold',
  },
  addPokemonContainer: {
    alignItems: 'center',
    padding: 16,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
  },
  addPokemonText: {
    marginBottom: 12,
    color: '#666',
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
    marginRight: 8,
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#ef4444',
    marginLeft: 8,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 24,
    width: '80%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  modalText: {
    marginBottom: 16,
    color: '#555',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    marginLeft: 8,
  },
  cancelModalButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelModalButtonText: {
    color: '#555',
  },
  deleteModalButton: {
    backgroundColor: '#ef4444',
  },
  deleteModalButtonText: {
    color: 'white',
  },
});

export default TeamBuilderScreen;