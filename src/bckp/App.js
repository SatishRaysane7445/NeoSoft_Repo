import React, { useEffect, useRef } from 'react';
import { Linking } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import Home from './src/Screens/Home';
import ProfileScreen from './src/Screens/Profile';

const Stack = createStackNavigator();
const navigationRef = React.createRef();

const linking = {
  prefixes: ['myapp://'], // example deep link prefix
  config: {
    screens: {
      Home: 'home',
      Profile: 'profile/:username',
    },
  },
};

export default function App() {
  useEffect(() => {
    const handleDeepLink = ({ url }) => {
      const route = url.replace(/.*?:\/\//g, '');
      console.log(route, "::route");
      const [routeName, username] = route.split('/');

      console.log('Received deep link:', routeName, "::", username);
      if (routeName === 'profile' && username) {
        navigationRef.current?.navigate('Profile', { username });
      } else {
        navigationRef.current?.navigate('Home');
      }
      console.log('Navigating via deeplink:');
    };

    const subscription = Linking.addEventListener('url', handleDeepLink);
    return () => subscription.remove();
  }, []);

  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={({ route }) => ({ title: route.params.username })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}