import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ImageBackground, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebaseConfig';

const BACKGROUND_IMAGE = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1920&auto=format&fit=crop';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Biến để hiện thông báo
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' hoặc 'error'

  const handleResetPassword = async () => {
    setMessage(''); // Xóa thông báo cũ

    if (!email) {
      setMessage('Vui lòng nhập email của bạn.');
      setMessageType('error');
      return;
    }

    setLoading(true);
    try {
      // Gửi link reset password
      await sendPasswordResetEmail(auth, email);
      
      setMessageType('success');
      setMessage('✅ Đã gửi link thành công! Hãy kiểm tra hộp thư (cả mục Spam/Rác) để đổi mật khẩu.');
      
    } catch (error: any) {
      setMessageType('error');
      
      // --- XỬ LÝ LỖI TIẾNG VIỆT ---
      if (error.code === 'auth/user-not-found') {
        setMessage('Email này chưa đăng ký tài khoản nào cả.');
      } else if (error.code === 'auth/invalid-email') {
        setMessage('Email không đúng định dạng.');
      } else if (error.code === 'auth/too-many-requests') {
        // Đây là lỗi bạn đang gặp phải
        setMessage('Bạn đã gửi yêu cầu quá nhiều lần liên tục. Vui lòng kiểm tra email hoặc chờ 5-10 phút nữa hãy thử lại.');
      } else {
        setMessage('Lỗi: ' + error.message);
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={{ uri: BACKGROUND_IMAGE }} style={styles.backgroundImage} resizeMode="cover">
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.contentContainer}>
          <ScrollView contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}} showsVerticalScrollIndicator={false}>

            <Text style={styles.title}>Quên mật khẩu? 🔒</Text>
            <Text style={styles.subtitle}>
              Đừng lo, hãy nhập email vào đây, chúng tôi sẽ gửi link giúp bạn lấy lại mật khẩu.
            </Text>

            <View style={styles.formContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Nhập email của bạn"
                    placeholderTextColor="#aaa"
                    value={email}
                    onChangeText={(text) => { setEmail(text); setMessage(''); }}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />

                {/* Khu vực hiện thông báo */}
                {message ? (
                    <Text style={[styles.msgText, messageType === 'success' ? styles.textSuccess : styles.textError]}>
                        {message}
                    </Text>
                ) : null}

                {loading ? (
                    <ActivityIndicator size="large" color="#EE4D2D" style={{marginTop: 10}}/>
                ) : (
                    <TouchableOpacity 
                        style={styles.button} 
                        onPress={handleResetPassword}
                    >
                        <Text style={styles.buttonText}>Gửi link khôi phục</Text>
                    </TouchableOpacity>
                )}
            </View>

            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Text style={styles.link}>← Quay lại Đăng nhập</Text>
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
  
  title: { 
    fontSize: 32, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 10,
    textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: {width: 2, height: 2}, textShadowRadius: 10
  },
  subtitle: { 
    fontSize: 15, color: '#ddd', marginBottom: 30, textAlign: 'center', paddingHorizontal: 10,
    textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 5
  },
  
  formContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)', padding: 25, borderRadius: 20,
    shadowColor: "#000", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10,
  },
  input: { 
    height: 55, backgroundColor: '#f5f5f5', borderRadius: 12, paddingHorizontal: 15, marginBottom: 15, fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0' 
  },
  
  msgText: {
    fontSize: 14, marginBottom: 15, textAlign: 'center', fontWeight: 'bold'
  },
  textError: { color: 'red' },
  textSuccess: { color: 'green' },

  button: { 
    backgroundColor: '#EE4D2D', padding: 16, borderRadius: 12, alignItems: 'center',
    shadowColor: "#EE4D2D", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  
  backButton: { alignItems: 'center', marginTop: 30 },
  link: { 
    color: '#FFD700', fontWeight: 'bold', fontSize: 16,
    textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 5
  }
});