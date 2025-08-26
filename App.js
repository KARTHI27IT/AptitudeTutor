import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MainTabNavigator from './Navigation/MainTabNavigator';
import ChatbotScreen from './Screens/ChatbotScreen/ChatbotScreen';
import QuizScreen from './Screens/QuizPage/QuizPage';

// Import the new screens
import LandingPageScreen from './Screens/LandingPageScreen/LandingPageScreen';
import LoginScreen from './Screens/Auth/LoginScreen/LoginScreen';
import SignupScreen from './Screens/Auth/SignupScreen/SignupScreen';
import ProfileScreen from './Screens/ProfileScreen/ProfileScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Landing" // 👈 Start with Landing Page
        screenOptions={{ headerShown: false }}
      >
        {/* Auth Flow */}
        <Stack.Screen name="Landing" component={LandingPageScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />

        {/* Main App Flow */}
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />

        {/* Extra Screens */}
        <Stack.Screen name="Chatbot" component={ChatbotScreen} />
        <Stack.Screen name="Quiz" component={QuizScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
