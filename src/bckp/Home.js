// src/Screens/Home.js
import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { Linking, Text, TouchableOpacity } from 'react-native';

export default function Home() {
  const nav = useNavigation();

  const handleOpenLink = () => {
    Linking.openURL('https://google.com').catch(err =>
      console.error('Failed to open link:', err)
    );
    // nav.navigate('Profile', { username: 'exampleuser' });
  };

  return (
    <TouchableOpacity onPress={handleOpenLink}>
      <Text style={{ color: 'blue', textDecorationLine: 'underline' }}>
        Open in App
      </Text>
    </TouchableOpacity>
  );
}
