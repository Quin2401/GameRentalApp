import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Image,
  ImageBackground,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const API_BASE = "http://localhost:3000";

export default function ProfileScreen() {
  const router = useRouter();

  const [userName, setUserName] = useState('Đang tải...');
  const [userEmail, setUserEmail] = useState('Đang kết nối...');
  const [userAvatar, setUserAvatar] = useState('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=400&auto=format&fit=crop');

  // ANIMATION: Hiệu ứng nhấp nháy Avatar
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
      ])
    ).start();
  }, []);

  // 🚀 LẤY DỮ LIỆU TỪ MAINFRAME
  useFocusEffect(
    useCallback(() => {
      const loadProfileData = async () => {
        try {
          const userId = await AsyncStorage.getItem('userId');
          if (userId) {
            const response = await fetch(`${API_BASE}/users/${userId}`);
            const userData = await response.json();
            
            if (userData) {
              setUserName(userData.name || userData.username || 'Người dùng ẩn danh');
              setUserEmail(userData.email || 'Không có dữ liệu');
              if (userData.avatar) setUserAvatar(userData.avatar);
            }
          }
        } catch (error) {
          console.log("Lỗi đồng bộ dữ liệu User:", error);
        }
      };
      
      loadProfileData();
    }, [])
  );

  // 🚀 UPDATE LẠI ĐƯỜNG DẪN CHO CHUẨN XÁC VỚI EXPO ROUTER
  const menuItems = [
    { id: '1', title: 'Lịch sử đơn hàng', subtitle: 'Xem lại các giao dịch đã thực hiện', icon: 'receipt', route: '/orders' }, // Trỏ về trang history (sếp vừa làm)
    { id: '2', title: 'Chỉnh sửa hồ sơ', subtitle: 'Thông tin cá nhân & ảnh đại diện', icon: 'account-edit', route: '/edit-profile' }, // Cần tạo file edit-profile.tsx sau
    { id: '3', title: 'Bảo mật', subtitle: 'Mật khẩu & xác thực 2 lớp', icon: 'shield-lock-outline', route: '/security' }, // Cần tạo file security.tsx sau
    { id: '4', title: 'Hỗ trợ & CSKH', subtitle: 'Báo lỗi & giải đáp thắc mắc', icon: 'help-circle-outline', route: '/support' }, // Trỏ về trang support (sếp vừa làm)
  ];

  // 🚀 HÀM ĐIỀU HƯỚNG KÈM KIỂM TRA
  const handleMenuPress = (route: string) => {
    try {
        router.push(route as any);
    } catch (error) {
        Alert.alert("SYSTEM ERROR", "Mô-đun này chưa được kích hoạt. Vui lòng thử lại sau!");
    }
  }

  // 🚀 XỬ LÝ ĐĂNG XUẤT
  const executeLogout = async () => {
    try {
      await AsyncStorage.clear();
      router.replace('/login' as any);
    } catch (error) {
      console.error("Lỗi khi đăng xuất:", error);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      const confirmLogout = window.confirm("Đăng xuất\nBạn có chắc chắn muốn đăng xuất khỏi hệ thống?");
      if (confirmLogout) executeLogout();
    } else {
      Alert.alert(
        "Đăng xuất",
        "Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?",
        [
          { text: "Hủy", style: "cancel" },
          { 
            text: "Đăng xuất", 
            style: "destructive",
            onPress: () => executeLogout()
          }
        ]
      );
    }
  };

  return (
    <View style={styles.rootContainer}>
      {/* 🚀 LỚP NỀN LƯỚI TỌA ĐỘ */}
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop' }} 
        style={styles.absoluteBg} 
        imageStyle={{ opacity: 0.15 }}
      />
      <View style={styles.bgOverlay} />

      <SafeAreaView style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Hồ sơ cá nhân</Text>
          <TouchableOpacity style={styles.iconBtn}>
            <Ionicons name="settings-outline" size={20} color="#00F0FF" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* 🚀 THẺ ID CARD (HOLOGRAM AVATAR) */}
          <View style={styles.idCardContainer}>
            <View style={styles.cornerTL} /><View style={styles.cornerTR} />
            <View style={styles.cornerBL} /><View style={styles.cornerBR} />
            
            <View style={styles.idCardContent}>
              <Animated.View style={[styles.avatarWrapper, { transform: [{ scale: pulseAnim }] }]}>
                <Image source={{ uri: userAvatar }} style={styles.avatar} />
                <View style={styles.avatarGlow} />
                <View style={styles.verifiedBadge}>
                  <MaterialCommunityIcons name="check-decagram" size={20} color="#050914" />
                </View>
              </Animated.View>
              
              <View style={styles.agentInfo}>
                <Text style={styles.userName} numberOfLines={1}>{userName}</Text>
                <Text style={styles.userEmail} numberOfLines={1}>{userEmail}</Text>
                
                <View style={styles.levelBadge}>
                  <MaterialCommunityIcons name="star-shooting" size={14} color="#050914" style={{marginRight: 4}} />
                  <Text style={styles.levelText}>VIP MEMBER</Text>
                </View>
              </View>
            </View>

            {/* Quét vân tay ảo */}
            <View style={styles.fingerprintZone}>
              <MaterialCommunityIcons name="fingerprint" size={24} color="rgba(0, 240, 255, 0.4)" />
              <View style={styles.scanLine} />
            </View>
          </View>

          {/* 🚀 HỆ THỐNG MENU (GRID SYSTEM) */}
          <View style={styles.menuHeader}>
            <MaterialCommunityIcons name="console-network-outline" size={16} color="#00F0FF" style={{marginRight: 8}} />
            <Text style={styles.sectionTitle}>CÀI ĐẶT TÀI KHOẢN</Text>
          </View>

          <View style={styles.menuGrid}>
            {menuItems.map((item, index) => (
              <TouchableOpacity 
                key={item.id} 
                style={[styles.menuCard, index % 2 === 0 ? { marginRight: 15 } : {}]} 
                activeOpacity={0.8}
                onPress={() => handleMenuPress(item.route)}
              >
                <View style={styles.menuIconBox}>
                  <MaterialCommunityIcons name={item.icon as any} size={24} color="#00F0FF" />
                </View>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 🚀 NÚT LOGOUT BÁO ĐỘNG ĐỎ */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
            <View style={styles.logoutScanLine} />
            <MaterialCommunityIcons name="power" size={20} color="#FF007A" style={{marginRight: 8}} />
            <Text style={styles.logoutText}>ĐĂNG XUẤT</Text>
          </TouchableOpacity>
          
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: { flex: 1, backgroundColor: '#02040a' },
  absoluteBg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(2, 4, 10, 0.85)' },
  container: { flex: 1, backgroundColor: 'transparent' },
  
  scrollContent: { paddingBottom: 20 },
  
  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 45 : 15, paddingBottom: 15 },
  iconBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(0, 240, 255, 0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)' },
  headerTitle: { color: '#00F0FF', fontSize: 16, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },

  // 🚀 ID Card Section
  idCardContainer: { marginHorizontal: 20, marginTop: 10, backgroundColor: 'rgba(10, 20, 35, 0.6)', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.2)', position: 'relative' },
  cornerTL: { position: 'absolute', top: -1, left: -1, width: 20, height: 20, borderTopWidth: 2, borderLeftWidth: 2, borderColor: '#00F0FF', borderTopLeftRadius: 16 },
  cornerTR: { position: 'absolute', top: -1, right: -1, width: 20, height: 20, borderTopWidth: 2, borderRightWidth: 2, borderColor: '#00F0FF', borderTopRightRadius: 16 },
  cornerBL: { position: 'absolute', bottom: -1, left: -1, width: 20, height: 20, borderBottomWidth: 2, borderLeftWidth: 2, borderColor: '#00F0FF', borderBottomLeftRadius: 16 },
  cornerBR: { position: 'absolute', bottom: -1, right: -1, width: 20, height: 20, borderBottomWidth: 2, borderRightWidth: 2, borderColor: '#00F0FF', borderBottomRightRadius: 16 },
  
  idCardContent: { flexDirection: 'row', alignItems: 'center' },
  avatarWrapper: { position: 'relative', width: 75, height: 75, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  avatar: { width: 65, height: 65, borderRadius: 35, zIndex: 2 },
  avatarGlow: { ...StyleSheet.absoluteFillObject, borderRadius: 40, borderWidth: 2, borderColor: '#00F0FF', shadowColor: '#00F0FF', shadowOpacity: 0.8, shadowRadius: 15, elevation: 10, zIndex: 1 },
  verifiedBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#00F0FF', borderRadius: 10, padding: 2, zIndex: 3 },
  
  agentInfo: { flex: 1 },
  userName: { color: '#FFF', fontSize: 18, fontWeight: '900', letterSpacing: 0.5, marginBottom: 4, textShadowColor: 'rgba(0, 240, 255, 0.5)', textShadowRadius: 10 },
  userEmail: { color: '#8A9EAB', fontSize: 11, marginBottom: 10 },
  levelBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', backgroundColor: '#00F0FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  levelText: { color: '#050914', fontSize: 10, fontWeight: '900', letterSpacing: 1 },

  fingerprintZone: { position: 'absolute', right: 20, bottom: 20, opacity: 0.6, alignItems: 'center' },
  scanLine: { width: 30, height: 1, backgroundColor: '#00F0FF', marginTop: -12, shadowColor: '#00F0FF', shadowOpacity: 1, shadowRadius: 5 },

  // 🚀 Menu Grid
  menuHeader: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginTop: 25, marginBottom: 15 },
  sectionTitle: { color: '#00F0FF', fontSize: 12, fontWeight: '900', letterSpacing: 2 },
  
  menuGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, justifyContent: 'space-between' },
  menuCard: { width: '47%', backgroundColor: 'rgba(10, 20, 35, 0.5)', borderRadius: 14, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.15)', shadowColor: '#00F0FF', shadowOpacity: 0.1, shadowRadius: 10 },
  menuIconBox: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(0, 240, 255, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  menuTitle: { color: '#FFF', fontSize: 13, fontWeight: 'bold', marginBottom: 4 },
  menuSubtitle: { color: '#8A9EAB', fontSize: 10, lineHeight: 14 },

  // 🚀 Logout Button
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 0, 122, 0.1)', marginHorizontal: 20, marginTop: 15, height: 50, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255, 0, 122, 0.4)', position: 'relative', overflow: 'hidden' },
  logoutScanLine: { position: 'absolute', top: 0, bottom: 0, left: '10%', width: 2, backgroundColor: 'rgba(255, 0, 122, 0.5)', opacity: 0.8 },
  logoutText: { color: '#FF007A', fontSize: 14, fontWeight: '900', letterSpacing: 1 }
});