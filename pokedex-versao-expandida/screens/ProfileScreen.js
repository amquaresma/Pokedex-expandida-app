import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
  Alert,
  Platform
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { loadFromLocalStorage, saveToLocalStorage } from '../utils/utils';
// Componente ProfileScreen
const ProfileScreen = ({ navigation }) => {
  // Estado do perfil do usuário
  const [profile, setProfile] = useState({
    name: '',
    trainerId: '',
    region: 'Kanto',
    trainerClass: 'Novato',
    birthday: '',
    language: 'Português',
    avatar: null,
    favoriteTypes: []
  });
  // Estado para controle de formulário
  const [isEditing, setIsEditing] = useState(false);
  const [tempProfile, setTempProfile] = useState({});
  
  // Opções de avatares predefinidos - mantidas como fallback
  const [avatarOptions, setAvatarOptions] = useState([
    { id: 1, url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/ash.png' },
    { id: 2, url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/red.png' },
    { id: 3, url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/leaf.png' },
    { id: 4, url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/brendan.png' },
    { id: 5, url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/may.png' },
    { id: 6, url: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/ethan.png' }
  ]);
  // Regiões disponíveis
  const regions = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova', 'Kalos', 'Alola', 'Galar'];
  
  // Classes de treinador disponíveis
  const trainerClasses = ['Novato', 'Treinador', 'Líder de Ginásio', 'Elite Four', 'Campeão', 'Pesquisador', 'Criador'];
  // Carregar perfil ao iniciar
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const savedProfile = await loadFromLocalStorage('user_profile', {
          name: 'Treinador',
          trainerId: '12345',
          region: 'Kanto',
          trainerClass: 'Novato',
          birthday: '',
          language: 'Português',
          avatar: avatarOptions[0].url,
          favoriteTypes: []
        });
        
        setProfile(savedProfile);
      } catch (error) {
        console.error('Erro ao carregar perfil:', error);
      }
    };
    
    loadProfile();
    
    // Solicitar permissões para acessar biblioteca de mídia
    (async () => {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permissão necessária', 'É necessário permitir acesso à galeria para selecionar uma imagem.');
        }
      }
    })();
  }, []);
  // Iniciar edição de perfil
  const handleEdit = () => {
    setTempProfile({...profile});
    setIsEditing(true);
  };
  // Cancelar edição
  const handleCancel = () => {
    setIsEditing(false);
  };
  // Salvar alterações
  const handleSave = async () => {
    try {
      await saveToLocalStorage('user_profile', tempProfile);
      setProfile(tempProfile);
      setIsEditing(false);
      Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar perfil:', error);
      Alert.alert('Erro', 'Não foi possível salvar o perfil. Tente novamente.');
    }
  };
  // Alterar um campo do perfil temporário
  const handleChange = (field, value) => {
    setTempProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };
  // Abrir seletor de imagem para escolher avatar
  const pickImage = async () => {
    try {
      // Abrir o Image Picker
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        // Use o URI da imagem selecionada
        const selectedImageUri = result.assets[0].uri;
        handleChange('avatar', selectedImageUri);
      }
    } catch (error) {
      console.error('Erro ao selecionar imagem:', error);
      Alert.alert('Erro', 'Não foi possível selecionar a imagem. Tente novamente.');
    }
  };
  // Modo de exibição
  if (!isEditing) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.container}>
          {/* Cabeçalho */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Seu Perfil</Text>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={handleEdit}
            >
              <Text style={styles.editButtonText}>Editar</Text>
            </TouchableOpacity>
          </View>
          {/* Avatar e nome */}
          <View style={styles.profileHeader}>
            <Image 
              source={{ uri: profile.avatar || avatarOptions[0].url }} 
              style={styles.avatar}
            />
            <Text style={styles.profileName}>{profile.name}</Text>
            <Text style={styles.trainerClass}>{profile.trainerClass}</Text>
            <Text style={styles.trainerId}>ID: {profile.trainerId}</Text>
          </View>
          {/* Detalhes do perfil */}
          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Região</Text>
              <Text style={styles.detailValue}>{profile.region}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Classe de Treinador</Text>
              <Text style={styles.detailValue}>{profile.trainerClass}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Aniversário</Text>
              <Text style={styles.detailValue}>{profile.birthday || 'Não informado'}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Idioma</Text>
              <Text style={styles.detailValue}>{profile.language}</Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }
  // Modo de edição
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        {/* Cabeçalho */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={handleCancel}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Editar Perfil</Text>
          <TouchableOpacity 
            style={styles.saveButton}
            onPress={handleSave}
          >
            <Text style={styles.saveButtonText}>Salvar</Text>
          </TouchableOpacity>
        </View>
        {/* Avatar e seletor */}
        <View style={styles.profileHeader}>
          <TouchableOpacity
            onPress={pickImage}
          >
            <Image 
              source={{ uri: tempProfile.avatar || avatarOptions[0].url }} 
              style={styles.avatarEditing}
            />
            <View style={styles.avatarEditBadge}>
              <Text style={styles.avatarEditBadgeText}>✎</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.imageSelectorHelper}>Toque na imagem para selecionar da galeria</Text>
        </View>
        {/* Formulário de edição */}
        <View style={styles.formContainer}>
          <View style={styles.formField}>
            <Text style={styles.formLabel}>Nome</Text>
            <TextInput
              style={styles.formInput}
              value={tempProfile.name}
              onChangeText={(text) => handleChange('name', text)}
              placeholder="Seu nome"
            />
          </View>
          <View style={styles.formField}>
            <Text style={styles.formLabel}>ID de Treinador</Text>
            <TextInput
              style={styles.formInput}
              value={tempProfile.trainerId}
              onChangeText={(text) => handleChange('trainerId', text)}
              placeholder="12345"
              keyboardType="numeric"
              maxLength={5}
            />
          </View>
          <View style={styles.formField}>
            <Text style={styles.formLabel}>Região</Text>
            <View style={styles.formSelect}>
              <TouchableOpacity
                style={styles.selectButton}
                onPress={() => {
                  const currentIndex = regions.indexOf(tempProfile.region);
                  const nextIndex = (currentIndex + 1) % regions.length;
                  handleChange('region', regions[nextIndex]);
                }}
              >
                <Text style={styles.selectButtonText}>{tempProfile.region}</Text>
                <Text style={styles.selectButtonIcon}>▼</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.formField}>
            <Text style={styles.formLabel}>Classe de Treinador</Text>
            <View style={styles.formSelect}>
              <TouchableOpacity
                style={styles.selectButton}
                onPress={() => {
                  const currentIndex = trainerClasses.indexOf(tempProfile.trainerClass);
                  const nextIndex = (currentIndex + 1) % trainerClasses.length;
                  handleChange('trainerClass', trainerClasses[nextIndex]);
                }}
              >
                <Text style={styles.selectButtonText}>{tempProfile.trainerClass}</Text>
                <Text style={styles.selectButtonIcon}>▼</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.formField}>
            <Text style={styles.formLabel}>Aniversário</Text>
            <TextInput
              style={styles.formInput}
              value={tempProfile.birthday}
              onChangeText={(text) => handleChange('birthday', text)}
              placeholder="DD/MM/AAAA"
            />
          </View>
          <View style={styles.formField}>
            <Text style={styles.formLabel}>Idioma</Text>
            <TextInput
              style={styles.formInput}
              value={tempProfile.language}
              onChangeText={(text) => handleChange('language', text)}
              placeholder="Português"
              editable={false}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
// Estilos
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#e53935',
    padding: 16,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: 'white',
    fontSize: 18,
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
  },
  editButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#4caf50',
    borderRadius: 16,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  profileHeader: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'white',
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f0f0f0',
    marginBottom: 16,
  },
  avatarEditing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f0f0f0',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#e53935',
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 20,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e53935',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  avatarEditBadgeText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imageSelectorHelper: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  trainerClass: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  trainerId: {
    fontSize: 14,
    color: '#999',
  },
  detailsContainer: {
    backgroundColor: 'white',
    marginTop: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  detailRow: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    flex: 1,
    fontSize: 16,
    color: '#666',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  formContainer: {
    backgroundColor: 'white',
    marginTop: 16,
    padding: 16,
  },
  formField: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  formSelect: {
    position: 'relative',
  },
  selectButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectButtonText: {
    fontSize: 16,
  },
  selectButtonIcon: {
    fontSize: 14,
    color: '#666',
  },
});
export default ProfileScreen;