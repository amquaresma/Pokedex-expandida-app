import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const MobileNavigation = ({ navigation, state }) => {
  const menuItems = [
    { path: 'Home', label: 'Início', icon: 'home' },
    { path: 'Collection', label: 'Coleção', icon: 'catching-pokemon' },
    { path: 'TeamBuilder', label: 'Times', icon: 'group' },
    { path: 'Battle', label: 'Batalha', icon: 'bolt' },
    { path: 'Profile', label: 'Perfil', icon: 'person' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navigationBar}>
        {menuItems.map((item, index) => {
          const isActive = state.routes[state.index].name === item.path;
          
          return (
            <TouchableOpacity
              key={index}
              style={styles.navItem}
              onPress={() => navigation.navigate(item.path)}
            >
              <MaterialIcons
                name={item.icon}
                size={24}
                color={isActive ? '#ef4444' : '#666'}
              />
              <Text
                style={[
                  styles.navLabel,
                  isActive && styles.activeNavLabel
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eeeeee',
  },
  navigationBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  navItem: {
    alignItems: 'center',
    padding: 8,
  },
  navLabel: {
    fontSize: 12,
    marginTop: 4,
    color: '#666',
  },
  activeNavLabel: {
    color: '#ef4444',
    fontWeight: 'bold',
  },
});

export default MobileNavigation;