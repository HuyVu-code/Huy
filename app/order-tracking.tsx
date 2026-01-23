import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Dimensions, Image, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function OrderTrackingScreen() {
    const router = useRouter();
    
    // Giả lập trạng thái tài xế di chuyển bằng logic đơn giản
    const [timeLeft, setTimeLeft] = useState(10);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => (prev > 1 ? prev - 1 : 1));
        }, 30000); // 30 giây giảm 1 phút
        return () => clearInterval(timer);
    }, []);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            
            {/* GIẢ LẬP BẢN ĐỒ BẰNG HÌNH ẢNH (CHỐNG LỖI METRO) */}
            <View style={styles.mapContainer}>
                <Image 
                    source={{ uri: 'https://img.freepik.com/premium-vector/city-map-with-navigation-pins-gps-tracking-app-interface_1254395-31294.jpg' }} 
                    style={styles.fakeMap} 
                />
                
                {/* Giả lập Icon Tài xế đang chạy trên ảnh */}
                <View style={[styles.driverMarker, { top: '45%', left: '40%' }]}>
                    <View style={styles.markerCircle}>
                        <Ionicons name="bicycle" size={20} color="#fff" />
                    </View>
                    <View style={styles.markerArrow} />
                </View>

                {/* Giả lập Icon Điểm đến */}
                <View style={[styles.userMarker, { top: '35%', left: '60%' }]}>
                    <Ionicons name="location" size={35} color="#EE4D2D" />
                </View>
            </View>

            {/* NÚT BACK */}
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>

            {/* PANEL CHI TIẾT ĐƠN HÀNG */}
            <View style={styles.statusPanel}>
                <View style={styles.dragHandle} />
                
                <View style={styles.statusHeader}>
                    <View>
                        <Text style={styles.statusTitle}>Đang giao hàng</Text>
                        <Text style={styles.statusSub}>Dự kiến đến trong {timeLeft} phút</Text>
                    </View>
                    <View style={styles.timeBadge}>
                        <Ionicons name="time" size={20} color="#EE4D2D" />
                        <Text style={styles.timeText}>{timeLeft}p</Text>
                    </View>
                </View>

                <View style={styles.driverCard}>
                    <Image 
                        source={{ uri: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200' }} 
                        style={styles.driverAvt} 
                    />
                    <View style={styles.driverInfo}>
                        <Text style={styles.driverName}>Nguyễn Văn Huy</Text>
                        <Text style={styles.bikeInfo}>Yamaha Exciter • 59-X1 123.45</Text>
                    </View>
                    <View style={styles.contactRow}>
                        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: '#e8f5e9' }]}>
                            <Ionicons name="call" size={20} color="#2e7d32" />
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: '#fff3e0' }]}>
                            <Ionicons name="chatbubble-ellipses" size={20} color="#ef6c00" />
                        </TouchableOpacity>
                    </View>
                </View>

                <TouchableOpacity 
                    style={styles.cancelBtn} 
                    onPress={() => alert('Vui lòng gọi tổng đài để hủy đơn!')}
                >
                    <Text style={styles.cancelBtnText}>Hủy đơn hàng</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    mapContainer: { width: width, height: height * 0.7, backgroundColor: '#f0f0f0' },
    fakeMap: { width: '100%', height: '100%' },
    backBtn: { position: 'absolute', top: 50, left: 20, backgroundColor: '#fff', padding: 10, borderRadius: 25, elevation: 5 },
    
    // Styles giả lập Marker
    driverMarker: { position: 'absolute', alignItems: 'center' },
    markerCircle: { backgroundColor: '#EE4D2D', padding: 6, borderRadius: 20, borderWidth: 2, borderColor: '#fff' },
    markerArrow: { width: 0, height: 0, borderLeftWidth: 5, borderLeftColor: 'transparent', borderRightWidth: 5, borderRightColor: 'transparent', borderTopWidth: 8, borderTopColor: '#EE4D2D' },
    userMarker: { position: 'absolute' },

    // Panel
    statusPanel: { 
        position: 'absolute', bottom: 0, left: 0, right: 0, 
        backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, 
        padding: 20, paddingBottom: 40, elevation: 20 
    },
    dragHandle: { width: 40, height: 5, backgroundColor: '#eee', borderRadius: 3, alignSelf: 'center', marginBottom: 20 },
    statusHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
    statusTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    statusSub: { color: '#00bfa5', fontWeight: '600', marginTop: 2 },
    timeBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff1f0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    timeText: { marginLeft: 5, color: '#EE4D2D', fontWeight: 'bold' },
    
    driverCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9f9f9', padding: 15, borderRadius: 20, marginBottom: 20 },
    driverAvt: { width: 55, height: 55, borderRadius: 28 },
    driverInfo: { flex: 1, marginLeft: 15 },
    driverName: { fontSize: 16, fontWeight: 'bold' },
    bikeInfo: { fontSize: 12, color: '#888', marginTop: 3 },
    contactRow: { flexDirection: 'row' },
    iconBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
    
    cancelBtn: { padding: 15, alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f0f0f0' },
    cancelBtnText: { color: '#999', fontSize: 14, fontWeight: '500' }
});