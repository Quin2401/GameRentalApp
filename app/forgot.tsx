import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// 🚀 SẾP ĐIỀN 3 THÔNG SỐ CỦA SẾP VÀO ĐÂY
const EMAILJS_SERVICE_ID = 'service_7i8sy0b'; 
const EMAILJS_TEMPLATE_ID = 'template_e14bqbn'; 
const EMAILJS_PUBLIC_KEY = 'vsL_-UyfULwhYuAC9';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false); // State để hiện vòng xoay khi đang gửi
  const router = useRouter();

  const handleRecovery = async () => {
    // 1. Kiểm tra đầu vào
    if (!email) {
      const msg = "Vui lòng cung cấp EMAIL_ID!";
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert("Cảnh báo", msg);
      return;
    }

    setLoading(true);

    try {
      // 2. Tìm User trong Database cục bộ (db.json)
      const response = await fetch(`http://localhost:3000/users?email=${encodeURIComponent(email.trim())}`);
      const users = await response.json();

      if (users.length > 0) {
        const foundUser = users[0];

        // 3. 🚀 PHÁT TÍN HIỆU GỬI EMAIL THỰC TẾ QUA EMAILJS
        const emailPayload = {
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            to_email: foundUser.email,         // Khớp với {{to_email}} trong Template
            user_name: foundUser.name || foundUser.username, // Khớp với {{user_name}}
            password: foundUser.password,      // Khớp với {{password}}
          },
        };

        const sendEmail = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(emailPayload),
        });

        if (sendEmail.ok) {
          const successMsg = `SUCCESS: Mã truy cập đã được gửi về hòm thư [ ${foundUser.email} ]!`;
          Platform.OS === 'web' ? window.alert(successMsg) : Alert.alert("THÀNH CÔNG", successMsg);
          router.back();
        } else {
          throw new Error("EmailJS Transmission Failed");
        }

      } else {
        const errorMsg = "LỖI: EMAIL_ID không tồn tại trong hệ thống!";
        Platform.OS === 'web' ? window.alert(errorMsg) : Alert.alert("THẤT BẠI", errorMsg);
      }
    } catch (error) {
      const failMsg = "LỖI: Mất kết nối Server hoặc API gửi thư!";
      Platform.OS === 'web' ? window.alert(failMsg) : Alert.alert("HỆ THỐNG LỖI", failMsg);
    } finally {
      setLoading(false);
    }
  };

  const isWeb = Platform.OS === 'web';
  const dynamicInputStyle = isWeb ? { outlineStyle: 'none' } as any : {};

  return (
    <View style={styles.container}>
      <View style={styles.bgOverlay} />
      <View style={[styles.hologramBox, isWeb && styles.webBlur]}>
        <Text style={styles.authTitle}>SYSTEM OVERRIDE</Text>
        <Text style={styles.subText}>Enter your EMAIL_ID to retrieve access code.</Text>
        
        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons name="email" size={14} color="rgba(13, 127, 242, 0.8)" style={styles.inputIcon} />
            <TextInput 
              style={[styles.input, dynamicInputStyle]} 
              placeholder="EMAIL_ID" 
              placeholderTextColor="#64748b" 
              value={email} 
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity 
            style={[styles.sessionBtn, loading && { opacity: 0.6 }]} 
            onPress={handleRecovery}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ff3333" />
            ) : (
              <Text style={styles.sessionBtnText}>TRANSMIT REQUEST</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} disabled={loading}>
            <Text style={styles.backBtnText}>[ CANCEL OPERATION ]</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#040608', alignItems: 'center', justifyContent: 'center' },
  bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.8)' },
  hologramBox: { width: '85%', maxWidth: 350, backgroundColor: 'rgba(11, 17, 32, 0.5)', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(13, 127, 242, 0.4)', padding: 25, zIndex: 2 },
  webBlur: { ...Platform.select({ web: { backdropFilter: 'blur(8px)' } as any }) },
  authTitle: { color: '#ff3333', fontSize: 13, fontWeight: 'bold', textAlign: 'center', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 5 },
  subText: { color: '#64748b', fontSize: 10, textAlign: 'center', marginBottom: 25 },
  form: { width: '100%' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.65)', borderWidth: 1, borderColor: 'rgba(13, 127, 242, 0.3)', borderRadius: 4, marginBottom: 15, height: 45, paddingHorizontal: 12 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: '#fff', fontSize: 12, height: '100%' },
  sessionBtn: { backgroundColor: 'rgba(255, 51, 51, 0.1)', borderWidth: 1, borderColor: '#ff3333', borderRadius: 4, height: 45, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  sessionBtnText: { color: '#ff3333', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2 },
  backBtn: { marginTop: 25, alignItems: 'center' },
  backBtnText: { color: '#64748b', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
});