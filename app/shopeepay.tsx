import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ShopeePayScreen() {
    const router = useRouter();
    const [balance, setBalance] = useState(500000); // Số dư giả lập: 500k

    const HISTORY = [
        { id: '1', title: 'Thanh toán đơn hàng #HUY123', time: '14:20 - 15/01/2024', amount: -118000, type: 'payment' },
        { id: '2', title: 'Nạp tiền từ ngân hàng', time: '09:15 - 14/01/2024', amount: 200000, type: 'topup' },
        { id: '3', title: 'Hoàn tiền đơn hàng #HUY099', time: '18:30 - 12/01/2024', amount: 45000, type: 'refund' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#EE4D2D" />
            
            {/* HEADER MÀU CAM ĐẶC TRƯNG */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Ví ShopeePay</Text>
                <TouchableOpacity>
                    <Ionicons name="settings-outline" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* THẺ SỐ DƯ */}
                <View style={styles.balanceCard}>
                    <Text style={styles.balanceLabel}>Số dư khả dụng</Text>
                    <View style={styles.amountRow}>
                        <Text style={styles.balanceAmount}>{balance.toLocaleString()}đ</Text>
                        <Ionicons name="eye-outline" size={20} color="#fff" />
                    </View>
                    
                    <View style={styles.actionRow}>
                        <TouchableOpacity style={styles.actionBtn}>
                            <Ionicons name="add-circle-outline" size={24} color="#fff" />
                            <Text style={styles.actionText}>Nạp tiền</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionBtn}>
                            <Ionicons name="arrow-up-circle-outline" size={24} color="#fff" />
                            <Text style={styles.actionText}>Rút tiền</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionBtn}>
                            <Ionicons name="scan-outline" size={24} color="#fff" />
                            <Text style={styles.actionText}>Quét mã</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* DANH MỤC TIỆN ÍCH */}
                <View style={styles.utilitySection}>
                    <View style={styles.utilRow}>
                        <UtilityItem icon="card" label="Liên kết thẻ" color="#2196F3" />
                        <UtilityItem icon="shield-checkmark" label="Bảo mật" color="#4CAF50" />
                        <UtilityItem icon="receipt" label="Hóa đơn" color="#FF9800" />
                        <UtilityItem icon="gift" label="Ưu đãi" color="#E91E63" />
                    </View>
                </View>

                {/* LỊCH SỬ GIAO DỊCH */}
                <View style={styles.historySection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Lịch sử giao dịch</Text>
                        <TouchableOpacity><Text style={styles.seeAll}>Xem tất cả</Text></TouchableOpacity>
                    </View>

                    {HISTORY.map(item => (
                        <View key={item.id} style={styles.historyItem}>
                            <View style={[styles.iconBox, { backgroundColor: item.amount > 0 ? '#e8f5e9' : '#fff1f0' }]}>
                                <Ionicons 
                                    name={item.amount > 0 ? "arrow-down-outline" : "cart-outline"} 
                                    size={20} 
                                    color={item.amount > 0 ? "#4CAF50" : "#EE4D2D"} 
                                />
                            </View>
                            <View style={styles.historyInfo}>
                                <Text style={styles.historyTitle} numberOfLines={1}>{item.title}</Text>
                                <Text style={styles.historyTime}>{item.time}</Text>
                            </View>
                            <Text style={[styles.historyAmount, { color: item.amount > 0 ? '#4CAF50' : '#333' }]}>
                                {item.amount > 0 ? '+' : ''}{item.amount.toLocaleString()}đ
                            </Text>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

// Component con cho các icon tiện ích
const UtilityItem = ({ icon, label, color }: any) => (
    <TouchableOpacity style={styles.utilBtn}>
        <View style={[styles.utilIcon, { backgroundColor: color + '15' }]}>
            <Ionicons name={icon} size={24} color={color} />
        </View>
        <Text style={styles.utilLabel}>{label}</Text>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f8f8' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: '#EE4D2D', paddingTop: 20 },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    balanceCard: { backgroundColor: '#EE4D2D', padding: 20, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, paddingBottom: 30 },
    balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
    amountRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, marginBottom: 25 },
    balanceAmount: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginRight: 10 },
    actionRow: { flexDirection: 'row', justifyContent: 'space-around' },
    actionBtn: { alignItems: 'center' },
    actionText: { color: '#fff', marginTop: 8, fontSize: 12 },
    utilitySection: { backgroundColor: '#fff', margin: 15, borderRadius: 15, padding: 15, elevation: 2 },
    utilRow: { flexDirection: 'row', justifyContent: 'space-between' },
    utilBtn: { alignItems: 'center', width: '25%' },
    utilIcon: { width: 45, height: 45, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
    utilLabel: { fontSize: 11, color: '#333' },
    historySection: { flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 20 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold' },
    seeAll: { color: '#EE4D2D', fontSize: 13 },
    historyItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    iconBox: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    historyInfo: { flex: 1, marginLeft: 15 },
    historyTitle: { fontSize: 14, fontWeight: '500', color: '#333' },
    historyTime: { fontSize: 12, color: '#999', marginTop: 2 },
    historyAmount: { fontSize: 15, fontWeight: 'bold' }
});