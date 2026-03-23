import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function SecurityScreen() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // ==========================================
  // CHIÊU MỚI: HÀM QUAY LẠI CHỐNG KẸT
  // ==========================================
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back(); // Nếu có lịch sử thì lùi 1 bước
    } else {
      router.replace('/profile' as any); // Nếu mất lịch sử thì ép về trang Profile
    }
  };

  const handleUpdatePassword = async () => {
    console.log("--- BẮT ĐẦU ĐỔI MẬT KHẨU ---");
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert("Vui lòng điền đủ thông tin!");
      return;
    }
    if (newPassword !== confirmPassword) {
      alert("Mật khẩu mới không khớp!");
      return;
    }

    try {
      const storedUserId = await AsyncStorage.getItem('userId');
      console.log("👉 1. Lấy ID từ bộ nhớ:", storedUserId);

      if (!storedUserId) {
        alert("LỖI: Không tìm thấy ID! BẠN PHẢI ĐĂNG XUẤT RA RỒI ĐĂNG NHẬP LẠI MỚI ĐƯỢC!");
        return;
      }

      console.log(`👉 2. Đang truy vấn DB: http://localhost:3000/users/${storedUserId}`);
      const checkRes = await fetch(`http://localhost:3000/users/${storedUserId}`);
      const userData = await checkRes.json();
      console.log("👉 3. Dữ liệu user lấy được:", userData);

      if (userData.password !== currentPassword) {
        alert("LỖI: Mật khẩu hiện tại nhập không đúng (không khớp với DB)!");
        return;
      }

      console.log("👉 4. Mật khẩu cũ ĐÚNG! Đang tiến hành ghi đè...");
      const updateRes = await fetch(`http://localhost:3000/users/${storedUserId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          password: newPassword
        })
      });

      console.log("👉 5. Trạng thái phản hồi từ DB:", updateRes.status, updateRes.ok);

      if (updateRes.ok) {
        alert("THÀNH CÔNG: Mật khẩu đã được ghi vào db.json!");
        handleGoBack(); // ĐÃ ĐỔI THÀNH HÀM CHỐNG KẸT
      } else {
        alert("LỖI: Server DB từ chối cập nhật!");
      }

    } catch (error) {
      console.error("🔥 LỖI TRY-CATCH:", error);
      alert("LỖI: Hệ thống không thể kết nối với Database!");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        {/* ĐÃ ĐỔI THÀNH HÀM CHỐNG KẸT */}
        <TouchableOpacity onPress={handleGoBack} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E90FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bảo mật</Text>
        <View style={{ width: 40 }} /> {/* Cân bằng header */}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* ICON MINH HỌA */}
        <View style={styles.iconSection}>
          <View style={styles.shieldWrapper}>
            <MaterialCommunityIcons name="shield-lock-outline" size={60} color="#1E90FF" />
            <View style={styles.shieldGlow} />
          </View>
          <Text style={styles.titleText}>Đổi Mật Khẩu</Text>
          <Text style={styles.subtitleText}>
            Đảm bảo tài khoản của bạn được an toàn bằng cách sử dụng mật khẩu dài và khó đoán.
          </Text>
        </View>

        {/* FORM NHẬP LIỆU */}
        <View style={styles.form}>
          <Text style={styles.label}>MẬT KHẨU HIỆN TẠI</Text>
          <TextInput 
            style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} 
            placeholder="Nhập mật khẩu cũ..." 
            placeholderTextColor="#5C6B7B"
            secureTextEntry
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />

          <Text style={styles.label}>MẬT KHẨU MỚI</Text>
          <TextInput 
            style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} 
            placeholder="Nhập mật khẩu mới..." 
            placeholderTextColor="#5C6B7B"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />

          <Text style={styles.label}>XÁC NHẬN MẬT KHẨU MỚI</Text>
          <TextInput 
            style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} 
            placeholder="Nhập lại mật khẩu mới..." 
            placeholderTextColor="#5C6B7B"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        {/* NÚT XÁC NHẬN */}
        <TouchableOpacity style={styles.updateBtn} onPress={handleUpdatePassword} activeOpacity={0.8}>
          <MaterialCommunityIcons name="lock-reset" size={22} color="#FFF" />
          <Text style={styles.updateBtnText}>Cập Nhật Mật Khẩu</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F19' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 15, paddingBottom: 15 },
  iconBtn: { padding: 5, width: 40, alignItems: 'flex-start' },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  
  iconSection: { alignItems: 'center', marginTop: 30, marginBottom: 30 },
  shieldWrapper: { position: 'relative', width: 100, height: 100, justifyContent: 'center', alignItems: 'center', backgroundColor: '#151E28', borderRadius: 50, marginBottom: 20 },
  shieldGlow: { ...StyleSheet.absoluteFillObject, borderRadius: 50, borderWidth: 1, borderColor: '#1E90FF', shadowColor: '#1E90FF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 15, elevation: 5 },
  titleText: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  subtitleText: { color: '#8A9EAB', fontSize: 13, textAlign: 'center', lineHeight: 20, paddingHorizontal: 10 },
  
  form: { marginBottom: 30 },
  label: { color: '#8A9EAB', fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8, marginTop: 20 },
  input: { backgroundColor: '#151E28', color: '#FFF', borderRadius: 12, paddingHorizontal: 15, height: 55, fontSize: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  
  updateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1E90FF', height: 55, borderRadius: 14, shadowColor: '#1E90FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  updateBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginLeft: 10 }
});