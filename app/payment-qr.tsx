import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

export default function PaymentQRScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Lấy tổng tiền từ trang trước, nếu không có thì mặc định 0
  const totalAmount = params.totalPrice ? parseInt(params.totalPrice as string) : 0;

  // Thông tin tài khoản của bro (Lấy từ ảnh bro gửi)
  const MY_BANK = {
    BANK_ID: "TPBank",
    ACCOUNT_NO: "00005692537",
    TEMPLATE: "compact2", // Giao diện QR đẹp
    ACCOUNT_NAME: "VU HOANG HUY"
  };

  // Tạo link QR động của VietQR (Tự điền số tiền & nội dung)
  // Cấu trúc: https://img.vietqr.io/image/<BANK_ID>-<ACCOUNT_NO>-<TEMPLATE>.png?amount=<AMOUNT>&addInfo=<INFO>
  const qrUrl = `https://img.vietqr.io/image/${MY_BANK.BANK_ID}-${MY_BANK.ACCOUNT_NO}-${MY_BANK.TEMPLATE}.png?amount=${totalAmount}&addInfo=HUYFOOD ${Date.now()}`;

  const [loading, setLoading] = useState(true);

  // Giả lập "Tự động kiểm tra thanh toán"
  // (Thực tế cần API ngân hàng, ở đây mình set cứng 5 giây tự thành công cho bro test)
  useEffect(() => {
    const timer = setTimeout(() => {
      Alert.alert(
        "Thanh toán thành công! 💸",
        "Tiền đã về tài khoản. Đơn hàng đang được chuẩn bị.",
        [
          {
            text: "Tuyệt vời",
            onPress: () => router.push("/order-success") // Chuyển sang trang thành công
          }
        ]
      );
    }, 10000); // 10 giây sau tự báo thành công (đủ thời gian để bro giả vờ quét)

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thanh toán VietQR</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.guideText}>Quét mã để thanh toán</Text>
        <Text style={styles.amountText}>{totalAmount.toLocaleString()}đ</Text>

        <View style={styles.qrCard}>
          {loading && <ActivityIndicator size="large" color="#EE4D2D" style={styles.loader} />}
          <Image
            source={{ uri: qrUrl }}
            style={styles.qrImage}
            onLoadEnd={() => setLoading(false)}
          />
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Chủ tài khoản:</Text>
          <Text style={styles.infoValue}>{MY_BANK.ACCOUNT_NAME}</Text>

          <Text style={[styles.infoLabel, { marginTop: 10 }]}>Ngân hàng:</Text>
          <Text style={styles.infoValue}>TPBank (Tiên Phong Bank)</Text>

          <Text style={[styles.infoLabel, { marginTop: 10 }]}>Số tài khoản:</Text>
          <Text style={styles.infoValue}>{MY_BANK.ACCOUNT_NO}</Text>
        </View>

        <View style={styles.statusContainer}>
          <ActivityIndicator color="#4CAF50" />
          <Text style={styles.statusText}>Đang chờ xác nhận giao dịch...</Text>
        </View>

        {/* Nút bấm thủ công nếu lười đợi */}
        <TouchableOpacity
          style={styles.doneBtn}
          onPress={() => router.push("/order-success")}
        >
          <Text style={styles.doneBtnText}>Tôi đã chuyển khoản xong</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A" },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    padding: 15, paddingTop: 50, backgroundColor: "#262626"
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  content: { flex: 1, alignItems: "center", padding: 20 },
  guideText: { color: "#ccc", fontSize: 14, marginBottom: 5 },
  amountText: { color: "#EE4D2D", fontSize: 32, fontWeight: "bold", marginBottom: 20 },
  qrCard: {
    backgroundColor: "#fff", padding: 10, borderRadius: 15,
    elevation: 5, marginBottom: 20,
    width: 280, height: 280, justifyContent: 'center', alignItems: 'center'
  },
  qrImage: { width: 260, height: 260 },
  loader: { position: 'absolute' },
  infoBox: { width: "100%", backgroundColor: "#333", padding: 15, borderRadius: 10, marginBottom: 20 },
  infoLabel: { color: "#999", fontSize: 12 },
  infoValue: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  statusContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  statusText: { color: "#4CAF50", marginLeft: 10, fontStyle: 'italic' },
  doneBtn: { backgroundColor: "#EE4D2D", width: "100%", padding: 15, borderRadius: 10, alignItems: "center" },
  doneBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 }
});