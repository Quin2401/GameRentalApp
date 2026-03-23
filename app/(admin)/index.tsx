import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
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

export default function AdminInventoryScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState<any[]>([]);
  const [rentals, setRentals] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]); 
  const [filter, setFilter] = useState('All Devices');

  const tabList = ['All Devices', 'PlayStation', 'Xbox', 'Switch'];

  const categoryMap: { [key: string]: number } = {
    'PlayStation': 1,
    'Xbox': 2,
    'Switch': 3
  };

  useFocusEffect(
    useCallback(() => { fetchData(); }, [])
  );

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resDev, resRent, resUser] = await Promise.all([
        fetch(`${API_BASE}/products`),
        fetch(`${API_BASE}/rentals`),
        fetch(`${API_BASE}/users`)
      ]);
      
      const productsData = await resDev.json();
      const rentalsData = await resRent.json();
      const usersData = await resUser.json();

      setDevices(productsData);
      setRentals(rentalsData);
      setUsers(usersData.filter((u: any) => u.role !== 'admin'));
      
    } catch (error) { 
        console.error("Lỗi fetch:", error); 
    } finally { setLoading(false); }
  };

  const filteredDevices = filter === 'All Devices' 
    ? devices 
    : devices.filter(device => 
        device.categoryId === categoryMap[filter] || device.category === filter
      );

  const handleLogout = () => {
    router.replace('/login' as any);
    setTimeout(() => {
        AsyncStorage.clear().catch(() => {});
    }, 500);
  };

  // GIỮ NGUYÊN CODE GỐC CỦA SẾP
  const executeDelete = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setDevices(prevDevices => prevDevices.filter(device => device.id !== id));
        if (Platform.OS === 'web') window.alert("ĐÃ XÓA: Sản phẩm đã bị gỡ khỏi kho!");
      }
    } catch (error) {
      Alert.alert("LỖI", "Không thể xóa thiết bị.");
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`CẢNH BÁO: Bạn có chắc chắn muốn xóa vĩnh viễn [${name}]?`)) executeDelete(id);
    } else {
      Alert.alert("XÓA THIẾT BỊ", `Xóa [${name}] khỏi kho?`, [
          { text: "HỦY", style: "cancel" },
          { text: "XÓA NGAY", onPress: () => executeDelete(id), style: "destructive" }
      ]);
    }
  };

  const renderDeviceStatus = (status: string) => {
    const s = String(status || 'Available').toUpperCase();
    const isRented = s === 'RENTED';
    return (
      <View style={[styles.statusBadge, { backgroundColor: isRented ? '#391B1B' : '#1B392A' }]}>
        <Text style={[styles.statusText, { color: isRented ? '#FF3366' : '#00C853' }]}>
          {s}
        </Text>
      </View>
    );
  };

  const activeRentalsCount = rentals.filter(r => r.status?.toLowerCase() === 'approved').length;

  // 🚀 TÍNH TOÁN DOANH THU THỰC TẾ (Chỉ cộng các đơn 'approved' hoặc 'completed')
  const totalRevenue = rentals
    .filter(r => r.status?.toLowerCase() === 'approved' || r.status?.toLowerCase() === 'completed')
    .reduce((sum, current) => sum + (Number(current.totalPrice || current.totalAmount) || 0), 0);

  if (loading) return <View style={styles.centered}><ActivityIndicator color="#FF3366" /></View>;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBox}><MaterialCommunityIcons name="controller-classic" size={26} color="#FFF" /></View>
          <View>
            <Text style={styles.headerTitle}>GameRent Admin</Text>
            <Text style={styles.headerSub}>Hệ thống Điều hành Trung tâm</Text>
          </View>
        </View>
        
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          {/* NÚT CHAT GỐC TRÊN HEADER */}
          <TouchableOpacity style={styles.chatButton} onPress={() => router.push('/admin-messages' as any)}>
            <MaterialCommunityIcons name="message-processing-outline" size={22} color="#00E5FF" />
            <View style={styles.chatBadge} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <MaterialCommunityIcons name="power" size={20} color="#FF3366" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* 🚀 THẺ HIỂN THỊ DOANH THU (REVENUE) */}
        <View style={styles.fullWidthStats}>
          <View style={styles.revenueCard}>
            <View style={styles.revenueHeader}>
              <MaterialCommunityIcons name="cash-multiple" size={20} color="#FFD700" />
              <Text style={styles.revenueLabel}>DOANH THU THỰC TẾ (Đã Duyệt)</Text>
            </View>
            <Text style={styles.revenueValue}>${totalRevenue.toLocaleString('vi-VN')}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Tổng thiết bị</Text>
            <Text style={styles.statValue}>{devices.length}</Text>
          </View>
          <TouchableOpacity style={styles.statCard} onPress={() => router.push('/orders' as any)}>
            <Text style={[styles.statLabel, {color: '#00C853'}]}>Đơn đang thuê</Text>
            <Text style={styles.statValue}>{activeRentalsCount}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.fullWidthStats}>
          <View style={styles.userStatCard}>
            <TouchableOpacity style={styles.userStatInfo} onPress={() => router.push('/users' as any)}>
              <View style={styles.userIconBox}><MaterialCommunityIcons name="account-group" size={24} color="#00E5FF" /></View>
              <View>
                <Text style={styles.userStatLabel}>QUẢN LÝ KHÁCH HÀNG</Text>
                <Text style={styles.userStatCount}>{users.length} Recruits</Text>
              </View>
            </TouchableOpacity>
            
            {/* NÚT COMM-LINK GỐC */}
            <TouchableOpacity style={styles.commLinkBtn} onPress={() => router.push('/admin-messages' as any)}>
              <MaterialCommunityIcons name="radio-tower" size={16} color="#00E5FF" style={{marginRight: 4}}/>
              <Text style={styles.commLinkText}>COMM-LINK</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tabContainer}>
          {tabList.map((tab) => (
            <TouchableOpacity 
              key={tab} 
              onPress={() => setFilter(tab)} 
              style={[styles.tab, filter === tab && styles.activeTab]}
            >
              <Text style={[styles.tabText, filter === tab && styles.activeTabText]}>{tab.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ paddingHorizontal: 20, paddingBottom: 100 }}>
          {filteredDevices.length > 0 ? (
            filteredDevices.map((item) => (
              <View key={item.id} style={styles.deviceCard}>
                <Image source={{ uri: item.image }} style={styles.deviceImage} />
                <View style={styles.deviceInfo}>
                  <Text style={styles.deviceName}>{item.name}</Text>
                  <Text style={styles.devicePrice}>Giá thuê: ${item.price}/ngày</Text>
                  
                  {/* GIỮ NGUYÊN NÚT SỬA/XÓA CỦA SẾP */}
                  <View style={styles.actionRow}>
                    <TouchableOpacity onPress={() => router.push({ pathname: '/edit-product', params: { id: item.id } } as any)}>
                      <Text style={styles.editText}>SỬA</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ marginLeft: 15 }} onPress={() => handleDelete(item.id, item.name)}>
                      <Text style={styles.deleteText}>XÓA</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                {renderDeviceStatus(item.status)}
              </View>
            ))
          ) : (
            <View style={styles.emptyBox}>
              <MaterialCommunityIcons name="database-off-outline" size={40} color="#5C6B7B" />
              <Text style={styles.emptyText}>KHÔNG TÌM THẤY DỮ LIỆU THIẾT BỊ</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.fabButton} onPress={() => router.push('/create-product' as any)}>
        <MaterialCommunityIcons name="plus" size={32} color="#0B121D" />
      </TouchableOpacity>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B121D' },
  centered: { flex: 1, backgroundColor: '#0B121D', justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? 45 : 15, paddingBottom: 15 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  logoBox: { backgroundColor: '#1E90FF', padding: 8, borderRadius: 10, marginRight: 12 },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: '900', letterSpacing: 1 },
  headerSub: { color: '#5C6B7B', fontSize: 11, fontWeight: 'bold', letterSpacing: 0.5, marginTop: 2 },
  
  chatButton: { padding: 10, backgroundColor: 'rgba(0, 229, 255, 0.1)', borderRadius: 12, marginRight: 10, position: 'relative' },
  chatBadge: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: '#00E5FF' },
  logoutButton: { padding: 10, backgroundColor: 'rgba(255, 51, 102, 0.1)', borderRadius: 12 },
  
  // 🚀 Styles cho Thẻ Doanh Thu
  revenueCard: { backgroundColor: 'rgba(255, 215, 0, 0.1)', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: 'rgba(255, 215, 0, 0.3)' },
  revenueHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  revenueLabel: { color: '#FFD700', fontSize: 11, fontWeight: '900', letterSpacing: 1, marginLeft: 8 },
  revenueValue: { color: '#FFF', fontSize: 32, fontWeight: '900', letterSpacing: 1, textShadowColor: 'rgba(255, 215, 0, 0.5)', textShadowRadius: 10 },

  statsRow: { flexDirection: 'row', paddingHorizontal: 20, justifyContent: 'space-between', marginTop: 15 },
  statCard: { backgroundColor: '#151E28', width: '48%', borderRadius: 16, padding: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  statLabel: { color: '#8A9EAB', fontSize: 11, fontWeight: 'bold', letterSpacing: 0.5 },
  statValue: { color: '#FFF', fontSize: 24, fontWeight: '900', marginTop: 5 },
  fullWidthStats: { paddingHorizontal: 20, marginTop: 15 },
  
  userStatCard: { backgroundColor: '#151E28', borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: 'rgba(0, 229, 255, 0.1)' },
  userStatInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  userIconBox: { backgroundColor: 'rgba(0, 229, 255, 0.1)', padding: 10, borderRadius: 12, marginRight: 15 },
  userStatLabel: { color: '#8A9EAB', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  userStatCount: { color: '#FFF', fontSize: 16, fontWeight: '900', marginTop: 2 },
  
  commLinkBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 229, 255, 0.1)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(0, 229, 255, 0.3)' },
  commLinkText: { color: '#00E5FF', fontSize: 10, fontWeight: '900', letterSpacing: 1 },

  tabContainer: { flexDirection: 'row', paddingHorizontal: 20, marginVertical: 20 },
  tab: { marginRight: 20, paddingBottom: 8 },
  activeTab: { borderBottomWidth: 2, borderBottomColor: '#1E90FF' },
  tabText: { color: '#5C6B7B', fontWeight: 'bold', fontSize: 13, letterSpacing: 1 },
  activeTabText: { color: '#1E90FF' },
  deviceCard: { backgroundColor: '#151E28', borderRadius: 16, padding: 12, marginBottom: 15, flexDirection: 'row', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  deviceImage: { width: 70, height: 70, borderRadius: 12, backgroundColor: '#FFF' },
  deviceInfo: { marginLeft: 15, flex: 1, justifyContent: 'center' },
  deviceName: { color: '#FFF', fontSize: 15, fontWeight: 'bold', letterSpacing: 0.5 },
  devicePrice: { color: '#8A9EAB', fontSize: 12, marginTop: 4 },
  actionRow: { flexDirection: 'row', marginTop: 10 },
  editText: { color: '#1E90FF', fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  deleteText: { color: '#FF3366', fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  statusBadge: { position: 'absolute', top: 12, right: 12, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 9, fontWeight: 'bold', letterSpacing: 1 },
  fabButton: { position: 'absolute', bottom: 30, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: '#00E5FF', justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#00E5FF', shadowOpacity: 0.4, shadowRadius: 10 },
  emptyBox: { alignItems: 'center', marginTop: 40 },
  emptyText: { color: '#5C6B7B', marginTop: 10, fontSize: 12, fontWeight: 'bold', letterSpacing: 1 }
});