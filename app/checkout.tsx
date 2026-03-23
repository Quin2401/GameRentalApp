import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage'; // 🚀 QUAN TRỌNG: Cần cái này để moi ID
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const API_BASE = "http://localhost:3000";

const formatCurrency = (amount: number) => {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
};

export default function CheckoutScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cartItems, setCartItems] = useState<any[]>([]);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'ewallet' | 'card'>('cod');

  const DEPOSIT_AMOUNT = 70; 

  useEffect(() => {
    const loadCart = async () => {
      try {
        const storedCart = await AsyncStorage.getItem('cart');
        if (storedCart) {
          setCartItems(JSON.parse(storedCart));
        }
      } catch (error) {
        console.error("Lỗi tải giỏ hàng:", error);
      } finally {
        setLoading(false);
      }
    };
    loadCart();
  }, []);

  const subtotal = cartItems.reduce((sum, item) => sum + ((item.dailyPrice || 0) * (item.quantity || 1) * (item.rentDays || 1)), 0);
  const totalAmount = cartItems.length > 0 ? (subtotal + DEPOSIT_AMOUNT) : 0;

  // 🚀 HÀM CHỐT ĐƠN ĐÃ ĐƯỢC NÂNG CẤP ĐỊNH DANH
  const handlePlaceOrder = async () => {
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      if (Platform.OS === 'web') {
        window.alert("🚨 Khoan sếp ơi! Điền thiếu thông tin giao hàng kìa!");
      } else {
        Alert.alert("🚨 Lỗi", "Khoan sếp ơi! Điền thiếu thông tin giao hàng kìa!");
      }
      return;
    }

    try {
      setIsSubmitting(true);

      // 🛡️ BƯỚC 1: LẤY CĂN CƯỚC NGƯỜI MUA
      const currentUserId = await AsyncStorage.getItem('userId');
      
      if (!currentUserId) {
        Alert.alert("LỖI BẢO MẬT", "Hệ thống không nhận diện được danh tính của sếp. Vui lòng đăng nhập lại!");
        setIsSubmitting(false);
        return;
      }

      // 📦 BƯỚC 2: ĐÓNG GÓI HÀNG HÓA VÀ GẮN MÃ NGƯỜI MUA
      const newOrder = {
        id: `ORD-${Date.now()}`,
        userId: currentUserId, // 🚀 CHÍNH LÀ DÒNG NÀY! Gắn mã sếp vào để trang Orders còn tìm được
        customerInfo: { fullName, phone, address },
        paymentMethod,
        items: cartItems,
        subtotal,
        deposit: DEPOSIT_AMOUNT,
        totalAmount,
        status: "PENDING", 
        createdAt: new Date().toISOString()
      };

      // 📡 BƯỚC 3: GỬI LÊN TRẠM VŨ TRỤ
      const response = await fetch(`${API_BASE}/rentals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder),
      });

      if (response.ok) {
        await AsyncStorage.removeItem('cart');
        
        if (Platform.OS === 'web') {
          window.alert("🎉 CHỐT ĐƠN THÀNH CÔNG! Hàng sẽ sớm được giao cho sếp.");
          router.replace('/orders' as any); 
        } else {
          Alert.alert(
            "🎉 THÀNH CÔNG!", 
            "Đơn hàng đã được ghi nhận. Hệ thống đang xử lý!",
            [{ text: "Xem Đơn Hàng", onPress: () => router.replace('/orders' as any) }] 
          );
        }
      } else {
        throw new Error("Server từ chối");
      }
    } catch (error) {
      console.error("Lỗi gửi đơn:", error);
      if (Platform.OS === 'web') {
        window.alert("🚨 LỖI MẠNG: Không thể kết nối với hệ thống!");
      } else {
        Alert.alert("🚨 LỖI", "Không thể kết nối với hệ thống!");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E90FF" />
      </View>
    );
  }

  const renderPaymentOption = (id: 'cod' | 'ewallet' | 'card', icon: string, title: string) => {
    const isSelected = paymentMethod === id;
    return (
      <TouchableOpacity style={[styles.paymentCard, isSelected && styles.paymentCardActive]} onPress={() => setPaymentMethod(id)}>
        <View style={styles.paymentLeft}>
          <MaterialCommunityIcons name={icon as any} size={24} color={isSelected ? "#1E90FF" : "#8A9EAB"} />
          <Text style={[styles.paymentTitle, isSelected && { color: '#FFF' }]}>{title}</Text>
        </View>
        <View style={[styles.radioOuter, isSelected && styles.radioOuterActive]}>
          {isSelected && <View style={styles.radioInner} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={24} color="#1E90FF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>XÁC NHẬN ĐƠN</Text>
          <View style={{ width: 34 }} /> 
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.sectionTitle}>Thông Tin Giao Hàng</Text>
          <View style={styles.formContainer}>
            <Text style={styles.inputLabel}>HỌ VÀ TÊN <Text style={{color: '#FF3366'}}>*</Text></Text>
            <TextInput 
              style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} 
              placeholder="Nhập tên người nhận..." placeholderTextColor="#5C6B7B"
              value={fullName} onChangeText={setFullName}
            />
            
            <Text style={styles.inputLabel}>SỐ ĐIỆN THOẠI <Text style={{color: '#FF3366'}}>*</Text></Text>
            <TextInput 
              style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} 
              placeholder="VD: 0987654321" placeholderTextColor="#5C6B7B" keyboardType="phone-pad"
              value={phone} onChangeText={setPhone}
            />

            <Text style={styles.inputLabel}>ĐỊA CHỈ GIAO MÁY <Text style={{color: '#FF3366'}}>*</Text></Text>
            <TextInput 
              style={[styles.input, { height: 80, textAlignVertical: 'top' }, Platform.OS === 'web' && { outlineStyle: 'none' } as any]} 
              placeholder="Số nhà, Tên đường, Phường/Xã..." placeholderTextColor="#5C6B7B" multiline
              value={address} onChangeText={setAddress}
            />
          </View>

          <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Phương Thức Thanh Toán</Text>
          <View style={styles.formContainer}>
            {renderPaymentOption('cod', 'cash', 'Thanh toán khi nhận hàng (COD)')}
            {renderPaymentOption('ewallet', 'wallet-outline', 'Ví điện tử (Momo/ZaloPay)')}
            {renderPaymentOption('card', 'credit-card-outline', 'Thẻ Tín Dụng / Ghi Nợ')}
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>TỔNG QUAN ĐƠN HÀNG</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tiền thuê ({cartItems.length} sản phẩm)</Text>
              <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tiền cọc thiết bị</Text>
              <Text style={styles.summaryValue}>{formatCurrency(DEPOSIT_AMOUNT)}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>TỔNG CỘNG</Text>
              <Text style={styles.totalValue}>{formatCurrency(totalAmount)}</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <TouchableOpacity 
            style={[styles.checkoutBtn, isSubmitting && { opacity: 0.7 }]} 
            onPress={handlePlaceOrder}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Text style={styles.checkoutBtnText}>CHỐT ĐƠN NGAY</Text>
                <MaterialCommunityIcons name="check-decagram" size={24} color="#FFF" />
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  sectionTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 15, marginLeft: 5 },
  formContainer: { marginBottom: 10 },
  inputLabel: { color: '#8A9EAB', fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8, marginTop: 15 },
  input: { backgroundColor: '#151E28', color: '#FFF', borderRadius: 12, paddingHorizontal: 15, height: 50, fontSize: 14, borderWidth: 1, borderColor: 'rgba(30, 144, 255, 0.1)' },
  paymentCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#151E28', padding: 18, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: 'transparent' },
  paymentCardActive: { borderColor: '#1E90FF', backgroundColor: 'rgba(30, 144, 255, 0.05)' },
  paymentLeft: { flexDirection: 'row', alignItems: 'center' },
  paymentTitle: { color: '#8A9EAB', fontSize: 14, marginLeft: 12, fontWeight: '500' },
  radioOuter: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#5C6B7B', justifyContent: 'center', alignItems: 'center' },
  radioOuterActive: { borderColor: '#1E90FF' },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#1E90FF' },
  summaryCard: { backgroundColor: '#151E28', borderRadius: 16, padding: 20, marginTop: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  summaryTitle: { color: '#8A9EAB', fontSize: 12, fontWeight: 'bold', letterSpacing: 1.5, marginBottom: 20 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  summaryLabel: { color: '#8A9EAB', fontSize: 14 },
  summaryValue: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginBottom: 15 },
  totalLabel: { color: '#8A9EAB', fontSize: 12 },
  totalValue: { color: '#1E90FF', fontSize: 26, fontWeight: 'bold', marginTop: 5 },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: '#0B0F19', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  checkoutBtn: { backgroundColor: '#1E90FF', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 16, borderRadius: 12, shadowColor: '#1E90FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  checkoutBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginRight: 8 }
});