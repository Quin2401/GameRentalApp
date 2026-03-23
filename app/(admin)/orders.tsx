import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const API_BASE = "http://localhost:3000";

export default function AdminOrdersScreen() {
  const [rentals, setRentals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => { fetchOrders(); }, [])
  );

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/rentals`);
      const data = await res.json();
      setRentals(data.reverse());
    } catch (error) {
      console.error("Lỗi fetch đơn:", error);
    } finally {
      setLoading(false);
    }
  };

  // 🚀 HÀM PHÊ DUYỆT (DUYỆT ĐƠN)
  const handleApprove = async (order: any) => {
    try {
      await fetch(`${API_BASE}/rentals/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' }) 
      });

      if (order.items && order.items.length > 0) {
        const updatePromises = order.items.map((item: any) => 
          fetch(`${API_BASE}/products/${item.productId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'Rented' })
          })
        );
        await Promise.all(updatePromises);
      }

      if (Platform.OS === 'web') {
        window.alert(`Đã duyệt đơn hàng #${order.id.toString().slice(-5).toUpperCase()}`);
      } else {
        Alert.alert("THÀNH CÔNG", `Đã phê duyệt đơn hàng #${order.id.toString().slice(-5).toUpperCase()}`);
      }
      
      fetchOrders();
    } catch (error) {
      Alert.alert("LỖI", "Không thể kết nối Server để duyệt đơn.");
    }
  };

  // 🚀 HÀM THU HỒI MÁY (ĐÃ TRẢ) - MỚI THÊM
  const handleReturn = async (order: any) => {
    try {
      // 1. Cập nhật đơn hàng thành hoàn tất (completed)
      await fetch(`${API_BASE}/rentals/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' }) 
      });

      // 2. Nhập kho lại máy, đổi trạng thái thành Available
      if (order.items && order.items.length > 0) {
        const updatePromises = order.items.map((item: any) => 
          fetch(`${API_BASE}/products/${item.productId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'Available' })
          })
        );
        await Promise.all(updatePromises);
      }

      if (Platform.OS === 'web') {
        window.alert(`Đã thu hồi máy của đơn #${order.id.toString().slice(-5).toUpperCase()}`);
      } else {
        Alert.alert("NHẬP KHO", `Đã thu hồi máy của đơn #${order.id.toString().slice(-5).toUpperCase()}`);
      }
      
      fetchOrders();
    } catch (error) {
      Alert.alert("LỖI", "Không thể kết nối Server để thu hồi.");
    }
  };

  // 🚀 HÀM TỪ CHỐI ĐƠN HÀNG (HỦY ĐƠN)
  const handleReject = async (order: any) => {
    const executeReject = async () => {
      try {
        await fetch(`${API_BASE}/rentals/${order.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'rejected' }) 
        });
        
        if (Platform.OS === 'web') {
          window.alert("Đã từ chối đơn hàng.");
        }
        fetchOrders();
      } catch (error) {
        console.log("Lỗi hủy đơn", error);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm("Bạn có chắc chắn muốn TỪ CHỐI đơn hàng này?")) {
        executeReject();
      }
    } else {
      Alert.alert("CẢNH BÁO", "Bạn có chắc muốn TỪ CHỐI đơn hàng này?", [
        { text: "HỦY", style: "cancel" },
        { text: "TỪ CHỐI", onPress: executeReject, style: "destructive" }
      ]);
    }
  };

  const renderOrderItem = ({ item }: any) => {
    const statusStr = String(item.status || 'pending').toLowerCase();
    
    const isPending = statusStr === 'pending';
    const isApproved = statusStr === 'approved' || statusStr === 'active';
    const isCompleted = statusStr === 'completed' || statusStr === 'returned';
    const isRejected = statusStr === 'rejected';

    // Xác định màu sắc hiển thị theo trạng thái
    let badgeColor = '#392A1B'; // Nền cho PENDING
    let textColor = '#FFB300';  // Chữ cho PENDING
    let displayStatus = "CHỜ DUYỆT";

    if (isApproved) {
      badgeColor = '#1B392A';
      textColor = '#00C853';
      displayStatus = "ĐANG THUÊ";
    } else if (isCompleted) {
      badgeColor = 'rgba(0, 240, 255, 0.1)';
      textColor = '#00F0FF';
      displayStatus = "ĐÃ TRẢ";
    } else if (isRejected) {
      badgeColor = '#391B1B';
      textColor = '#FF3366';
      displayStatus = "ĐÃ HỦY";
    }

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.orderId}>ĐƠN: #{String(item.id).slice(-8).toUpperCase()}</Text>
          <View style={[styles.badge, { backgroundColor: badgeColor }]}>
            <Text style={[styles.badgeText, { color: textColor }]}>
              {displayStatus}
            </Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.customerName}>
            <MaterialCommunityIcons name="account-circle" size={16} color="#1E90FF" /> {item.customerInfo?.fullName || "Khách ẩn danh"}
          </Text>
          <Text style={styles.info}><Ionicons name="call-outline" size={14} /> {item.customerInfo?.phone || "N/A"}</Text>
          <Text style={styles.info}><Ionicons name="location-outline" size={14} /> {item.customerInfo?.address || "N/A"}</Text>
          
          <View style={styles.divider} />

          <Text style={styles.itemTitle}>DANH SÁCH THIẾT BỊ:</Text>
          {item.items?.map((product: any, idx: number) => (
            <View key={idx} style={styles.productLine}>
              <Text style={styles.productName}>• {product.name}</Text>
              <Text style={styles.productQty}>x{product.quantity}</Text>
            </View>
          ))}

          <Text style={styles.price}>Tổng tiền: ${(item.totalPrice || item.totalAmount || 0).toLocaleString('vi-VN')}₫</Text>
        </View>

        {/* 🚀 HIỂN THỊ NÚT BẤM DỰA TRÊN TRẠNG THÁI CỦA ĐƠN HÀNG */}
        {isPending ? (
          // ĐƠN MỚI CHỜ DUYỆT -> Hiện nút DUYỆT và TỪ CHỐI
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.approveBtn} onPress={() => handleApprove(item)}>
              <MaterialCommunityIcons name="check-bold" size={18} color="#FFF" />
              <Text style={styles.btnText}>DUYỆT ĐƠN</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.rejectBtn} onPress={() => handleReject(item)}>
              <Text style={[styles.btnText, {color: '#FF3366'}]}>HỦY</Text>
            </TouchableOpacity>
          </View>
        ) : isApproved ? (
          // ĐÃ DUYỆT (ĐANG THUÊ) -> Hiện nút XÁC NHẬN ĐÃ TRẢ MÁY
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.returnBtn} onPress={() => handleReturn(item)}>
              <MaterialCommunityIcons name="archive-arrow-down" size={18} color="#050914" />
              <Text style={styles.returnBtnText}>XÁC NHẬN ĐÃ TRẢ MÁY</Text>
            </TouchableOpacity>
          </View>
        ) : isCompleted ? (
          // ĐÃ TRẢ (HOÀN TẤT) -> Hiện thông báo xanh lơ
          <View style={styles.completedNotice}>
            <Ionicons name="checkmark-done-circle" size={18} color="#00F0FF" />
            <Text style={styles.completedText}>GIAO DỊCH HOÀN TẤT</Text>
          </View>
        ) : (
          // ĐÃ TỪ CHỐI -> Hiện thông báo đỏ
          <View style={styles.rejectedNotice}>
            <MaterialCommunityIcons name="cancel" size={18} color="#FF3366" />
            <Text style={styles.rejectedText}>ĐÃ BỊ TỪ CHỐI</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#00E5FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ADMIN CONTROL</Text>
        <TouchableOpacity onPress={fetchOrders}>
          <Ionicons name="refresh-circle" size={30} color="#00E5FF" />
        </TouchableOpacity>
      </View>

      <Text style={styles.subTitle}>Quản lý phê duyệt thuê máy</Text>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#00E5FF" />
          <Text style={{color: '#8A9EAB', marginTop: 10}}>Đang tải dữ liệu đơn hàng...</Text>
        </View>
      ) : (
        <FlatList
          data={rentals}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderOrderItem}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          ListEmptyComponent={<Text style={styles.emptyText}>Hiện tại không có đơn hàng nào.</Text>}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B121D' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 50 : 20, marginBottom: 10 },
  backBtn: { padding: 5 },
  headerTitle: { color: '#00E5FF', fontSize: 22, fontWeight: '900', letterSpacing: 2 },
  subTitle: { color: '#FF3366', fontSize: 13, fontWeight: 'bold', marginLeft: 25, marginBottom: 10, textTransform: 'uppercase' },
  
  card: { backgroundColor: '#151E28', padding: 18, borderRadius: 16, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(0, 229, 255, 0.1)', shadowColor: '#00E5FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  orderId: { color: '#00E5FF', fontWeight: '900', fontSize: 14 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 10, fontWeight: 'bold' },
  
  cardBody: { paddingBottom: 15 },
  customerName: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  info: { color: '#8A9EAB', fontSize: 13, marginBottom: 4 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginVertical: 12 },
  
  itemTitle: { color: '#5C6B7B', fontSize: 10, fontWeight: 'bold', marginBottom: 8 },
  productLine: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  productName: { color: '#E2E8F0', fontSize: 13 },
  productQty: { color: '#1E90FF', fontSize: 13, fontWeight: 'bold' },
  
  price: { color: '#FFD700', fontSize: 18, fontWeight: '900', marginTop: 15, textAlign: 'right' },
  
  actionRow: { flexDirection: 'row', marginTop: 10 },
  approveBtn: { backgroundColor: '#00C853', flex: 2, height: 45, borderRadius: 10, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  rejectBtn: { backgroundColor: 'transparent', flex: 1, height: 45, borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#FF3366' },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13, marginLeft: 5 },
  
  // NÚT TRẢ MÁY
  returnBtn: { backgroundColor: '#00F0FF', width: '100%', height: 45, borderRadius: 10, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: '#00F0FF', shadowOpacity: 0.5, shadowRadius: 10 },
  returnBtnText: { color: '#050914', fontWeight: '900', fontSize: 13, marginLeft: 8, letterSpacing: 1 },

  approvedNotice: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, backgroundColor: 'rgba(0, 200, 83, 0.05)', borderRadius: 10 },
  approvedText: { color: '#00C853', fontSize: 12, fontWeight: 'bold', marginLeft: 8 },

  completedNotice: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, backgroundColor: 'rgba(0, 240, 255, 0.05)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(0, 240, 255, 0.2)' },
  completedText: { color: '#00F0FF', fontSize: 12, fontWeight: 'bold', marginLeft: 8, letterSpacing: 1 },

  rejectedNotice: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, backgroundColor: 'rgba(255, 51, 102, 0.05)', borderRadius: 10 },
  rejectedText: { color: '#FF3366', fontSize: 12, fontWeight: 'bold', marginLeft: 8 },
  
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#5C6B7B', textAlign: 'center', marginTop: 100 }
});