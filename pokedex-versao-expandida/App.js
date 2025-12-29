import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MaterialIcons } from '@expo/vector-icons';

import HomeScreen from './screens/HomeScreen';
import BattleScreen from './screens/BattleScreen';
import NotFoundScreen from './screens/NotFoundScreen';
import SearchScreen from './screens/SearchScreen'; 
import CollectionScreen from './screens/CollectionScreen';
import TeamBuilderScreen from './screens/TeamBuilderScreen';
import ProfileScreen from './screens/ProfileScreen';
import PokemonDetailScreen from './screens/PokemonDetailScreen';
import TeamDetailScreen from './screens/TeamDetailScreen';
import RegionMapScreen from './screens/RegionMapScreen';
import StatsComparerScreen from './screens/StatsComparerScreen';
import PokemonQuizScreen from './screens/PokemonQuizScreen';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 300000, 
    },
  },
});

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'Collection') {
            iconName = 'catching-pokemon';
          } else if (route.name === 'TeamBuilder') {
            iconName = 'group';
          } else if (route.name === 'Battle') {
            iconName = 'bolt';
          } else if (route.name === 'Profile') {
            iconName = 'person';
          }

          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#ef4444',
        tabBarInactiveTintColor: '#666',
        tabBarStyle: {
          paddingBottom: 5,
          height: 60,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ title: 'Início' }}
      />
      <Tab.Screen 
        name="Collection" 
        component={CollectionScreen}
        options={{ title: 'Coleção' }}
      />
      <Tab.Screen 
        name="TeamBuilder" 
        component={TeamBuilderScreen}
        options={{ title: 'Times' }}
      />
      <Tab.Screen 
        name="Battle" 
        component={BattleScreen}
        options={{ title: 'Batalha' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ title: 'Perfil' }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer>
          <StatusBar style="auto" />
          <Stack.Navigator 
            screenOptions={{
              headerStyle: {
                backgroundColor: '#ef4444',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          >
            <Stack.Screen 
              name="Main" 
              component={TabNavigator} 
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Search" 
              component={SearchScreen}
              options={{ title: 'Buscar Pokémon' }}
            />
            <Stack.Screen 
              name="PokemonDetail" 
              component={PokemonDetailScreen}
              options={{ title: 'Detalhes do Pokémon' }}
            />
            <Stack.Screen 
              name="TeamDetail" 
              component={TeamDetailScreen}
              options={{ title: 'Detalhes do Time' }}
            />
            <Stack.Screen 
              name="RegionMap" 
              component={RegionMapScreen}
              options={{ title: 'Mapa de Regiões' }}
            />
            <Stack.Screen 
              name="StatsComparer" 
              component={StatsComparerScreen}
              options={{ title: 'Comparador de Status' }}
            />
            <Stack.Screen 
              name="PokemonQuiz" 
              component={PokemonQuizScreen}
              options={{ title: 'Quiz Pokémon' }}
            />
            <Stack.Screen 
              name="NotFound" 
              component={NotFoundScreen}
              options={{ title: 'Página não encontrada' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
