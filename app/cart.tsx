import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

// Hàm format tiền tệ VNĐ
const formatCurrency = (amount: number) => {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
};

export default function CartScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [cartItems, setCartItems] = useState<any[]>([]);

  const DEPOSIT_AMOUNT = 70;

  useEffect(() => {
    const fetchCartData = async () => {
      try {
        const storedCart = await AsyncStorage.getItem('cart');
        if (storedCart) {
          setCartItems(JSON.parse(storedCart));
        }
      } catch (error) {
        console.error("Lỗi lấy giỏ hàng:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCartData();
  }, []);

  const updateQuantity = async (id: string, delta: number) => {
    const newCart = cartItems.map(item => {
      if (item.id === id) {
        const newQuantity = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQuantity };
      }
      return item;
    });
    
    setCartItems(newCart);
    await AsyncStorage.setItem('cart', JSON.stringify(newCart));
  };

  const removeItem = async (id: string) => {
    const newCart = cartItems.filter(item => item.id !== id);
    setCartItems(newCart);
    await AsyncStorage.setItem('cart', JSON.stringify(newCart));
  };

  const clearCart = async () => {
    if (Platform.OS === 'web') {
      const isConfirmed = window.confirm("Sếp muốn dọn sạch giỏ hàng chứ?");
      if (isConfirmed) {
        setCartItems([]);
        await AsyncStorage.removeItem('cart');
      }
    } else {
      Alert.alert("Xác nhận", "Sếp muốn dọn sạch giỏ hàng chứ?", [
        { text: "Hủy", style: "cancel" },
        { 
          text: "Xóa sạch", 
          style: "destructive",
          onPress: async () => {
            setCartItems([]);
            await AsyncStorage.removeItem('cart');
          } 
        }
      ]);
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.dailyPrice * item.quantity * item.rentDays), 0);
  const total = cartItems.length > 0 ? (subtotal + DEPOSIT_AMOUNT) : 0;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00E5FF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={24} color="#00E5FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>GIỎ HÀNG</Text>
        <TouchableOpacity style={styles.iconBtn} onPress={clearCart}>
          <MaterialCommunityIcons name="trash-can-outline" size={24} color="#8A9EAB" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {cartItems.length === 0 ? (
          <View style={styles.emptyCart}>
          <MaterialCommunityIcons name="cart-off" size={64} color="#5C6B7B" />
          <Text style={styles.emptyText}>Giỏ hàng của sếp đang trống trải quá!</Text>
          
          {/* Đã sửa lỗi khoảng trắng và dùng router.replace */}
          <TouchableOpacity style={styles.goHomeBtn} onPress={() => router.replace('/(tabs)' as any)}>
            <Text style={styles.goHomeText}>Đi Thuê Ngay</Text>
          </TouchableOpacity>
        </View>
        ) : (
          cartItems.map((item) => (
            <View key={item.id} style={styles.cartCard}>
              <View style={styles.imageContainer}>
                <Image source={{ uri: item.image }} style={styles.productImage} />
              </View>
              
              <View style={styles.productInfo}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                  <TouchableOpacity onPress={() => removeItem(item.id)}>
                    <MaterialCommunityIcons name="close-circle" size={20} color="#FF3366" />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.priceRow}>
                  <View style={styles.daysTag}>
                    <Text style={styles.daysText}>{item.rentDays} Ngày</Text>
                  </View>
                  <Text style={styles.dailyPrice}>{formatCurrency(item.dailyPrice)} / ngày</Text>
                </View>

                <View style={styles.actionRow}>
                  <View style={styles.quantityControl}>
                    <TouchableOpacity onPress={() => updateQuantity(item.id, -1)} style={styles.qtyBtn}>
                      <MaterialCommunityIcons name="minus" size={16} color="#00E5FF" />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity onPress={() => updateQuantity(item.id, 1)} style={[styles.qtyBtn, styles.qtyBtnPlus]}>
                      <MaterialCommunityIcons name="plus" size={16} color="#FFF" />
                    </TouchableOpacity>
                  </View>
                  
                  <Text style={styles.itemTotal}>
                    {formatCurrency(item.dailyPrice * item.quantity * item.rentDays)}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}

        {cartItems.length > 0 && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>CHI TIẾT THANH TOÁN</Text>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tiền thuê (Subtotal)</Text>
              <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.summaryLabel}>Tiền cọc</Text>
                <MaterialCommunityIcons name="information" size={14} color="#1E90FF" style={{ marginLeft: 4 }} />
              </View>
              <Text style={styles.summaryValue}>{formatCurrency(DEPOSIT_AMOUNT)}</Text>
            </View>
            
            <Text style={styles.noteText}>* Tiền cọc sẽ được hoàn trả 100%</Text>
            
            <View style={styles.divider} />
            
            <View style={[styles.summaryRow, { marginTop: 10 }]}>
              <Text style={styles.totalLabel}>Tổng cộng</Text>
            </View>
            <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
          </View>
        )}

      </ScrollView>

      {/* NÚT TIẾP TỤC THANH TOÁN ĐÃ FIX CHUYỂN TRANG */}
      {cartItems.length > 0 && (
        <View style={styles.bottomBar}>
          <TouchableOpacity 
            style={styles.checkoutBtn}
            onPress={() => router.push('/checkout' as any)} // 👈 Sửa ở đây để bay qua checkout
          >
            <Text style={styles.checkoutBtnText}>TIẾP TỤC THANH TOÁN</Text>
            <MaterialCommunityIcons name="chevron-double-right" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F19' },
  loadingContainer: { flex: 1, backgroundColor: '#0B0F19', justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  iconBtn: { padding: 5 },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: '900', fontStyle: 'italic', letterSpacing: 1 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  
  emptyCart: { alignItems: 'center', justifyContent: 'center', marginTop: 80 },
  emptyText: { color: '#8A9EAB', fontSize: 16, marginTop: 15, marginBottom: 25 },
  goHomeBtn: { backgroundColor: '#1E90FF', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25 },
  goHomeText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },

  cartCard: { flexDirection: 'row', backgroundColor: '#151E28', borderRadius: 16, padding: 15, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(0, 229, 255, 0.1)', shadowColor: '#00E5FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
  imageContainer: { width: 80, height: 80, backgroundColor: '#FFF', borderRadius: 10, padding: 5 },
  productImage: { width: '100%', height: '100%', resizeMode: 'contain' },
  productInfo: { flex: 1, marginLeft: 15, justifyContent: 'space-between' },
  productName: { color: '#FFF', fontSize: 15, fontWeight: 'bold', flex: 1, marginRight: 10 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  daysTag: { backgroundColor: 'rgba(30, 144, 255, 0.2)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  daysText: { color: '#1E90FF', fontSize: 10, fontWeight: 'bold' },
  dailyPrice: { color: '#8A9EAB', fontSize: 11, marginLeft: 10 },
  
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  quantityControl: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B0F19', borderRadius: 20, paddingHorizontal: 5, paddingVertical: 3 },
  qtyBtn: { width: 28, height: 28, justifyContent: 'center', alignItems: 'center', borderRadius: 14 },
  qtyBtnPlus: { backgroundColor: '#1E90FF' },
  qtyText: { color: '#FFF', fontSize: 14, fontWeight: 'bold', marginHorizontal: 12 },
  itemTotal: { color: '#00E5FF', fontSize: 16, fontWeight: 'bold' },

  summaryCard: { backgroundColor: '#151E28', borderRadius: 16, padding: 20, marginTop: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  summaryTitle: { color: '#8A9EAB', fontSize: 12, fontWeight: 'bold', letterSpacing: 1.5, marginBottom: 20 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  summaryLabel: { color: '#8A9EAB', fontSize: 14 },
  summaryValue: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  noteText: { color: '#00E5FF', fontSize: 12, fontStyle: 'italic', marginBottom: 15 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  totalLabel: { color: '#8A9EAB', fontSize: 12 },
  totalValue: { color: '#00E5FF', fontSize: 26, fontWeight: 'bold', marginTop: 5 },

  // ĐÃ FIX Z-INDEX Ở ĐÂY CHO CHẮC CỐP TRÊN WEB
  bottomBar: { 
    position: 'absolute', bottom: 0, left: 0, right: 0, 
    padding: 20, backgroundColor: '#0B0F19', 
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)',
    zIndex: 100, elevation: 10 
  },
  checkoutBtn: { backgroundColor: '#1E90FF', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 16, borderRadius: 12 },
  checkoutBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginRight: 8 }
});