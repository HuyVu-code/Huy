import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
    Dimensions,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

const { width } = Dimensions.get("window");

export default function OrderSuccessScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Dùng Icon xanh lá cho đẹp */}
                <Ionicons name="checkmark-circle" size={120} color="#4CAF50" />

                <Text style={styles.title}>Đặt hàng thành công!</Text>
                <Text style={styles.message}>
                    Cảm ơn bro đã ủng hộ Huy Food.{'\n'}
                    Đơn hàng đang được chuẩn bị và sẽ giao sớm nhất!
                </Text>

                <TouchableOpacity
                    style={styles.homeBtn}
                    onPress={() => router.push("/" as any)} // Về trang chủ
                >
                    <Text style={styles.btnText}>Tiếp tục mua sắm</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#1A1A1A", justifyContent: "center" },
    content: { alignItems: "center", padding: 20 },
    title: { color: "#fff", fontSize: 24, fontWeight: "bold", marginTop: 20, marginBottom: 10 },
    message: { color: "#999", textAlign: "center", lineHeight: 22, fontSize: 16, marginBottom: 40 },
    homeBtn: {
        backgroundColor: "#EE4D2D",
        width: width * 0.7,
        paddingVertical: 15,
        borderRadius: 30,
        alignItems: "center",
        elevation: 5
    },
    btnText: { color: "#fff", fontWeight: "bold", fontSize: 16 }
});