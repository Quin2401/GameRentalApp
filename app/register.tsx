import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function RegisterScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleRegister = async () => {
    const cleanUsername = username.trim();
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanUsername || !cleanEmail || !cleanPassword) {
      alert("CẢNH BÁO: Vui lòng nhập thông tin!");
      return;
    }

    try {
      const checkRes = await fetch(`http://localhost:3000/users?email=${encodeURIComponent(cleanEmail)}`);
      const existingUsers = await checkRes.json();

      if (existingUsers.length > 0) {
        alert("LỖI: EMAIL_ID đã tồn tại!");
        return;
      }

      const newUser = { username: cleanUsername, email: cleanEmail, password: cleanPassword, role: "customer" };
      const postRes = await fetch(`http://localhost:3000/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });

      if (postRes.ok) {
        alert("THÀNH CÔNG: Tài khoản đã được tạo!");
        router.back();
      }
    } catch (error) {
      alert("LỖI: Kết nối Server thất bại!");
    }
  };

  const isWeb = Platform.OS === 'web';
  const dynamicInputStyle = isWeb ? { outlineStyle: 'none' } as any : {};

  return (
    <View style={styles.container}>
      <View style={styles.bgOverlay} />
      <View style={[styles.hologramBox, isWeb && styles.webBlur]}>
        <Text style={styles.authTitle}>NEW RECRUIT REGISTRATION</Text>
        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons name="account" size={14} color="rgba(13, 127, 242, 0.8)" style={styles.inputIcon} />
            <TextInput style={[styles.input, dynamicInputStyle]} placeholder="USERNAME" placeholderTextColor="#64748b" value={username} onChangeText={setUsername} />
          </View>
          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons name="email" size={14} color="rgba(13, 127, 242, 0.8)" style={styles.inputIcon} />
            <TextInput style={[styles.input, dynamicInputStyle]} placeholder="EMAIL_ID" placeholderTextColor="#64748b" value={email} onChangeText={setEmail} />
          </View>
          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons name="lock" size={14} color="rgba(13, 127, 242, 0.8)" style={styles.inputIcon} />
            <TextInput style={[styles.input, dynamicInputStyle]} placeholder="ACCESS_CODE" placeholderTextColor="#64748b" secureTextEntry value={password} onChangeText={setPassword} />
          </View>
          <TouchableOpacity style={styles.sessionBtn} onPress={handleRegister}>
            <Text style={styles.sessionBtnText}>INITIALIZE ACCOUNT</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>[ ABORT & RETURN ]</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#040608', alignItems: 'center', justifyContent: 'center' },
  bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.85)' },
  hologramBox: { width: '85%', maxWidth: 350, backgroundColor: 'rgba(11, 17, 32, 0.5)', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(13, 127, 242, 0.4)', padding: 20, zIndex: 2 },
  webBlur: { ...Platform.select({ web: { backdropFilter: 'blur(10px)' } as any }) },
  authTitle: { color: 'rgba(13, 127, 242, 0.9)', fontSize: 11, fontWeight: 'bold', textAlign: 'center', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 20 },
  form: { width: '100%' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.7)', borderWidth: 1, borderColor: 'rgba(13, 127, 242, 0.3)', borderRadius: 4, marginBottom: 12, height: 40, paddingHorizontal: 12 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: '#fff', fontSize: 11, height: '100%' },
  sessionBtn: { backgroundColor: 'rgba(13, 127, 242, 0.2)', borderWidth: 1, borderColor: 'rgba(13, 127, 242, 0.6)', borderRadius: 4, height: 40, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  sessionBtnText: { color: '#0d7ff2', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2 },
  backBtn: { marginTop: 20, alignItems: 'center' },
  backBtnText: { color: '#64748b', fontSize: 9, fontWeight: 'bold', letterSpacing: 1 }
});