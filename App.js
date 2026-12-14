import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DataProvider } from './src/context/DataContext';
import { colors } from './src/theme';
import VehicleListScreen from './src/screens/VehicleListScreen';
import VehicleFormScreen from './src/screens/VehicleFormScreen';
import VehicleDetailScreen from './src/screens/VehicleDetailScreen';
import RecordFormScreen from './src/screens/RecordFormScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <DataProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: colors.primary },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: '700' },
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="Vehicles" component={VehicleListScreen} options={{ title: 'My Garage' }} />
            <Stack.Screen name="VehicleForm" component={VehicleFormScreen} options={{ title: 'Vehicle' }} />
            <Stack.Screen name="VehicleDetail" component={VehicleDetailScreen} options={{ title: 'Vehicle Health' }} />
            <Stack.Screen name="RecordForm" component={RecordFormScreen} options={{ title: 'Service Record' }} />
          </Stack.Navigator>
        </NavigationContainer>
      </DataProvider>
    </SafeAreaProvider>
  );
}
