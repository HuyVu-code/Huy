import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { updateProfile } from 'firebase/auth';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth } from '../firebaseConfig';

export default function UserInfoScreen() {
    const router = useRouter();
    const user = auth.currentUser;

    const [avatar, setAvatar] = useState(user?.photoURL || 'https://via.placeholder.com/100');
    const [name, setName] = useState(user?.displayName || "Huy Food");
    const [isEditModal, setIsEditModal] = useState(false);
    const [newName, setNewName] = useState(name);
    const [loading, setLoading] = useState(false);

    // CHỌN ẢNH VÀ CẬP NHẬT LÊN FIREBASE
    const pickImage = async (useCamera: boolean) => {
        let result;
        const options: ImagePicker.ImagePickerOptions = { allowsEditing: true, aspect: [1, 1], quality: 1 };

        if (useCamera) {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') return Alert.alert("Lỗi", "Cần quyền camera");
            result = await ImagePicker.launchCameraAsync(options);
        } else {
            result = await ImagePicker.launchImageLibraryAsync(options);
        }

        if (!result.canceled && auth.currentUser) {
            const uri = result.assets[0].uri;
            setLoading(true);
            try {
                await updateProfile(auth.currentUser, { photoURL: uri });
                setAvatar(uri);
                Alert.alert("Thành công", "Đã cập nhật ảnh đại diện!");
            } catch (error) { // Đổi 'e' thành 'error' và sử dụng nó bên dưới
                console.error("Lỗi cập nhật ảnh:", error);
                Alert.alert("Lỗi", "Không thể cập nhật ảnh.");
            } finally {
                setLoading(false);
            }
        }
    };

    const handleChangeAvatar = () => {
        Alert.alert("Thay đổi ảnh đại diện", "Chọn ảnh từ đâu?", [
            { text: "Chụp ảnh ngay", onPress: () => pickImage(true) },
            { text: "Chọn từ thư viện", onPress: () => pickImage(false) },
            { text: "Hủy", style: "cancel" }
        ]);
    };

    const handleSaveName = async () => {
        if (auth.currentUser && newName.trim()) {
            setLoading(true);
            try {
                await updateProfile(auth.currentUser, { displayName: newName });
                setName(newName);
                setIsEditModal(false);
                Alert.alert("Thành công", "Đã đổi tên!");
            } catch (error) { // Đã sửa lỗi unused-vars ở đây
                console.error("Lỗi đổi tên:", error);
                Alert.alert("Lỗi", "Không thể đổi tên.");
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color="#333" /></TouchableOpacity>
                <Text style={styles.headerTitle}>Hồ sơ cá nhân</Text>
            </View>

            <View style={styles.avatarBox}>
                <View style={{ position: 'relative' }}>
                    <Image source={{ uri: avatar }} style={styles.bigAvatar} />
                    {loading && (
                        <View style={styles.loaderOverlay}>
                            <ActivityIndicator color="#fff" />
                        </View>
                    )}
                </View>
                <TouchableOpacity onPress={handleChangeAvatar}>
                    <Text style={styles.changeText}>Thay đổi hình đại diện {'>'}</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.infoList}>
                <InfoRow label="Tên đăng nhập" value={user?.email?.split('@')[0] || "user"} />
                <InfoRow label="Tên" value={name} isEdit onPress={() => { setNewName(name); setIsEditModal(true); }} />
                <InfoRow label="Số điện thoại" value={user?.phoneNumber || "0987654321"} isEdit />
                <InfoRow label="Email" value={user?.email || ""} />
            </View>

            <Modal visible={isEditModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Chỉnh sửa tên</Text>
                        <TextInput
                            style={styles.input}
                            value={newName}
                            onChangeText={setNewName}
                            autoFocus
                            placeholder="Nhập tên mới"
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={[styles.btn, { backgroundColor: '#eee' }]} onPress={() => setIsEditModal(false)}>
                                <Text>Hủy</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.btn, { backgroundColor: '#EE4D2D' }]} onPress={handleSaveName}>
                                <Text style={{ color: '#fff', fontWeight: 'bold' }}>Lưu</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

function InfoRow({ label, value, isEdit, onPress }: any) {
    return (
        <TouchableOpacity style={styles.item} disabled={!isEdit} onPress={onPress}>
            <Text style={styles.label}>{label}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.value}>{value}</Text>
                {isEdit && <Ionicons name="chevron-forward" size={16} color="#ccc" />}
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 0.5, borderBottomColor: '#eee', paddingTop: 40 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', marginLeft: 15 },
    avatarBox: { alignItems: 'center', padding: 30, borderBottomWidth: 8, borderBottomColor: '#f8f8f8' },
    bigAvatar: { width: 90, height: 90, borderRadius: 45, marginBottom: 12, backgroundColor: '#f0f0f0' },
    loaderOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 12,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 45,
        justifyContent: 'center', alignItems: 'center'
    },
    changeText: { color: '#EE4D2D', fontSize: 14 },
    infoList: { paddingHorizontal: 15 },
    item: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 18, borderBottomWidth: 0.5, borderBottomColor: '#eee' },
    label: { fontSize: 15, color: '#333' },
    value: { fontSize: 15, color: '#666', marginRight: 5 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { backgroundColor: '#fff', width: '80%', borderRadius: 12, padding: 20 },
    modalTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
    input: { borderBottomWidth: 1, borderBottomColor: '#EE4D2D', paddingVertical: 8, fontSize: 16, marginBottom: 20 },
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end' },
    btn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 6, marginLeft: 10 }
});