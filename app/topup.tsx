import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, SafeAreaView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const PRESETS = [50000, 100000, 200000, 500000, 1000000, 2000000];
const BANKS = [
    { id: 'vcb', name: 'Vietcombank', icon: 'https://img.mservice.com.vn/app/v2018/img/bank/vcb.png' },
    { id: 'tcb', name: 'Techcombank', icon: 'https://img.mservice.com.vn/app/v2018/img/bank/tcb.png' },
    { id: 'mb', name: 'MB Bank', icon: 'https://img.mservice.com.vn/app/v2018/img/bank/mbbank.png' },
];

export default function TopUpScreen() {
    const router = useRouter();
    const [amount, setAmount] = useState('');
    const [selectedBank, setSelectedBank] = useState('vcb');

    const handleTopUp = () => {
        const numAmount = Number(amount);
        if (!amount || numAmount < 10000) {
            Alert.alert("Lỗi", "Số tiền nạp tối thiểu là 10.000đ");
            return;
        }

        Alert.alert(
            "Xác nhận nạp tiền",
            `Bạn muốn nạp ${numAmount.toLocaleString()}đ vào ví ShopeePay?`,
            [
                { text: "Hủy", style: "cancel" },
                { 
                    text: "Nạp ngay", 
                    onPress: () => {
                        Alert.alert("Thành công", "Tiền đã được nạp vào ví!");
                        router.back();
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="close" size={28} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Nạp tiền vào ví</Text>
                <View style={{ width: 28 }} />
            </View>

            <View style={styles.content}>
                <Text style={styles.label}>Số tiền nạp (đ)</Text>
                <View style={styles.inputWrapper}>
                    <TextInput
                        style={styles.input}
                        placeholder="0"
                        keyboardType="numeric"
                        value={amount}
                        onChangeText={setAmount}
                        autoFocus
                    />
                    {amount !== '' && (
                        <TouchableOpacity onPress={() => setAmount('')}>
                            <Ionicons name="close-circle" size={20} color="#ccc" />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Gợi ý số tiền */}
                <View style={styles.presetRow}>
                    {PRESETS.map((val) => (
                        <TouchableOpacity 
                            key={val} 
                            style={styles.presetBtn}
                            onPress={() => setAmount(val.toString())}
                        >
                            <Text style={styles.presetText}>{val/1000}k</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={[styles.label, { marginTop: 30 }]}>Nguồn tiền</Text>
                {BANKS.map((bank) => (
                    <TouchableOpacity 
                        key={bank.id} 
                        style={[styles.bankRow, selectedBank === bank.id && styles.activeBank]}
                        onPress={() => setSelectedBank(bank.id)}
                    >
                        <Ionicons 
                            name={selectedBank === bank.id ? "radio-button-on" : "radio-button-off"} 
                            size={20} 
                            color={selectedBank === bank.id ? "#EE4D2D" : "#ccc"} 
                        />
                        <Text style={styles.bankName}>{bank.name}</Text>
                        <Text style={styles.feeText}>Miễn phí</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.confirmBtn} onPress={handleTopUp}>
                    <Text style={styles.confirmBtnText}>Nạp tiền ngay</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
    headerTitle: { fontSize: 18, fontWeight: 'bold' },
    content: { padding: 20 },
    label: { fontSize: 14, color: '#666', marginBottom: 15 },
    inputWrapper: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 2, borderBottomColor: '#EE4D2D', paddingBottom: 10 },
    input: { flex: 1, fontSize: 32, fontWeight: 'bold', color: '#333' },
    presetRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 20, justifyContent: 'space-between' },
    presetBtn: { width: '31%', paddingVertical: 10, borderWidth: 1, borderColor: '#eee', borderRadius: 8, alignItems: 'center', marginBottom: 10 },
    presetText: { fontWeight: '500', color: '#555' },
    bankRow: { flexDirection: 'row', alignItems: 'center', padding: 15, borderWidth: 1, borderColor: '#eee', borderRadius: 10, marginBottom: 12 },
    activeBank: { borderColor: '#EE4D2D', backgroundColor: '#fff9f8' },
    bankName: { flex: 1, marginLeft: 15, fontWeight: '500' },
    feeText: { fontSize: 12, color: '#999' },
    footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, borderTopWidth: 1, borderTopColor: '#f5f5f5' },
    confirmBtn: { backgroundColor: '#EE4D2D', padding: 15, borderRadius: 10, alignItems: 'center' },
    confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});