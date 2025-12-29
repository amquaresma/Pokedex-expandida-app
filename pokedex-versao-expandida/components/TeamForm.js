import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { formatName } from '../utils/utils';
import { getPokemon } from '../utils/api/graphqlClient';
import TypeBadge from './TypeBadge';



const TeamForm = ({ initialData, onSave, onCancel, capturedPokemon = [] }) => {
  const [teamName, setTeamName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [selectedPokemon, setSelectedPokemon] = useState(initialData?.pokemon || []);
};

const styles = StyleSheet.create({
});

export default TeamForm;