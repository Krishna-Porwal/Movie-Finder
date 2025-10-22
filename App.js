// Import reanimated FIRST to ensure proper initialization
import 'react-native-reanimated';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text } from 'react-native';
import Navigation from './navigation';
import './global.css';

export default function App() {
  return (
    <>
     
      <Navigation />
      
    </>
  );
}
