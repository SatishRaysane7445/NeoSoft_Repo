import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'react-native';

// 🔥 Firebase Modular SDK
import { getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';

// 🔥 App Firebase instance (centralized)
import { app } from './firebaseConfig';

// 🔐 Gemini API key (set via env/Config; fallback to empty string)
const GEMINI_API_KEY = '';

// 🏁 Ensure Firebase app is available (from firebaseConfig)
// When hot-reloading, reuse the existing app
const appInstance = getApps().length === 0 ? app : getApp();
const db = getFirestore(appInstance);
console.log('✅ Firebase Initialized:', app.name);

export default function App() {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // 📥 Real-time Firestore listener
  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allMessages = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(allMessages);
    });
    return () => unsubscribe();
  }, []);

  // ✉️ Send user message + get Gemini AI reply
  const handleSend = async () => {
    if (inputText.trim() === '') return;

    const text = inputText.trim();
    setInputText('');

    try {
      // 1️⃣ Save user message
      await addDoc(collection(db, 'messages'), {
        text,
        sender: 'user',
        createdAt: serverTimestamp(),
      });
      console.log('💾 User message saved');

      // 2️⃣ Get AI response
      setLoading(true);
      const aiText = await sendToGeminiAI(text);
      setLoading(false);

      // 3️⃣ Save AI response
      await addDoc(collection(db, 'messages'), {
        text: aiText,
        sender: 'bot',
        createdAt: serverTimestamp(),
      });
      console.log('🤖 AI reply saved');
    } catch (error) {
      console.error('❌ Error:', error);
      setLoading(false);
    }
  };

  // 🧠 Gemini API integration
  const sendToGeminiAI = async (prompt) => {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const data = await response.json();
      const aiMessage =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        '⚠️ Gemini did not return a response.';
      return aiMessage;
    } catch (err) {
      console.error('❌ Gemini API Error:', err);
      return '⚠️ Error fetching AI response.';
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* 💬 Chat Messages */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        inverted
        renderItem={({ item }) => (
          <View
            style={[
              styles.messageBubble,
              item.sender === 'user'
                ? styles.userBubble
                : styles.botBubble,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                item.sender === 'user'
                  ? styles.userText
                  : styles.botText,
              ]}
            >
              {item.text}
            </Text>
          </View>
        )}
      />

      {loading && (
        <ActivityIndicator size="small" color="#007AFF" style={{ margin: 8 }} />
      )}

      {/* ✍️ Input Section */}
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
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9', paddingTop: 40 },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 45,
    backgroundColor: '#fff',
  },
  sendButton: {
    marginLeft: 10,
    backgroundColor: '#007AFF',
    borderRadius: 25,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  sendButtonText: { color: '#fff', fontWeight: 'bold' },
  messageBubble: {
    marginVertical: 4,
    marginHorizontal: 10,
    padding: 10,
    borderRadius: 15,
    maxWidth: '80%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#DCF8C6',
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#EAEAEA',
  },
  messageText: { fontSize: 16 },
  userText: { color: '#000' },
  botText: { color: '#333' },
});
