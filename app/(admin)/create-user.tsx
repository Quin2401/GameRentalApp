import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const API_BASE = "http://localhost:3000";

export default function CreateUserScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // State quản lý Form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState('');

  // HÀM XỬ LÝ TẠO NGƯỜI DÙNG
  const handleCreateUser = async () => {
    // 1. Kiểm tra đầu vào
    if (!name || !email || !password) {
      const errorMsg = "Sếp ơi, điền thiếu Tên, Email hoặc Mật khẩu rồi!";
      if (Platform.OS === 'web') {
        window.alert(`🚨 ${errorMsg}`);
      } else {
        Alert.alert("Thiếu thông tin", errorMsg);
      }
      return;
    }

    setLoading(true);

    // 2. Chuẩn bị dữ liệu (Mặc định là Customer)
    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      name: name,
      email: email,
      password: password,
      role: "customer",
      avatar: avatar || `https://i.pravatar.cc/150?u=${email}`, // Auto-avatar nếu để trống
      createdAt: new Date().toISOString()
    };

    try {
      const response = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });

      if (response.ok) {
        // 3. THÔNG BÁO THÀNH CÔNG THEO NỀN TẢNG
        if (Platform.OS === 'web') {
          window.alert(`🎉 THÀNH CÔNG: Đã tạo tài khoản cho ${name}!`);
          router.back(); // Quay về trang Users
        } else {
          Alert.alert(
            "🎉 THÀNH CÔNG", 
            `Hệ thống đã cấp tài khoản cho ${name} thành công!`,
            [{ text: "OK", onPress: () => router.back() }]
          );
        }
      } else {
        throw new Error("Lỗi Server");
      }
    } catch (error) {
      console.error(error);
      const failMsg = "Mất kết nối với server db.json rồi sếp ơi!";
      if (Platform.OS === 'web') window.alert(`🚨 ${failMsg}`);
      else Alert.alert("LỖI KẾT NỐI", failMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        style={{ flex: 1 }}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>THÊM THÀNH VIÊN</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* ICON ĐẠI DIỆN TRANG */}
          <View style={styles.iconCenter}>
             <View style={styles.iconCircle}>
                <MaterialCommunityIcons name="account-plus" size={50} color="#00E5FF" />
             </View>
             <Text style={styles.subText}>Khởi tạo thông tin khách hàng mới</Text>
          </View>

          {/* FORM NHẬP LIỆU */}
          <View style={styles.form}>
            <Text style={styles.label}>HỌ VÀ TÊN <Text style={{color: '#FF3366'}}>*</Text></Text>
            <TextInput 
              style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} 
              placeholder="Nhập tên khách hàng..." 
              placeholderTextColor="#5C6B7B"
              value={name} 
              onChangeText={setName}
            />

            <Text style={styles.label}>EMAIL ĐĂNG NHẬP <Text style={{color: '#FF3366'}}>*</Text></Text>
            <TextInput 
              style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} 
              placeholder="example@gmail.com" 
              placeholderTextColor="#5C6B7B"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email} 
              onChangeText={setEmail}
            />

            <Text style={styles.label}>MẬT KHẨU TẠM THỜI <Text style={{color: '#FF3366'}}>*</Text></Text>
            <TextInput 
              style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} 
              placeholder="Ít nhất 6 ký tự..." 
              placeholderTextColor="#5C6B7B"
              secureTextEntry
              value={password} 
              onChangeText={setPassword}
            />

            <Text style={styles.label}>LINK ẢNH ĐẠI DIỆN (TÙY CHỌN)</Text>
            <TextInput 
              style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} 
              placeholder="Dán URL ảnh vào đây..." 
              placeholderTextColor="#5C6B7B"
              value={avatar} 
              onChangeText={setAvatar}
            />

            {/* NÚT XÁC NHẬN */}
            <TouchableOpacity 
              style={[styles.submitBtn, loading && { opacity: 0.7 }]} 
              onPress={handleCreateUser}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <Text style={styles.submitBtnText}>XÁC NHẬN TẠO</Text>
                  <MaterialCommunityIcons name="shield-check" size={20} color="#FFF" style={{marginLeft: 8}} />
                </>
              )}
            </TouchableOpacity>
            
            <Text style={styles.noteText}>* Quyền hạn mặc định của thành viên mới là CUSTOMER</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F19' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)'
  },
  backBtn: { padding: 5 },
  headerTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
  scrollContent: { padding: 25 },
  
  iconCenter: { alignItems: 'center', marginBottom: 30 },
  iconCircle: { 
    width: 90, 
    height: 90, 
    borderRadius: 45, 
    backgroundColor: 'rgba(0, 229, 255, 0.1)', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.2)'
  },
  subText: { color: '#8A9EAB', fontSize: 13, fontWeight: '500' },
  
  form: { marginTop: 5 },
  label: { 
    color: '#5C6B7B', 
    fontSize: 10, 
    fontWeight: 'bold', 
    marginBottom: 10, 
    marginTop: 15, 
    letterSpacing: 1.5 
  },
  input: { 
    backgroundColor: '#151E28', 
    borderRadius: 12, 
    padding: 15, 
    color: '#FFF', 
    fontSize: 14, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)' 
  },
  
  submitBtn: { 
    backgroundColor: '#1E90FF', 
    height: 55, 
    borderRadius: 15, 
    flexDirection: 'row',
    justifyContent: 'center', 
    alignItems: 'center', 
    marginTop: 40, 
    shadowColor: '#1E90FF', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 8,
    elevation: 5
  },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
  noteText: { 
    color: '#5C6B7B', 
    fontSize: 11, 
    textAlign: 'center', 
    marginTop: 20, 
    fontStyle: 'italic' 
  }
});