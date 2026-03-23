import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const API_BASE = "http://localhost:3000";

export default function AdminUserManagement() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // 🚀 TỰ ĐỘNG CẬP NHẬT KHI QUAY LẠI TRANG
  useFocusEffect(
    useCallback(() => {
      fetchUsers();
    }, [])
  );

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/users`);
      const data = await res.json();
      
      // Lọc bỏ admin, chỉ quản lý khách hàng
      const customerOnly = data.filter((u: any) => u.role !== 'admin');
      setUsers(customerOnly);
    } catch (error) {
      console.error("Lỗi fetch users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = (id: string, name: string) => {
    const confirmDelete = async () => {
      try {
        await fetch(`${API_BASE}/users/${id}`, { method: 'DELETE' });
        setUsers(users.filter(u => u.id !== id));
        if (Platform.OS === 'web') window.alert(`Đã xóa người dùng: ${name}`);
      } catch (error) {
        Alert.alert("Lỗi", "Không thể xóa người dùng này.");
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Sếp có chắc muốn xóa tài khoản của ${name}?`)) confirmDelete();
    } else {
      Alert.alert("XÁC NHẬN", `Xóa vĩnh viễn người dùng ${name}?`, [
        { text: "Hủy", style: "cancel" },
        { text: "Xóa Ngay", style: "destructive", onPress: confirmDelete }
      ]);
    }
  };

  const filteredUsers = users.filter(u => 
    (u.name || u.username || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 🛠️ HÀM VẼ THẺ THỐNG KÊ (YÊU CẦU ĐÚNG 6 THAM SỐ)
  const renderStatsCard = (title: string, value: string, subValue: string, icon: string, color: string, progress: number) => (
    <View style={styles.statsCard}>
      <View style={styles.statsHeader}>
        <View>
          <Text style={styles.statsTitle}>{title}</Text>
          <Text style={styles.statsValue}>{value}</Text>
        </View>
        <MaterialCommunityIcons name={icon as any} size={32} color="rgba(255,255,255,0.1)" />
      </View>
      <View style={styles.progressContainer}>
         <View style={[styles.progressBar, { width: `${progress}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.subValue, { color: color }]}>{subValue}</Text>
    </View>
  );

  const renderUserItem = ({ item }: { item: any }) => (
    <View style={styles.userRow}>
      <Image 
        source={{ uri: item.avatar || `https://ui-avatars.com/api/?name=${item.name || item.username}&background=random` }} 
        style={styles.avatar} 
      />
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name || item.username}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
      </View>
      <View style={styles.roleBadge}>
        <Text style={styles.roleText}>{item.role?.toUpperCase()}</Text>
      </View>
      <TouchableOpacity 
        style={styles.deleteBtn} 
        onPress={() => handleDeleteUser(item.id, item.name || item.username)}
      >
        <Ionicons name="trash-outline" size={18} color="#FF3366" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()}>
             <Ionicons name="chevron-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerLogo}>GAMERENT <Text style={{color: '#00E5FF'}}>ADMIN</Text></Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}><Ionicons name="notifications-outline" size={22} color="#FFF" /></TouchableOpacity>
          <Image source={{ uri: "https://i.pravatar.cc/150?u=admin" }} style={styles.adminAvatar} />
        </View>
      </View>

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={
          <>
            {/* STATS SECTION - ĐÃ FIX LỖI THIẾU THAM SỐ */}
            <View style={styles.statsSection}>
              {renderStatsCard("TOTAL USERS", users.length.toString(), "+12% growth", "account-group", "#1E90FF", 75)}
              {renderStatsCard("ACTIVE USERS", (users.length > 0 ? users.length - 1 : 0).toString(), "● Live", "account-check", "#00C853", 60)}
              {renderStatsCard("NEW USERS", "1", "+1 today", "account-plus", "#00E5FF", 20)}
            </View>

            {/* ACTION BAR */}
            <View style={styles.actionBar}>
              <View style={styles.searchBox}>
                <Ionicons name="search" size={18} color="#5C6B7B" style={{marginRight: 10}} />
                <TextInput 
                  placeholder="Tìm theo tên hoặc email..." 
                  placeholderTextColor="#5C6B7B" 
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
              <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.filterBtn}><Ionicons name="options-outline" size={20} color="#FFF" /><Text style={styles.btnLabel}>Filter</Text></TouchableOpacity>
                
                {/* NÚT ADD USER ĐƯA SANG TRANG CREATE-USER */}
                <TouchableOpacity 
                  style={styles.addUserBtn} 
                  onPress={() => router.push('/create-user' as any)}
                >
                  <Ionicons name="add" size={20} color="#FFF" />
                  <Text style={styles.btnLabel}>Add User</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* TABLE HEADER */}
            <View style={styles.tableHeader}>
               <Text style={styles.columnLabel}>USER</Text>
               <Text style={[styles.columnLabel, { flex: 0, width: 80, textAlign: 'center' }]}>ROLE</Text>
               <View style={{width: 40}} />
            </View>
          </>
        }
        renderItem={renderUserItem}
        ListEmptyComponent={
          loading ? <ActivityIndicator color="#1E90FF" style={{marginTop: 50}} /> : <Text style={styles.emptyText}>Chưa có người dùng nào.</Text>
        }
        contentContainerStyle={styles.listContent}
      />
      
      {/* SERVER STATUS FOOTER */}
      <View style={styles.footer}>
        <View style={styles.serverStatus}>
          <View style={styles.statusDot} />
          <Text style={styles.footerText}>SERVER STATUS: OPTIMAL</Text>
        </View>
        <Text style={styles.footerText}>v2.4.0-STABLE</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0F19' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 10 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerLogo: { color: '#FFF', fontSize: 18, fontWeight: '900', marginLeft: 10, letterSpacing: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  headerIcon: { marginRight: 15 },
  adminAvatar: { width: 35, height: 35, borderRadius: 18, borderWidth: 1, borderColor: '#1E90FF' },

  listContent: { paddingBottom: 100 },
  statsSection: { paddingHorizontal: 20 },
  statsCard: { backgroundColor: '#151E28', borderRadius: 16, padding: 20, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  statsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  statsTitle: { color: '#8A9EAB', fontSize: 11, fontWeight: 'bold', letterSpacing: 1 },
  statsValue: { color: '#FFF', fontSize: 28, fontWeight: 'bold', marginTop: 5 },
  progressContainer: { height: 4, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 2, marginTop: 15, marginBottom: 10 },
  progressBar: { height: '100%', borderRadius: 2 },
  subValue: { fontSize: 10, fontWeight: 'bold' },

  actionBar: { paddingHorizontal: 20, marginTop: 10 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#151E28', paddingHorizontal: 15, height: 45, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  searchInput: { flex: 1, color: '#FFF', fontSize: 14 },
  actionButtons: { flexDirection: 'row', marginTop: 15 },
  filterBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#151E28', paddingHorizontal: 20, height: 45, borderRadius: 10, marginRight: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  addUserBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E90FF', paddingHorizontal: 20, height: 45, borderRadius: 10, flex: 1, justifyContent: 'center' },
  btnLabel: { color: '#FFF', fontWeight: 'bold', marginLeft: 8, fontSize: 14 },

  tableHeader: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 30, marginBottom: 10 },
  columnLabel: { color: '#5C6B7B', fontSize: 11, fontWeight: 'bold', flex: 1 },
  
  userRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.03)' },
  avatar: { width: 45, height: 45, borderRadius: 12 },
  userInfo: { flex: 1, marginLeft: 15 },
  userName: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  userEmail: { color: '#5C6B7B', fontSize: 12, marginTop: 2 },
  roleBadge: { backgroundColor: 'rgba(30, 144, 255, 0.1)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8, width: 85, alignItems: 'center' },
  roleText: { color: '#1E90FF', fontSize: 10, fontWeight: '900' },
  deleteBtn: { padding: 10, marginLeft: 5 },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#0B0F19', padding: 15, flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  serverStatus: { flexDirection: 'row', alignItems: 'center' },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#00C853', marginRight: 8 },
  footerText: { color: '#334155', fontSize: 10, fontWeight: 'bold' },
  emptyText: { color: '#5C6B7B', textAlign: 'center', marginTop: 50 }
});