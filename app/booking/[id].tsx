import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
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

const API_BASE = "http://localhost:3000";

export default function BookingScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // LỊCH
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const getDaysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month: number, year: number) => new Date(year, month, 1).getDay();

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = getDaysInMonth(month, year);
  const firstDay = getFirstDayOfMonth(month, year);
  
  const calendarGrid = Array.from({ length: firstDay }).fill(null).concat(
    Array.from({ length: daysInMonth }).map((_, i) => new Date(year, month, i + 1))
  );

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const handleDayPress = (day: Date) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    if (day < today) return;

    if (!startDate || (startDate && endDate)) {
      setStartDate(day);
      setEndDate(null);
    } else if (startDate && !endDate) {
      if (day < startDate) {
        setStartDate(day);
      } else {
        setEndDate(day);
      }
    }
  };

  const isSameDay = (d1: Date, d2: Date) => d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`${API_BASE}/products/${id}`);
        const data = await response.json();
        setProduct(data);
      } catch (error) {
        console.error("Lỗi:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  // TÍNH TOÁN NGÀY
  let rentalDays = 0;
  if (startDate && endDate) {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    rentalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; 
  } else if (startDate) {
    rentalDays = 1;
  }

  // 📦 LOGIC LÕI: THÊM VÀO BỘ NHỚ
  const processAddToCart = async () => {
    const existingCart = await AsyncStorage.getItem('cart');
    let cart = existingCart ? JSON.parse(existingCart) : [];
    
    const finalRentDays = rentalDays > 0 ? rentalDays : 1; 
    
    cart.push({
      id: `${product.id}_${Date.now()}`,
      productId: product.id,
      name: product.name,
      image: product.image,
      dailyPrice: product.price || 150000,
      quantity: 1,
      rentDays: finalRentDays,
      startDate: startDate ? startDate.toISOString() : null,
      endDate: endDate ? endDate.toISOString() : null,
    });
    
    await AsyncStorage.setItem('cart', JSON.stringify(cart));
  };

  // NÚT 1: CHỈ THÊM VÀO GIỎ VÀ Ở LẠI
  const handleAddToCartOnly = async () => {
    try {
      await processAddToCart();
      if (Platform.OS === 'web') {
        window.alert("🛒 Đã thêm máy vào giỏ hàng thành công!");
      } else {
        Alert.alert("🛒 Thành công", "Đã thêm máy vào giỏ hàng thành công!");
      }
    } catch (error) {
      console.error(error);
    }
  };

  // NÚT 2: THÊM VÀO GIỎ RỒI BAY SANG THANH TOÁN
  const handleRentNow = async () => {
    try {
      await processAddToCart();
      router.push('/cart' as any); // Nhảy thẳng sang giỏ hàng (sếp có thể đổi thành /checkout nếu muốn)
    } catch (error) {
      console.error(error);
    }
  };

  const rentalFee = rentalDays > 0 ? (product.price * rentalDays) : product?.price;

  if (loading || !product) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E90FF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi Tiết Thuê</Text>
        
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.push('/cart' as any)}>
          <MaterialCommunityIcons name="cart-outline" size={24} color="#1E90FF" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.productCard}>
          <Image source={{ uri: product.image }} style={styles.productImage} />
          <View style={styles.productInfo}>
            <Text style={styles.tagText}>CONSOLE</Text>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productPrice}>${product.price} <Text style={styles.unitText}>/ day</Text></Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Rental Period</Text>
          <Text style={styles.highlightText}>{rentalDays || 1} {rentalDays <= 1 ? 'Day' : 'Days'} Selected</Text>
        </View>
        
        <View style={styles.calendarCard}>
          <View style={styles.calHeader}>
            <TouchableOpacity style={styles.calNavBtn} onPress={() => setCurrentMonth(new Date(year, month - 1, 1))}>
              <Ionicons name="chevron-back" size={16} color="#8A9EAB" />
            </TouchableOpacity>
            <Text style={styles.calMonth}>{monthNames[month]} {year}</Text>
            <TouchableOpacity style={styles.calNavBtn} onPress={() => setCurrentMonth(new Date(year, month + 1, 1))}>
              <Ionicons name="chevron-forward" size={16} color="#8A9EAB" />
            </TouchableOpacity>
          </View>

          <View style={styles.calGrid}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <Text key={`day-label-${i}`} style={styles.calDayLabel}>{d}</Text>
            ))}
            
            {calendarGrid.map((day, index) => {
              if (!day) return <View key={`empty-${index}`} style={styles.calDayEmpty} />;

              const isStart = startDate && isSameDay(day as Date, startDate);
              const isEnd = endDate && isSameDay(day as Date, endDate);
              const isInBetween = startDate && endDate && (day > startDate) && (day < endDate);
              const today = new Date(); today.setHours(0,0,0,0);
              const isPast = (day as Date) < today;

              return (
                <TouchableOpacity 
                  key={`day-${index}`} disabled={isPast} onPress={() => handleDayPress(day as Date)}
                  style={[ styles.calDayWrapper, isStart && endDate && styles.calDayStartWrapper, isEnd && startDate && styles.calDayEndWrapper, isInBetween && styles.calDayInBetween ]}
                >
                  <View style={[ styles.calDayInner, (isStart || isEnd) && styles.calDaySelectedInner ]}>
                    <Text style={[ styles.calDayText, (isStart || isEnd) && { color: '#FFF', fontWeight: 'bold' }, isPast && { color: '#5C6B7B' } ]}>
                      {(day as Date).getDate()}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>DỰ KIẾN CHI PHÍ</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tiền thuê ({rentalDays || 1} ngày)</Text>
            <Text style={styles.summaryValue}>${rentalFee?.toFixed(2)}</Text>
          </View>
          <Text style={styles.noteText}>* Tiền cọc và phí dịch vụ sẽ được tính ở bước thanh toán</Text>
        </View>

        <View style={{ height: 100 }} /> {/* Đẩy nội dung lên để không bị khuất nút */}
      </ScrollView>

      {/* 🚀 HAI NÚT HÀNH ĐỘNG CỐ ĐỊNH Ở DƯỚI CÙNG (BOTTOM BAR CHUẨN SHOPEE) */}
      <View style={styles.bottomActionBar}>
        
        {/* Nút 1: Thêm vào giỏ */}
        <TouchableOpacity style={styles.addToCartBtn} onPress={handleAddToCartOnly}>
          <MaterialCommunityIcons name="cart-plus" size={22} color="#1E90FF" />
          <Text style={styles.addToCartText}>Thêm Giỏ Hàng</Text>
        </TouchableOpacity>

        {/* Nút 2: Thuê Ngay */}
        <TouchableOpacity style={styles.rentNowBtn} onPress={handleRentNow}>
          <Text style={styles.rentNowText}>Thuê Ngay</Text>
          <MaterialCommunityIcons name="lightning-bolt" size={20} color="#FFF" />
        </TouchableOpacity>
        
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F19' },
  loadingContainer: { flex: 1, backgroundColor: '#0B0F19', justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 15, paddingBottom: 15 },
  iconBtn: { padding: 5 },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  productCard: { flexDirection: 'row', backgroundColor: '#151E28', marginHorizontal: 20, borderRadius: 16, padding: 15, alignItems: 'center', marginTop: 10 },
  productImage: { width: 60, height: 60, borderRadius: 10, backgroundColor: '#0B0F19', resizeMode: 'cover' },
  productInfo: { marginLeft: 15, flex: 1 },
  tagText: { color: '#1E90FF', fontSize: 10, fontWeight: 'bold', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  productName: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  productPrice: { color: '#8A9EAB', fontSize: 13 },
  unitText: { color: '#5C6B7B' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 20, marginTop: 25, marginBottom: 15 },
  sectionTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  highlightText: { color: '#1E90FF', fontSize: 13, fontWeight: 'bold' },
  
  calendarCard: { backgroundColor: '#151E28', marginHorizontal: 20, borderRadius: 16, padding: 20 },
  calHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  calNavBtn: { backgroundColor: '#0B0F19', width: 28, height: 28, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  calMonth: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
  calDayLabel: { width: '14.28%', textAlign: 'center', color: '#8A9EAB', fontSize: 12, fontWeight: 'bold', marginBottom: 15 },
  calDayEmpty: { width: '14.28%', height: 35 },
  calDayWrapper: { width: '14.28%', height: 35, justifyContent: 'center', alignItems: 'center', marginVertical: 2 },
  calDayInner: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  calDayText: { color: '#FFF', fontSize: 13 },
  calDayInBetween: { backgroundColor: 'rgba(30, 144, 255, 0.2)' },
  calDayStartWrapper: { backgroundColor: 'rgba(30, 144, 255, 0.2)', borderTopLeftRadius: 8, borderBottomLeftRadius: 8 },
  calDayEndWrapper: { backgroundColor: 'rgba(30, 144, 255, 0.2)', borderTopRightRadius: 8, borderBottomRightRadius: 8 },
  calDaySelectedInner: { backgroundColor: '#1E90FF' },
  
  summaryCard: { backgroundColor: '#151E28', marginHorizontal: 20, borderRadius: 16, padding: 20, marginTop: 25, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  summaryTitle: { color: '#8A9EAB', fontSize: 11, fontWeight: 'bold', letterSpacing: 2, marginBottom: 15 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  summaryLabel: { color: '#FFF', fontSize: 14 },
  summaryValue: { color: '#1E90FF', fontSize: 16, fontWeight: 'bold' },
  noteText: { color: '#5C6B7B', fontSize: 11, fontStyle: 'italic', marginTop: 10 },
  
  // CSS CHO 2 NÚT DƯỚI CÙNG
  bottomActionBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: '#151E28', paddingHorizontal: 20, paddingVertical: 15, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  addToCartBtn: { flex: 1, backgroundColor: 'rgba(30, 144, 255, 0.1)', borderWidth: 1, borderColor: '#1E90FF', borderRadius: 12, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', paddingVertical: 10, marginRight: 15 },
  addToCartText: { color: '#1E90FF', fontSize: 12, fontWeight: 'bold', marginTop: 4 },
  rentNowBtn: { flex: 1.5, backgroundColor: '#1E90FF', borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: '#1E90FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  rentNowText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginRight: 5 }
});