import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { formatName } from '../utils/utils';

/**
 * Componente de card para exibir um time Pokémon
 * @param {Object} props - Propriedades do componente
 * @param {Object} props.team - Dados do time
 * @param {Function} props.onClick - Função chamada ao clicar no card
 * @param {Function} props.onDelete - Função chamada ao clicar no botão excluir
 */
const TeamCard = ({ team, onClick, onDelete }) => {
  if (!team) return null;
  
  // Formatar data de criação
  const formattedDate = new Date(team.createdAt).toLocaleDateString('pt-BR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  
  return React.createElement(TouchableOpacity, {
    style: styles.card,
    onPress: onClick
  }, [
    React.createElement(View, { key: "header", style: styles.header }, [
      React.createElement(Text, { key: "name", style: styles.teamName }, team.name),
      React.createElement(TouchableOpacity, {
        key: "delete",
        style: styles.deleteButton,
        onPress: (e) => {
          e.stopPropagation();
          if (onDelete) onDelete();
        }
      }, [
        React.createElement(Text, { key: "x", style: styles.deleteText }, "×")
      ])
    ]),
    
    React.createElement(View, { key: "pokemonGrid", style: styles.pokemonGrid },
      team.pokemon && team.pokemon.length > 0
        ? team.pokemon.map((pokemon, index) => 
            React.createElement(View, { key: `pokemon-${index}`, style: styles.pokemonItem }, [
              React.createElement(Image, {
                key: "image",
                source: { uri: pokemon.sprite || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/0.png' },
                style: styles.pokemonImage
              }),
              React.createElement(Text, { 
                key: "name",
                style: styles.pokemonName,
                numberOfLines: 1
              }, formatName(pokemon.name))
            ])
          )
        : React.createElement(Text, { key: "empty", style: styles.emptyText }, "Nenhum Pokémon")
    ),
    
    React.createElement(View, { key: "footer", style: styles.footer }, [
      React.createElement(Text, { key: "date", style: styles.date }, `Criado em ${formattedDate}`),
      React.createElement(Text, { key: "count", style: styles.count }, 
        `${team.pokemon ? team.pokemon.length : 0}/6 Pokémon`
      )
    ])
  ]);
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    width: 280,
    marginRight: 16
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  teamName: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  deleteButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteText: {
    fontSize: 18,
    color: '#999',
    lineHeight: 21,
  },
  pokemonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    minHeight: 120,
  },
  pokemonItem: {
    width: '33.33%',
    padding: 4,
    alignItems: 'center',
    marginBottom: 8,
  },
  pokemonImage: {
    width: 60,
    height: 60,
    marginBottom: 4,
  },
  pokemonName: {
    fontSize: 10,
    textAlign: 'center',
    color: '#333',
  },
  emptyText: {
    flex: 1,
    textAlign: 'center',
    color: '#999',
    padding: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 8,
  },
  date: {
    fontSize: 11,
    color: '#999',
  },
  count: {
    fontSize: 11,
    color: '#666',
    fontWeight: '600',
  },
});

export default TeamCard;