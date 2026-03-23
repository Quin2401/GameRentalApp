import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router'; // 🚀 Thêm useFocusEffect
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

// IMPORT 2 WIDGET SIÊU CẤP BÊN NGOÀI VÀO
import AdminChatWidget from '../chat';
import AIChatWidget from './ai-assistant';

const API_BASE = "http://localhost:3000";

interface DataState {
  banners: any[];
  categories: any[];
  products: any[];
  hot_bundles: any[];
}

export default function HomeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DataState>({
    banners: [], categories: [], products: [], hot_bundles: []
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  // 🚀 STATE LƯU TRỮ DANH SÁCH YÊU THÍCH
  const [favorites, setFavorites] = useState<string[]>([]);

  // STATE ĐIỀU KHIỂN BẬT/TẮT CÁC WIDGET
  const [isAIWidgetVisible, setAIWidgetVisible] = useState(false);
  const [isAdminChatVisible, setAdminChatVisible] = useState(false);

  const fetchData = async () => {
    try {
      const [resBanners, resCats, resProds, resBundles] = await Promise.all([
        fetch(`${API_BASE}/banners`),
        fetch(`${API_BASE}/categories`),
        fetch(`${API_BASE}/products`),
        fetch(`${API_BASE}/hot_bundles`)
      ]);

      const [banners, categories, products, hot_bundles] = await Promise.all([
        resBanners.json(), resCats.json(), resProds.json(), resBundles.json()
      ]);

      setData({ banners, categories, products, hot_bundles });
    } catch (error) {
      console.error("Lỗi tải dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🚀 TẢI DANH SÁCH YÊU THÍCH MỖI KHI MỞ TRANG
  useFocusEffect(
    useCallback(() => {
      const loadFavorites = async () => {
        try {
          const storedFavs = await AsyncStorage.getItem('favorites');
          if (storedFavs) setFavorites(JSON.parse(storedFavs));
        } catch (error) {
          console.error("Lỗi tải mục yêu thích", error);
        }
      };
      loadFavorites();
    }, [])
  );

  // 🚀 HÀM THẢ TIM HOẶC HỦY TIM
  const toggleFavorite = async (productId: string) => {
    try {
      let newFavs = [...favorites];
      if (newFavs.includes(productId)) {
        newFavs = newFavs.filter(id => id !== productId); // Hủy tim
      } else {
        newFavs.push(productId); // Thả tim
      }
      setFavorites(newFavs);
      await AsyncStorage.setItem('favorites', JSON.stringify(newFavs));
    } catch (error) {
      console.error("Lỗi lưu mục yêu thích", error);
    }
  };

  const handleAddToCart = async (product: any) => {
    try {
      const existingCart = await AsyncStorage.getItem('cart');
      let cart = existingCart ? JSON.parse(existingCart) : [];
      
      const itemIndex = cart.findIndex((item: any) => item.productId === product.id);
      
      if (itemIndex > -1) {
        cart[itemIndex].quantity += 1;
      } else {
        cart.push({
          id: `${product.id}_${Date.now()}`,
          productId: product.id,
          name: product.name,
          image: product.image,
          dailyPrice: product.price || 150000,
          quantity: 1,
          rentDays: 1,
        });
      }
      
      await AsyncStorage.setItem('cart', JSON.stringify(cart));
      Alert.alert("🚀 UPLINK SUCCESS", `Đã dịch chuyển [ ${product.name} ] vào kho đồ!`);
    } catch (error) {
      console.error("Lỗi thêm vào giỏ:", error);
    }
  };

  const filteredProducts = data.products.filter((product) => {
    const safeName = (product.name || '').toLowerCase();
    const safeDesc = (product.description || '').toLowerCase();
    const query = searchQuery.toLowerCase();

    const matchesSearch = safeName.includes(query) || safeDesc.includes(query);
    const matchesCategory = selectedCategory 
      ? (product.categoryId || '').toString() === selectedCategory.toString() 
      : true;
    
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00F0FF" />
        <Text style={styles.loadingText}>INITIALIZING SYSTEM...</Text>
      </View>
    );
  }

  return (
    <View style={styles.rootContainer}>
      <Image 
        source={{ uri: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=2071&auto=format&fit=crop' }} 
        style={styles.absoluteBg} 
        blurRadius={30} 
      />
      <View style={styles.bgOverlay} />

      <SafeAreaView style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <MaterialCommunityIcons name="gamepad-variant-outline" size={30} color="#00F0FF" />
              <Text style={styles.logoText}>GAME<Text style={styles.logoHighlight}>RENT</Text></Text>
            </View>
            
            <View style={styles.headerRight}>
              
              {/* NÚT SO SÁNH SẢN PHẨM */}
              <TouchableOpacity style={styles.actionIcon} onPress={() => router.push('/compare' as any)}>
                <MaterialCommunityIcons name="scale-balance" size={24} color="#00F0FF" />
              </TouchableOpacity>

              {/* NÚT MỞ WIDGET CHAT ADMIN */}
              <TouchableOpacity style={styles.actionIcon} onPress={() => { setAdminChatVisible(!isAdminChatVisible); setAIWidgetVisible(false); }}>
                <MaterialCommunityIcons name="headset" size={24} color={isAdminChatVisible ? "#FF007A" : "#00F0FF"} />
                <View style={[styles.badge, { backgroundColor: isAdminChatVisible ? '#FF007A' : '#00F0FF', borderColor: '#050914' }]} />
              </TouchableOpacity>

              {/* NÚT MỞ WIDGET AI */}
              <TouchableOpacity style={styles.actionIcon} onPress={() => { setAIWidgetVisible(!isAIWidgetVisible); setAdminChatVisible(false); }}>
                <MaterialCommunityIcons name="robot-outline" size={24} color={isAIWidgetVisible ? "#FF007A" : "#00F0FF"} />
                <View style={[styles.badge, { backgroundColor: isAIWidgetVisible ? '#FF007A' : '#00F0FF', borderColor: '#050914' }]} />
              </TouchableOpacity>

              {/* NÚT MỞ GIỎ HÀNG */}
              <TouchableOpacity style={styles.actionIcon} onPress={() => router.push('/cart' as any)}>
                <MaterialCommunityIcons name="cart-outline" size={24} color="#E0F2FE" />
                <View style={[styles.badge, { backgroundColor: '#FF007A', borderColor: '#050914' }]} />
              </TouchableOpacity>
              
              {/* 🚀 NÚT MỞ TRANG FAVORITE (Đã thế chỗ nút Avatar) */}
              <TouchableOpacity style={styles.actionIcon} onPress={() => router.push('/(tabs)/favorite' as any)}>
                <MaterialCommunityIcons name={favorites.length > 0 ? "cards-heart" : "heart-outline"} size={26} color="#FF007A" />
                {favorites.length > 0 && <View style={[styles.badge, { backgroundColor: '#FF007A', borderColor: '#050914' }]} />}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#00F0FF" style={styles.searchIcon} />
            <TextInput 
              style={[styles.searchInput, Platform.OS === 'web' ? { outlineStyle: 'none' as any } : {}]} 
              placeholder="[ TÌM KIẾM TRANG BỊ ]" 
              placeholderTextColor="#47627D"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color="#47627D" />
              </TouchableOpacity>
            )}
          </View>

          {data.banners.length > 0 && !searchQuery && !selectedCategory && (
            <View style={styles.bannerContainer}>
              <Image source={{ uri: data.banners[0].image }} style={styles.bannerImage} />
              <View style={styles.bannerGradient} />
              <View style={styles.bannerOverlay}>
                <View style={styles.tagContainer}>
                  <MaterialCommunityIcons name="fire" size={14} color="#FFF" />
                  <Text style={styles.tagText}>{data.banners[0].tag.toUpperCase()}</Text>
                </View>
                <Text style={styles.bannerTitle}>{data.banners[0].title}</Text>
                
                <TouchableOpacity 
                  style={styles.bannerBtn} 
                  onPress={() => {
                    const targetId = data.banners[0].productId || (data.products.length > 0 ? data.products[0].id : '101');
                    router.push(`/product/${targetId}` as any);
                  }}
                >
                  <Text style={styles.bannerBtnText}>{data.banners[0].buttonText.toUpperCase()}</Text>
                  <MaterialCommunityIcons name="chevron-double-right" size={18} color="#050914" />
                </TouchableOpacity>

              </View>
            </View>
          )}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>:: THỂ LOẠI</Text>
            {selectedCategory && (
              <TouchableOpacity onPress={() => setSelectedCategory(null)} style={styles.clearFilterBtn}>
                <Text style={styles.clearFilterText}>[ XÓA BỘ LỌC ]</Text>
              </TouchableOpacity>
            )}
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={styles.catScrollContent}>
            {data.categories.map((item: any) => {
              const isSelected = selectedCategory === item.id.toString();
              return (
                <TouchableOpacity key={item.id} style={styles.catItem} onPress={() => setSelectedCategory(isSelected ? null : item.id.toString())}>
                  <View style={[
                    styles.catIconBox, 
                    { 
                      borderColor: isSelected ? '#00F0FF' : 'rgba(255,255,255,0.1)', 
                      backgroundColor: isSelected ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)' 
                    },
                    isSelected && styles.glowEffect
                  ]}>
                    <MaterialCommunityIcons name={item.icon as any} size={30} color={isSelected ? '#00F0FF' : '#8A9EAB'} />
                  </View>
                  <Text style={[styles.catName, isSelected && { color: '#00F0FF', fontWeight: '900' }]}>{item.name.toUpperCase()}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>:: {searchQuery || selectedCategory ? "KẾT QUẢ TÌM KIẾM" : "XU HƯỚNG THUÊ"}</Text>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.prodScroll} contentContainerStyle={styles.prodScrollContent}>
            {filteredProducts.map((item: any) => {
              // 🚀 KIỂM TRA TRẠNG THÁI YÊU THÍCH
              const isFav = favorites.includes(item.id.toString());
              
              return (
              <TouchableOpacity key={item.id} style={styles.prodCard} onPress={() => router.push(`/product/${item.id}` as any)} activeOpacity={0.8}>
                <View style={styles.prodImageContainer}>
                  <Image source={{ uri: item.image }} style={styles.prodImage} />
                  
                  {/* CỤC RATING */}
                  <View style={styles.ratingBadge}>
                    <MaterialCommunityIcons name="star" size={14} color="#00F0FF" />
                    <Text style={styles.ratingText}>{item.rating || '5.0'}</Text>
                  </View>

                  {/* 🚀 NÚT TRÁI TIM YÊU THÍCH */}
                  <TouchableOpacity 
                    style={styles.favBadge} 
                    onPress={(e) => { e.stopPropagation(); toggleFavorite(item.id.toString()); }}
                  >
                    <MaterialCommunityIcons name={isFav ? "cards-heart" : "heart-outline"} size={16} color={isFav ? "#FF007A" : "#FFF"} />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.prodInfo}>
                  <Text style={styles.prodTitle} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.prodDesc} numberOfLines={1}>{item.description || 'Chưa có thông số kỹ thuật'}</Text>
                  
                  <View style={styles.prodFooter}>
                    <View>
                      <Text style={styles.prodPriceLabel}>GIÁ THUÊ</Text>
                      <Text style={styles.prodPrice}>{item.price.toLocaleString('vi-VN')}đ<Text style={styles.perDay}>/ngày</Text></Text>
                    </View>
                    
                    <TouchableOpacity style={styles.cartBtn} onPress={() => handleAddToCart(item)}>
                      <MaterialCommunityIcons name="plus" size={20} color="#050914" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            )})}
          </ScrollView>

          {!searchQuery && !selectedCategory && (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>:: HOT BUNDLES</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bundleScroll} contentContainerStyle={styles.bundleScrollContent}>
                {data.hot_bundles.map((item: any) => (
                  <TouchableOpacity key={item.id} style={styles.bundleCard} activeOpacity={0.9}>
                    <Image source={{ uri: item.image }} style={styles.bundleImage} />
                    <View style={styles.bundleGradient} />
                    <View style={styles.bundleOverlay}>
                      <Text style={styles.bundleTitle}>{item.name}</Text>
                      <Text style={styles.bundleSubTitle}>TRẢI NGHIỆM ĐỈNH CAO</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      {/* HIỂN THỊ WIDGET NẾU ĐƯỢC BẬT BẰNG CÁCH GỌI COMPONENT TỪ FILE */}
      {isAIWidgetVisible && (
        <AIChatWidget onClose={() => setAIWidgetVisible(false)} />
      )}
      
      {isAdminChatVisible && (
        <AdminChatWidget onClose={() => setAdminChatVisible(false)} />
      )}
      
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: { flex: 1, backgroundColor: '#050914' },
  absoluteBg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%', opacity: 0.7 }, 
  bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5, 9, 20, 0.82)' }, 
  container: { flex: 1, backgroundColor: 'transparent' }, 
  
  loadingContainer: { flex: 1, backgroundColor: '#050914', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#00F0FF', marginTop: 15, fontSize: 12, letterSpacing: 2, fontWeight: 'bold' },
  scrollContent: { paddingBottom: 40 },
  
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 45 : 15, paddingBottom: 10 },
  logoContainer: { flexDirection: 'row', alignItems: 'center' },
  logoText: { color: '#FFF', fontSize: 22, fontWeight: '900', marginLeft: 8, letterSpacing: 1 },
  logoHighlight: { color: '#00F0FF' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  
  // 🚀 Tăng khoảng cách margin lên chút cho thoáng vì đã bỏ nút Avatar to
  actionIcon: { position: 'relative', marginRight: 12, padding: 4 },
  badge: { position: 'absolute', top: 0, right: 0, width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(10, 20, 35, 0.6)', marginHorizontal: 20, marginTop: 15, borderRadius: 14, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)' },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, color: '#E0F2FE', fontSize: 14, height: '100%', fontWeight: '500' },
  
  bannerContainer: { marginHorizontal: 20, marginTop: 25, height: 190, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.15)' },
  bannerImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  bannerGradient: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5, 9, 20, 0.5)' }, 
  bannerOverlay: { ...StyleSheet.absoluteFillObject, padding: 20, justifyContent: 'flex-end' },
  tagContainer: { flexDirection: 'row', backgroundColor: '#FF007A', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, marginBottom: 12, alignItems: 'center' },
  tagText: { color: '#FFF', fontSize: 10, fontWeight: '900', letterSpacing: 1, marginLeft: 4 },
  bannerTitle: { color: '#FFF', fontSize: 22, fontWeight: '900', width: '90%', marginBottom: 15, textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 10 },
  bannerBtn: { flexDirection: 'row', backgroundColor: '#00F0FF', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8, alignSelf: 'flex-start', alignItems: 'center', shadowColor: '#00F0FF', shadowOpacity: 0.4, shadowRadius: 10 },
  bannerBtnText: { color: '#050914', fontSize: 13, fontWeight: '900', marginRight: 5, letterSpacing: 1 },
  
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingHorizontal: 20, marginTop: 35, marginBottom: 15 },
  sectionTitle: { color: '#00F0FF', fontSize: 14, fontWeight: '900', letterSpacing: 2 },
  clearFilterBtn: { backgroundColor: 'rgba(255, 0, 122, 0.15)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, borderWidth: 1, borderColor: '#FF007A' },
  clearFilterText: { color: '#FF007A', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  
  catScroll: { paddingLeft: 20 },
  catScrollContent: { paddingRight: 40 },
  catItem: { alignItems: 'center', marginRight: 22 },
  catIconBox: { width: 65, height: 65, borderRadius: 20, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  glowEffect: { shadowColor: '#00F0FF', shadowOpacity: 0.5, shadowRadius: 12, elevation: 10 },
  catName: { color: '#8A9EAB', fontSize: 11, fontWeight: '600', letterSpacing: 1 },
  
  prodScroll: { paddingLeft: 20 },
  prodScrollContent: { paddingRight: 40 },
  prodCard: { width: 220, backgroundColor: 'rgba(10, 20, 35, 0.65)', borderRadius: 20, marginRight: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.12)' },
  prodImageContainer: { width: '100%', height: 180, backgroundColor: 'rgba(232, 237, 242, 0.85)', position: 'relative' }, 
  prodImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  ratingBadge: { position: 'absolute', top: 12, right: 12, flexDirection: 'row', backgroundColor: 'rgba(5, 9, 20, 0.8)', paddingHorizontal: 8, paddingVertical: 6, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)' },
  ratingText: { color: '#FFF', fontSize: 11, fontWeight: '900', marginLeft: 4 },
  
  // 🚀 STYLE CHO NÚT TRÁI TIM
  favBadge: { position: 'absolute', top: 12, left: 12, backgroundColor: 'rgba(5, 9, 20, 0.8)', padding: 6, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255, 0, 122, 0.3)' },
  
  prodInfo: { padding: 18 },
  prodTitle: { color: '#FFF', fontSize: 16, fontWeight: '900', marginBottom: 6, letterSpacing: 0.5 },
  prodDesc: { color: '#8A9EAB', fontSize: 12, marginBottom: 15 },
  prodFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  prodPriceLabel: { color: '#47627D', fontSize: 9, fontWeight: 'bold', letterSpacing: 1, marginBottom: 2 },
  prodPrice: { color: '#00F0FF', fontSize: 16, fontWeight: '900' },
  perDay: { color: '#8A9EAB', fontSize: 11, fontWeight: '500' },
  cartBtn: { backgroundColor: '#00F0FF', width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: '#00F0FF', shadowOpacity: 0.4, shadowRadius: 8 },
  
  bundleScroll: { paddingLeft: 20 },
  bundleScrollContent: { paddingRight: 40 },
  bundleCard: { width: 260, height: 130, borderRadius: 18, marginRight: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.15)' },
  bundleImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  bundleGradient: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  bundleOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', padding: 15 },
  bundleTitle: { color: '#FFF', fontSize: 18, fontWeight: '900', textShadowColor: '#000', textShadowRadius: 10, letterSpacing: 1, textAlign: 'center' },
  bundleSubTitle: { color: '#00F0FF', fontSize: 10, fontWeight: 'bold', letterSpacing: 2, marginTop: 5 }
});