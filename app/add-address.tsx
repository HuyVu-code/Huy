import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    SafeAreaView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function AddAddressScreen() {
  const router = useRouter();
  const [newAddress, setNewAddress] = useState("");

  const handleSave = async () => {
    if (!newAddress.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập địa chỉ cụ thể!");
      return;
    }
    try {
      await AsyncStorage.setItem("user_delivery_address", newAddress.trim());
      Alert.alert("Thành công", "Đã lưu địa chỉ mới!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nhập địa chỉ mới</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>Địa chỉ giao hàng</Text>
        <TextInput
          placeholder="Số nhà, tên đường, phường/quận..."
          placeholderTextColor="#666"
          style={styles.input}
          value={newAddress}
          onChangeText={setNewAddress}
          multiline
          autoFocus
        />
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveText}>XÁC NHẬN</Text>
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
    padding: 20,
    backgroundColor: "#262626",
    paddingTop: 50,
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  content: { padding: 20 },
  label: { color: "#999", marginBottom: 10 },
  input: {
    backgroundColor: "#262626",
    color: "#fff",
    padding: 15,
    borderRadius: 12,
    minHeight: 120,
    textAlignVertical: "top",
    borderWidth: 1,
    borderColor: "#333",
  },
  saveBtn: {
    backgroundColor: "#EE4D2D",
    marginTop: 20,
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  saveText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
