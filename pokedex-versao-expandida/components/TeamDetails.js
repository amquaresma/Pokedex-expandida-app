import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView } from 'react-native';
import { formatName, getTypeColor } from '../utils/utils';
import { calculateTeamStats, analyzeTeamWeaknesses } from '../utils/teamBuilder';
import TypeBadge from './TypeBadge';

/**
 * Componente para exibir os detalhes de um time Pokémon
 * @param {Object} props - Propriedades do componente
 * @param {Object} props.team - Dados do time
 * @param {Function} props.onBack - Função chamada ao clicar no botão voltar
 * @param {Function} props.onEdit - Função chamada ao clicar no botão editar
 * @param {Function} props.onDelete - Função chamada ao clicar no botão excluir
 */
const TeamDetails = ({ team, onBack, onEdit, onDelete }) => {
  if (!team) return null;
  
  const stats = calculateTeamStats(team.pokemon || []);
  const analysis = analyzeTeamWeaknesses(team.pokemon || []);
  
  // Ordenar fraquezas e resistências por quantidade
  const sortedWeaknesses = Object.entries(analysis.weaknesses || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
    
  const sortedResistances = Object.entries(analysis.resistances || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  return React.createElement(ScrollView, { style: styles.container }, [
    React.createElement(View, { key: "header", style: styles.header }, [
      React.createElement(TouchableOpacity, {
        key: "backButton",
        style: styles.backButton,
        onPress: onBack
      }, [
        React.createElement(Text, { key: "backText", style: styles.backText }, "←"),
        React.createElement(Text, { key: "backLabel", style: styles.backLabel }, "Voltar")
      ]),
      
      React.createElement(View, { key: "actions", style: styles.actions }, [
        React.createElement(TouchableOpacity, {
          key: "editButton",
          style: [styles.actionButton, styles.editButton],
          onPress: onEdit
        }, [
          React.createElement(Text, { key: "editText", style: styles.editText }, "Editar")
        ]),
        
        React.createElement(TouchableOpacity, {
          key: "deleteButton",
          style: [styles.actionButton, styles.deleteButton],
          onPress: onDelete
        }, [
          React.createElement(Text, { key: "deleteText", style: styles.deleteText }, "Excluir")
        ])
      ])
    ]),
    
    React.createElement(View, { key: "teamInfo", style: styles.teamInfo }, [
      React.createElement(Text, { key: "teamName", style: styles.teamName }, team.name),
      
      team.description && React.createElement(Text, { 
        key: "teamDescription", 
        style: styles.teamDescription 
      }, team.description),
      
      React.createElement(Text, { key: "createdAt", style: styles.createdAt }, 
        `Criado em ${new Date(team.createdAt).toLocaleDateString('pt-BR')}`
      )
    ]),
    
    React.createElement(View, { key: "pokemonList", style: styles.section }, [
      React.createElement(Text, { key: "pokemonTitle", style: styles.sectionTitle }, 
        `Pokémon (${team.pokemon ? team.pokemon.length : 0}/6)`
      ),
      
      team.pokemon && team.pokemon.length > 0
        ? React.createElement(View, { key: "pokemonGrid", style: styles.pokemonGrid },
            team.pokemon.map((pokemon, index) => 
              React.createElement(View, { key: `pokemon-${index}`, style: styles.pokemonCard }, [
                React.createElement(Image, {
                  key: "image",
                  source: { uri: pokemon.artwork || pokemon.sprite },
                  style: styles.pokemonImage
                }),
                
                React.createElement(Text, { key: "name", style: styles.pokemonName }, 
                  formatName(pokemon.name)
                ),
                
                React.createElement(View, { key: "types", style: styles.typesContainer },
                  pokemon.types && pokemon.types.map(type => 
                    React.createElement(TypeBadge, {
                      key: `type-${type}`,
                      type: type,
                      size: "sm"
                    })
                  )
                ),
                
                pokemon.stats && React.createElement(View, { key: "stats", style: styles.statBars }, [
                  React.createElement(View, { key: "statLine-hp", style: styles.statLine }, [
                    React.createElement(Text, { key: "label", style: styles.statLabel }, "HP"),
                    React.createElement(View, { key: "bar", style: styles.statBarContainer }, [
                      React.createElement(View, {
                        key: "fill",
                        style: [
                          styles.statBarFill,
                          { width: `${Math.min(100, (pokemon.stats.hp / 255) * 100)}%` }
                        ]
                      })
                    ]),
                    React.createElement(Text, { key: "value", style: styles.statValue }, pokemon.stats.hp)
                  ]),
                  
                  React.createElement(View, { key: "statLine-attack", style: styles.statLine }, [
                    React.createElement(Text, { key: "label", style: styles.statLabel }, "Atk"),
                    React.createElement(View, { key: "bar", style: styles.statBarContainer }, [
                      React.createElement(View, {
                        key: "fill",
                        style: [
                          styles.statBarFill,
                          { width: `${Math.min(100, (pokemon.stats.attack / 255) * 100)}%` }
                        ]
                      })
                    ]),
                    React.createElement(Text, { key: "value", style: styles.statValue }, pokemon.stats.attack)
                  ]),
                  
                  React.createElement(View, { key: "statLine-defense", style: styles.statLine }, [
                    React.createElement(Text, { key: "label", style: styles.statLabel }, "Def"),
                    React.createElement(View, { key: "bar", style: styles.statBarContainer }, [
                      React.createElement(View, {
                        key: "fill",
                        style: [
                          styles.statBarFill,
                          { width: `${Math.min(100, (pokemon.stats.defense / 255) * 100)}%` }
                        ]
                      })
                    ]),
                    React.createElement(Text, { key: "value", style: styles.statValue }, pokemon.stats.defense)
                  ])
                ])
              ])
            )
          )
        : React.createElement(View, { key: "emptyState", style: styles.emptyState }, [
            React.createElement(Text, { key: "emptyText", style: styles.emptyText },
              "Nenhum Pokémon adicionado neste time."
            ),
            React.createElement(TouchableOpacity, {
              key: "editEmptyButton",
              style: styles.emptyButton,
              onPress: onEdit
            }, [
              React.createElement(Text, { key: "editEmptyText", style: styles.emptyButtonText },
                "Adicionar Pokémon"
              )
            ])
          ])
    ]),
    
    // (Omitindo partes do código para economizar espaço)
    // ...
  ]);
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    fontSize: 20,
    marginRight: 4,
  },
  backLabel: {
    fontSize: 16,
  },
  // Resto dos estilos...
});

export default TeamDetails;