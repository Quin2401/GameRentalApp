import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

export default function AdminLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // 🚀 THIẾT KẾ TAB BAR LƠ LỬNG (FLOATING NEON WIDGET)
        tabBarStyle: { 
          position: 'absolute',
          bottom: Platform.OS === 'ios' ? 25 : 15,
          left: 20,
          right: 20,
          backgroundColor: 'rgba(11, 18, 29, 0.95)', // Nền xanh đen kính mờ
          borderWidth: 1,
          borderColor: 'rgba(0, 229, 255, 0.2)', // Viền Neon mỏng
          borderRadius: 24, // Bo cong 2 đầu cực mượt
          height: 65,
          paddingBottom: Platform.OS === 'ios' ? 20 : 10,
          paddingTop: 10,
          elevation: 15, // Đổ bóng Android
          shadowColor: '#00E5FF', // Đổ bóng iOS/Web
          shadowOpacity: 0.2,
          shadowRadius: 15,
        },
        tabBarActiveTintColor: '#00E5FF', // Màu Cyan Neon khi chọn
        tabBarInactiveTintColor: '#47627D', // Màu thép chìm khi không chọn
        tabBarLabelStyle: { 
          fontSize: 10, 
          fontWeight: '900', 
          letterSpacing: 0.5,
          marginTop: 4 
        },
        // Ẩn background mặc định khi bấm vào tab
        tabBarItemStyle: { borderRadius: 20 },
      }}
    >
      {/* 1. QUẢN LÝ KHO HÀNG */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'INVENTORY',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "view-dashboard" : "view-dashboard-outline"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />

      {/* 2. QUẢN LÝ THUÊ MÁY */}
      <Tabs.Screen
        name="orders"
        options={{
          title: 'RENTALS',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "clipboard-check-multiple" : "clipboard-text-outline"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />

      {/* 3. 🚀 TAB MỚI LÔI XUỐNG: HÒM THƯ (COMM-LINK) */}
      <Tabs.Screen
        name="admin-messages"
        options={{
          title: 'COMMS',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "radio-tower" : "satellite-uplink"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />

      {/* 4. QUẢN LÝ NGƯỜI DÙNG */}
      <Tabs.Screen
        name="users"
        options={{
          title: 'RECRUITS',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "account-group" : "account-group-outline"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />

      {/* =========================================
          🚀 CÁC MÀN HÌNH CHỨC NĂNG ẨN (KHÔNG HIỆN TRÊN TAB)
          ========================================= */}
      <Tabs.Screen
        name="create-user"
        options={{ href: null }} // Giấu nút này đi
      />
      <Tabs.Screen
        name="create-product"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="edit-product"
        options={{ href: null }}
      />
    </Tabs>
  );
}