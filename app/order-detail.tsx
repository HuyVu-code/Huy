import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OrderDetailScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            
            {/* HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Chi tiết đơn hàng</Text>
                <TouchableOpacity><Ionicons name="help-circle-outline" size={24} color="#666" /></TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* TRẠNG THÁI */}
                <View style={styles.statusSection}>
                    <Ionicons name="checkmark-circle" size={40} color="#2ECC71" />
                    <Text style={styles.statusText}>Đơn hàng đã hoàn thành</Text>
                    <Text style={styles.timeText}>Cảm ơn bạn đã ủng hộ Huy Food!</Text>
                </View>

                {/* THÔNG TIN NHÀ HÀNG */}
                <View style={styles.section}>
                    <View style={styles.shopHeader}>
                        <Image source={{ uri: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=100' }} style={styles.shopLogo} />
                        <View style={{flex: 1, marginLeft: 12}}>
                            <Text style={styles.shopName}>🏪 Ăn Vặt Huy Food - Thủ Đức</Text>
                            <TouchableOpacity><Text style={styles.contactShop}>Liên hệ quán</Text></TouchableOpacity>
                        </View>
                    </View>

                    {/* DANH SÁCH MÓN */}
                    <View style={styles.itemRow}>
                        <Text style={styles.itemQuantity}>{params.items || 1}x</Text>
                        <Text style={styles.itemName}>Phần ăn tổng hợp (Món đã đặt)</Text>
                        <Text style={styles.itemPrice}>{Number(params.total || 0).toLocaleString()}đ</Text>
                    </View>
                </View>

                {/* CHI TIẾT THANH TOÁN */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Tóm tắt thanh toán</Text>
                    <View style={styles.payRow}><Text style={styles.payLabel}>Tổng tiền món</Text><Text>{Number(params.total).toLocaleString()}đ</Text></View>
                    <View style={styles.payRow}><Text style={styles.payLabel}>Phí giao hàng</Text><Text>16.000đ</Text></View>
                    <View style={styles.payRow}><Text style={styles.payLabel}>Khuyến mãi</Text><Text style={{color: '#EE4D2D'}}>-10.000đ</Text></View>
                    <View style={[styles.payRow, {marginTop: 10}]}><Text style={styles.finalLabel}>Tổng cộng</Text><Text style={styles.finalPrice}>{Number(params.total).toLocaleString()}đ</Text></View>
                </View>

                {/* THÔNG TIN GIAO HÀNG */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Thông tin đơn hàng</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Mã đơn hàng</Text>
                        <Text style={styles.infoValue}>HF-999888777</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Thời gian đặt</Text>
                        <Text style={styles.infoValue}>14:30 - 20/11/2024</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Phương thức</Text>
                        <Text style={styles.infoValue}>Tiền mặt</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#fff', alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: 'bold' },
    statusSection: { backgroundColor: '#fff', alignItems: 'center', padding: 25, borderBottomWidth: 1, borderBottomColor: '#eee' },
    statusText: { fontSize: 18, fontWeight: 'bold', marginTop: 10 },
    timeText: { color: '#888', marginTop: 5 },
    section: { backgroundColor: '#fff', marginTop: 10, padding: 15 },
    shopHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    shopLogo: { width: 50, height: 50, borderRadius: 25 },
    shopName: { fontWeight: 'bold', fontSize: 16 },
    contactShop: { color: '#007AFF', fontSize: 13, marginTop: 4 },
    itemRow: { flexDirection: 'row', alignItems: 'center' },
    itemQuantity: { fontWeight: 'bold', color: '#EE4D2D', marginRight: 10 },
    itemName: { flex: 1, fontSize: 15 },
    itemPrice: { fontWeight: '500' },
    sectionTitle: { fontWeight: 'bold', fontSize: 15, marginBottom: 15 },
    payRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    payLabel: { color: '#666' },
    finalLabel: { fontSize: 16, fontWeight: 'bold' },
    finalPrice: { fontSize: 18, fontWeight: 'bold', color: '#EE4D2D' },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    infoLabel: { color: '#888' },
    infoValue: { color: '#333', fontWeight: '500' }
});