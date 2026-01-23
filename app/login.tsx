import { Stack, useRouter } from 'expo-router'; // Thêm Stack vào đây
import { signInWithEmailAndPassword } from 'firebase/auth';
import { collection, getDocs, query, where } from 'firebase/firestore';
import React, { useState } from 'react';
import { ActivityIndicator, ImageBackground, KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../firebaseConfig';

const BACKGROUND_IMAGE = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1920&auto=format&fit=crop';

export default function LoginScreen() {
  const router = useRouter();

  const [inputLogin, setInputLogin] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async () => {
    setErrorMsg('');
    if (!inputLogin || !password) {
      setErrorMsg('Vui lòng nhập đầy đủ thông tin!');
      return;
    }
    setLoading(true);

    try {
      let emailToLogin = inputLogin;
      if (!inputLogin.includes('@')) {
        const q = query(collection(db, "users"), where("fullName", "==", inputLogin));
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
          setErrorMsg('Không tìm thấy tên này. Bạn thử nhập Email xem sao?');
          setLoading(false);
          return;
        }
        const userDoc = querySnapshot.docs[0].data();
        emailToLogin = userDoc.email;
      }
      await signInWithEmailAndPassword(auth, emailToLogin, password);
      router.replace('/(tabs)');
    } catch (error: any) {
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        setErrorMsg('Sai mật khẩu hoặc tài khoản không tồn tại!');
      } else {
        setErrorMsg('Lỗi: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => { if (errorMsg) setErrorMsg(''); }

  return (
    <View style={{ flex: 1 }}>
      {/* 1. ẨN CHỮ LOGIN TRÊN ĐẦU */}
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ImageBackground source={{ uri: BACKGROUND_IMAGE }} style={styles.backgroundImage} resizeMode="cover">
        {/* Lớp phủ mờ nhẹ toàn màn hình */}
        <View style={styles.darkOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

              {/* PHẦN TIÊU ĐỀ ĐẨY LÊN CAO */}
              <View style={styles.headerBox}>
                <Text style={styles.brandTitle}>HuyFood 🛵</Text>
                <Text style={styles.welcomeText}>Món ngon đang chờ bạn!</Text>
              </View>

              {/* FORM TRẮNG CHIẾM DIỆN TÍCH LỚN HƠN */}
              <View style={styles.formContainer}>
                <Text style={styles.formTitle}>Đăng Nhập</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Email hoặc Tên của bạn"
                  placeholderTextColor="#aaa"
                  value={inputLogin}
                  onChangeText={(text) => { setInputLogin(text); clearError(); }}
                  autoCapitalize="none"
                />

                <TextInput
                  style={styles.input}
                  placeholder="Mật khẩu"
                  placeholderTextColor="#aaa"
                  value={password}
                  onChangeText={(text) => { setPassword(text); clearError(); }}
                  secureTextEntry
                />

                <TouchableOpacity onPress={() => router.push('/forgot-password' as any)} style={{ alignSelf: 'flex-end', marginBottom: 20 }}>
                  <Text style={styles.forgotPass}>Quên mật khẩu?</Text>
                </TouchableOpacity>

                {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

                {loading ? (
                  <ActivityIndicator size="large" color="#EE4D2D" style={{ marginTop: 10 }} />
                ) : (
                  <TouchableOpacity style={styles.button} onPress={handleLogin}>
                    <Text style={styles.buttonText}>Đăng Nhập</Text>
                  </TouchableOpacity>
                )}

                <View style={styles.footer}>
                  <Text style={styles.footerText}>Chưa có tài khoản? </Text>
                  <TouchableOpacity onPress={() => router.push('/register' as any)}>
                    <Text style={styles.link}>Đăng ký ngay</Text>
                  </TouchableOpacity>
                </View>
              </View>

            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  backgroundImage: { flex: 1 },
  darkOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  scrollContent: { flexGrow: 1, justifyContent: 'flex-end' }, // Đẩy nội dung xuống dưới để form chiếm chỗ
  headerBox: { paddingBottom: 40, alignItems: 'center' },
  brandTitle: {
    fontSize: 50, fontWeight: 'bold', color: '#fff',
    textShadowColor: 'rgba(0, 0, 0, 0.75)', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 10,
  },
  welcomeText: { fontSize: 16, color: '#fff', opacity: 0.9, marginTop: 5 },
  formContainer: {
    backgroundColor: '#fff', // Màu trắng đặc để chiếm trọn phần dưới
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 25,
    paddingTop: 40,
    paddingBottom: 50,
    width: '100%',
  },
  formTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 25, textAlign: 'center' },
  input: {
    height: 55, backgroundColor: '#f9f9f9', borderRadius: 12, paddingHorizontal: 15, marginBottom: 15, fontSize: 16, borderWidth: 1, borderColor: '#eee'
  },
  forgotPass: { color: '#EE4D2D', fontWeight: '600' },
  errorText: { color: '#EE4D2D', fontSize: 14, marginBottom: 15, textAlign: 'center' },
  button: {
    backgroundColor: '#EE4D2D', paddingVertical: 16, borderRadius: 12, alignItems: 'center',
    shadowColor: "#EE4D2D", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5,
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25 },
  footerText: { color: '#666', fontSize: 15 },
  link: { color: '#EE4D2D', fontWeight: 'bold', fontSize: 15 }
});