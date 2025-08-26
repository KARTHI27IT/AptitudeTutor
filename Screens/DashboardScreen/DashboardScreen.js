import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";

export default function DashboardScreen({ navigation }) {
  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <Text style={styles.headerText}>Welcome Back 👋</Text>

      {/* Highlights */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Highlights</Text>

        <View style={[styles.card, styles.cardBlue]}>
          <Text style={styles.cardTitle}>🔥 Daily Challenge</Text>
          <Text>Test your skills with today’s problem!</Text>
        </View>

        <View style={[styles.card, styles.cardGreen]}>
          <Text style={styles.cardTitle}>⭐ Recommended Quiz</Text>
          <Text>Based on your last practice session.</Text>
        </View>
      </View>

      {/* Quick Links */}
      <Text style={styles.sectionTitle}>Quick Links</Text>
      <View style={styles.quickLinks}>
        <TouchableOpacity
          style={[styles.quickCard, styles.cardPurple]}
          onPress={() => navigation.navigate("Chatbot")}
        >
          <Text style={styles.quickText}>Chatbot Tutor</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickCard, styles.cardPink]}
          onPress={() => navigation.navigate("Quiz")}
        >
          <Text style={styles.quickText}>Quizzes</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },
  headerText: {
    fontSize: 24, // text-2xl
    fontWeight: "bold",
    marginBottom: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18, // text-lg
    fontWeight: "600",
    marginBottom: 8,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  cardBlue: {
    backgroundColor: "#bfdbfe", // Tailwind bg-blue-100
  },
  cardGreen: {
    backgroundColor: "#bbf7d0", // Tailwind bg-green-100
  },
  quickLinks: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  quickCard: {
    width: "48%",
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    alignItems: "center",
  },
  quickText: {
    fontWeight: "bold",
    textAlign: "center",
  },
  cardPurple: {
    backgroundColor: "#e9d5ff", // Tailwind bg-purple-200
  },
  cardPink: {
    backgroundColor: "#fbcfe8", // Tailwind bg-pink-200
  },
});
