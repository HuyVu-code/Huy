import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { collection, getDocs } from "firebase/firestore";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../../firebaseConfig";

const { width, height } = Dimensions.get("window");

const BANNERS = [
  {
    id: "1",
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop",
  },
  {
    id: "2",
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop",
  },
  {
    id: "3",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1000&auto=format&fit=crop",
  },
];

const PLACEHOLDER =
  "https://images.unsplash.com/photo-1493770348161-369560ae357d?q=80&w=500&auto=format&fit=crop";

const CATEGORIES = [
  { id: "all", title: "Tất cả", icon: "grid" },
  { id: "Rice", title: "Cơm Lam", icon: "restaurant" },
  { id: "Noodle", title: "Bún Phở", icon: "leaf" },
  { id: "Drink", title: "Trà sữa", icon: "cafe" },
  { id: "Snack", title: "Ăn vặt", icon: "fast-food" },
];

export default function HomeScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCat, setSelectedCat] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<any[]>([]);
  const [currentAddress, setCurrentAddress] = useState("Đang định vị...");

  // State để mở/đóng Modal giỏ hàng
  const [isCartVisible, setIsCartVisible] = useState(false);

  const bannerRef = useRef<FlatList>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const snap = await getDocs(collection(db, "products_v4"));
      const list = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      const uniqueList = list.filter(
        (v, i, a) => a.findIndex((t) => t.id === v.id) === i,
      );
      setProducts(uniqueList);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAddress = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem("user_delivery_address");
      if (saved) setCurrentAddress(saved);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchData();
    loadAddress();
  }, [fetchData, loadAddress]);

  const addToCart = (product: any) => {
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      );
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId: string) => {
    const existingItem = cart.find((item) => item.id === productId);
    if (existingItem.quantity === 1) {
      setCart(cart.filter((item) => item.id !== productId));
    } else {
      setCart(
        cart.map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        ),
      );
    }
  };

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCat === "all" || p.category === selectedCat;
    const matchSearch = (p.name || "")
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.locationRow}
          onPress={() => router.push("/address-picker" as any)}
        >
          <Ionicons name="location-sharp" size={18} color="#EE4D2D" />
          <Text style={styles.locationText} numberOfLines={1}>
            {currentAddress}
          </Text>
        </TouchableOpacity>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#666" />
          <TextInput
            placeholder="Tìm món ngon..."
            placeholderTextColor="#666"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View style={styles.bannerContainer}>
          <FlatList
            ref={bannerRef}
            data={BANNERS}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Image source={{ uri: item.image }} style={styles.bannerImg} />
            )}
          />
        </View>

        <View style={styles.catWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={styles.catItem}
                onPress={() => setSelectedCat(cat.id)}
              >
                <View
                  style={[
                    styles.catIconBox,
                    selectedCat === cat.id && styles.catIconActive,
                  ]}
                >
                  <Ionicons
                    name={cat.icon as any}
                    size={26}
                    color={selectedCat === cat.id ? "#fff" : "#EE4D2D"}
                  />
                </View>
                <Text style={styles.catTitle}>{cat.title}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>GỢI Ý MÓN NGON</Text>
          {loading ? (
            <ActivityIndicator
              color="#EE4D2D"
              size="large"
              style={{ marginTop: 20 }}
            />
          ) : (
            <View style={styles.foodGrid}>
              {filteredProducts.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.foodCard}
                  onPress={() =>
                    router.push({
                      pathname: "/restaurant-detail" as any,
                      params: {
                        id: item.id,
                        name: item.name,
                        image: item.image,
                        price: item.price,
                      },
                    })
                  }
                >
                  <Image
                    source={{ uri: item.image || PLACEHOLDER }}
                    style={styles.foodThumb}
                  />
                  <View style={styles.foodInfo}>
                    <Text style={styles.foodName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <View style={styles.priceRow}>
                      <Text style={styles.foodPrice}>
                        {item.price?.toLocaleString()}đ
                      </Text>
                      <TouchableOpacity
                        style={styles.plusBtn}
                        onPress={() => addToCart(item)}
                      >
                        <Ionicons name="add" size={18} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* 🟢 CODE MỚI THÊM: NÚT CHAT AI (Luôn hiển thị) */}
      <TouchableOpacity
        style={styles.chatAiButton}
        activeOpacity={0.8}
        onPress={() => router.push("/chat-ai")}
      >
        {/* Icon Chat */}
        <Ionicons name="chatbubble-ellipses" size={28} color="#fff" />
        {/* Chấm xanh Online */}
        <View style={styles.onlineDot} />
      </TouchableOpacity>
      {/* 🟢 KẾT THÚC CODE MỚI */}

      {/* Thanh giỏ hàng nổi - CHỈ MỞ MODAL */}
      {cart.length > 0 && (
        <View style={styles.cartFloat}>
          <TouchableOpacity
            style={styles.cartBar}
            onPress={() => setIsCartVisible(true)}
          >
            <View style={styles.basketContainer}>
              <Ionicons name="basket" size={28} color="#fff" />
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{totalItems}</Text>
              </View>
            </View>
            <Text style={styles.cartBarPrice}>
              {totalAmount.toLocaleString()}đ
            </Text>
            <View style={styles.deliveryBtn}>
              <Text style={styles.deliveryBtnText}>Giỏ hàng</Text>
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* MODAL GIỎ HÀNG (Dạng Sheet giống mẫu) */}
      <Modal visible={isCartVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={() => setIsCartVisible(false)}
          />
          <View style={styles.cartSheet}>
            <View style={styles.sheetHeader}>
              <TouchableOpacity onPress={() => setCart([])}>
                <Text style={{ color: "#EE4D2D" }}>Xóa tất cả</Text>
              </TouchableOpacity>
              <Text style={styles.sheetTitle}>Giỏ hàng</Text>
              <TouchableOpacity onPress={() => setIsCartVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.sheetList}>
              {cart.map((item) => (
                <View key={item.id} style={styles.cartItem}>
                  <Image
                    source={{ uri: item.image || PLACEHOLDER }}
                    style={styles.cartItemImg}
                  />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.cartItemName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.cartItemPrice}>
                      {item.price.toLocaleString()}đ
                    </Text>
                  </View>
                  <View style={styles.qtyContainer}>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => removeFromCart(item.id)}
                    >
                      <Ionicons name="remove" size={16} color="#EE4D2D" />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => addToCart(item)}
                    >
                      <Ionicons name="add" size={16} color="#EE4D2D" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.goCheckoutBtn}
              onPress={() => {
                setIsCartVisible(false);
                router.push({
                  pathname: "/checkout",
                  params: {
                    totalPrice: totalAmount,
                    cartData: JSON.stringify(cart),
                  },
                });
              }}
            >
              <Text style={styles.goCheckoutText}>
                Giao hàng - {totalAmount.toLocaleString()}đ
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A" },
  header: {
    backgroundColor: "#262626",
    padding: 20,
    paddingTop: 60,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    zIndex: 10,
  },
  locationRow: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  locationText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
    flex: 1,
    marginLeft: 8,
  },
  searchBar: {
    backgroundColor: "#333",
    flexDirection: "row",
    paddingHorizontal: 15,
    height: 45,
    borderRadius: 12,
    alignItems: "center",
  },
  searchInput: { marginLeft: 10, flex: 1, color: "#fff" },
  bannerContainer: { height: 180, marginTop: 10 },
  bannerImg: {
    width: width - 30,
    height: 180,
    borderRadius: 20,
    marginHorizontal: 15,
    resizeMode: "cover",
  },
  catWrapper: { paddingVertical: 10, paddingHorizontal: 10 },
  catItem: { alignItems: "center", width: 85 },
  catIconBox: {
    width: 55,
    height: 55,
    backgroundColor: "#333",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  catIconActive: { backgroundColor: "#EE4D2D" },
  catTitle: { fontSize: 12, color: "#CCC" },
  section: { padding: 15 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#fff",
    letterSpacing: 1,
  },
  foodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  foodCard: {
    width: "48%",
    backgroundColor: "#262626",
    borderRadius: 15,
    marginBottom: 15,
    overflow: "hidden",
    elevation: 5,
  },
  foodThumb: { width: "100%", height: 120, resizeMode: "cover" },
  foodInfo: { padding: 10 },
  foodName: { fontSize: 14, fontWeight: "bold", color: "#fff" },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  foodPrice: { color: "#EE4D2D", fontWeight: "bold" },
  plusBtn: {
    backgroundColor: "#EE4D2D",
    borderRadius: 6,
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  cartFloat: { position: "absolute", bottom: 20, left: 15, right: 15 },
  cartBar: {
    backgroundColor: "#EE4D2D",
    height: 60,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    elevation: 10,
  },
  basketContainer: { position: "relative" },
  cartBadge: {
    position: "absolute",
    top: -5,
    right: -8,
    backgroundColor: "#fff",
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  cartBadgeText: { color: "#EE4D2D", fontSize: 10, fontWeight: "bold" },
  cartBarPrice: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
    marginLeft: 15,
  },
  deliveryBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 10,
  },
  deliveryBtnText: { color: "#fff", fontWeight: "bold" },

  // STYLES CHO MODAL GIỎ HÀNG
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  cartSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    height: height * 0.6,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  sheetTitle: { fontSize: 18, fontWeight: "bold" },
  sheetList: { flex: 1 },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    borderBottomWidth: 0.5,
    borderColor: "#eee",
    paddingBottom: 10,
  },
  cartItemImg: { width: 50, height: 50, borderRadius: 8 },
  cartItemName: { fontSize: 14, fontWeight: "bold" },
  cartItemPrice: { color: "#EE4D2D", fontWeight: "bold", marginTop: 5 },
  qtyContainer: { flexDirection: "row", alignItems: "center" },
  qtyBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#EE4D2D",
    justifyContent: "center",
    alignItems: "center",
  },
  qtyText: { marginHorizontal: 12, fontWeight: "bold" },
  goCheckoutBtn: {
    backgroundColor: "#EE4D2D",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  goCheckoutText: { color: "#fff", fontWeight: "bold", fontSize: 16 },

  // 🟢 STYLE CHO NÚT CHAT AI (MỚI THÊM)
  chatAiButton: {
    position: "absolute",
    bottom: 100, // Đặt cao hơn thanh giỏ hàng (giỏ hàng ở bottom 20 + cao 60 = 80)
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#EE4D2D",
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    zIndex: 999, // Đảm bảo luôn nổi trên cùng
    shadowColor: "#EE4D2D",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  onlineDot: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#4CAF50", // Màu xanh lá online
    borderWidth: 1.5,
    borderColor: "#EE4D2D",
  },
});