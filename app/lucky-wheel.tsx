import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    Animated,
    Dimensions,
    Easing,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

const { width } = Dimensions.get("window");

// Danh sách phần thưởng hên xui
const REWARDS = [
  {
    id: "v1",
    title: "GIẢM 50k",
    discount: 50000,
    type: "voucher",
    color: "#FF3D00",
  },
  { id: "lose1", title: "CHÚC MAY MẮN", type: "lose", color: "#FFF" },
  {
    id: "v2",
    title: "GIẢM 10k",
    discount: 10000,
    type: "voucher",
    color: "#FF3D00",
  },
  {
    id: "v3",
    title: "FREESHIP 15k",
    discount: 15000,
    type: "voucher",
    color: "#FF3D00",
  },
  { id: "lose2", title: "TIẾC QUÁ", type: "lose", color: "#FFF" },
  {
    id: "v4",
    title: "GIẢM 20k",
    discount: 20000,
    type: "voucher",
    color: "#FF3D00",
  },
  {
    id: "v5",
    title: "GIẢM 5k",
    discount: 5000,
    type: "voucher",
    color: "#FF3D00",
  },
  { id: "lose3", title: "KÉM MAY MẮN", type: "lose", color: "#FFF" },
];

export default function LuckyWheelScreen() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [myVouchers, setMyVouchers] = useState<any[]>([]);
  const spinValue = new Animated.Value(0);

  useEffect(() => {
    loadSpinStatus();
    loadMyVouchers();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (timeLeft > 0) setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const loadSpinStatus = async () => {
    const savedTime = await AsyncStorage.getItem("last_spin_time");
    if (savedTime) {
      const diff = Math.floor((Date.now() - parseInt(savedTime)) / 1000);
      if (diff < 36000) setTimeLeft(36000 - diff);
    }
  };

  const loadMyVouchers = async () => {
    const saved = await AsyncStorage.getItem("my_vouchers");
    if (saved) setMyVouchers(JSON.parse(saved));
  };

  const handleSpin = () => {
    if (timeLeft > 0 || isSpinning) return;
    setIsSpinning(true);

    const randomIndex = Math.floor(Math.random() * REWARDS.length);
    const finalValue = 10 * 360 + randomIndex * (360 / REWARDS.length);

    Animated.timing(spinValue, {
      toValue: finalValue,
      duration: 5000,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(async () => {
      const reward = REWARDS[randomIndex];
      if (reward.type === "voucher") {
        const newVoucher = {
          ...reward,
          id: Date.now().toString(),
          hsd: "Dùng trong ngày",
        };
        const updated = [newVoucher, ...myVouchers];
        setMyVouchers(updated);
        await AsyncStorage.setItem("my_vouchers", JSON.stringify(updated));
        Alert.alert(
          "🎉 TRÚNG RỒI!",
          `Voucher ${reward.title} đã được thêm vào ví.`,
        );
      } else {
        Alert.alert("😅 TIẾC QUÁ", reward.title);
      }
      const now = Date.now();
      await AsyncStorage.setItem("last_spin_time", now.toString());
      setTimeLeft(36000);
      setIsSpinning(false);
      spinValue.setValue(finalValue % 360);
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>VÒNG QUAY VOUCHER</Text>
        <TouchableOpacity>
          <Ionicons name="share-social-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 50 }}
        showsVerticalScrollIndicator={false}
      >
        {/* KHU VỰC VÒNG QUAY NỀN ĐỎ */}
        <View style={styles.redSection}>
          <View style={styles.wheelWrapper}>
            <Ionicons
              name="caret-down"
              size={50}
              color="#FFD700"
              style={styles.pointer}
            />
            <Animated.View
              style={[
                styles.wheel,
                {
                  transform: [
                    {
                      rotate: spinValue.interpolate({
                        inputRange: [0, 360],
                        outputRange: ["0deg", "-360deg"],
                      }),
                    },
                  ],
                },
              ]}
            >
              {REWARDS.map((r, i) => (
                <View
                  key={i}
                  style={[
                    styles.segment,
                    {
                      transform: [
                        { rotate: `${i * (360 / REWARDS.length)}deg` },
                      ],
                      backgroundColor: r.color,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: r.type === "voucher" ? "#FFF" : "#333" },
                    ]}
                  >
                    {r.title}
                  </Text>
                </View>
              ))}
            </Animated.View>
            <View style={styles.centerCircle}>
              <Ionicons name="flash" size={20} color="#FFD700" />
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.spinBtn,
              (timeLeft > 0 || isSpinning) && styles.disabledBtn,
            ]}
            onPress={handleSpin}
            disabled={timeLeft > 0 || isSpinning}
          >
            <Text style={styles.spinBtnText}>
              {isSpinning
                ? "ĐANG QUAY..."
                : timeLeft > 0
                  ? `LƯỢT MỚI: ${Math.floor(timeLeft / 3600)}h`
                  : "QUAY ĐỂ NHẬN MÃ"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* DANH SÁCH VOUCHER GIỐNG ẢNH MẪU */}
        <View style={styles.voucherSection}>
          <Text style={styles.sectionTitle}>VOUCHER CỦA BẠN</Text>
          {myVouchers.map((v, i) => (
            <View key={i} style={styles.voucherCard}>
              <View style={styles.leftCard}>
                <Ionicons name="gift" size={30} color="#FF3D00" />
                <Text style={styles.voucherTypeText}>FOOD</Text>
              </View>

              <View style={styles.rightCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.vTitle}>{v.title}</Text>
                  <Text style={styles.vSub}>Áp dụng cho mọi đơn hàng</Text>
                  <Text style={styles.vDate}>HSD: {v.hsd}</Text>
                </View>
                <TouchableOpacity
                  style={styles.useButton}
                  onPress={() => router.push("/(tabs)")}
                >
                  <Text style={styles.useText}>DÙNG</Text>
                </TouchableOpacity>
              </View>

              {/* Lỗ khuyết răng cưa */}
              <View style={styles.circleCutTop} />
              <View style={styles.circleCutBottom} />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A" },
  header: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { color: "#fff", fontSize: 16, fontWeight: "bold" },

  redSection: {
    backgroundColor: "#8B0000",
    alignItems: "center",
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  wheelWrapper: {
    marginTop: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  wheel: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 8,
    borderColor: "#FFD700",
    overflow: "hidden",
    backgroundColor: "#FFF",
  },
  segment: {
    position: "absolute",
    width: 400,
    height: 280,
    alignItems: "center",
    left: 140 - 200,
    paddingTop: 15,
    borderRightWidth: 0.5,
    borderRightColor: "#ccc",
  },
  segmentText: {
    fontSize: 9,
    fontWeight: "bold",
    width: 60,
    textAlign: "center",
    marginTop: 10,
  },
  centerCircle: {
    position: "absolute",
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#8B0000",
    borderWidth: 3,
    borderColor: "#FFD700",
    justifyContent: "center",
    alignItems: "center",
  },
  pointer: { position: "absolute", top: -30, zIndex: 10 },

  spinBtn: {
    marginTop: 30,
    backgroundColor: "#FF3D00",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  disabledBtn: { backgroundColor: "#555" },
  spinBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },

  voucherSection: { width: width, paddingHorizontal: 20, marginTop: 25 },
  sectionTitle: {
    color: "#999",
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 15,
  },
  voucherCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    height: 110,
    width: width - 40,
    borderRadius: 12,
    marginBottom: 15,
    overflow: "hidden",
    position: "relative",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  leftCard: {
    width: "28%",
    backgroundColor: "#FDF2F0",
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1.5,
    borderRightColor: "#eee",
    borderStyle: "dashed",
  },
  voucherTypeText: {
    fontSize: 10,
    color: "#FF3D00",
    fontWeight: "bold",
    marginTop: 5,
  },
  rightCard: {
    flex: 1,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
  },
  vTitle: { color: "#000", fontWeight: "bold", fontSize: 17 },
  vSub: { color: "#666", fontSize: 12, marginTop: 2 },
  vDate: { color: "#999", fontSize: 11, marginTop: 10 },
  useButton: {
    backgroundColor: "#FF3D00",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 6,
  },
  useText: { color: "#fff", fontSize: 13, fontWeight: "bold" },

  circleCutTop: {
    position: "absolute",
    top: -10,
    left: "28%",
    marginLeft: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#1A1A1A",
  },
  circleCutBottom: {
    position: "absolute",
    bottom: -10,
    left: "28%",
    marginLeft: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#1A1A1A",
  },
});
