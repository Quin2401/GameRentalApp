import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Ẩn header trắng mặc định
        tabBarHideOnKeyboard: true, // Tự ẩn khi mở bàn phím (rất quan trọng)
        tabBarStyle: {
          backgroundColor: '#0B0F19', // Nền đen nhám đồng bộ Admin
          borderTopColor: 'rgba(255,255,255,0.05)', 
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 65, 
          paddingBottom: Platform.OS === 'ios' ? 30 : 12,
          paddingTop: 10,
          elevation: 10, // Tạo bóng đổ trên Android
          shadowColor: '#1E90FF', // Tạo hiệu ứng phát sáng nhẹ trên iOS
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 10,
        },
        tabBarActiveTintColor: '#1E90FF', // Xanh Neon rực rỡ
        tabBarInactiveTintColor: '#5C6B7B', // Xám mờ cho tab không chọn
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: 'bold',
          marginTop: 2,
        }
      }}
    >
      {/* 1. MÀN HÌNH TRANG CHỦ */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Khám phá',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "home-variant" : "home-variant-outline"} 
              size={28} 
              color={color} 
            />
          ),
        }}
      />

      {/* 2. MÀN HÌNH SO SÁNH */}
      <Tabs.Screen
        name="compare"
        options={{
          title: 'So sánh',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons 
              name="scale-balance" 
              size={26} 
              color={color} 
            />
          ),
        }}
      />

      {/* 3. 🚀 MÀN HÌNH YÊU THÍCH (NEW) */}
      <Tabs.Screen
        name="favorite"
        options={{
          title: 'Yêu thích',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "cards-heart" : "heart-outline"} 
              size={26} 
              color={focused ? "#FF007A" : color} // 🚀 Đổi màu hồng rực khi được chọn
            />
          ),
        }}
      />

      {/* 4. MÀN HÌNH LỊCH SỬ THUÊ MÁY */}
      <Tabs.Screen
        name="history" 
        options={{
          title: 'Đơn hàng',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "clipboard-text-clock" : "clipboard-text-clock-outline"} 
              size={26} 
              color={color} 
            />
          ),
        }}
      />

      {/* 5. MÀN HÌNH CÁ NHÂN */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Tôi',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "account" : "account-outline"} 
              size={28} 
              color={color} 
            />
          ),
        }}
      />

      {/* =========================================
          🚀 CÁC MÀN HÌNH ẨN (KHÔNG HIỆN TRÊN TAB)
          ========================================= */}
      <Tabs.Screen
        name="ai-assistant" 
        options={{ href: null }} 
      /> 
      
      {/* Ẩn màn hình chat nếu sếp đang code nó ở dạng screen thay vì widget */}
      <Tabs.Screen
        name="chat" 
        options={{ href: null }} 
      /> 

    </Tabs>
  );
}