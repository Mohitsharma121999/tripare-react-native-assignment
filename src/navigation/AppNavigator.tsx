import React from 'react';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useColorScheme } from 'react-native';
import { BreedDetailsScreen } from '../screens/BreedDetails/BreedDetailsScreen';
import { BreedListScreen } from '../screens/BreedList/BreedListScreen';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const scheme = useColorScheme();

  return (
    <NavigationContainer theme={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack.Navigator>
        <Stack.Screen
          name="BreedList"
          component={BreedListScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="BreedDetails"
          component={BreedDetailsScreen}
          options={{ title: 'Breed' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}