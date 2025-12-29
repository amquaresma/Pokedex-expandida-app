import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getTypeColor } from '../utils/utils';

/**
 * Componente para exibir um badge de tipo de Pokémon
 * @param {Object} props - Propriedades do componente
 * @param {string} props.type - Nome do tipo de Pokémon
 * @param {string} props.size - Tamanho do badge (sm, md, lg)
 * @param {string} props.className - Classes CSS adicionais
 */
const TypeBadge = ({ type, size = 'md', className }) => {
  if (!type) return null;
  
  // Determinar tamanho do badge
  let badgeSize;
  let textSize;
  switch (size) {
    case 'sm':
      badgeSize = styles.badgeSm;
      textSize = styles.textSm;
      break;
    case 'lg':
      badgeSize = styles.badgeLg;
      textSize = styles.textLg;
      break;
    default:
      badgeSize = styles.badgeMd;
      textSize = styles.textMd;
  }
  
  // Formatar nome do tipo (primeira letra maiúscula)
  const formattedType = type.charAt(0).toUpperCase() + type.slice(1);
  
  return React.createElement(View, {
    style: [
      styles.badge,
      badgeSize,
      { backgroundColor: getTypeColor(type) }
    ]
  }, [
    React.createElement(Text, {
      key: "text",
      style: [styles.text, textSize]
    }, formattedType)
  ]);
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSm: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 12,
  },
  badgeMd: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeLg: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  text: {
    color: 'white',
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  textSm: {
    fontSize: 10,
  },
  textMd: {
    fontSize: 12,
  },
  textLg: {
    fontSize: 14,
  },
});

export default TypeBadge;