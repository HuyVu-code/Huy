import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
    Alert,
    Clipboard,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function ManualPaymentScreen() {
  const router = useRouter();
  const { total, orderId } = useLocalSearchParams();

  // --- THÔNG TIN TÀI KHOẢN CỦA HUY ---
  const MY_BANK = "TP Bank (Tiên Phong)";
  const MY_STK = "0973457533";
  const MY_NAME = "VU HOANG HUY";
  const CONTENT = `HuyFood DH${orderId}`;

  const copyToClipboard = (text: string, label: string) => {
    Clipboard.setString(text);
    Alert.alert("Đã sao chép", `Đã copy ${label} vào bộ nhớ tạm.`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chuyển khoản thủ công</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Tổng tiền cần thanh toán</Text>
          <Text style={styles.amountText}>
            {Number(total).toLocaleString()}đ
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Thông tin thụ hưởng</Text>

        <View style={styles.infoCard}>
          {/* NGÂN HÀNG */}
          <View style={styles.infoRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Ngân hàng</Text>
              <Text style={styles.value}>{MY_BANK}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* SỐ TÀI KHOẢN */}
          <View style={styles.infoRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Số tài khoản</Text>
              <Text style={styles.valueBold}>{MY_STK}</Text>
            </View>
            <TouchableOpacity
              style={styles.copyBtn}
              onPress={() => copyToClipboard(MY_STK, "Số tài khoản")}
            >
              <Text style={styles.copyBtnText}>Sao chép</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* TÊN TÀI KHOẢN */}
          <View style={styles.infoRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Chủ tài khoản</Text>
              <Text style={styles.value}>{MY_NAME}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* NỘI DUNG CHUYỂN KHOẢN */}
          <View style={styles.infoRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Nội dung chuyển khoản</Text>
              <Text style={styles.valueBold}>{CONTENT}</Text>
            </View>
            <TouchableOpacity
              style={styles.copyBtn}
              onPress={() => copyToClipboard(CONTENT, "Nội dung")}
            >
              <Text style={styles.copyBtnText}>Sao chép</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.warningBox}>
          <Ionicons name="alert-circle" size={20} color="#FFB700" />
          <Text style={styles.warningText}>
            Lưu ý: Bro vui lòng nhập chính xác nội dung chuyển khoản để hệ thống
            xác nhận đơn hàng nhanh nhất nhé!
          </Text>
        </View>

        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={() => router.push("/(tabs)/orders" as any)}
        >
          <Text style={styles.confirmText}>TÔI ĐÃ CHUYỂN KHOẢN XONG</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: "#1F1F1F",
  },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#fff" },
  content: { padding: 20 },
  amountCard: {
    backgroundColor: "#1F1F1F",
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#333",
  },
  amountLabel: { color: "#999", fontSize: 14, marginBottom: 5 },
  amountText: { fontSize: 32, fontWeight: "bold", color: "#EE4D2D" },
  sectionTitle: {
    color: "#999",
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 10,
    marginLeft: 5,
  },
  infoCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: "#333",
  },
  infoRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12 },
  label: { color: "#666", fontSize: 12, marginBottom: 4 },
  value: { color: "#fff", fontSize: 16 },
  valueBold: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  divider: { height: 1, backgroundColor: "#333", width: "100%" },
  copyBtn: {
    backgroundColor: "rgba(238, 77, 45, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#EE4D2D",
  },
  copyBtnText: { color: "#EE4D2D", fontSize: 12, fontWeight: "bold" },
  warningBox: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 183, 0, 0.1)",
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    alignItems: "center",
  },
  warningText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    color: "#FFB700",
    lineHeight: 18,
  },
  confirmBtn: {
    backgroundColor: "#EE4D2D",
    width: "100%",
    padding: 18,
    borderRadius: 12,
    marginTop: 30,
    alignItems: "center",
    marginBottom: 50,
  },
  confirmText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
