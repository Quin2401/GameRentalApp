import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ImageBackground,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const API_BASE = "http://localhost:3000";

export default function FavoriteScreen() {
  const router = useRouter();
  const [favoriteProducts, setFavoriteProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 🚀 TẢI DANH SÁCH MÁY TỪ SERVER & LỌC RA ĐỒ YÊU THÍCH
  const loadFavoriteData = async () => {
    try {
      setLoading(true);
      // 1. Lấy danh sách ID đã thả tim từ túi đồ
      const storedFavs = await AsyncStorage.getItem('favorites');
      const favIds = storedFavs ? JSON.parse(storedFavs) : [];

      if (favIds.length === 0) {
        setFavoriteProducts([]);
        setLoading(false);
        return;
      }

      // 2. Lấy tất cả máy từ kho
      const response = await fetch(`${API_BASE}/products`);
      const allProducts = await response.json();

      // 3. Lọc ra những máy có ID trùng khớp
      const matchedProducts = allProducts.filter((product: any) => 
        favIds.includes(product.id.toString())
      );

      setFavoriteProducts(matchedProducts);
    } catch (error) {
      console.error("Lỗi Radar Yêu Thích:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadFavoriteData();
    }, [])
  );

  // 🚀 HỦY THẢ TIM TỪ TRONG TRANG NÀY
  const removeFavorite = async (productId: string) => {
    try {
      const storedFavs = await AsyncStorage.getItem('favorites');
      let favIds = storedFavs ? JSON.parse(storedFavs) : [];
      
      // Lọc bỏ ID này ra khỏi mảng
      favIds = favIds.filter((id: string) => id !== productId);
      
      await AsyncStorage.setItem('favorites', JSON.stringify(favIds));
      
      // Xóa luôn trên giao diện đang hiển thị
      setFavoriteProducts(prev => prev.filter(p => p.id.toString() !== productId));
    } catch (error) {
      console.error("Lỗi xóa mục yêu thích", error);
    }
  };

  const renderProduct = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => router.push(`/product/${item.id}` as any)}
      activeOpacity={0.8}
    >
      <View style={styles.imageBox}>
        <Image source={{ uri: item.image }} style={styles.image} />
        <TouchableOpacity 
          style={styles.heartBtn} 
          onPress={(e) => { e.stopPropagation(); removeFavorite(item.id.toString()); }}
        >
          <MaterialCommunityIcons name="heart-broken" size={18} color="#FF007A" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.infoBox}>
        <Text style={styles.prodName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.prodPrice}>{item.price.toLocaleString('vi-VN')}đ<Text style={styles.unit}>/ngày</Text></Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.rootContainer}>
      <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop' }} style={styles.absoluteBg} imageStyle={{ opacity: 0.15 }} />
      <View style={styles.bgOverlay} />

      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
            <Ionicons name="chevron-back" size={24} color="#00F0FF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>:: ARSENAL WISHLIST ::</Text>
          <View style={{ width: 40 }} />
        </View>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#FF007A" />
            <Text style={styles.loadingText}>SCANNING FAVORITES...</Text>
          </View>
        ) : (
          <FlatList
            data={favoriteProducts}
            keyExtractor={item => item.id.toString()}
            renderItem={renderProduct}
            numColumns={2} // 🚀 HIỂN THỊ DẠNG LƯỚI 2 CỘT
            contentContainerStyle={styles.listContainer}
            columnWrapperStyle={styles.rowWrapper}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.centerBox}>
                <MaterialCommunityIcons name="heart-off-outline" size={60} color="#47627D" />
                <Text style={styles.emptyText}>CHƯA CÓ TRANG BỊ NÀO ĐƯỢC ĐÁNH DẤU.</Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: { flex: 1, backgroundColor: '#02040a' },
  absoluteBg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(2, 4, 10, 0.85)' },
  container: { flex: 1 },
  
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 45 : 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 0, 122, 0.2)' },
  iconBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(0, 240, 255, 0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)' },
  headerTitle: { color: '#FF007A', fontSize: 16, fontWeight: '900', letterSpacing: 2 },
  
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  loadingText: { color: '#FF007A', marginTop: 15, fontSize: 12, fontWeight: 'bold', letterSpacing: 2 },
  emptyText: { color: '#47627D', marginTop: 15, fontSize: 12, fontWeight: 'bold', letterSpacing: 1 },

  listContainer: { padding: 15, paddingBottom: 50 },
  rowWrapper: { justifyContent: 'space-between', marginBottom: 15 },
  
  card: { width: '48%', backgroundColor: 'rgba(10, 20, 35, 0.6)', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 0, 122, 0.2)' },
  imageBox: { width: '100%', height: 140, backgroundColor: 'rgba(232, 237, 242, 0.85)', position: 'relative' },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  
  heartBtn: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(5, 9, 20, 0.8)', padding: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255, 0, 122, 0.5)' },
  
  infoBox: { padding: 12 },
  prodName: { color: '#FFF', fontSize: 13, fontWeight: 'bold', marginBottom: 4 },
  prodPrice: { color: '#00F0FF', fontSize: 14, fontWeight: '900' },
  unit: { fontSize: 10, color: '#8A9EAB', fontWeight: 'normal' }
});