import React, { useState, useEffect, useCallback } from "react";
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { getPokemonList, getPokemon } from "../utils/api/graphqlClient";
import { getTypeColor } from "../utils/utils";
import PokemonSelector from "../components/PokemonSelector";

const BattleScreen = () => {
  const [state, setState] = useState({
    playerPokemon: null,
    enemyPokemon: null,
    playerHP: 100,
    enemyHP: 100,
    logs: [],
    turn: "player",
    battleStarted: false,
    battleEnded: false,
    winner: null,
  });
  
  const { data: pokemonList, isLoading: isLoadingPokemonList } = useQuery({
    queryKey: ["/api/pokemon"],
    queryFn: () => getPokemonList(0, 20),
  });
  
  // Calcular o HP baseado no stat de HP do Pokémon
  const calculateHP = (pokemon) => {
    return pokemon?.stats?.hp > 0 ? pokemon.stats.hp : 100;
  };

  // Selecionar um Pokémon aleatório para o inimigo
  const selectRandomEnemyPokemon = useCallback(async () => {
    if (pokemonList && pokemonList.length > 0) {
      const randomIndex = Math.floor(Math.random() * pokemonList.length);
      const randomPokemon = pokemonList[randomIndex];
      
      // Buscar detalhes completos do Pokémon
      try {
        const enemyPokemon = await getPokemon(randomPokemon.id);
        setState(prev => ({
          ...prev,
          enemyPokemon,
          enemyHP: calculateHP(enemyPokemon),
        }));
      } catch (error) {
        console.error("Erro ao buscar Pokémon do inimigo:", error);
        alert("Não foi possível carregar o Pokémon do inimigo.");
      }
    }
  }, [pokemonList]);
  
  // Selecionar Pokémon do jogador
  const handleSelectPlayerPokemon = (pokemon) => {
    setState(prev => ({
      ...prev,
      playerPokemon: pokemon,
      playerHP: calculateHP(pokemon),
    }));
    
    alert(`Você escolheu ${pokemon.name} para a batalha!`);
  };
  
  // Iniciar batalha
  const startBattle = () => {
    if (!state.playerPokemon || !state.enemyPokemon) {
      alert("Selecione seu Pokémon antes de iniciar a batalha!");
      return;
    }
    
    setState(prev => ({
      ...prev,
      battleStarted: true,
      logs: [...prev.logs, "A batalha começou!"],
    }));
  };
  
  // Calcular dano com base nos stats e tipos
  const calculateDamage = (attacker, defender) => {
    const attackStat = attacker.stats.attack;
    const defenseStat = defender.stats.defense;
    
    // Base de dano
    let damage = (attackStat / defenseStat) * 20;
    
    // Multiplicador de tipo (simplificado)
    const typeMultiplier = getTypeEffectiveness(attacker.types[0], defender.types[0]);
    damage *= typeMultiplier;
    
    // Chance de crítico (10%)
    const isCritical = Math.random() < 0.1;
    if (isCritical) {
      damage *= 1.5;
    }
    
    // Variação aleatória (+/- 15%)
    const randomFactor = 0.85 + (Math.random() * 0.3);
    damage *= randomFactor;
    
    return Math.floor(Math.max(1, damage));
  };
  
  // Simplificação das efetividades de tipo
  const getTypeEffectiveness = (attackerType, defenderType) => {
    const typeChart = {
      fire: { 
        strengths: ["grass", "ice", "bug", "steel"], 
        weaknesses: ["water", "rock", "ground"] 
      },
      water: { 
        strengths: ["fire", "ground", "rock"], 
        weaknesses: ["electric", "grass"] 
      },
      grass: { 
        strengths: ["water", "ground", "rock"], 
        weaknesses: ["fire", "ice", "poison", "flying", "bug"] 
      },
      electric: { 
        strengths: ["water", "flying"], 
        weaknesses: ["ground"] 
      },
      // Adicionar mais tipos conforme necessário
    };
    
    // Verificar efetividade
    if (typeChart[attackerType]?.strengths.includes(defenderType)) {
      return 2.0; // Super efetivo
    } else if (typeChart[attackerType]?.weaknesses.includes(defenderType)) {
      return 0.5; // Não muito efetivo
    }
    
    return 1.0; // Efetividade normal
  };
  
  // Ação de ataque
  const attack = (attackType) => {
    if (!state.battleStarted || state.battleEnded || !state.playerPokemon || !state.enemyPokemon) {
      return;
    }
    
    if (state.turn !== "player") {
      alert("Não é sua vez de atacar!");
      return;
    }
    
    // Calcular dano
    let damage = calculateDamage(state.playerPokemon, state.enemyPokemon);
    let attackName = "Ataque Normal";
    
    // Modificadores baseados no tipo de ataque
    if (attackType === "special") {
      damage = Math.floor(damage * 1.3);
      attackName = "Ataque Especial";
    } else if (attackType === "quick") {
      damage = Math.floor(damage * 0.7);
      attackName = "Ataque Rápido";
    }
    
    // Aplicar dano
    const newEnemyHP = Math.max(0, state.enemyHP - damage);
    
    // Atualizar estado
    const newLogs = [
      ...state.logs,
      `${state.playerPokemon.name} usou ${attackName} e causou ${damage} de dano!`
    ];
    
    // Verificar se o inimigo foi derrotado
    if (newEnemyHP <= 0) {
      setState(prev => ({
        ...prev,
        enemyHP: 0,
        logs: [...newLogs, `${state.enemyPokemon?.name} foi derrotado!`],
        battleEnded: true,
        winner: "player",
      }));
      return;
    }
    
    // Passar a vez para o inimigo
    setState(prev => ({
      ...prev,
      enemyHP: newEnemyHP,
      logs: newLogs,
      turn: "enemy",
    }));
    
    // Inimigo ataca após um pequeno delay
    setTimeout(() => {
      enemyAttack();
    }, 1000);
  };
  
  // Ataque do inimigo
  const enemyAttack = () => {
    if (!state.battleStarted || state.battleEnded || !state.playerPokemon || !state.enemyPokemon) {
      return;
    }
    
    // Escolher um ataque aleatório para o inimigo
    const attackTypes = ["normal", "special", "quick"];
    const randomAttack = attackTypes[Math.floor(Math.random() * attackTypes.length)];
    
    // Calcular dano
    let damage = calculateDamage(state.enemyPokemon, state.playerPokemon);
    let attackName = "Ataque Normal";
    
    // Modificadores baseados no tipo de ataque
    if (randomAttack === "special") {
      damage = Math.floor(damage * 1.3);
      attackName = "Ataque Especial";
    } else if (randomAttack === "quick") {
      damage = Math.floor(damage * 0.7);
      attackName = "Ataque Rápido";
    }
    
    // Aplicar dano
    const newPlayerHP = Math.max(0, state.playerHP - damage);
    
    // Atualizar logs
    const newLogs = [
      ...state.logs,
      `${state.enemyPokemon.name} usou ${attackName} e causou ${damage} de dano!`
    ];
    
    // Verificar se o jogador foi derrotado
    if (newPlayerHP <= 0) {
      setState(prev => ({
        ...prev,
        playerHP: 0,
        logs: [...newLogs, `${state.playerPokemon?.name} foi derrotado!`],
        battleEnded: true,
        winner: "enemy",
      }));
      return;
    }
    
    // Passar a vez para o jogador
    setState(prev => ({
      ...prev,
      playerHP: newPlayerHP,
      logs: newLogs,
      turn: "player",
    }));
  };
  
  // Reiniciar batalha
  const restartBattle = () => {
    setState({
      playerPokemon: null,
      enemyPokemon: null,
      playerHP: 100,
      enemyHP: 100,
      logs: [],
      turn: "player",
      battleStarted: false,
      battleEnded: false,
      winner: null,
    });
    
    selectRandomEnemyPokemon();
  };
  
  // Selecionar um Pokémon inimigo quando a lista estiver disponível
  useEffect(() => {
    if (pokemonList && pokemonList.length > 0 && !state.enemyPokemon) {
      selectRandomEnemyPokemon();
    }
  }, [pokemonList, state.enemyPokemon, selectRandomEnemyPokemon]);
  
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Batalha Simulada</Text>
      
      <View style={styles.battleArena}>
        {state.battleStarted ? (
          <View style={styles.battleGrid}>
            {/* Pokémon do Jogador */}
            <View style={styles.pokemonContainer}>
              <Text style={styles.subtitle}>Seu Pokémon</Text>
              <View 
                style={[
                  styles.pokemonCircle,
                  {backgroundColor: state.playerPokemon ? 
                    `${getTypeColor(state.playerPokemon.types[0])}20` : 
                    '#cccccc20'}
                ]}
              >
                {state.playerPokemon && (
                  <Image 
                    source={{uri: state.playerPokemon.artwork}}
                    style={styles.pokemonImage}
                  />
                )}
              </View>
              <Text style={styles.pokemonName}>
                {state.playerPokemon?.name}
              </Text>
              <View style={styles.hpContainer}>
                <View style={styles.hpInfo}>
                  <Text>HP</Text>
                  <Text>{state.playerHP}/{calculateHP(state.playerPokemon)}</Text>
                </View>
                <View style={styles.hpBarBackground}>
                  <View 
                    style={[
                      styles.hpBar,
                      {width: `${(state.playerHP / calculateHP(state.playerPokemon)) * 100}%`}
                    ]}
                  />
                </View>
              </View>
            </View>
            
            {/* Pokémon do Inimigo */}
            <View style={styles.pokemonContainer}>
              <Text style={styles.subtitle}>Pokémon Inimigo</Text>
              <View 
                style={[
                  styles.pokemonCircle,
                  {backgroundColor: state.enemyPokemon ? 
                    `${getTypeColor(state.enemyPokemon.types[0])}20` : 
                    '#cccccc20'}
                ]}
              >
                {state.enemyPokemon && (
                  <Image 
                    source={{uri: state.enemyPokemon.artwork}}
                    style={styles.pokemonImage}
                  />
                )}
              </View>
              <Text style={styles.pokemonName}>
                {state.enemyPokemon?.name}
              </Text>
              <View style={styles.hpContainer}>
                <View style={styles.hpInfo}>
                  <Text>HP</Text>
                  <Text>{state.enemyHP}/{calculateHP(state.enemyPokemon)}</Text>
                </View>
                <View style={styles.hpBarBackground}>
                  <View 
                    style={[
                      styles.hpBar,
                      {width: `${(state.enemyHP / calculateHP(state.enemyPokemon)) * 100}%`}
                    ]}
                  />
                </View>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.selectionContainer}>
            {!state.playerPokemon ? (
              <View>
                <Text style={styles.selectionText}>Selecione seu Pokémon para a batalha!</Text>
                <PokemonSelector onSelect={handleSelectPlayerPokemon} buttonText="Escolher Pokémon" />
              </View>
            ) : (
              <View style={styles.selectedPokemonContainer}>
                <Text style={styles.subtitle}>Seu Pokémon</Text>
                <View 
                  style={[
                    styles.pokemonCircle,
                    {backgroundColor: `${getTypeColor(state.playerPokemon.types[0])}20`}
                  ]}
                >
                  <Image 
                    source={{uri: state.playerPokemon.artwork}}
                    style={styles.pokemonImage}
                  />
                </View>
                <Text style={styles.pokemonName}>
                  {state.playerPokemon.name}
                </Text>
                <TouchableOpacity 
                  style={styles.button}
                  onPress={startBattle}
                  disabled={!state.enemyPokemon}
                >
                  <Text style={styles.buttonText}>Iniciar Batalha</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        
        {/* Controles de Batalha */}
        {state.battleStarted && !state.battleEnded && (
          <View style={styles.battleControls}>
            <TouchableOpacity 
              style={[styles.attackButton, styles.normalAttack]}
              onPress={() => attack("normal")}
              disabled={state.turn !== "player"}
            >
              <Text style={styles.buttonText}>Ataque Normal</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.attackButton, styles.specialAttack]}
              onPress={() => attack("special")}
              disabled={state.turn !== "player"}
            >
              <Text style={styles.buttonText}>Ataque Especial</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.attackButton, styles.quickAttack]}
              onPress={() => attack("quick")}
              disabled={state.turn !== "player"}
            >
              <Text style={styles.buttonText}>Ataque Rápido</Text>
            </TouchableOpacity>
          </View>
        )}
        
        {/* Resultado da Batalha */}
        {state.battleEnded && (
          <View style={styles.battleResult}>
            <Text style={styles.resultTitle}>
              {state.winner === "player" ? "Você Venceu! 🎉" : "Você Perdeu! 😭"}
            </Text>
            <Text style={styles.resultText}>
              {state.winner === "player" 
                ? `Seu ${state.playerPokemon?.name} derrotou o ${state.enemyPokemon?.name} inimigo!` 
                : `Seu ${state.playerPokemon?.name} foi derrotado pelo ${state.enemyPokemon?.name} inimigo!`
              }
            </Text>
            <TouchableOpacity 
              style={styles.button}
              onPress={restartBattle}
            >
              <Text style={styles.buttonText}>Nova Batalha</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      
      {/* Logs de Batalha */}
      {state.battleStarted && (
        <View style={styles.logsContainer}>
          <Text style={styles.logsTitle}>Logs de Batalha</Text>
          <ScrollView style={styles.logs}>
            {state.logs.map((log, index) => (
              <Text key={index} style={styles.logEntry}>
                {log}
              </Text>
            ))}
          </ScrollView>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24
  },
  battleArena: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  battleGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  pokemonContainer: {
    flex: 1,
    alignItems: 'center'
  },
  subtitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8
  },
  pokemonCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8
  },
  pokemonImage: {
    width: 100,
    height: 100,
    resizeMode: 'contain'
  },
  pokemonName: {
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'capitalize',
    marginBottom: 4
  },
  hpContainer: {
    width: '100%',
    maxWidth: 150
  },
  hpInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4
  },
  hpBarBackground: {
    height: 12,
    backgroundColor: '#e0e0e0',
    borderRadius: 6
  },
  hpBar: {
    height: 12,
    backgroundColor: '#4caf50',
    borderRadius: 6
  },
  selectionContainer: {
    alignItems: 'center',
    padding: 24
  },
  selectionText: {
    fontSize: 16,
    marginBottom: 16,
    textAlign: 'center'
  },
  selectedPokemonContainer: {
    alignItems: 'center'
  },
  button: {
    backgroundColor: '#ef4444',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 16
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold'
  },
  battleControls: {
    marginTop: 24
  },
  attackButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8
  },
  normalAttack: {
    backgroundColor: '#3b82f6'
  },
  specialAttack: {
    backgroundColor: '#ef4444'
  },
  quickAttack: {
    backgroundColor: '#10b981'
  },
  battleResult: {
    alignItems: 'center',
    padding: 16,
    marginTop: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8
  },
  resultText: {
    textAlign: 'center',
    marginBottom: 16
  },
  logsContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1
  },
  logsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8
  },
  logs: {
    maxHeight: 200
  },
  logEntry: {
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  }
});

export default BattleScreen;