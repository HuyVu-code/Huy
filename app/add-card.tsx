import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Modal,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

export default function AddCardScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [cardNumber, setCardNumber] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\D/g, "");
    const matched = cleaned.match(/.{1,4}/g);
    return matched ? matched.join(" ") : cleaned;
  };

  const handleAddCard = () => {
    const cleanNumber = cardNumber.replace(/\s/g, "");
    if (cleanNumber === "4242424242424242") {
      setIsProcessing(true);
      setTimeout(() => {
        setIsProcessing(false);
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          router.push({
            pathname: "/payment-method",
            params: {
              ...params,
              currentMethod: "Thẻ Tín dụng/ Ghi nợ",
              cardLabel: "Visa **** 4242", // Gửi nhãn thẻ về
            },
          });
        }, 1500);
      }, 1000);
    } else {
      alert("Số thẻ test là 4242 4242 4242 4242");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Modal transparent visible={showSuccess || isProcessing}>
        <View style={styles.modalOverlay}>
          <View style={styles.successCard}>
            {isProcessing ? (
              <ActivityIndicator size="large" color="#EE4D2D" />
            ) : (
              <Ionicons name="checkmark-circle" size={80} color="#4CAF50" />
            )}
            <Text style={styles.successText}>
              {isProcessing ? "Đang xác thực..." : "Thêm thẻ thành công!"}
            </Text>
          </View>
        </View>
      </Modal>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Card</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView style={styles.content}>
        <View style={styles.rowBetween}>
          <Text style={styles.label}>Thông tin thẻ</Text>
        </View>
        <TextInput
          placeholder="Số thẻ"
          placeholderTextColor="#555"
          style={styles.input}
          keyboardType="numeric"
          maxLength={19}
          value={cardNumber}
          onChangeText={(t) => setCardNumber(formatCardNumber(t))}
        />
        <View style={styles.inputRow}>
          <TextInput
            placeholder="TT/NN"
            placeholderTextColor="#555"
            style={[styles.input, { flex: 1, marginRight: 10 }]}
          />
          <TextInput
            placeholder="CVV"
            placeholderTextColor="#555"
            style={[styles.input, { flex: 0.5 }]}
            secureTextEntry
          />
        </View>
        <TextInput
          placeholder="Họ và tên chủ thẻ"
          placeholderTextColor="#555"
          style={styles.input}
          autoCapitalize="characters"
        />
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.doneBtn,
            cardNumber.replace(/\s/g, "").length === 16 && {
              backgroundColor: "#EE4D2D",
            },
          ]}
          onPress={handleAddCard}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>Hoàn thành</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: "#262626",
    paddingTop: 50,
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  content: { padding: 20 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  label: { color: "#fff", fontSize: 15, fontWeight: "600" },
  input: {
    backgroundColor: "#262626",
    color: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#333",
  },
  inputRow: { flexDirection: "row" },
  footer: { padding: 20 },
  doneBtn: {
    backgroundColor: "#333",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  successCard: {
    backgroundColor: "#262626",
    padding: 40,
    borderRadius: 20,
    alignItems: "center",
  },
  successText: { color: "#fff", marginTop: 20, fontWeight: "bold" },
});
