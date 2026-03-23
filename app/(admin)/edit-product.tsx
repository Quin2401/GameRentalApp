import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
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

export default function EditProductScreen() {
  const router = useRouter();
  
  // CHIÊU MỚI: Bắt ID của sản phẩm được truyền từ trang Home sang
  const { id } = useLocalSearchParams(); 
  
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(1);
  const [status, setStatus] = useState('Available'); // Giữ lại trạng thái cũ của máy
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true); // Trạng thái đang tải dữ liệu cũ

  const categories = [
    { id: 1, name: 'PS5', icon: 'controller-classic' },
    { id: 2, name: 'Xbox', icon: 'microsoft-xbox' },
    { id: 3, name: 'Switch', icon: 'nintendo-switch' },
    { id: 4, name: 'VR', icon: 'glasses' }
  ];

  // ==========================================
  // 1. TẢI DỮ LIỆU CŨ TỪ SERVER VỀ KHI MỞ TRANG
  // ==========================================
  useEffect(() => {
    if (!id) {
        Alert.alert("LỖI", "Không tìm thấy ID thiết bị!");
        router.back();
        return;
    }

    const fetchProduct = async () => {
      try {
        const res = await fetch(`http://localhost:3000/products/${id}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        
        // Điền dữ liệu cũ vào form
        setName(data.name || '');
        setPrice(data.price ? data.price.toString() : '');
        setImage(data.image || '');
        setDescription(data.description || '');
        setCategoryId(data.categoryId || 1);
        setStatus(data.status || 'Available');
      } catch (error) {
        Alert.alert("LỖI MẠNG", "Không thể lấy thông tin sản phẩm từ server.");
        console.error(error);
      } finally {
        setFetching(false);
      }
    };

    fetchProduct();
  }, [id]);

  // ==========================================
  // 2. GHI ĐÈ DỮ LIỆU MỚI LÊN SERVER
  // ==========================================
  const handleUpdate = async () => {
    if (loading) return;

    if (!name.trim() || !price.trim() || !image.trim()) {
      Alert.alert("CẢNH BÁO", "Sếp vui lòng nhập đủ Tên máy, Giá thuê và Link ảnh nhé!");
      return;
    }

    try {
      setLoading(true);
      
      const updatedProduct = {
        id: id,
        categoryId: categoryId,
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        image: image.trim(),
        status: status // Giữ nguyên trạng thái (đang thuê hay rảnh)
      };

      // Dùng phương thức PUT để ghi đè (thay vì POST là tạo mới)
      const response = await fetch(`http://localhost:3000/products/${id}`, {
        method: 'PUT', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct)
      });

      if (response.ok) {
        if (Platform.OS === 'web') {
          window.alert("THÀNH CÔNG: Đã cập nhật thông số thiết bị!");
          router.back(); 
        } else {
          Alert.alert("THÀNH CÔNG", "Đã cập nhật thông số thiết bị!", [
            { text: "OK", onPress: () => router.back() } 
          ]);
        }
      } else {
        Alert.alert("LỖI TẢI LÊN", "Hệ thống từ chối cập nhật dữ liệu.");
        setLoading(false);
      }
    } catch (error) {
      Alert.alert("MẤT KẾT NỐI", "Không thể liên lạc với máy chủ db.json!");
      console.error(error);
      setLoading(false);
    }
  };

  // Màn hình chờ siêu ngầu lúc đang kéo dữ liệu
  if (fetching) {
      return (
          <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
              <ActivityIndicator size="large" color="#1E90FF" />
              <Text style={{ color: '#1E90FF', marginTop: 15, fontWeight: 'bold', letterSpacing: 2 }}>
                  UPLINKING DATA...
              </Text>
          </View>
      );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#1E90FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>EDIT DEVICE</Text>
        <View style={{ width: 40 }} /> 
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* KHUNG NHẬP LIỆU */}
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

          <Text style={styles.label}>MÔ TẢ NGẮN</Text>
          <View style={[styles.inputContainer, { height: 80, alignItems: 'flex-start', paddingTop: 10 }]}>
            <MaterialCommunityIcons name="text" size={20} color="#8A9EAB" style={styles.icon} />
            <TextInput 
              style={[styles.input, { height: 60, textAlignVertical: 'top' }]} 
              placeholder="Tính năng nổi bật..." 
              placeholderTextColor="#5C6B7B"
              multiline
              value={description}
              onChangeText={setDescription}
            />
          </View>

          {/* CHỌN DANH MỤC */}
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

      {/* NÚT LƯU THÔNG TIN */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.submitButton} 
          activeOpacity={0.8} 
          onPress={handleUpdate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <MaterialCommunityIcons name="content-save-edit" size={20} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.submitText}>CẬP NHẬT THIẾT BỊ</Text>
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
  input: { flex: 1, color: '#FFF', fontSize: 14, ...Platform.select({ web: { outlineStyle: 'none' } as any }) },
  
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 5 },
  catPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B121D', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20, marginRight: 10, marginBottom: 10, borderWidth: 1, borderColor: 'transparent' },
  catPillActive: { backgroundColor: 'rgba(30, 144, 255, 0.2)', borderColor: '#1E90FF' },
  catText: { color: '#8A9EAB', fontSize: 12, fontWeight: 'bold', marginLeft: 6 },
  catTextActive: { color: '#FFF' },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#0B121D', borderTopWidth: 1, borderTopColor: 'rgba(138, 158, 171, 0.1)' },
  // Đổi nút lưu sang màu Cam/Vàng (Amber) để phân biệt với nút Tạo Mới màu Xanh
  submitButton: { flexDirection: 'row', backgroundColor: '#FF8C00', height: 55, borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: '#FF8C00', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 5 },
  submitText: { color: '#FFF', fontSize: 14, fontWeight: 'bold', letterSpacing: 1 }
});