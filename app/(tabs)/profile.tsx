import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import React, { useCallback, useState } from "react";
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth } from "../../firebaseConfig";

export default function ProfileScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState(auth.currentUser);

  useFocusEffect(
    useCallback(() => {
      setUserData(auth.currentUser);
    }, []),
  );

  const handleLogout = () => {
    Alert.alert("Đăng xuất", "Bạn có chắc chắn muốn thoát khỏi ứng dụng?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Đăng xuất",
        onPress: async () => {
          try {
            await signOut(auth);
            router.replace("/login" as any);
          } catch (error) {
            console.log(error);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#262626" />

      {/* HEADER NGƯỜI DÙNG */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.userInfo}
          onPress={() => router.push("/user-info" as any)}
        >
          <Image
            source={{
              uri: userData?.photoURL || "https://i.pravatar.cc/150?u=huyfood",
            }}
            style={styles.avatar}
          />
          <View style={{ flex: 1, marginLeft: 15 }}>
            <Text style={styles.userName}>
              {userData?.displayName || "Người dùng"}
            </Text>
            <Text style={styles.userSub}>Chỉnh sửa hồ sơ {">"}</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.menuList}>
        {/* MỤC 1: ĐƠN HÀNG */}
        <MenuItem
          icon="receipt-outline"
          title="Đơn hàng của tôi"
          onPress={() => router.push("/orders" as any)}
        />

        {/* MỤC 2: VÍ VOUCHER (Dẫn vào vòng quay) */}
        <MenuItem
          icon="ticket-outline"
          title="Ví Voucher"
          extra="Săn mã giảm giá"
          onPress={() => router.push("/lucky-wheel" as any)}
        />

        {/* MỤC 3: ĐỊA CHỈ (ĐÃ XÓA VÍ SHOPEE TẠI ĐÂY) */}
        <MenuItem
          icon="location-outline"
          title="Địa chỉ của tôi"
          onPress={() => router.push("/address-picker" as any)}
        />

        {/* NÚT ĐĂNG XUẤT */}
        <TouchableOpacity
          style={[styles.menuItem, { marginTop: 30 }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={22} color="#EE4D2D" />
          <Text style={[styles.menuText, { color: "#EE4D2D" }]}>Đăng xuất</Text>
          <Ionicons name="chevron-forward" size={18} color="#444" />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// Component MenuItem dùng chung để code ngắn gọn
function MenuItem({ icon, title, extra, onPress }: any) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Ionicons name={icon} size={22} color="#EE4D2D" />
      <Text style={styles.menuText}>{title}</Text>
      {extra && <Text style={styles.extraText}>{extra}</Text>}
      <Ionicons name="chevron-forward" size={18} color="#444" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1A1A1A" },
  header: {
    backgroundColor: "#262626",
    padding: 20,
    paddingTop: 60,
    paddingBottom: 30,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  userInfo: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#EE4D2D",
  },
  userName: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  userSub: { color: "#999", fontSize: 12, marginTop: 4 },
  menuList: { marginTop: 15 },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    backgroundColor: "#262626",
    borderBottomWidth: 1,
    borderBottomColor: "#1A1A1A",
  },
  menuText: { flex: 1, marginLeft: 15, fontSize: 15, color: "#fff" },
  extraText: {
    color: "#EE4D2D",
    marginRight: 5,
    fontSize: 12,
    fontWeight: "bold",
  },
});
