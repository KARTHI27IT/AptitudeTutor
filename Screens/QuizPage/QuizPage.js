// screens/QuizScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const sampleQuestions = [
  {
    id: 1,
    topic: "Percentages",
    question: "What is 20% of 150?",
    options: ["20", "25", "30", "35"],
    answer: "30",
    explanation: "20% of 150 = (20/100) × 150 = 30.",
  },
  {
    id: 2,
    topic: "Time & Work",
    question: "A can do a piece of work in 10 days. B can do it in 15 days. Together, how many days?",
    options: ["5", "6", "7", "8"],
    answer: "6",
    explanation: "Work rates: A = 1/10, B = 1/15 ⇒ Together = 1/10 + 1/15 = 1/6. So, 6 days.",
  },
];

export default function QuizScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [timer, setTimer] = useState(60); // 60 seconds for demo

  useEffect(() => {
    if (timer > 0 && !showResult) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
    if (timer === 0) {
      setShowResult(true);
    }
  }, [timer, showResult]);

  const currentQuestion = sampleQuestions[currentIndex];

  const handleAnswer = (option) => {
    setSelected(option);
    if (option === currentQuestion.answer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < sampleQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelected(null);
    } else {
      setShowResult(true);
    }
  };

  if (showResult) {
    return (
      <View style={styles.container}>
        <Text style={styles.resultText}>Quiz Finished 🎉</Text>
        <Text style={styles.resultScore}>
          Your Score: {score} / {sampleQuestions.length}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Timer */}
      <Text style={styles.timer}>⏱ Time Left: {timer}s</Text>

      {/* Question */}
      <Text style={styles.question}>
        Q{currentIndex + 1}. {currentQuestion.question}
      </Text>

      {/* Options */}
      {currentQuestion.options.map((opt, i) => (
        <TouchableOpacity
          key={i}
          style={[
            styles.option,
            selected === opt && {
              backgroundColor:
                opt === currentQuestion.answer ? "#4CAF50" : "#F44336",
            },
          ]}
          onPress={() => handleAnswer(opt)}
          disabled={selected !== null}
        >
          <Text style={styles.optionText}>{opt}</Text>
        </TouchableOpacity>
      ))}

      {/* Explanation */}
      {selected && (
        <Text style={styles.explanation}>
          Explanation: {currentQuestion.explanation}
        </Text>
      )}

      {/* Next button */}
      {selected && (
        <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
          <Text style={styles.nextText}>
            {currentIndex + 1 < sampleQuestions.length ? "Next Question" : "Finish"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6fa",
    padding: 20,
    justifyContent: "center",
  },
  timer: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  question: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 20,
  },
  option: {
    backgroundColor: "#e0e7ff",
    padding: 12,
    marginVertical: 6,
    borderRadius: 10,
  },
  optionText: {
    fontSize: 16,
    color: "#333",
  },
  explanation: {
    marginTop: 15,
    fontSize: 14,
    color: "#555",
    fontStyle: "italic",
  },
  nextBtn: {
    backgroundColor: "#3b82f6",
    marginTop: 20,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  nextText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  resultText: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 15,
  },
  resultScore: {
    fontSize: 18,
    color: "#333",
  },
});
