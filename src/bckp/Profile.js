// src/Screens/Profile.js
import React from 'react';
import { View, Text, Linking, Pressable } from 'react-native';

export default function ProfileScreen({ route }) {
  const handleOpenLink = () => {
    Linking.openURL('flipkart://app.example.com').catch(err =>
      console.error('Failed to open link:', err)
    );
  };

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Profile Screen</Text>
      <Pressable onPress={handleOpenLink} style={{ marginVertical: 20 }}>
        <Text style={{ color: 'blue', textDecorationLine: 'underline' }}>
          Open in App
        </Text>
      </Pressable>
      <Text>{route.params.username}</Text>
    </View>
  );
}
