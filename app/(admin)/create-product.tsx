import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function CreateProductScreen() {
  const router = useRouter();
  
  // Các biến State để lưu trữ dữ liệu sếp nhập vào
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [categoryId, setCategoryId] = useState(1);
  const [loading, setLoading] = useState(false);

  // Danh sách phân loại máy (Khớp với DB của sếp)
  const categories = [
    { id: 1, name: 'PS5', icon: 'controller-classic' },
    { id: 2, name: 'Xbox', icon: 'microsoft-xbox' },
    { id: 3, name: 'Switch', icon: 'nintendo-switch' },
    { id: 4, name: 'VR', icon: 'glasses' }
  ];

  // HÀM XỬ LÝ: Bắn dữ liệu lên máy chủ db.json (Bản chống Spam Click)
  const handleSave = async () => {
    // 1. CHỐNG SPAM: Nếu máy đang trong quá trình lưu, chặn đứng mọi cú click tiếp theo
    if (loading) return;

    if (!name.trim() || !price.trim() || !image.trim()) {
      Alert.alert("CẢNH BÁO", "Sếp vui lòng nhập đủ Tên máy, Giá thuê và Link ảnh nhé!");
      return;
    }

    try {
      setLoading(true); // Khóa nút ngay lập tức
      
      const newProduct = {
        id: Date.now().toString(),
        categoryId: categoryId,
        name: name.trim(),
        price: Number(price),
        image: image.trim(),
        status: "Available"
      };

      const response = await fetch('http://localhost:3000/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      });

      if (response.ok) {
        // 2. HIỂN THỊ THÔNG BÁO VÀ CHUYỂN TRANG
        // Dùng window.alert cho Web để đảm bảo nó luôn hiện lên rõ ràng nhất
        if (Platform.OS === 'web') {
          window.alert("THÀNH CÔNG: Đã thêm sản phẩm mới vào kho!");
          router.back(); 
        } else {
          Alert.alert("THÀNH CÔNG", "Đã thêm sản phẩm mới vào kho!", [
            { text: "OK", onPress: () => router.back() } 
          ]);
        }
        // LƯU Ý: Không set lại Loading(false) ở đây để giữ nút bị khóa cho đến khi chuyển trang xong
      } else {
        Alert.alert("LỖI TẢI LÊN", "Hệ thống từ chối lưu dữ liệu.");
        setLoading(false); // Chỉ mở khóa nút khi bị lỗi
      }
    } catch (error) {
      Alert.alert("MẤT KẾT NỐI", "Không thể liên lạc với máy chủ db.json!");
      console.error(error);
      setLoading(false); // Mở khóa nút khi bị lỗi
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* HEADER: Nút Back và Tiêu đề */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#1E90FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ADD NEW DEVICE</Text>
        <View style={{ width: 40 }} /> {/* Để giữ tiêu đề ở chính giữa */}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* KHUNG NHẬP LIỆU (CYBERPUNK FORM) */}
        <View style={styles.formCard}>
          
          <Text style={styles.label}>TÊN THIẾT BỊ</Text>
          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="gamepad-variant" size={20} color="#1E90FF" style={styles.icon} />
            <TextInput 
              style={styles.input} 
              placeholder="VD: PS5 Pro Max" 
              placeholderTextColor="#5C6B7B"
              value={name}
              onChangeText={setName}
            />
          </View>

          <Text style={styles.label}>GIÁ THUÊ ($ / NGÀY)</Text>
          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="currency-usd" size={20} color="#00C853" style={styles.icon} />
            <TextInput 
              style={styles.input} 
              placeholder="VD: 25" 
              placeholderTextColor="#5C6B7B"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />
          </View>

          <Text style={styles.label}>LINK ẢNH (URL)</Text>
          <View style={styles.inputContainer}>
          <MaterialCommunityIcons name="link" size={20} color="#FF3366" style={styles.icon} />
            <TextInput 
              style={styles.input} 
              placeholder="Dán link ảnh đuôi .jpg hoặc .png vào đây" 
              placeholderTextColor="#5C6B7B"
              value={image}
              onChangeText={setImage}
              autoCapitalize="none"
            />
          </View>

          {/* CHỌN DANH MỤC THÔNG MINH */}
          <Text style={styles.label}>PHÂN LOẠI HỆ MÁY</Text>
          <View style={styles.categoryRow}>
            {categories.map((cat) => {
              const isActive = categoryId === cat.id;
              return (
                <TouchableOpacity 
                  key={cat.id} 
                  style={[styles.catPill, isActive && styles.catPillActive]}
                  onPress={() => setCategoryId(cat.id)}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons 
                    name={cat.icon as any} 
                    size={16} 
                    color={isActive ? '#FFF' : '#8A9EAB'} 
                  />
                  <Text style={[styles.catText, isActive && styles.catTextActive]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

        </View>

      </ScrollView>

      {/* NÚT LƯU THÔNG TIN Ở ĐÁY MÀN HÌNH */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.submitButton} 
          activeOpacity={0.8} 
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <MaterialCommunityIcons name="database-plus" size={20} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.submitText}>TẠO SẢN PHẨM MỚI</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B121D' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 20, backgroundColor: '#151E28', borderBottomWidth: 1, borderBottomColor: 'rgba(30, 144, 255, 0.2)' },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(30, 144, 255, 0.1)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: '#1E90FF', fontSize: 16, fontWeight: 'bold', letterSpacing: 2 },
  
  scrollContent: { padding: 20, paddingBottom: 100 },
  formCard: { backgroundColor: '#151E28', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: 'rgba(138, 158, 171, 0.1)' },
  
  label: { color: '#8A9EAB', fontSize: 11, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8, marginTop: 15 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B121D', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(30, 144, 255, 0.3)', height: 50, paddingHorizontal: 15 },
  icon: { marginRight: 12 },
  // Khắc phục viền đen khi click trên Web
  input: { flex: 1, color: '#FFF', fontSize: 14, ...Platform.select({ web: { outlineStyle: 'none' } as any }) },
  
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 5 },
  catPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B121D', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20, marginRight: 10, marginBottom: 10, borderWidth: 1, borderColor: 'transparent' },
  catPillActive: { backgroundColor: 'rgba(30, 144, 255, 0.2)', borderColor: '#1E90FF' },
  catText: { color: '#8A9EAB', fontSize: 12, fontWeight: 'bold', marginLeft: 6 },
  catTextActive: { color: '#FFF' },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#0B121D', borderTopWidth: 1, borderTopColor: 'rgba(138, 158, 171, 0.1)' },
  submitButton: { flexDirection: 'row', backgroundColor: '#1E90FF', height: 55, borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: '#1E90FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 5 },
  submitText: { color: '#FFF', fontSize: 14, fontWeight: 'bold', letterSpacing: 1 }
});