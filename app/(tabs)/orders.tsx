import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  addDoc,
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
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
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

const TABS = ["Đang đến", "Deal đã mua", "Lịch sử", "Đánh giá", "Đơn nháp"];

export default function OrdersScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Đang đến");
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);

  // --- 👇 PHẦN ĐÃ FIX LỖI TYPESCRIPT 👇 ---
  useEffect(() => {
    // Nếu chưa đăng nhập thì coi như user là "guest_user" (để test)
    const currentUid = auth.currentUser?.uid || "guest_user";

    // 1. Chỉ query theo userId (Bỏ orderBy để tránh lỗi Index Firebase)
    const q = query(
      collection(db, "orders"),
      where("userId", "==", currentUid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const ordersData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // 2. Sắp xếp đơn mới nhất lên đầu bằng Javascript
        // 👉 ĐÃ THÊM ": any" VÀO a VÀ b ĐỂ HẾT BÁO LỖI
        ordersData.sort((a: any, b: any) => {
          // So sánh 2 mốc thời gian (createdAt có thể là Timestamp hoặc Date)
          const timeA = a.createdAt?.seconds || 0;
          const timeB = b.createdAt?.seconds || 0;
          return timeB - timeA; // Giảm dần (Mới nhất lên đầu)
        });

        setOrders(ordersData);
        setLoading(false);
      },
      (error) => {
        console.log("Lỗi tải đơn hàng:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);
  // --- 👆 HẾT PHẦN SỬA 👆 ---

  // Phân loại đơn hàng theo Tab
  const activeOrders = orders.filter(
    (o) =>
      o.status === "Chờ xác nhận" ||
      o.status === "Chờ nhận hàng" ||
      o.status === "Đang giao hàng"
  );

  const historyOrders = orders.filter(
    (o) => o.status === "Đã giao" || o.status === "Hoàn thành" || o.status === "Đã hủy"
  );

  // LOGIC ĐÁNH GIÁ
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedStars, setSelectedStars] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [targetOrder, setTargetOrder] = useState<any>(null);

  const handleRate = async () => {
    if (selectedStars === 0 || reviewText.trim() === "") {
      Alert.alert("Lỗi", "Vui lòng chọn sao và viết cảm nhận!");
      return;
    }
    try {
      await addDoc(collection(db, "reviews"), {
        productId: targetOrder?.items[0]?.id || "p1",
        userName: auth.currentUser?.displayName || "Khách HuyFood",
        rating: selectedStars,
        comment: reviewText,
        createdAt: Date.now(),
        userAvatar:
          auth.currentUser?.photoURL ||
          "https://cdn-icons-png.flaticon.com/512/147/147144.png",
      });
      Alert.alert("Thành công", "Cảm ơn bạn đã đánh giá!");
      setShowRatingModal(false);
      setReviewText("");
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#262626" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Đơn hàng</Text>
        <TouchableOpacity>
          <Ionicons name="search-outline" size={24} color="#999" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tabContainer}
        >
          {TABS.map((tab, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.tabItem,
                activeTab === tab && styles.activeTabItem,
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.content}>
        {loading ? (
          <ActivityIndicator color="#EE4D2D" style={{ marginTop: 50 }} />
        ) : (
          <>
            {/* TAB ĐANG ĐẾN */}
            {activeTab === "Đang đến" &&
              (activeOrders.length > 0 ? (
                activeOrders.map((order) => (
                  <TouchableOpacity
                    key={order.id}
                    style={styles.activeOrderCard}
                    // Bấm vào xem chi tiết (Bro tự làm file order-detail sau nhé)
                    activeOpacity={0.9}
                  >
                    <View style={styles.orderHeader}>
                      <Text style={styles.shopNameCard}>
                        Huy Food - {order.orderCode || "DH"}
                      </Text>
                      <Text style={styles.statusTextCard}>{order.status}</Text>
                    </View>
                    <View style={styles.orderBody}>
                      <Image
                        source={{ uri: order.items[0]?.image }}
                        style={styles.orderImg}
                      />
                      <View style={styles.orderDetail}>
                        <Text style={styles.orderTitle} numberOfLines={1}>
                          {order.items.length} món: {order.items[0]?.name}
                        </Text>
                        <Text style={styles.paymentSub}>
                          Thanh toán: {order.paymentMethod}
                        </Text>
                        <Text style={styles.orderPrice}>
                          {order.totalAmount?.toLocaleString()}đ
                        </Text>

                        {/* Hiện thông báo nếu là QR Code */}
                        {order.paymentMethod?.includes("QR") && (
                          <Text style={{ fontSize: 10, color: '#4CAF50', fontStyle: 'italic' }}>
                            * Đã chọn chuyển khoản
                          </Text>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons
                    name="document-text-outline"
                    size={60}
                    color="#444"
                  />
                  <Text style={styles.emptyTitle}>
                    Chưa có đơn hàng nào đang đến
                  </Text>
                </View>
              ))}

            {/* TAB LỊCH SỬ */}
            {activeTab === "Lịch sử" &&
              (historyOrders.length > 0 ? (
                historyOrders.map((order) => (
                  <View key={order.id} style={styles.activeOrderCard}>
                    <View style={styles.orderHeader}>
                      <Text style={styles.shopNameCard}>Huy Food</Text>
                      <Text style={[styles.statusTextCard, { color: "#999" }]}>
                        {order.status}
                      </Text>
                    </View>
                    <View style={styles.orderBody}>
                      <Image
                        source={{ uri: order.items[0]?.image }}
                        style={styles.orderImg}
                      />
                      <View style={styles.orderDetail}>
                        <Text style={styles.orderTitle}>
                          {order.items[0]?.name}
                        </Text>
                        <Text style={styles.orderPrice}>
                          {order.totalAmount?.toLocaleString()}đ
                        </Text>
                      </View>
                    </View>
                    <View style={styles.btnRow}>
                      <TouchableOpacity
                        style={styles.rateBtn}
                        onPress={() => {
                          setTargetOrder(order);
                          setShowRatingModal(true);
                        }}
                      >
                        <Text style={styles.rateBtnText}>Đánh giá</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.reorderBtn}
                        onPress={() => router.push("/" as any)}
                      >
                        <Text style={styles.reorderBtnText}>Đặt lại</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons name="receipt-outline" size={60} color="#444" />
                  <Text style={styles.emptyTitle}>
                    Chưa có lịch sử đơn hàng
                  </Text>
                </View>
              ))}
          </>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* MODAL ĐÁNH GIÁ */}
      <Modal visible={showRatingModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Đánh giá đơn hàng</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <TouchableOpacity key={s} onPress={() => setSelectedStars(s)}>
                  <Ionicons
                    name={s <= selectedStars ? "star" : "star-outline"}
                    size={40}
                    color="#FFAA00"
                  />
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.reviewInput}
              placeholder="Cảm nhận của bạn..."
              placeholderTextColor="#666"
              multiline
              value={reviewText}
              onChangeText={setReviewText}
            />
            <TouchableOpacity
              style={styles.modalSubmitBtn}
              onPress={handleRate}
            >
              <Text style={styles.modalSubmitText}>Gửi</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowRatingModal(false)}>
              <Text style={{ color: "#999", marginTop: 15 }}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ... STYLES ...
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "#262626",
    paddingTop: 40,
  },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#fff" },
  tabWrapper: {
    backgroundColor: "#262626",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  tabContainer: { paddingLeft: 10 },
  tabItem: { paddingVertical: 12, paddingHorizontal: 15 },
  activeTabItem: { borderBottomWidth: 2, borderBottomColor: "#EE4D2D" },
  tabText: { fontSize: 14, color: "#999" },
  activeTabText: { color: "#EE4D2D", fontWeight: "bold" },
  content: { flex: 1 },
  activeOrderCard: {
    backgroundColor: "#262626",
    margin: 10,
    padding: 15,
    borderRadius: 12,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
    paddingBottom: 10,
  },
  shopNameCard: { fontWeight: "bold", fontSize: 14, color: "#fff" },
  statusTextCard: { color: "#EE4D2D", fontWeight: "bold" },
  orderBody: { flexDirection: "row", marginTop: 15 },
  orderImg: { width: 60, height: 60, borderRadius: 6 },
  orderDetail: { marginLeft: 12, flex: 1 },
  orderTitle: { fontWeight: "bold", fontSize: 14, color: "#fff" },
  paymentSub: { fontSize: 12, color: "#999", marginVertical: 2 },
  orderPrice: { color: "#EE4D2D", fontWeight: "bold" },
  btnRow: {
    flexDirection: "row",
    marginTop: 15,
    justifyContent: "space-between",
  },
  rateBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#FFAA00",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 10,
  },
  rateBtnText: { color: "#FFAA00", fontWeight: "bold" },
  reorderBtn: {
    flex: 1,
    backgroundColor: "#EE4D2D",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  reorderBtnText: { color: "#fff", fontWeight: "bold" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#262626",
    width: "85%",
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#fff" },
  starsRow: { flexDirection: "row", marginVertical: 15 },
  reviewInput: {
    width: "100%",
    height: 80,
    backgroundColor: "#333",
    borderRadius: 12,
    padding: 10,
    textAlignVertical: "top",
    marginBottom: 15,
    color: "#fff",
  },
  modalSubmitBtn: {
    backgroundColor: "#EE4D2D",
    width: "100%",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  modalSubmitText: { color: "#fff", fontWeight: "bold" },
  emptyContainer: { alignItems: "center", marginTop: 50 },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#999",
    marginTop: 15,
  },
});