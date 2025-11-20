import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GoogleGenerativeAI } from "@google/generative-ai";
import firestore from "@react-native-firebase/firestore";

// 🔥 Firebase Auto-initialization
console.log("✅ Firebase handled automatically by React Native Firebase");

// 🔑 Gemini API Setup
const GEMINI_API_KEY = "AIzaSyDfWYp1GEJB63Ixs3FqJtrPieH1hP0sczw"; // ⚠️ replace with your real key
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

export default function App() {
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔥 Firestore real-time listener
  useEffect(() => {
    const unsubscribe = firestore()
      .collection("messages")
      .orderBy("createdAt", "desc")
      .onSnapshot((snapshot) => {
        const allMessages = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMessages(allMessages);
      });

    return () => unsubscribe();
  }, []);

  // ✉️ Handle sending message
  const handleSend = async () => {
    if (inputText.trim() === "") return;
    const text = inputText.trim();
    setInputText("");

    try {
      await firestore().collection("messages").add({
        text,
        sender: "user",
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      setLoading(true);
      setMessages((prev) => [
        { id: "loading", text: "🤖 Thinking...", sender: "bot", temp: true },
        ...prev,
      ]);

      const aiReply = await sendToGeminiAI(text);

      setMessages((prev) => prev.filter((msg) => !msg.temp));

      await firestore().collection("messages").add({
        text: aiReply,
        sender: "bot",
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      setLoading(false);
    } catch (err) {
      console.error("❌ Firestore Error:", err);
      setLoading(false);
    }
  };

  // 🤖 Gemini Integration
  const sendToGeminiAI = async (prompt) => {
    try {
      const result = await model.generateContent(prompt);
      const aiText =
        result?.response?.text?.() ||
        "⚠️ Gemini did not return a valid response.";
      return aiText;
    } catch (err) {
      console.error("❌ Gemini SDK Error:", err);
      return `⚠️ AI Error: ${err.message || "Unknown error"}`;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          inverted
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "flex-end",
            paddingBottom: 10, // ✅ prevents extra space
          }}
          renderItem={({ item }) => (
            <View
              style={[
                styles.messageBubble,
                item.sender === "user" ? styles.userBubble : styles.botBubble,
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  item.sender === "user" ? styles.userText : styles.botText,
                ]}
              >
                {item.text}
              </Text>
            </View>
          )}
        />

        {/* ✍️ Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="Ask me anything..."
            placeholderTextColor="#999"
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />
          <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
            <Text style={styles.sendButtonText}>SEND</Text>
          </TouchableOpacity>
        </View>

        <StatusBar barStyle="dark-content" />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// 🎨 Styles
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f9f9f9" },
  container: { flex: 1, backgroundColor: "#f9f9f9", paddingTop: 40 },
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 45,
    backgroundColor: "#fff",
  },
  sendButton: {
    marginLeft: 10,
    backgroundColor: "#007AFF",
    borderRadius: 25,
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  sendButtonText: { color: "#fff", fontWeight: "bold" },
  messageBubble: {
    marginVertical: 4,
    marginHorizontal: 10,
    padding: 10,
    borderRadius: 15,
    maxWidth: "80%",
  },
  userBubble: { alignSelf: "flex-end", backgroundColor: "#DCF8C6" },
  botBubble: { alignSelf: "flex-start", backgroundColor: "#EAEAEA" },
  messageText: { fontSize: 16 },
  userText: { color: "#000" },
  botText: { color: "#333" },
});







