import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { FlatList, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const NOTIFICATIONS = [
  {
    id: '1',
    title: 'Khuyến mãi cực sốc 50%',
    body: 'Nhập mã HUYFOOD giảm ngay 50k cho đơn từ 100k. Đặt ngay kẻo lỡ!',
    time: '09:30 - 21/01/2026',
    icon: 'pricetag',
    color: '#EE4D2D',
    isRead: false
  },
  {
    id: '2',
    title: 'Đơn hàng đã hoàn thành',
    body: 'Món Bún chả Hà Nội đã được giao thành công. Chúc bạn ngon miệng!',
    time: 'Yesterday',
    icon: 'checkmark-circle',
    color: '#4CAF50',
    isRead: true
  },
  {
    id: '3',
    title: 'Cập nhật ví ShopeePay',
    body: 'Bạn vừa nhận được 20.000đ hoàn tiền từ đơn hàng trước đó.',
    time: '2 days ago',
    icon: 'wallet',
    color: '#2196F3',
    isRead: true
  }
];

export default function NotiScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#262626" />
      
      {/* HEADER TỐI */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Thông báo</Text>
        <TouchableOpacity>
          <Text style={styles.markReadText}>Đọc tất cả</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={NOTIFICATIONS}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.notiItem, !item.isRead && styles.unreadBg]}>
            <View style={[styles.iconBox, { backgroundColor: item.color + '20' }]}>
              <Ionicons name={item.icon as any} size={24} color={item.color} />
            </View>
            
            <View style={styles.content}>
              <View style={styles.titleRow}>
                <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                {!item.isRead && <View style={styles.dot} />}
              </View>
              <Text style={styles.body} numberOfLines={2}>{item.body}</Text>
              <Text style={styles.time}>{item.time}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A1A' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingTop: 50, 
    paddingBottom: 20, 
    backgroundColor: '#262626',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  markReadText: { color: '#EE4D2D', fontSize: 14, fontWeight: '500' },
  
  notiItem: { 
    flexDirection: 'row', 
    padding: 18, 
    borderBottomWidth: 1, 
    borderBottomColor: '#262626',
    alignItems: 'center'
  },
  unreadBg: { backgroundColor: '#262626' }, // Nền sáng hơn một chút cho thông báo chưa đọc
  
  iconBox: { 
    width: 50, 
    height: 50, 
    borderRadius: 25, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  
  content: { flex: 1, marginLeft: 15 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#EE4D2D' },
  
  body: { fontSize: 13, color: '#999', lineHeight: 18 },
  time: { fontSize: 11, color: '#555', marginTop: 8 }
});