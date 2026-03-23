import { Redirect } from 'expo-router';

export default function AppEntry() {
  // Ngay khi mở App, hệ thống sẽ tự động điều hướng thẳng vào trang Login
  return <Redirect href="/login" />;
}