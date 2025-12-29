import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// Valor máximo para os stats do Pokémon (para cálculo de proporção)
const MAX_STAT_VALUE = 180;

const StatBar = ({ name, value, maxValue = MAX_STAT_VALUE, showValue = true }) => {
  // Calcular a porcentagem preenchida (limitada a 100%)
  const percentage = Math.min(100, (value / maxValue) * 100);
  
  // Determinar a cor com base no valor
  const getColorByValue = (value) => {
    if (value < 50) return '#f87171'; // Vermelho (fraco)
    if (value < 80) return '#fbbf24'; // Amarelo (médio)
    if (value < 120) return '#34d399'; // Verde (bom)
    return '#818cf8'; // Azul/Roxo (excelente)
  };

  return (
    <View style={styles.container}>
      <View style={styles.labelContainer}>
        <Text style={styles.label}>{name}</Text>
        {showValue && <Text style={styles.value}>{value}</Text>}
      </View>
      <View style={styles.barBackground}>
        <View 
          style={[
            styles.bar, 
            { 
              width: `${percentage}%`,
              backgroundColor: getColorByValue(value)
            }
          ]} 
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  label: {
    fontSize: 12,
    color: '#555',
  },
  value: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#555',
  },
  barBackground: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 4,
  },
});

export default StatBar;