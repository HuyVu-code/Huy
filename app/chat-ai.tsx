import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const QUICK_QUESTIONS = [
  "Món nào rẻ nhất? 💸",
  "Tư vấn món ngon nhất! 🔥",
  "Phí ship bao nhiêu? 🚚",
  "Địa chỉ shop ở đâu? 📍"
];

// 👇 ĐÃ THAY TOÀN BỘ LINK ẢNH SANG UNSPLASH (BAO KHÔNG LỖI)
const MENU_IMAGES: Record<string, string> = {
  // Dùng ảnh Street Food tương tự cho Bánh tráng trộn
  "bánh tráng": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=500&q=80",
  "trà sữa": "https://images.unsplash.com/photo-1558857563-b371033873b8?w=500&q=80",
  "gà rán": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=500&q=80",
  "cơm gà": "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=500&q=80",
  // Ảnh bún phở ngon lành
  "bún bò": "https://images.unsplash.com/photo-1582878826618-c053af6b464a?w=500&q=80",
  "hồng trà": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500&q=80"
};

export default function ChatAIScreen() {
  const router = useRouter();
  const [messages, setMessages] = useState([
    { id: '1', text: "Huy Food AI chào bro! Bro cần tìm món rẻ, món ngon hay hỏi thông tin gì cứ nói tui nha! 🍔🥤", isBot: true }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const askAI = async (userPrompt: string) => {
    // Key Groq của bro
    const API_KEY = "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";
    const url = "https://api.groq.com/openai/v1/chat/completions";

    const storeContext = `
      Bạn là nhân viên tư vấn vui tính của shop 'Huy Food'.
      Menu thực tế:
      - Bánh tráng trộn: 25.000đ (Rẻ nhất).
      - Trà sữa trân châu: 30.000đ.
      - Gà Rán Sốt Cay: 35.000đ (Hot).
      - Hồng Trà Đào: 40.000đ.
      - Bún Bò Huế: 40.000đ.
      - Cơm Gà Xối Mỡ: 45.000đ.
      
      Phí ship: 16k. Địa chỉ: Thủ Đức.
      Yêu cầu: Gọi khách là 'bro', thân thiện, ngắn gọn dưới 50 từ. Viết đúng tên món để hiện ảnh.
    `;

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: storeContext },
            { role: "user", content: userPrompt }
          ],
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Lỗi Groq:", errorText);
        return "Server đang bận, bro đợi tí nhé!";
      }

      const data = await response.json();

      if (data.choices && data.choices[0].message.content) {
        return data.choices[0].message.content;
      }

      return "AI đang suy nghĩ...";

    } catch (error: any) {
      console.error("Lỗi kết nối:", error);
      return "Lỗi mạng rồi bro ơi!";
    }
  };

  const detectImage = (text: string) => {
    const lowerText = text.toLowerCase();
    for (const [key, url] of Object.entries(MENU_IMAGES)) {
      if (lowerText.includes(key)) return url;
    }
    return null;
  };

  const handleSend = async (text: string) => {
    const messageContent = text || inputText;
    if (messageContent.trim() === "") return;

    const userMsg = { id: Date.now().toString(), text: messageContent, isBot: false };
    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    const aiResponse = await askAI(messageContent);
    const botMsg = { id: (Date.now() + 1).toString(), text: aiResponse, isBot: true };

    setMessages(prev => [...prev, botMsg]);
    setLoading(false);

    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 200);
  };

  const renderMessage = ({ item }: { item: any }) => {
    const detectedImage = item.isBot ? detectImage(item.text) : null;
    return (
      <View style={[styles.msgWrapper, item.isBot ? { alignItems: 'flex-start' } : { alignItems: 'flex-end' }]}>
        <View style={[styles.msgBox, item.isBot ? styles.botBox : styles.userBox]}>
          <Text style={{ color: "#fff", fontSize: 14, lineHeight: 22 }}>{item.text}</Text>
        </View>

        {detectedImage && (
          <View style={styles.imageCard}>
            <Image
              source={{ uri: detectedImage }}
              style={styles.foodImage}
              resizeMode="cover"
            />
            <Text style={styles.imageCaption}>Món ngon gợi ý cho bro 👆</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="chevron-down" size={28} color="#fff" /></TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.headerTitle}>Huy Food AI</Text>
          <Text style={{ color: '#28a745', fontSize: 11 }}>● Groq Online</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 15 }}
        renderItem={renderMessage}
      />

      {!loading && (
        <View style={{ paddingVertical: 10 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15 }}>
            {QUICK_QUESTIONS.map((q, idx) => (
              <TouchableOpacity key={idx} style={styles.quickBtn} onPress={() => handleSend(q)}>
                <Text style={styles.quickText}>{q}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
        <View style={styles.inputArea}>
          <TextInput
            style={styles.input}
            placeholder="Hỏi món ngon..."
            placeholderTextColor="#999"
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={() => handleSend("")}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={() => handleSend("")}>
            {loading ? <ActivityIndicator color="#fff" /> : <Ionicons name="send" size={20} color="#fff" />}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A" },
  header: { flexDirection: "row", padding: 15, backgroundColor: "#262626", alignItems: "center", paddingTop: 50, borderBottomWidth: 1, borderColor: '#333' },
  headerTitle: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  msgWrapper: { marginBottom: 15, width: '100%' },
  msgBox: { padding: 14, borderRadius: 18, maxWidth: "85%" },
  botBox: { backgroundColor: "#333", borderBottomLeftRadius: 2 },
  userBox: { backgroundColor: "#EE4D2D", borderBottomRightRadius: 2 },
  imageCard: { marginTop: 8, backgroundColor: '#262626', padding: 8, borderRadius: 12, maxWidth: 200 },
  foodImage: { width: 180, height: 120, borderRadius: 8, backgroundColor: '#444' }, // Thêm màu nền xám để lúc load không bị đen thui
  imageCaption: { color: '#EE4D2D', fontSize: 11, marginTop: 5, fontWeight: 'bold', textAlign: 'center' },
  quickBtn: { backgroundColor: "rgba(238, 77, 45, 0.1)", borderWidth: 1, borderColor: "#EE4D2D", borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8, marginRight: 8 },
  quickText: { color: "#EE4D2D", fontSize: 13, fontWeight: '500' },
  inputArea: { flexDirection: "row", padding: 15, backgroundColor: "#262626", alignItems: "center", borderTopWidth: 1, borderColor: '#333' },
  input: { flex: 1, backgroundColor: "#333", borderRadius: 25, paddingHorizontal: 15, height: 45, color: "#fff" },
  sendBtn: { backgroundColor: "#EE4D2D", width: 45, height: 45, borderRadius: 25, justifyContent: "center", alignItems: "center", marginLeft: 10 }
});