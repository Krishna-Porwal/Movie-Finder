
import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './screens/HomeScreen';
import MovieScreen from './screens/MovieScreen';
import PersonScreen from './screens/PersonScreen';
import SearchScreen from './screens/SearchScreen';
import ListScreen from './screens/ListScreen';
import WatchLaterScreen from './screens/WatchLaterScreen';

const Stack = createNativeStackNavigator();

export default function Navigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home"  options={{headerShown:false}}    component={HomeScreen} />
        <Stack.Screen name="Movie"  options={{headerShown:false}}    component={MovieScreen} />
        <Stack.Screen name="Person"  options={{headerShown:false}}    component={PersonScreen} />
  <Stack.Screen name="Search"  options={{headerShown:false}}    component={SearchScreen} />
  <Stack.Screen name="List"  options={{headerShown:false}}    component={ListScreen} />
  <Stack.Screen name="WatchLater"  options={{headerShown:false}}    component={WatchLaterScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}