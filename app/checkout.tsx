import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../firebaseConfig";

export default function CheckoutScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const user = auth.currentUser;

  // Trạng thái xử lý đặt hàng
  const [isOrdering, setIsOrdering] = useState(false);

  // Giải mã dữ liệu giỏ hàng
  const cartItems = React.useMemo(() => {
    try {
      return params.cartData ? JSON.parse(params.cartData as string) : [];
    } catch {
      return [];
    }
  }, [params.cartData]);

  const [displayAddress, setDisplayAddress] = useState(
    params.address || "Thủ Đức, TP. Hồ Chí Minh",
  );

  // Mặc định là Tiền mặt nếu chưa chọn gì
  const [paymentMethod, setPaymentMethod] = useState(
    (params.displayPayment as string) ||
    (params.selectedPayment as string) ||
    "Tiền mặt",
  );

  const [voucherName, setVoucherName] = useState(
    (params.voucherName as string) || "Chọn mã giảm giá",
  );
  const [discountValue, setDiscountValue] = useState(
    Number(params.voucherDiscount || 0),
  );
  const [myWonVouchers, setMyWonVouchers] = useState<any[]>([]);

  // Tải Voucher từ bộ nhớ máy
  useEffect(() => {
    const loadVouchers = async () => {
      const saved = await AsyncStorage.getItem("my_vouchers");
      if (saved) setMyWonVouchers(JSON.parse(saved));
    };
    loadVouchers();
  }, []);

  const ALL_AVAILABLE_VOUCHERS = [...myWonVouchers];

  // Cập nhật thông tin khi quay lại từ trang khác
  useEffect(() => {
    if (params.address) setDisplayAddress(params.address as string);
    if (params.displayPayment || params.selectedPayment) {
      setPaymentMethod(
        (params.displayPayment as string) || (params.selectedPayment as string),
      );
    }
  }, [params.address, params.selectedPayment, params.displayPayment]);

  // Tính toán tiền bạc
  const totalPrice = Number(params.totalPrice || 0);
  const shipFee = 16000;
  const serviceFee = 2000;
  const finalTotal = totalPrice + shipFee + serviceFee - discountValue;

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isVoucherModalVisible, setVoucherModalVisible] = useState(false);

  const selectVoucher = (v: any) => {
    setVoucherName(v.title);
    setDiscountValue(v.discount);
    setVoucherModalVisible(false);
  };

  // --- HÀM XỬ LÝ LƯU ĐƠN HÀNG VÀ CHUYỂN TRANG ---
  const handleFinalOrder = async () => {
    if (isOrdering) return; // Chống double-click

    setIsOrdering(true);
    setShowConfirmModal(false);

    try {
      // 1. Tạo dữ liệu đơn hàng
      const orderData = {
        userId: user?.uid || "guest_user",
        userName: user?.displayName || user?.email || "Khách hàng",
        items: cartItems,
        totalAmount: finalTotal,
        address: displayAddress,
        paymentMethod: paymentMethod,
        status: "Chờ xác nhận",
        createdAt: serverTimestamp(),
        orderCode: "HUY" + Date.now().toString().slice(-6),
      };

      // 2. Lưu vào Firebase Firestore
      await addDoc(collection(db, "orders"), orderData);

      // 3. Kiểm tra phương thức thanh toán
      // Nếu tên phương thức chứa chữ "ATM", "Banking", "Chuyển khoản" hoặc "QR"
      const isATM =
        paymentMethod.toLowerCase().includes("atm") ||
        paymentMethod.toLowerCase().includes("banking") ||
        paymentMethod.toLowerCase().includes("chuyển khoản") ||
        paymentMethod.toLowerCase().includes("qr");

      if (isATM) {
        // 👉 CHUYỂN SANG TRANG MÃ QR (Đã fix tên biến totalPrice)
        router.push({
          pathname: "/payment-qr",
          params: {
            totalPrice: finalTotal, // Quan trọng: Phải là totalPrice để khớp bên kia
            orderId: orderData.orderCode,
          },
        } as any);
      } else {
        // 👉 NẾU TIỀN MẶT -> THÀNH CÔNG LUÔN
        router.push("/order-success" as any);
      }
    } catch (error) {
      console.error("Lỗi đặt hàng:", error);
      Alert.alert("Lỗi", "Không thể kết nối Server. Vui lòng thử lại!");
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Xác nhận đơn hàng</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        {/* ĐỊA CHỈ */}
        <View style={styles.section}>
          <Text style={styles.addressTitle}>📍 {displayAddress}</Text>
          <Text style={styles.addressSubtitle}>
            {user?.displayName || "Khách"} | {user?.email}
          </Text>
        </View>

        {/* DANH SÁCH MÓN */}
        <View style={styles.section}>
          <Text style={styles.shopName}>🏪 Ăn Vặt Huy Food</Text>
          {cartItems.map((item: any, index: number) => (
            <View key={index} style={styles.foodItemRow}>
              <Image source={{ uri: item.image }} style={styles.foodImg} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.foodNameText}>{item.name}</Text>
                <Text style={{ color: "#999", fontSize: 12 }}>
                  x{item.quantity}
                </Text>
              </View>
              <Text style={styles.foodPriceText}>
                {(item.price * item.quantity).toLocaleString()}đ
              </Text>
            </View>
          ))}
        </View>

        {/* VOUCHER */}
        <TouchableOpacity
          style={styles.menuRow}
          onPress={() => setVoucherModalVisible(true)}
        >
          <Ionicons name="ticket-outline" size={20} color="#EE4D2D" />
          <Text style={styles.menuText}>ShopeeFood Voucher</Text>
          <Text
            style={[
              styles.menuValue,
              discountValue > 0 && { color: "#EE4D2D" },
            ]}
          >
            {voucherName}
          </Text>
          <Ionicons name="chevron-forward" size={16} color="#999" />
        </TouchableOpacity>

        {/* THANH TOÁN */}
        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname: "/payment-method",
              params: { ...params, currentMethod: paymentMethod },
            } as any)
          }
          style={styles.menuRow}
        >
          <Ionicons name="card-outline" size={20} color="#EE4D2D" />
          <Text style={styles.menuText}>Thanh toán</Text>

          {/* Hiển thị tên phương thức ngắn gọn */}
          <Text style={[styles.menuValue, { maxWidth: 150 }]} numberOfLines={1}>
            {paymentMethod}
          </Text>
          <Ionicons name="chevron-forward" size={16} color="#999" />
        </TouchableOpacity>

        {/* CHI TIẾT TIỀN */}
        <View style={styles.section}>
          <View style={styles.payRow}>
            <Text style={styles.payLabel}>Tạm tính</Text>
            <Text style={styles.whiteText}>{totalPrice.toLocaleString()}đ</Text>
          </View>
          <View style={styles.payRow}>
            <Text style={styles.payLabel}>Phí giao hàng</Text>
            <Text style={styles.whiteText}>{shipFee.toLocaleString()}đ</Text>
          </View>
          {discountValue > 0 && (
            <View style={styles.payRow}>
              <Text style={styles.payLabel}>Voucher giảm giá</Text>
              <Text style={{ color: "#EE4D2D" }}>
                -{discountValue.toLocaleString()}đ
              </Text>
            </View>
          )}
          <View style={[styles.payRow, styles.totalRow]}>
            <Text style={{ color: "#fff", fontWeight: "bold" }}>
              Tổng thanh toán
            </Text>
            <Text style={styles.totalValueText}>
              {finalTotal.toLocaleString()}đ
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* FOOTER ĐẶT HÀNG */}
      <View style={styles.footer}>
        <View style={{ flex: 1 }}>
          <Text style={styles.footerPrice}>{finalTotal.toLocaleString()}đ</Text>
        </View>
        <TouchableOpacity
          style={[styles.orderBtn, isOrdering && { opacity: 0.7 }]}
          onPress={() => setShowConfirmModal(true)}
          disabled={isOrdering}
        >
          {isOrdering ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.orderBtnText}>Đặt hàng</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* MODAL XÁC NHẬN */}
      <Modal visible={showConfirmModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Xác nhận đặt hàng?</Text>
            <TouchableOpacity
              style={styles.modalOrderBtn}
              onPress={handleFinalOrder}
            >
              <Text style={{ color: "#fff", fontWeight: "bold" }}>Đồng ý</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowConfirmModal(false)}>
              <Text style={{ marginTop: 15, color: "#666" }}>Hủy</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL VOUCHER */}
      <Modal
        visible={isVoucherModalVisible}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlayVoucher}>
          <View style={styles.voucherModalContent}>
            <View style={styles.modalHeaderVoucher}>
              <Text style={{ fontSize: 18, fontWeight: "bold", color: "#fff" }}>
                Chọn Voucher
              </Text>
              <TouchableOpacity onPress={() => setVoucherModalVisible(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {ALL_AVAILABLE_VOUCHERS.map((v, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.vCard}
                  onPress={() => selectVoucher(v)}
                >
                  <Ionicons name="ticket" size={30} color="#FFD700" />
                  <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={{ fontWeight: "bold", color: "#fff" }}>
                      {v.title}
                    </Text>
                    <Text style={{ color: "#999", fontSize: 11 }}>
                      HSD: Trong ngày
                    </Text>
                  </View>
                  <Text style={{ color: "#EE4D2D", fontWeight: "bold" }}>
                    Dùng
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A" },
  header: {
    flexDirection: "row",
    padding: 15,
    backgroundColor: "#262626",
    alignItems: "center",
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#fff",
    flex: 1,
    textAlign: "center",
  },
  content: { flex: 1 },
  section: { backgroundColor: "#262626", padding: 15, marginBottom: 10 },
  addressTitle: {
    fontWeight: "bold",
    color: "#fff",
    fontSize: 14,
    marginBottom: 5,
  },
  addressSubtitle: { color: "#999", fontSize: 12 },
  shopName: { color: "#fff", fontWeight: "bold", marginBottom: 15 },
  foodItemRow: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  foodImg: { width: 50, height: 50, borderRadius: 8 },
  foodNameText: { color: "#fff", fontSize: 14 },
  foodPriceText: { color: "#fff", fontWeight: "bold" },
  menuRow: {
    backgroundColor: "#262626",
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    marginBottom: 10,
  },
  menuText: { flex: 1, marginLeft: 10, color: "#fff" },
  menuValue: { color: "#999", fontSize: 12, marginRight: 5 },
  payRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  payLabel: { color: "#999" },
  whiteText: { color: "#fff" },
  totalRow: {
    borderTopWidth: 1,
    borderColor: "#333",
    paddingTop: 10,
    marginTop: 5,
  },
  totalValueText: { color: "#EE4D2D", fontWeight: "bold", fontSize: 18 },
  footer: {
    flexDirection: "row",
    padding: 15,
    backgroundColor: "#262626",
    borderTopWidth: 1,
    borderColor: "#333",
    alignItems: "center",
  },
  footerPrice: { color: "#EE4D2D", fontSize: 20, fontWeight: "bold" },
  orderBtn: {
    backgroundColor: "#EE4D2D",
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 150,
    alignItems: "center",
  },
  orderBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#262626",
    width: "80%",
    borderRadius: 15,
    padding: 25,
    alignItems: "center",
  },
  modalTitle: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 20,
  },
  modalOrderBtn: {
    backgroundColor: "#EE4D2D",
    width: "100%",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  modalOverlayVoucher: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "flex-end",
  },
  voucherModalContent: {
    backgroundColor: "#262626",
    height: "50%",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeaderVoucher: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  vCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: "#333",
  },
});