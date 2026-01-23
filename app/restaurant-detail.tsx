import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../firebaseConfig";

const { width } = Dimensions.get("window");

// THAY LINK ẢNH DỰ PHÒNG XỊN (Ảnh mẹt đồ ăn vặt hấp dẫn)
const PLACEHOLDER =
  "https://images.unsplash.com/photo-1541014741259-df529411b96a?q=80&w=600&auto=format&fit=crop";

export default function RestaurantDetailScreen() {
  const router = useRouter();
  const { id, name, image } = useLocalSearchParams();

  const [activeTab, setActiveTab] = useState("Tèobokki");
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const prodSnap = await getDocs(collection(db, "products_v4"));
        const prodList: any[] = [];
        prodSnap.forEach((doc) => prodList.push({ id: doc.id, ...doc.data() }));
        setProducts(prodList);

        setLoadingReviews(true);
        const q = query(
          collection(db, "reviews"),
          orderBy("createdAt", "desc"),
        );
        const reviewSnap = await getDocs(q);
        const allReviews = reviewSnap.docs.map((doc) => doc.data());

        const filteredReviews = allReviews.filter(
          (r) => r.productId === id || r.productName === name,
        );
        setReviews(filteredReviews);
      } catch (error) {
        console.log("Lỗi fetch:", error);
      } finally {
        setLoading(false);
        setLoadingReviews(false);
      }
    };
    fetchData();
  }, [id, name]);

  const addToCart = (product: any) => setCart((prev) => [...prev, product]);
  const totalPrice = cart.reduce((sum, item) => sum + (item.price || 0), 0);

  const filteredItems = useMemo(() => {
    return products.filter(
      (item) =>
        item.category === activeTab &&
        item.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [products, activeTab, searchQuery]);

  const sideDishes = useMemo(() => {
    const sides = products.filter(
      (item) => item.category === "Khoai tây" || item.category === "Snack",
    );
    return sides.length > 0 ? sides : products.slice(0, 5);
  }, [products]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent />

      <View style={styles.bannerWrapper}>
        {/* Ảnh banner chính của quán */}
        <Image
          source={{ uri: (image as string) || PLACEHOLDER }}
          style={styles.bannerImg}
        />
        <SafeAreaView style={styles.headerNav} edges={["top"]}>
          {!isSearching ? (
            <>
              <TouchableOpacity
                onPress={() => router.back()}
                style={styles.iconCircle}
              >
                <Ionicons name="arrow-back" size={22} color="#fff" />
              </TouchableOpacity>
              <View style={styles.headerRight}>
                <TouchableOpacity
                  style={styles.iconCircle}
                  onPress={() => setIsSearching(true)}
                >
                  <Ionicons name="search" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <View style={styles.searchBarWrapper}>
              <TouchableOpacity onPress={() => setIsSearching(false)}>
                <Ionicons name="arrow-back" size={24} color="#333" />
              </TouchableOpacity>
              <TextInput
                autoFocus
                placeholder="Tìm món..."
                style={styles.innerSearchInput}
                onChangeText={setSearchQuery}
              />
            </View>
          )}
        </SafeAreaView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View style={styles.infoCard}>
          <View style={styles.titleRow}>
            <View style={styles.favTag}>
              <Text style={styles.favText}>Yêu thích</Text>
            </View>
            <Text style={styles.shopName} numberOfLines={1}>
              {name || "Shop Huy Food"}
            </Text>
          </View>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#FFAA00" />
            <Text style={styles.ratingText}>
              4.8 ({reviews.length} đánh giá) | 🕒 20-30 phút
            </Text>
          </View>
        </View>

        {/* MÓN CHỌN THÊM - Đã dùng PLACEHOLDER ảnh vặt cực đẹp */}
        <View style={styles.recomSection}>
          <Text style={styles.sectionTitle}>Món chọn thêm</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {sideDishes.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.recomCard}
                onPress={() => addToCart(item)}
              >
                <Image
                  source={{
                    uri:
                      item.image ||
                      "https://images.unsplash.com/photo-1573010551046-e970a09e0134?q=80&w=200&auto=format&fit=crop",
                  }}
                  style={styles.recomImg}
                />
                <View style={{ padding: 8 }}>
                  <Text style={styles.recomName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <View style={styles.recomPriceRow}>
                    <Text style={styles.recomPrice}>
                      {item.price?.toLocaleString()}đ
                    </Text>
                    <View style={styles.recomAddBtn}>
                      <Ionicons name="add" size={18} color="#fff" />
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.tabWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {["Tèobokki", "Sữa chua", "Cafe", "Khoai tây"].map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => setActiveTab(cat)}
                style={[styles.tabItem, activeTab === cat && styles.activeTab]}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === cat && styles.activeTabText,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.menuList}>
          {loading ? (
            <ActivityIndicator color="#EE4D2D" />
          ) : (
            filteredItems.map((item) => (
              <View key={item.id} style={styles.foodRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.foodNameDetail}>{item.name}</Text>
                  <Text style={styles.priceTextDetail}>
                    {item.price?.toLocaleString()}đ
                  </Text>
                </View>
                <View>
                  <Image
                    source={{
                      uri:
                        item.image ||
                        "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=200&auto=format&fit=crop",
                    }}
                    style={styles.foodImgSmall}
                  />
                  <TouchableOpacity
                    style={styles.floatAddBtn}
                    onPress={() => addToCart(item)}
                  >
                    <Ionicons name="add" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.reviewSection}>
          <Text style={styles.sectionTitle}>
            Đánh giá từ khách ({reviews.length})
          </Text>
          {loadingReviews ? (
            <ActivityIndicator color="#EE4D2D" />
          ) : reviews.length > 0 ? (
            reviews.map((rev, index) => (
              <View key={index} style={styles.reviewCard}>
                <Image
                  source={{
                    uri:
                      rev.userAvatar || "https://i.pravatar.cc/150?u=" + index,
                  }}
                  style={styles.reviewerAvatar}
                />
                <View style={styles.reviewRight}>
                  <View style={styles.reviewHeader}>
                    <Text style={styles.reviewerName}>
                      {rev.userName || "Người dùng"}
                    </Text>
                    <Text style={styles.reviewDate}>
                      {"⭐".repeat(rev.rating)}
                    </Text>
                  </View>
                  <Text style={styles.reviewComment}>{rev.comment}</Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.noReviewText}>Chưa có đánh giá nào.</Text>
          )}
        </View>
      </ScrollView>

      {cart.length > 0 && (
        <TouchableOpacity
          style={styles.miniCart}
          onPress={() =>
            router.push({
              pathname: "/checkout",
              params: {
                totalPrice,
                totalItems: cart.length,
                cartData: JSON.stringify(cart),
              },
            })
          }
        >
          <View style={styles.cartInfoWrapper}>
            <Ionicons name="basket" size={24} color="#fff" />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{cart.length}</Text>
            </View>
            <Text style={styles.cartTotalText}>
              {totalPrice.toLocaleString()}đ
            </Text>
          </View>
          <View style={styles.payBtn}>
            <Text style={styles.payBtnText}>Giao hàng</Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A" },
  bannerWrapper: { height: 200, position: "relative" },
  bannerImg: { width: width, height: 200, resizeMode: "cover" },
  headerNav: {
    position: "absolute",
    left: 15,
    right: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerRight: { flexDirection: "row", gap: 10 },
  searchBarWrapper: {
    flex: 1,
    backgroundColor: "#fff",
    height: 40,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },
  innerSearchInput: { flex: 1, marginLeft: 10 },
  infoCard: {
    backgroundColor: "#262626",
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#333",
  },
  titleRow: { flexDirection: "row", alignItems: "center" },
  favTag: {
    backgroundColor: "#EE4D2D",
    paddingHorizontal: 5,
    borderRadius: 3,
    marginRight: 8,
  },
  favText: { color: "#fff", fontSize: 11, fontWeight: "bold" },
  shopName: { fontSize: 20, fontWeight: "bold", color: "#fff", flex: 1 },
  ratingRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  ratingText: { fontSize: 13, color: "#999", marginLeft: 5 },
  recomSection: { padding: 15, backgroundColor: "#1A1A1A" },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#fff",
  },
  recomCard: {
    width: 140,
    marginRight: 15,
    backgroundColor: "#262626",
    borderRadius: 10,
    overflow: "hidden",
  },
  recomImg: { width: "100%", height: 100 },
  recomName: { fontSize: 13, fontWeight: "bold", color: "#fff" },
  recomPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
  },
  recomPrice: { color: "#EE4D2D", fontWeight: "bold", fontSize: 14 },
  recomAddBtn: { backgroundColor: "#EE4D2D", borderRadius: 5, padding: 2 },
  tabWrapper: {
    backgroundColor: "#262626",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  tabItem: { padding: 15 },
  activeTab: { borderBottomWidth: 3, borderBottomColor: "#EE4D2D" },
  tabText: { fontSize: 15, color: "#999", fontWeight: "bold" },
  activeTabText: { color: "#EE4D2D" },
  menuList: { backgroundColor: "#1A1A1A", padding: 15 },
  foodRow: {
    flexDirection: "row",
    marginBottom: 25,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#262626",
  },
  foodNameDetail: { fontSize: 16, fontWeight: "bold", color: "#fff" },
  priceTextDetail: { fontSize: 16, fontWeight: "bold", color: "#EE4D2D" },
  foodImgSmall: { width: 90, height: 90, borderRadius: 10 },
  floatAddBtn: {
    position: "absolute",
    bottom: -5,
    right: -5,
    backgroundColor: "#EE4D2D",
    borderRadius: 8,
    padding: 4,
  },
  reviewSection: { backgroundColor: "#262626", padding: 15, marginTop: 10 },
  reviewCard: {
    flexDirection: "row",
    marginBottom: 20,
    borderBottomWidth: 0.5,
    borderBottomColor: "#333",
    paddingBottom: 15,
  },
  reviewerAvatar: { width: 40, height: 40, borderRadius: 20 },
  reviewRight: { flex: 1, marginLeft: 12 },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reviewerName: { fontWeight: "bold", fontSize: 14, color: "#fff" },
  reviewDate: { fontSize: 11, color: "#FFAA00" },
  reviewComment: { fontSize: 13, color: "#ccc", marginTop: 5 },
  noReviewText: { textAlign: "center", color: "#666", paddingVertical: 20 },
  miniCart: {
    position: "absolute",
    bottom: 30,
    left: 15,
    right: 15,
    backgroundColor: "#EE4D2D",
    height: 60,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    elevation: 10,
  },
  cartInfoWrapper: { flex: 1, flexDirection: "row", alignItems: "center" },
  badge: {
    position: "absolute",
    top: -10,
    left: 15,
    backgroundColor: "#FFB700",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#EE4D2D",
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  cartTotalText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 10,
  },
  payBtn: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  payBtnText: { color: "#EE4D2D", fontWeight: "bold" },
});
