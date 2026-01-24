import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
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

// 👇 ĐÃ XÓA LIST NGÂN HÀNG (BANKS) KHÔNG CẦN THIẾT NỮA

const METHODS = [
  {
    id: "cash",
    title: "Tiền mặt",
    icon: "cash-outline",
    sub: "Thanh toán khi nhận hàng",
  },
  {
    id: "banking", // Sửa cái này thành QR Code
    title: "Chuyển khoản / VietQR",
    icon: "qr-code-outline", // Đổi icon thành mã QR cho hợp
    sub: "Quét mã QR, tự động xác nhận",
    // ❌ Đã xóa thuộc tính hasBanks: true
  },
  {
    id: "card",
    title: "Thẻ Tín dụng/ Ghi nợ",
    icon: "card-outline",
    sub: "Visa, Mastercard, JCB",
    hasAdd: true,
  },
];

export default function PaymentMethodScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const cardLabel = params.cardLabel as string;
  const currentMethod = (params.currentMethod as string) || "Tiền mặt";

  const [selected, setSelected] = useState(currentMethod);

  useEffect(() => {
    if (cardLabel) setSelected("Thẻ Tín dụng/ Ghi nợ");
  }, [cardLabel]);

  const handleConfirm = () => {
    let displayPayment = selected;

    // Logic hiển thị tên đẹp hơn
    if (selected === "Thẻ Tín dụng/ Ghi nợ" && cardLabel) {
      displayPayment = `Visa (${cardLabel})`;
    }
    // 👇 Không cần check selectedBank nữa, cứ chọn QR là chốt
    else if (selected === "Chuyển khoản / VietQR") {
      displayPayment = "Chuyển khoản / VietQR";
    }

    router.push({
      pathname: "/checkout", // Quay về trang Checkout
      params: {
        ...params,
        selectedPayment: selected,
        displayPayment: displayPayment,
        // Không cần bankName nữa
      },
    } as any);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Phương thức thanh toán</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.list}>
        <Text style={styles.sectionLabel}>Chọn phương thức thanh toán</Text>

        {METHODS.map((item) => (
          <View key={item.id} style={styles.itemWrapper}>
            <TouchableOpacity
              style={[
                styles.item,
                selected === item.title && styles.itemActive,
              ]}
              onPress={() => setSelected(item.title)}
            >
              <View style={styles.iconContainer}>
                <Ionicons name={item.icon as any} size={24} color="#EE4D2D" />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemSub}>
                  {item.id === "card" && cardLabel
                    ? `Đã liên kết: ${cardLabel}`
                    : item.sub}
                </Text>
              </View>
              <View
                style={[
                  styles.radio,
                  selected === item.title && styles.radioActive,
                ]}
              >
                {selected === item.title && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>

            {/* 👇 ĐÃ XÓA ĐOẠN RENDER LIST NGÂN HÀNG Ở ĐÂY */}

            {item.hasAdd && (
              <TouchableOpacity
                style={styles.addCardBtn}
                onPress={() =>
                  router.push({ pathname: "/add-card", params: { ...params } } as any)
                }
              >
                <Ionicons name="add" size={20} color="#999" />
                <Text style={styles.addCardText}>Thêm thẻ mới</Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color="#666"
                  style={{ marginLeft: "auto" }}
                />
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
          <Text style={styles.confirmText}>Xác nhận</Text>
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
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: "#262626",
  },
  headerTitle: { fontSize: 17, fontWeight: "bold", color: "#fff" },
  sectionLabel: { padding: 15, color: "#999", fontSize: 14 },
  list: { flex: 1 },
  itemWrapper: {
    backgroundColor: "#262626",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 18,
  },
  itemActive: { backgroundColor: "#2d2d2d" },
  iconContainer: { width: 40, alignItems: "flex-start" },
  itemInfo: { flex: 1 },
  itemTitle: { fontSize: 15, fontWeight: "500", color: "#fff" },
  itemSub: { fontSize: 12, color: "#999", marginTop: 2 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#444",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  radioActive: { borderColor: "#EE4D2D" },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#EE4D2D",
  },
  // Đã xóa style bankList, bankItem... vì không dùng nữa
  addCardBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 55,
    paddingRight: 15,
    paddingBottom: 15,
    marginTop: -5,
  },
  addCardText: { color: "#999", marginLeft: 10, fontSize: 14 },
  footer: { padding: 15, backgroundColor: "#262626" },
  confirmBtn: {
    backgroundColor: "#EE4D2D",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  confirmText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});