import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage'; // <-- Thêm thư viện
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image, Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function EditProfileScreen() {
  const router = useRouter();
  
  const [name, setName] = useState('Alex Nguyen');
  const [email, setEmail] = useState('alex.nguyen@gamerent.com');
  const [phone, setPhone] = useState('+84 123 456 789');
  const [avatar, setAvatar] = useState('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=400&auto=format&fit=crop');

  // TỰ ĐỘNG TẢI DỮ LIỆU CŨ LÊN FORM
  useEffect(() => {
    const loadSavedData = async () => {
      const savedName = await AsyncStorage.getItem('userName');
      const savedAvatar = await AsyncStorage.getItem('userAvatar');
      const savedPhone = await AsyncStorage.getItem('userPhone');
      
      if (savedName) setName(savedName);
      if (savedAvatar) setAvatar(savedAvatar);
      if (savedPhone) setPhone(savedPhone);
    };
    loadSavedData();
  }, []);

  const pickImage = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Từ chối', 'Hệ thống cần quyền truy cập ảnh!');
        return;
      }
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleSave = async () => { // <-- Thêm async vào đây
    if (!name || !email) {
      const msg = "Tên và Email không được để trống!";
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert("Lỗi", msg);
      return;
    }

    // LƯU VÀO BỘ NHỚ MÁY
    try {
      await AsyncStorage.setItem('userName', name);
      await AsyncStorage.setItem('userAvatar', avatar);
      await AsyncStorage.setItem('userPhone', phone);
      
      const successMsg = "Hồ sơ của bạn đã được cập nhật thành công!";
      if (Platform.OS === 'web') {
        window.alert(successMsg);
        router.back();
      } else {
        Alert.alert("THÀNH CÔNG", successMsg, [{ text: "OK", onPress: () => router.back() }]);
      }
    } catch (e) {
      console.log("Lỗi khi lưu dữ liệu", e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="close" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chỉnh sửa hồ sơ</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveBtnText}>Lưu</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <Image source={{ uri: avatar }} style={styles.avatar} />
            <TouchableOpacity style={styles.cameraBtn} onPress={pickImage} activeOpacity={0.8}>
              <MaterialCommunityIcons name="camera" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>HỌ VÀ TÊN</Text>
          <TextInput style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} value={name} onChangeText={setName} placeholderTextColor="#5C6B7B" />

          <Text style={styles.label}>EMAIL_ID</Text>
          <TextInput style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#5C6B7B" />

          <Text style={styles.label}>SỐ ĐIỆN THOẠI</Text>
          <TextInput style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholderTextColor="#5C6B7B" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F19' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 15, paddingBottom: 15 },
  iconBtn: { padding: 5 },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  saveBtnText: { color: '#1E90FF', fontSize: 16, fontWeight: 'bold' },
  content: { paddingHorizontal: 20, paddingBottom: 30 },
  avatarSection: { alignItems: 'center', marginVertical: 30 },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 110, height: 110, borderRadius: 55, borderWidth: 2, borderColor: '#1E90FF' },
  cameraBtn: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#1E90FF', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#0B0F19' },
  form: { marginTop: 10 },
  label: { color: '#8A9EAB', fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8, marginTop: 20 },
  input: { backgroundColor: '#151E28', color: '#FFF', borderRadius: 12, paddingHorizontal: 15, height: 55, fontSize: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
});