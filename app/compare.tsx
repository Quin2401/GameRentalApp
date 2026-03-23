import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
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

export default function CompareScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [item1, setItem1] = useState<any | null>(null);
  const [item2, setItem2] = useState<any | null>(null);
  const [selectingSlot, setSelectingSlot] = useState<1 | 2 | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_BASE}/products`);
        const data = await res.json();
        setProducts(data);
      } catch (error) {
        console.error("Lỗi lấy dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // 🚀 HÀM THÊM VÀO GIỎ HÀNG (ĐÃ FIX LỖI TÀNG HÌNH TRÊN WEB)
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

      // Xử lý thông báo mượt mà cho cả Web và Mobile
      if (Platform.OS === 'web') {
        window.alert(`🚀 UPLINK SUCCESS: Đã đưa [ ${product.name} ] vào giỏ đồ!`);
        // Hỏi xem có muốn sang giỏ hàng luôn không (Chỉ dùng trên web)
        if (window.confirm("Bạn có muốn chuyển tới Giỏ hàng ngay bây giờ?")) {
          router.push('/cart' as any);
        }
      } else {
        Alert.alert(
          "🚀 UPLINK SUCCESS", 
          `Đã đưa [ ${product.name} ] vào kho đồ!`,
          [
            { text: "Ở lại", style: "cancel" },
            { text: "Đến Giỏ Hàng", onPress: () => router.push('/cart' as any) }
          ]
        );
      }
    } catch (error) {
      console.error("Lỗi thêm vào giỏ:", error);
    }
  };

  // ==========================================
  // 🚀 MÀN HÌNH CHỌN MÁY ĐỂ SO SÁNH
  // ==========================================
  if (selectingSlot !== null) {
    return (
      <View style={styles.rootContainer}>
        <SafeAreaView style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setSelectingSlot(null)} style={styles.iconBtn}>
              <Ionicons name="close" size={24} color="#00F0FF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>CHỌN TRANG BỊ SLOT {selectingSlot}</Text>
            <View style={{ width: 40 }} />
          </View>
          
          <FlatList
            data={products}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ padding: 20 }}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.selectCard}
                onPress={() => {
                  if (selectingSlot === 1) setItem1(item);
                  if (selectingSlot === 2) setItem2(item);
                  setSelectingSlot(null);
                }}
              >
                <Image source={{ uri: item.image }} style={styles.selectImg} />
                <View style={{ flex: 1, marginLeft: 15 }}>
                  <Text style={styles.selectName}>{item.name}</Text>
                  <Text style={styles.selectPrice}>${item.price}/ngày</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#00F0FF" />
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </View>
    );
  }

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" color="#00F0FF" /></View>;

  // ==========================================
  // 🚀 MÀN HÌNH CHÍNH: SO SÁNH GEAR VERSUS
  // ==========================================
  return (
    <View style={styles.rootContainer}>
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop' }} 
        style={styles.absoluteBg} 
        imageStyle={{ opacity: 0.15 }}
      />
      <View style={styles.bgOverlay} />

      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
            <Ionicons name="chevron-back" size={24} color="#00F0FF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>:: GEAR_VERSUS ::</Text>
          <TouchableOpacity onPress={() => { setItem1(null); setItem2(null); }} style={styles.iconBtn}>
            <MaterialCommunityIcons name="refresh" size={20} color="#FF007A" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          
          {/* KHU VỰC 2 SLOT */}
          <View style={styles.slotContainer}>
            <TouchableOpacity style={styles.slotBox} onPress={() => setSelectingSlot(1)} activeOpacity={0.8}>
              {item1 ? (
                <>
                  <Image source={{ uri: item1.image }} style={styles.slotImg} />
                  <View style={styles.slotOverlay}>
                    <Text style={styles.slotName} numberOfLines={1}>{item1.name}</Text>
                  </View>
                  <View style={styles.changeBadge}><MaterialCommunityIcons name="sync" size={14} color="#FFF" /></View>
                </>
              ) : (
                <View style={styles.emptySlot}>
                  <MaterialCommunityIcons name="plus-box-outline" size={30} color="#00F0FF" />
                  <Text style={styles.emptySlotText}>CHỌN SLOT 1</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.vsBox}>
              <Text style={styles.vsText}>VS</Text>
            </View>

            <TouchableOpacity style={styles.slotBox} onPress={() => setSelectingSlot(2)} activeOpacity={0.8}>
              {item2 ? (
                <>
                  <Image source={{ uri: item2.image }} style={styles.slotImg} />
                  <View style={styles.slotOverlay}>
                    <Text style={styles.slotName} numberOfLines={1}>{item2.name}</Text>
                  </View>
                  <View style={styles.changeBadge}><MaterialCommunityIcons name="sync" size={14} color="#FFF" /></View>
                </>
              ) : (
                <View style={styles.emptySlot}>
                  <MaterialCommunityIcons name="plus-box-outline" size={30} color="#FF007A" />
                  <Text style={[styles.emptySlotText, {color: '#FF007A'}]}>CHỌN SLOT 2</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* BẢNG SO SÁNH THÔNG SỐ */}
          {item1 && item2 ? (
            <View style={styles.compareTable}>
              
              <View style={styles.row}>
                <Text style={styles.rowLabel}>MỨC GIÁ</Text>
                <Text style={[styles.rowValue, { color: '#FFD700', fontSize: 15 }]}>${item1.price}<Text style={styles.unit}>/ngày</Text></Text>
                <View style={styles.rowDivider} />
                <Text style={[styles.rowValue, { color: '#FFD700', fontSize: 15 }]}>${item2.price}<Text style={styles.unit}>/ngày</Text></Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.rowLabel}>ĐÁNH GIÁ</Text>
                <View style={styles.valCenter}>
                  <MaterialCommunityIcons name="star" color="#00F0FF" size={14} />
                  <Text style={styles.rowValue}>{item1.rating || '5.0'}</Text>
                </View>
                <View style={styles.rowDivider} />
                <View style={styles.valCenter}>
                  <MaterialCommunityIcons name="star" color="#FF007A" size={14} />
                  <Text style={styles.rowValue}>{item2.rating || '5.0'}</Text>
                </View>
              </View>

              <View style={styles.row}>
                <Text style={styles.rowLabel}>TÌNH TRẠNG</Text>
                <Text style={[styles.rowValue, {color: '#00C853'}]}>{item1.status || 'Sẵn sàng'}</Text>
                <View style={styles.rowDivider} />
                <Text style={[styles.rowValue, {color: '#00C853'}]}>{item2.status || 'Sẵn sàng'}</Text>
              </View>

              {/* 🚀 BỔ SUNG KHU VỰC HIỂN THỊ MÔ TẢ (SPECIFICATIONS) */}
              <View style={styles.descRow}>
                <Text style={styles.rowLabelTop}>THÔNG SỐ</Text>
                <View style={styles.descContent}>
                  <Text style={styles.descText}>{item1.description || 'Chưa có thông số kỹ thuật chi tiết cho thiết bị này.'}</Text>
                </View>
                <View style={styles.rowDivider} />
                <View style={styles.descContent}>
                  <Text style={styles.descText}>{item2.description || 'Chưa có thông số kỹ thuật chi tiết cho thiết bị này.'}</Text>
                </View>
              </View>

              {/* NÚT THÊM VÀO GIỎ DƯỚI ĐÁY BẢNG */}
              <View style={[styles.row, { borderBottomWidth: 0, marginTop: 15, paddingVertical: 5 }]}>
                <Text style={styles.rowLabel}>CHỐT ĐƠN</Text>
                <TouchableOpacity style={styles.cartBtnCyan} onPress={() => handleAddToCart(item1)}>
                  <MaterialCommunityIcons name="cart-arrow-down" size={16} color="#050914" style={{marginRight: 4}} />
                  <Text style={styles.cartBtnText}>THUÊ MÁY 1</Text>
                </TouchableOpacity>
                <View style={styles.rowDivider} />
                <TouchableOpacity style={styles.cartBtnPink} onPress={() => handleAddToCart(item2)}>
                  <MaterialCommunityIcons name="cart-arrow-down" size={16} color="#FFF" style={{marginRight: 4}} />
                  <Text style={[styles.cartBtnText, { color: '#FFF' }]}>THUÊ MÁY 2</Text>
                </TouchableOpacity>
              </View>

            </View>
          ) : (
            <View style={styles.waitingState}>
              <MaterialCommunityIcons name="radar" size={60} color="#47627D" />
              <Text style={styles.waitingText}>VUI LÒNG CHỌN ĐỦ 2 TRANG BỊ{'\n'}ĐỂ BẮT ĐẦU QUÉT THÔNG SỐ</Text>
            </View>
          )}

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
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#02040a' },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 45 : 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(0, 240, 255, 0.15)' },
  iconBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: 'rgba(0, 240, 255, 0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.3)' },
  headerTitle: { color: '#FFF', fontSize: 16, fontWeight: '900', letterSpacing: 2 },

  slotContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 30, marginBottom: 20 },
  slotBox: { width: '42%', aspectRatio: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', overflow: 'hidden', position: 'relative' },
  emptySlot: { flex: 1, justifyContent: 'center', alignItems: 'center', borderStyle: 'dashed', borderWidth: 2, borderColor: 'rgba(0, 240, 255, 0.3)', borderRadius: 16, backgroundColor: 'rgba(0, 240, 255, 0.05)' },
  emptySlotText: { color: '#00F0FF', fontSize: 10, fontWeight: 'bold', marginTop: 8, letterSpacing: 1 },
  
  slotImg: { width: '100%', height: '100%', resizeMode: 'cover', backgroundColor: '#E8EDF2' },
  slotOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(5,9,20,0.85)', padding: 8, alignItems: 'center' },
  slotName: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  changeBadge: { position: 'absolute', top: 5, right: 5, backgroundColor: 'rgba(0,0,0,0.6)', padding: 4, borderRadius: 10 },

  vsBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#050914', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FF007A', shadowColor: '#FF007A', shadowOpacity: 0.8, shadowRadius: 10, elevation: 10 },
  vsText: { color: '#FF007A', fontSize: 14, fontWeight: '900', fontStyle: 'italic' },

  compareTable: { marginHorizontal: 20, backgroundColor: 'rgba(10, 20, 35, 0.6)', borderRadius: 16, padding: 15, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.2)' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  rowLabel: { width: '22%', color: '#8A9EAB', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  rowValue: { flex: 1, color: '#FFF', fontSize: 13, fontWeight: 'bold', textAlign: 'center' },
  unit: { fontSize: 10, color: '#8A9EAB', fontWeight: '500' },
  rowDivider: { width: 1, alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 10 },
  valCenter: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 },

  // 🚀 Style cho dòng Mô tả (Specifications)
  descRow: { flexDirection: 'row', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  rowLabelTop: { width: '22%', color: '#8A9EAB', fontSize: 10, fontWeight: '900', letterSpacing: 1, marginTop: 2 },
  descContent: { flex: 1, paddingHorizontal: 5 },
  descText: { color: '#E0F2FE', fontSize: 11, lineHeight: 18, textAlign: 'left', opacity: 0.8 },

  cartBtnCyan: { flex: 1, flexDirection: 'row', backgroundColor: '#00F0FF', paddingVertical: 12, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  cartBtnPink: { flex: 1, flexDirection: 'row', backgroundColor: '#FF007A', paddingVertical: 12, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  cartBtnText: { color: '#050914', fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },

  waitingState: { alignItems: 'center', marginTop: 50, paddingHorizontal: 40 },
  waitingText: { color: '#47627D', textAlign: 'center', marginTop: 15, fontSize: 12, fontWeight: 'bold', lineHeight: 22, letterSpacing: 1 },

  selectCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(10, 20, 35, 0.8)', padding: 12, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.2)' },
  selectImg: { width: 60, height: 60, borderRadius: 8, backgroundColor: '#FFF' },
  selectName: { color: '#FFF', fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  selectPrice: { color: '#00F0FF', fontSize: 12, fontWeight: 'bold' }
});