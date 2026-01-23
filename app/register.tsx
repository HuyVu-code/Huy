import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ImageBackground, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
// Import thêm updateProfile để cập nhật tên
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

const BACKGROUND_IMAGE = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1920&auto=format&fit=crop';

export default function RegisterScreen() {
  const router = useRouter();
  
  // 1. Thêm biến lưu Họ tên
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleRegister = async () => {
    setErrorMsg('');

    // Kiểm tra nhập thiếu
    if (!fullName || !email || !phone || !password || !confirmPassword) {
        setErrorMsg('Vui lòng điền đầy đủ tất cả các ô!');
        return;
    }

    if (password !== confirmPassword) {
        setErrorMsg('Mật khẩu xác nhận không khớp!');
        return;
    }

    if (password.length < 6) {
        setErrorMsg('Mật khẩu quá ngắn (tối thiểu 6 ký tự).');
        return;
    }

    setLoading(true);
    try {
      // 2. Tạo tài khoản
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 3. CẬP NHẬT TÊN HIỂN THỊ (QUAN TRỌNG)
      // Cái này giúp Firebase biết tên người dùng là gì để hiển thị
      await updateProfile(user, {
        displayName: fullName
      });

      // 4. Lưu thông tin vào Firestore
      await setDoc(doc(db, "users", user.uid), {
        fullName: fullName, // Lưu tên
        email: email,
        phoneNumber: phone,
        createdAt: new Date().toISOString(),
        role: 'customer'
      });

      Alert.alert(
        'Thành công', 
        `Chào mừng ${fullName}! Đăng ký thành công.`,
        [{ text: "OK", onPress: () => router.replace('/(tabs)') }]
      );

    } catch (error: any) {
      let msg = error.message;
      if (error.code === 'auth/email-already-in-use') msg = 'Email này đã có người dùng rồi.';
      if (error.code === 'auth/invalid-email') msg = 'Email không hợp lệ.';
      if (error.code === 'auth/weak-password') msg = 'Mật khẩu quá yếu.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => { if (errorMsg) setErrorMsg(''); }

  return (
    <ImageBackground source={{ uri: BACKGROUND_IMAGE }} style={styles.backgroundImage} resizeMode="cover">
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.contentContainer}>
          <ScrollView contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}} showsVerticalScrollIndicator={false}>
            
            <Text style={styles.brandTitle}>Đăng Ký 🚀</Text>
            
            <View style={styles.formContainer}>
              
              {/* Ô NHẬP HỌ TÊN (MỚI) */}
              <TextInput 
                  style={styles.input} 
                  placeholder="Họ và tên của bạn" 
                  placeholderTextColor="#aaa"
                  value={fullName} 
                  onChangeText={(text) => { setFullName(text); clearError(); }} 
                  autoCapitalize="words" // Tự viết hoa chữ cái đầu
              />

              <TextInput 
                  style={styles.input} 
                  placeholder="Email" 
                  placeholderTextColor="#aaa"
                  value={email} 
                  onChangeText={(text) => { setEmail(text); clearError(); }} 
                  autoCapitalize="none"
                  keyboardType="email-address"
              />

              <TextInput 
                  style={styles.input} 
                  placeholder="Số điện thoại" 
                  placeholderTextColor="#aaa"
                  value={phone} 
                  onChangeText={(text) => { setPhone(text); clearError(); }} 
                  keyboardType="phone-pad"
              />

              <TextInput 
                  style={styles.input} 
                  placeholder="Mật khẩu" 
                  placeholderTextColor="#aaa"
                  value={password} 
                  onChangeText={(text) => { setPassword(text); clearError(); }} 
                  secureTextEntry
              />

              <TextInput 
                  style={styles.input} 
                  placeholder="Xác nhận lại mật khẩu" 
                  placeholderTextColor="#aaa"
                  value={confirmPassword} 
                  onChangeText={(text) => { setConfirmPassword(text); clearError(); }} 
                  secureTextEntry
              />

              {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

              {loading ? (
                  <ActivityIndicator size="large" color="#EE4D2D" style={{marginTop: 10}} />
              ) : (
                  <TouchableOpacity style={styles.button} onPress={handleRegister}>
                      <Text style={styles.buttonText}>Đăng Ký Ngay</Text>
                  </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity onPress={() => router.back()} style={{marginTop: 20, alignItems: 'center', paddingBottom: 20}}>
              <Text style={styles.link}>← Đã có tài khoản? Đăng nhập</Text>
            </TouchableOpacity>

          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: { flex: 1, width: '100%', height: '100%' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center' },
  contentContainer: { padding: 20, flex: 1 },
  brandTitle: { fontSize: 36, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 20, marginTop: 40, textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: {width: 2, height: 2}, textShadowRadius: 10 },
  formContainer: { backgroundColor: 'rgba(255, 255, 255, 0.95)', padding: 25, borderRadius: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 },
  input: { height: 55, backgroundColor: '#f5f5f5', borderRadius: 12, paddingHorizontal: 15, marginBottom: 15, fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0' },
  errorText: { color: 'red', fontSize: 14, marginBottom: 10, textAlign: 'center', fontWeight: 'bold' },
  button: { backgroundColor: '#EE4D2D', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 5, shadowColor: "#EE4D2D", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  link: { color: '#FFD700', fontWeight: 'bold', fontSize: 16, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 5 }
});