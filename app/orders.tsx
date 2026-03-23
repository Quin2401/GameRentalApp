import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage'; // 🚀 IMPORT THÊM ĐỂ LẤY ID
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const API_BASE = "http://localhost:3000";

const formatCurrency = (amount: number) => {
  return "$" + (amount || 0).toFixed(2);
};

const formatDate = (isoString: string) => {
  if (!isoString || isoString === 'N/A') return 'N/A';
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return isoString;
  }
};

export default function OrdersScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('Tất cả');
  const tabs = ['Tất cả', 'Đang thuê', 'Chờ duyệt', 'Đã trả'];
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 🚀 ĐƯA HÀM NÀY RA NGOÀI ĐỂ NÚT REFRESH GỌI ĐƯỢC
  const fetchOrders = async () => {
    try {
      setLoading(true);
      
      // 1. LẤY ID CỦA TÀI KHOẢN ĐANG ĐĂNG NHẬP
      const currentUserId = await AsyncStorage.getItem('userId');
      
      if (!currentUserId) {
        console.log("Hệ thống: Chưa đăng nhập, không thể lấy đơn hàng.");
        setLoading(false);
        return;
      }

      // 2. LẤY TOÀN BỘ ĐƠN HÀNG TRÊN SERVER
      const response = await fetch(`${API_BASE}/rentals`);
      const rentalsData = await response.json();

      // 3. 🚀 CHỈ LỌC NHỮNG ĐƠN HÀNG CỦA RIÊNG MÌNH
      const myOrders = rentalsData.filter((rental: any) => {
        const rId = rental.userId || rental.user_id; // Bắt cả 2 trường hợp đặt tên biến
        return String(rId) === String(currentUserId); // Ép kiểu chuỗi để so sánh cho chắc cú
      });

      const formattedOrders = myOrders.map((rental: any) => {
        let category = 'Tất cả';
        const status = rental.status ? rental.status.toUpperCase() : 'PENDING';
        
        if (status === 'ACTIVE' || status === 'OVERDUE' || status === 'APPROVED') category = 'Đang thuê';
        else if (status === 'PENDING') category = 'Chờ duyệt';
        else if (status === 'COMPLETED' || status === 'RETURNED') category = 'Đã trả';

        return { ...rental, status, category };
      });

      // Hiển thị đơn mới nhất lên đầu
      setOrders(formattedOrders.reverse());
    } catch (error) {
      console.error("Lỗi tải đơn hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = activeTab === 'Tất cả' 
    ? orders 
    : orders.filter(order => order.category === activeTab);

  const getStatusStyle = (status: string) => {
    switch(status) {
      case 'ACTIVE': 
      case 'APPROVED': return { color: '#1E90FF' };
      case 'PENDING': return { color: '#FFB300' };
      case 'OVERDUE': return { color: '#FF3366' };
      case 'COMPLETED': return { color: '#00C853' };
      default: return { color: '#8A9EAB' };
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const statusStyle = getStatusStyle(item.status);

    return (
      <View style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <View>
            <Text style={styles.orderLabel}>Mã đơn hàng</Text>
            <Text style={styles.orderId}>#{item.id?.toString().slice(-8).toUpperCase() || "ORD-001"}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.color + '15' }]}>
            <Text style={[styles.statusText, { color: statusStyle.color }]}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.itemsList}>
          {item.items && item.items.length > 0 ? (
            item.items.map((subItem: any, index: number) => (
              <View key={index} style={[styles.productRow, index < item.items.length - 1 && styles.borderBottom]}>
                <View style={styles.imageContainer}>
                  <Image source={{ uri: subItem.image }} style={styles.productImage} />
                </View>
                <View style={styles.productDetail}>
                  <Text style={styles.productName} numberOfLines={1}>{subItem.name}</Text>
                  <Text style={styles.itemDate}>
                    {formatDate(subItem.startDate)} - {formatDate(subItem.endDate)}
                  </Text>
                  <View style={styles.qtyRow}>
                    <Text style={styles.qtyText}>Số lượng: {subItem.quantity}</Text>
                    <Text style={styles.itemSubtotal}>{formatCurrency(subItem.dailyPrice * subItem.quantity * (subItem.rentDays || 1))}</Text>
                  </View>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.productRow}>
              <View style={styles.imageContainer}>
                <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.productImage} />
              </View>
              <View style={styles.productDetail}>
                <Text style={styles.productName}>{item.productName || 'Sản phẩm không xác định'}</Text>
                <Text style={styles.itemDate}>{item.dateInfo}</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.orderFooter}>
          <View style={styles.paymentInfo}>
             <MaterialCommunityIcons name="credit-card-outline" size={14} color="#5C6B7B" />
             <Text style={styles.paymentMethod}>{String(item.paymentMethod || 'COD').toUpperCase()}</Text>
          </View>
          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>Tổng thanh toán</Text>
            <Text style={styles.totalValue}>{formatCurrency(item.totalAmount || item.totalPrice || 0)}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.push('/(tabs)/profile' as any)} 
          style={styles.iconBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.screenTitle}>Đơn hàng của tôi</Text>
        
        {/* 🚀 NÚT REFRESH TẢI LẠI ĐƠN HÀNG */}
        <TouchableOpacity style={styles.iconBtn} onPress={fetchOrders}>
          <Ionicons name="refresh" size={22} color="#FFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabsWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsContainer}>
          {tabs.map((tab) => (
            <TouchableOpacity key={tab} style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]} onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.centerBox}><ActivityIndicator size="large" color="#1E90FF" /></View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <MaterialCommunityIcons name="clipboard-text-off-outline" size={60} color="rgba(255,255,255,0.1)" />
              <Text style={styles.emptyText}>Sếp chưa có đơn hàng nào.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F19' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15 },
  iconBtn: { padding: 5 },
  screenTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  tabsWrapper: { marginBottom: 15 },
  tabsContainer: { paddingHorizontal: 20 },
  tabBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, backgroundColor: '#151E28', marginRight: 10 },
  tabBtnActive: { backgroundColor: '#1E90FF' },
  tabText: { color: '#8A9EAB', fontSize: 13, fontWeight: 'bold' },
  tabTextActive: { color: '#FFF' },
  listContainer: { paddingHorizontal: 20, paddingBottom: 100 },
  orderCard: { backgroundColor: '#151E28', borderRadius: 20, padding: 15, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)', paddingBottom: 12 },
  orderLabel: { color: '#5C6B7B', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  orderId: { color: '#00E5FF', fontSize: 14, fontWeight: '900', marginTop: 2 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  statusText: { fontSize: 10, fontWeight: '900' },
  itemsList: { marginBottom: 10 },
  productRow: { flexDirection: 'row', paddingVertical: 12 },
  borderBottom: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.03)' },
  imageContainer: { width: 60, height: 60, borderRadius: 12, backgroundColor: '#FFF', padding: 5 },
  productImage: { width: '100%', height: '100%', resizeMode: 'contain' },
  productDetail: { flex: 1, marginLeft: 15, justifyContent: 'center' },
  productName: { color: '#FFF', fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  itemDate: { color: '#8A9EAB', fontSize: 11, marginBottom: 6 },
  qtyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  qtyText: { color: '#5C6B7B', fontSize: 11 },
  itemSubtotal: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', paddingTop: 15 },
  paymentInfo: { flexDirection: 'row', alignItems: 'center' },
  paymentMethod: { color: '#5C6B7B', fontSize: 10, fontWeight: 'bold', marginLeft: 5 },
  totalBox: { alignItems: 'flex-end' },
  totalLabel: { color: '#8A9EAB', fontSize: 11, marginBottom: 4 },
  totalValue: { color: '#1E90FF', fontSize: 20, fontWeight: '900' },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#8A9EAB', marginTop: 15, fontSize: 14, fontWeight: '500' }
});