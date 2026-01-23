import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Image, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function LikesScreen() {
  const router = useRouter();
  const [likedList, setLikedList] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      const loadLiked = async () => {
        const res = await AsyncStorage.getItem('liked_restaurants');
        setLikedList(res ? JSON.parse(res) : []);
      };
      loadLiked();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Đồng bộ StatusBar màu tối */}
      <StatusBar barStyle="light-content" backgroundColor="#262626" />

      {/* HEADER TỐI (#262626) */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Đã thích</Text>
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {likedList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Image
              source={{ uri: 'https://cdn-icons-png.flaticon.com/512/3503/3503569.png' }}
              style={styles.emptyImg}
            />
            <Text style={styles.emptyTitle}>Yêu Quán từ món đầu tiên</Text>
            <Text style={styles.emptyDesc}>
              Món ngon hấp dẫn chiếm trọn trái tim! Thả tim ngay để lưu quán bạn yêu nhé.
            </Text>
            <TouchableOpacity style={styles.btnHome} onPress={() => router.push('/')}>
              <Text style={styles.btnHomeText}>Khám phá quán ngon</Text>
            </TouchableOpacity>
          </View>
        ) : (
          likedList.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.itemCard} 
              onPress={() => router.push({ pathname: "/restaurant-detail", params: { name: item.name, image: item.image } })}
            >
              <Image source={{ uri: item.image }} style={styles.itemImg} />
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <View style={styles.ratingRow}>
                   <Ionicons name="star" size={14} color="#FFAA00" />
                   <Text style={styles.itemRating}> {item.rating || '4.8'}</Text>
                </View>
              </View>
              <Ionicons name="heart" size={24} color="#EE4D2D" />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Nền chính màu đen (#1A1A1A)
  container: { flex: 1, backgroundColor: '#1A1A1A' },

  // Header màu xám đậm (#262626) đồng bộ với Home
  header: { 
    padding: 15, 
    backgroundColor: '#262626', 
    paddingTop: 50, 
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#333'
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },

  // Giao diện khi trống
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingBottom: 100 },
  emptyImg: { width: 140, height: 140, resizeMode: 'contain', opacity: 0.8 },
  emptyTitle: { fontSize: 17, fontWeight: 'bold', marginTop: 25, color: '#fff' },
  emptyDesc: { textAlign: 'center', color: '#999', marginTop: 12, fontSize: 13, lineHeight: 20 },
  
  btnHome: { backgroundColor: '#EE4D2D', marginTop: 30, paddingHorizontal: 25, paddingVertical: 12, borderRadius: 25 },
  btnHomeText: { color: '#fff', fontWeight: 'bold' },

  // Thẻ item món ăn yêu thích
  itemCard: { 
    flexDirection: 'row', 
    padding: 15, 
    backgroundColor: '#262626', // Nền thẻ xám đậm
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 15,
    alignItems: 'center' 
  },
  itemImg: { width: 75, height: 75, borderRadius: 12, marginRight: 15 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  itemRating: { color: '#999', fontSize: 13 },
});