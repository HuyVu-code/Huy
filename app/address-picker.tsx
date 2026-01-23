import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function AddressPickerScreen() {
  const router = useRouter();
  const [currentAddress, setCurrentAddress] = useState("Đang định vị...");

  useEffect(() => {
    const loadAddr = async () => {
      const saved = await AsyncStorage.getItem("user_delivery_address");
      if (saved) setCurrentAddress(saved);
    };
    loadAddr();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chọn địa chỉ</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>ĐỊA CHỈ HIỆN TẠI</Text>
        <View style={styles.addressCardActive}>
          <Ionicons name="location" size={20} color="#EE4D2D" />
          <Text style={styles.addressTextActive}>{currentAddress}</Text>
        </View>

        {/* NÚT THÊM ĐỊA CHỈ MỚI */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push("/add-address")}
        >
          <Ionicons name="add-circle-outline" size={22} color="#EE4D2D" />
          <Text style={styles.addButtonText}>Thêm địa chỉ mới</Text>
        </TouchableOpacity>
      </ScrollView>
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
  content: { flex: 1, padding: 20 },
  sectionTitle: {
    color: "#666",
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 15,
  },
  addressCardActive: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#262626",
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EE4D2D",
    marginBottom: 20,
  },
  addressTextActive: { color: "#fff", flex: 1, marginLeft: 10 },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
    borderWidth: 1,
    borderColor: "#EE4D2D",
    borderStyle: "dashed",
    borderRadius: 12,
  },
  addButtonText: { color: "#EE4D2D", fontWeight: "bold", marginLeft: 10 },
});
