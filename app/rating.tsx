import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RatingScreen() {
    const router = useRouter();
    const { name } = useLocalSearchParams();
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const submitRating = () => {
        if (rating === 0) {
            Alert.alert("Thông báo", "Vui lòng chọn số sao!");
            return;
        }
        // Gợi ý: addDoc(collection(db, 'reviews'), { rating, comment, shop: name })
        Alert.alert("Thành công", "Cảm ơn bạn đã đánh giá quán!");
        router.back();
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}><Ionicons name="close" size={28} color="#333" /></TouchableOpacity>
                <Text style={styles.headerTitle}>Đánh giá quán</Text>
                <View style={{ width: 28 }} />
            </View>
            <View style={styles.content}>
                <Text style={styles.shopName}>{name}</Text>
                <View style={styles.starRow}>
                    {[1, 2, 3, 4, 5].map((num) => (
                        <TouchableOpacity key={num} onPress={() => setRating(num)}>
                            <Ionicons name={num <= rating ? "star" : "star-outline"} size={45} color={num <= rating ? "#FFAA00" : "#ccc"} />
                        </TouchableOpacity>
                    ))}
                </View>
                <TextInput
                    style={styles.input}
                    placeholder="Chia sẻ cảm nhận của bạn về món ăn..."
                    multiline
                    value={comment}
                    onChangeText={setComment}
                />
                <TouchableOpacity style={styles.submitBtn} onPress={submitRating}>
                    <Text style={styles.submitText}>Gửi đánh giá</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#eee' },
    headerTitle: { fontSize: 18, fontWeight: 'bold' },
    content: { padding: 20, alignItems: 'center' },
    shopName: { fontSize: 20, fontWeight: 'bold', color: '#EE4D2D', marginBottom: 30 },
    starRow: { flexDirection: 'row', marginBottom: 30 },
    input: { width: '100%', borderWidth: 1, borderColor: '#eee', borderRadius: 8, padding: 15, height: 150, textAlignVertical: 'top' },
    submitBtn: { backgroundColor: '#EE4D2D', width: '100%', padding: 15, borderRadius: 8, marginTop: 30, alignItems: 'center' },
    submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});