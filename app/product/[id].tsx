import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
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
const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<'daily' | 'weekly'>('daily');

  // ANIMATION: Nút Chiến Ngay đập nhịp đàng hoàng
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
      ])
    ).start();
  }, []);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`${API_BASE}/products/${id}`);
        const data = await response.json();
        setProduct(data);
      } catch (error) {
        console.error("Lỗi lấy chi tiết sản phẩm:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00F0FF" />
        <Text style={styles.loadingText}>LOADING ASSETS...</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>:: ASSET_NOT_FOUND ::</Text>
      </View>
    );
  }

  return (
    <View style={styles.rootContainer}>
      {/* 🚀 LỚP NỀN LƯỚI TỌA ĐỘ (GRID BACKGROUND) */}
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop' }} 
        style={styles.absoluteBg} 
        imageStyle={{ opacity: 0.15 }}
      />
      <View style={styles.bgOverlay} />

      <SafeAreaView style={styles.container}>
        
        {/* 🚀 HEADER TÙY CHỈNH KÍNH MỜ */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
            <Ionicons name="chevron-back" size={24} color="#00F0FF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>:: GEAR_INSPECTOR ::</Text>
          <TouchableOpacity style={styles.iconBtn}>
            <MaterialCommunityIcons name="share-variant-outline" size={22} color="#00F0FF" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* 🚀 HÌNH ẢNH SẢN PHẨM (HOLOGRAM DISPLAY) */}
          <View style={styles.imageWrapper}>
            <View style={styles.cornerTL} /><View style={styles.cornerTR} />
            <View style={styles.cornerBL} /><View style={styles.cornerBR} />
            
            <View style={styles.imageContainer}>
              <Image source={{ uri: product.image }} style={styles.mainImage} />
              <View style={styles.imageOverlayGradient} />
            </View>

            <View style={styles.stockBadge}>
              <View style={styles.stockDot} />
              <Text style={styles.stockText}>SYS.ONLINE</Text>
            </View>
          </View>

          {/* 🚀 THÔNG TIN CHÍNH (TERMINAL STYLE) */}
          <View style={styles.titleSection}>
            <View style={{ flex: 1, paddingRight: 15 }}>
              <Text style={styles.productTitle}>{product.name.toUpperCase()}</Text>
              
              <View style={styles.tagsRow}>
                <View style={styles.certifiedBox}>
                  <MaterialCommunityIcons name="shield-check-outline" size={14} color="#00F0FF" />
                  <Text style={styles.certifiedText}>VERIFIED_GEAR</Text>
                </View>
                
                {/* 🚀 ĐÃ SỬA THÀNH NÚT BẤM ĐƯỢC ĐỂ VÀO XEM REVIEW */}
                <TouchableOpacity 
                  style={styles.ratingBadge}
                  activeOpacity={0.8}
                  onPress={() => router.push({ pathname: '/review', params: { id: product.id } } as any)}
                >
                  <MaterialCommunityIcons name="star" size={12} color="#050914" />
                  <Text style={styles.ratingNumber}>{product.rating || '5.0'}</Text>
                  <MaterialCommunityIcons name="chevron-right" size={14} color="#050914" style={{marginLeft: 2}} />
                </TouchableOpacity>

              </View>
            </View>
          </View>

          {/* 🚀 OVERVIEW DATA BLOCK */}
          <View style={styles.dataBlock}>
            <View style={styles.blockHeader}>
              <MaterialCommunityIcons name="database-outline" size={16} color="#00F0FF" style={{marginRight: 6}} />
              <Text style={styles.sectionTitle}>[ SYS_OVERVIEW ]</Text>
            </View>
            <Text style={styles.overviewText}>
              {product.description}. Trải nghiệm khung hình mượt mà không độ trễ, hệ thống phản hồi xúc giác tối tân và âm thanh vòm 3D chuẩn eSports.
            </Text>
          </View>

          {/* 🚀 INCLUDED IN PACKAGE BLOCK */}
          <View style={styles.dataBlock}>
            <View style={styles.blockHeader}>
              <MaterialCommunityIcons name="package-variant-closed" size={16} color="#00F0FF" style={{marginRight: 6}} />
              <Text style={styles.sectionTitle}>[ CARGO_CONTENTS ]</Text>
            </View>
            
            <View style={styles.includeItem}>
              <View style={styles.includeIconBox}>
                <MaterialCommunityIcons name="controller-classic" size={18} color="#00F0FF" />
              </View>
              <Text style={styles.includeText}>02 x DualSense Wireless Controllers</Text>
            </View>
            <View style={styles.includeItem}>
              <View style={styles.includeIconBox}>
                <MaterialCommunityIcons name="video-input-hdmi" size={18} color="#00F0FF" />
              </View>
              <Text style={styles.includeText}>01 x Ultra High Speed HDMI 2.1 Cable</Text>
            </View>
            <View style={styles.includeItem}>
              <View style={styles.includeIconBox}>
                <MaterialCommunityIcons name="power-plug" size={18} color="#00F0FF" />
              </View>
              <Text style={styles.includeText}>01 x AC Power Cable & Type-C Hub</Text>
            </View>
          </View>

          {/* 🚀 RENTAL PLANS */}
          <View style={styles.plansHeader}>
            <MaterialCommunityIcons name="clock-outline" size={16} color="#00F0FF" style={{marginRight: 6}} />
            <Text style={styles.sectionTitle}>[ DEPLOYMENT_PLANS ]</Text>
          </View>

          <View style={styles.plansContainer}>
            {/* Daily Plan */}
            <TouchableOpacity 
              style={[styles.planCard, selectedPlan === 'daily' && styles.planCardActive]}
              onPress={() => setSelectedPlan('daily')}
              activeOpacity={0.8}
            >
              <View style={styles.planSelector}>
                <View style={[styles.planDot, selectedPlan === 'daily' && styles.planDotActive]} />
              </View>
              <View style={styles.planInfo}>
                <Text style={styles.planLabel}>TÁC CHIẾN 24H</Text>
                <Text style={styles.planPrice}>{product.price.toLocaleString('vi-VN')}đ<Text style={styles.planUnit}>/ngày</Text></Text>
              </View>
            </TouchableOpacity>

            {/* Weekly Plan */}
            <TouchableOpacity 
              style={[styles.planCard, selectedPlan === 'weekly' && styles.planCardActive]}
              onPress={() => setSelectedPlan('weekly')}
              activeOpacity={0.8}
            >
              <View style={styles.planSelector}>
                <View style={[styles.planDot, selectedPlan === 'weekly' && styles.planDotActive]} />
              </View>
              <View style={styles.planInfo}>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <Text style={styles.planLabel}>CHIẾN DỊCH 7 NGÀY</Text>
                  <View style={styles.bestValueTag}>
                    <Text style={styles.bestValueText}>HOT</Text>
                  </View>
                </View>
                <Text style={styles.planPrice}>{(product.price * 6).toLocaleString('vi-VN')}đ<Text style={styles.planUnit}>/tuần</Text></Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={{ height: 120 }} />
        </ScrollView>

        {/* 🚀 BOTTOM ACTION BAR - NÚT CHIẾN NGAY LÒ PHẢN ỨNG */}
        <View style={styles.bottomBarBlur}>
          <Animated.View style={{ flex: 1, transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity 
              style={styles.rentBtn}
              onPress={() => router.push(`/booking/${product.id}` as any)}
              activeOpacity={0.9}
            >
              <View style={styles.btnScanLine} />
              <MaterialCommunityIcons name="rocket-launch" size={20} color="#050914" style={{marginRight: 8}} />
              <Text style={styles.rentBtnText}>THUÊ NGAY</Text>
              <MaterialCommunityIcons name="chevron-double-right" size={20} color="#050914" style={{marginLeft: 8}} />
            </TouchableOpacity>
          </Animated.View>
        </View>

      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: { flex: 1, backgroundColor: '#02040a' },
  absoluteBg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  bgOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(2, 4, 10, 0.85)' },
  container: { flex: 1, backgroundColor: 'transparent' },
  
  loadingContainer: { flex: 1, backgroundColor: '#02040a', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#00F0FF', marginTop: 15, fontSize: 12, letterSpacing: 2, fontWeight: 'bold' },
  errorText: { color: '#FF007A', fontSize: 14, letterSpacing: 2, fontWeight: 'bold' },
  
  scrollContent: { paddingBottom: 20 },
  
  // 🚀 Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 45 : 15, paddingBottom: 15 },
  iconBtn: { width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(0, 240, 255, 0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)' },
  headerTitle: { color: '#00F0FF', fontSize: 14, fontWeight: '900', letterSpacing: 3 },

  // 🚀 Image Section
  imageWrapper: { marginHorizontal: 20, marginTop: 10, height: width * 0.8, position: 'relative', padding: 15 },
  imageContainer: { flex: 1, backgroundColor: '#E8EDF2', borderRadius: 12, overflow: 'hidden' }, 
  mainImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  imageOverlayGradient: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,9,20,0.1)' },
  
  // Góc ngắm bắn
  cornerTL: { position: 'absolute', top: 0, left: 0, width: 30, height: 30, borderTopWidth: 2, borderLeftWidth: 2, borderColor: '#00F0FF' },
  cornerTR: { position: 'absolute', top: 0, right: 0, width: 30, height: 30, borderTopWidth: 2, borderRightWidth: 2, borderColor: '#00F0FF' },
  cornerBL: { position: 'absolute', bottom: 0, left: 0, width: 30, height: 30, borderBottomWidth: 2, borderLeftWidth: 2, borderColor: '#00F0FF' },
  cornerBR: { position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderBottomWidth: 2, borderRightWidth: 2, borderColor: '#00F0FF' },

  stockBadge: { position: 'absolute', top: 25, left: 25, flexDirection: 'row', backgroundColor: 'rgba(5, 9, 20, 0.8)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, alignItems: 'center', borderWidth: 1, borderColor: '#00F0FF' },
  stockDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#00F0FF', marginRight: 6, shadowColor: '#00F0FF', shadowOpacity: 1, shadowRadius: 5 },
  stockText: { color: '#00F0FF', fontSize: 10, fontWeight: '900', letterSpacing: 1 },

  // 🚀 Title Section
  titleSection: { paddingHorizontal: 20, marginTop: 25, marginBottom: 15 },
  productTitle: { color: '#FFF', fontSize: 26, fontWeight: '900', lineHeight: 34, textShadowColor: 'rgba(0, 240, 255, 0.3)', textShadowRadius: 10, marginBottom: 15 },
  
  tagsRow: { flexDirection: 'row', alignItems: 'center' },
  certifiedBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 240, 255, 0.1)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)', marginRight: 15 },
  certifiedText: { color: '#00F0FF', fontSize: 10, fontWeight: 'bold', marginLeft: 6, letterSpacing: 1 },
  
  ratingBadge: { flexDirection: 'row', backgroundColor: '#00F0FF', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4, alignItems: 'center', shadowColor: '#00F0FF', shadowOpacity: 0.5, shadowRadius: 5 },
  ratingNumber: { color: '#050914', fontSize: 12, fontWeight: '900', marginLeft: 4 },

  // 🚀 Data Blocks (Overview & Included)
  dataBlock: { backgroundColor: 'rgba(10, 20, 35, 0.5)', marginHorizontal: 20, borderRadius: 12, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.08)' },
  blockHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(0, 240, 255, 0.2)', paddingBottom: 10 },
  sectionTitle: { color: '#00F0FF', fontSize: 12, fontWeight: '900', letterSpacing: 2 },
  overviewText: { color: '#8A9EAB', fontSize: 13, lineHeight: 22, letterSpacing: 0.5 },
  
  includeItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  includeIconBox: { width: 32, height: 32, backgroundColor: 'rgba(0, 240, 255, 0.1)', borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 15, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.2)' },
  includeText: { color: '#E0F2FE', fontSize: 13, flex: 1, fontWeight: '500' },

  // 🚀 Rental Plans
  plansHeader: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginTop: 10, marginBottom: 15 },
  plansContainer: { paddingHorizontal: 20, gap: 12 },
  
  planCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(10, 20, 35, 0.7)', borderRadius: 12, padding: 18, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  planCardActive: { borderColor: '#00F0FF', backgroundColor: 'rgba(0, 240, 255, 0.08)', shadowColor: '#00F0FF', shadowOpacity: 0.2, shadowRadius: 15 },
  
  planSelector: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#47627D', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  planDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'transparent' },
  planDotActive: { backgroundColor: '#00F0FF', shadowColor: '#00F0FF', shadowOpacity: 1, shadowRadius: 5 },
  
  planInfo: { flex: 1 },
  planLabel: { color: '#8A9EAB', fontSize: 11, fontWeight: 'bold', letterSpacing: 1, marginBottom: 5 },
  bestValueTag: { backgroundColor: '#FF007A', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginLeft: 10, marginBottom: 5 },
  bestValueText: { color: '#FFF', fontSize: 9, fontWeight: '900' },
  planPrice: { color: '#FFF', fontSize: 20, fontWeight: '900' },
  planUnit: { color: '#8A9EAB', fontSize: 12, fontWeight: '500' },

  // 🚀 Bottom Action Bar
  bottomBarBlur: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(5, 9, 20, 0.95)', paddingHorizontal: 20, paddingTop: 15, paddingBottom: Platform.OS === 'ios' ? 30 : 20, borderTopWidth: 1, borderTopColor: 'rgba(0, 240, 255, 0.3)' },
  rentBtn: { backgroundColor: '#00F0FF', height: 55, borderRadius: 12, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', shadowColor: '#00F0FF', shadowOpacity: 0.5, shadowRadius: 15, elevation: 10, overflow: 'hidden' },
  btnScanLine: { position: 'absolute', top: 0, left: '20%', width: '60%', height: 2, backgroundColor: '#FFF', opacity: 0.8 },
  rentBtnText: { color: '#050914', fontSize: 15, fontWeight: '900', letterSpacing: 2 }
});