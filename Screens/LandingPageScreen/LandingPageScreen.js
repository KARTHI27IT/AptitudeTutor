import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";

export default function LandingPageScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AptitudeTutor</Text>
      <Text style={styles.subtitle}>Your AI-powered Aptitude Mentor</Text>

      <TouchableOpacity
        onPress={() => navigation.navigate("Login")}
        style={styles.loginButton}
      >
        <Text style={styles.loginText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate("Signup")}
        style={styles.signupButton}
      >
        <Text style={styles.signupText}>Sign Up</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2563EB", // blue-600
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 18,
    color: "#4B5563", // gray-600
    marginBottom: 32,
    textAlign: "center",
  },
  loginButton: {
    backgroundColor: "#2563EB", // blue-600
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
    width: "100%",
    marginBottom: 16,
  },
  loginText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 18,
  },
  signupButton: {
    borderWidth: 1,
    borderColor: "#2563EB",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
    width: "100%",
  },
  signupText: {
    color: "#2563EB",
    textAlign: "center",
    fontSize: 18,
  },
});
