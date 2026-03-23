import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    // Stack sẽ xếp các màn hình đè lên nhau, ẩn đi thanh menu lỗi của Expo
    <Stack screenOptions={{ headerShown: false }}>
      {/* Màn hình Login sẽ là cửa ngõ đầu tiên */}
      <Stack.Screen name="index" />
      
      {/* Cụm Tabs bên trong (Trang chủ, v.v.) chỉ được vào khi gọi router.replace */}
      <Stack.Screen name="(tabs)" />
      
      {/* Khai báo màn hình Đăng ký để nút NEW RECRUIT hoạt động */}
      <Stack.Screen name="register" />
    </Stack>
  );
}