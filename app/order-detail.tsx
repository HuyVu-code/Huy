import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// 👇 SỬA LẠI DÒNG NÀY (Chỉ dùng 1 dấu "../")
import { db } from "../firebaseConfig";

export default function OrderDetailScreen() {
    const router = useRouter();
    const { orderId } = useLocalSearchParams();
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            if (!orderId) return;
            try {
                const docRef = doc(db, "orders", orderId as string);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setOrder({ id: docSnap.id, ...docSnap.data() });
                } else {
                    console.log("Không tìm thấy đơn hàng!");
                }
            } catch (error) {
                console.error("Lỗi:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [orderId]);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#EE4D2D" />
            </View>
        );
    }

    if (!order) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={{ color: "#fff" }}>Đơn hàng không tồn tại</Text>
                <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
                    <Text style={{ color: "#EE4D2D" }}>Quay lại</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const getStatusInfo = (status: string) => {
        switch (status) {
            case "Chờ xác nhận": return { color: "#FFB800", icon: "time", text: "Đang chờ shop xác nhận" };
            case "Đang giao": return { color: "#2196F3", icon: "bicycle", text: "Tài xế đang giao đến bạn" };
            case "Hoàn thành": return { color: "#4CAF50", icon: "checkmark-circle", text: "Đơn hàng đã hoàn thành" };
            case "Đã hủy": return { color: "#F44336", icon: "close-circle", text: "Đơn hàng đã bị hủy" };
            default: return { color: "#999", icon: "help-circle", text: "Trạng thái không xác định" };
        }
    };

    const statusInfo = getStatusInfo(order.status);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#262626" />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Chi tiết đơn hàng</Text>
                <TouchableOpacity>
                    <Ionicons name="chatbubble-ellipses-outline" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>

                <View style={styles.statusSection}>
                    <Ionicons name={statusInfo.icon as any} size={50} color={statusInfo.color} />
                    <Text style={[styles.statusMainText, { color: statusInfo.color }]}>{order.status}</Text>
                    <Text style={styles.statusSubText}>{statusInfo.text}</Text>
                </View>

                <View style={styles.section}>
                    <View style={styles.shopHeader}>
                        <Image
                            source={{ uri: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=100' }}
                            style={styles.shopLogo}
                        />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={styles.shopName}>🏪 Ăn Vặt Huy Food - Thủ Đức</Text>
                            <TouchableOpacity>
                                <Text style={styles.contactShop}>Liên hệ quán</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <Text style={styles.sectionTitle}>Món đã đặt</Text>
                    {order.items.map((item: any, index: number) => (
                        <View key={index} style={styles.itemRow}>
                            <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.itemName}>{item.name}</Text>
                            </View>
                            <Text style={styles.itemPrice}>{(item.price * item.quantity).toLocaleString()}đ</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Chi tiết thanh toán</Text>

                    <View style={styles.payRow}>
                        <Text style={styles.payLabel}>Phương thức</Text>
                        <Text style={styles.whiteText}>{order.paymentMethod}</Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.payRow}>
                        <Text style={styles.payLabel}>Tổng tiền hàng</Text>
                        <Text style={styles.whiteText}>{(order.totalAmount - 16000).toLocaleString()}đ</Text>
                    </View>
                    <View style={styles.payRow}>
                        <Text style={styles.payLabel}>Phí giao hàng</Text>
                        <Text style={styles.whiteText}>16.000đ</Text>
                    </View>

                    <View style={[styles.payRow, { marginTop: 10 }]}>
                        <Text style={styles.finalLabel}>Tổng cộng</Text>
                        <Text style={styles.finalPrice}>{order.totalAmount?.toLocaleString()}đ</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Thông tin nhận hàng</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Mã đơn hàng</Text>
                        <Text style={styles.infoValue}>#{order.orderCode || order.id.slice(0, 8)}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Thời gian đặt</Text>
                        <Text style={styles.infoValue}>
                            {order.createdAt?.seconds
                                ? new Date(order.createdAt.seconds * 1000).toLocaleString('vi-VN')
                                : "Vừa xong"}
                        </Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Người nhận</Text>
                        <Text style={styles.infoValue}>{order.userName}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Địa chỉ</Text>
                        <Text style={[styles.infoValue, { flex: 1, textAlign: 'right', marginLeft: 10 }]}>
                            {order.address}
                        </Text>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1A1A1A' },
    loadingContainer: { flex: 1, backgroundColor: '#1A1A1A', justifyContent: 'center', alignItems: 'center' },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 15,
        backgroundColor: '#262626',
        alignItems: 'center',
        paddingTop: 40
    },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },

    statusSection: {
        backgroundColor: '#262626',
        alignItems: 'center',
        padding: 25,
        marginBottom: 10
    },
    statusMainText: { fontSize: 20, fontWeight: 'bold', marginTop: 10 },
    statusSubText: { color: '#999', marginTop: 5 },

    section: {
        backgroundColor: '#262626',
        marginTop: 10,
        padding: 15,
        borderRadius: 0
    },
    shopHeader: { flexDirection: 'row', alignItems: 'center' },
    shopLogo: { width: 50, height: 50, borderRadius: 25 },
    shopName: { fontWeight: 'bold', fontSize: 16, color: '#fff' },
    contactShop: { color: '#EE4D2D', fontSize: 13, marginTop: 4, fontWeight: 'bold' },

    divider: { height: 1, backgroundColor: '#333', marginVertical: 15 },

    itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    itemQuantity: { fontWeight: 'bold', color: '#EE4D2D', marginRight: 10, width: 30 },
    itemName: { flex: 1, fontSize: 15, color: '#fff' },
    itemPrice: { fontWeight: '500', color: '#fff' },

    sectionTitle: { fontWeight: 'bold', fontSize: 16, marginBottom: 15, color: '#fff' },

    payRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    payLabel: { color: '#999' },
    whiteText: { color: '#fff' },
    finalLabel: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    finalPrice: { fontSize: 20, fontWeight: 'bold', color: '#EE4D2D' },

    infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    infoLabel: { color: '#999' },
    infoValue: { color: '#fff', fontWeight: '500' }
});