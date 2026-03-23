// constants/Config.ts

/**
 * LƯU Ý QUAN TRỌNG:
 * Vì bạn đang chạy project trên trình duyệt WEB, IP_ADDRESS bắt buộc phải là 'localhost'.
 * Chỉ khi nào bạn muốn cắm điện thoại vào test thì mới đổi lại thành '192.168.1.14'.
 */
const IP_ADDRESS = "localhost"; 
const PORT = "3000";
const BASE_URL = `http://${IP_ADDRESS}:${PORT}`;

export const CONFIG = {
  // Cấu hình kết nối API cho json-server
  API_URL: BASE_URL,
  API_ENDPOINTS: {
    USERS: `${BASE_URL}/users`,
    PRODUCTS: `${BASE_URL}/products`,
    CATEGORIES: `${BASE_URL}/categories`,
    BANNERS: `${BASE_URL}/banners`,
    RENTALS: `${BASE_URL}/rentals`,
  },

  // Bảng màu chuẩn từ thiết kế HTML và Tailwind của bạn
  THEME: {
    PRIMARY: "#0d7ff2",       // Màu xanh chủ đạo (primary)
    BACKGROUND: "#040608",    // Nền tối (background-dark)
    CARD_BG: "rgba(15, 23, 42, 0.4)", // Nền hộp thoại (backdrop-blur)
    TEXT_WHITE: "#ffffff",
    TEXT_SLATE: "#94a3b8",    // Màu chữ phụ (slate-400)
    ERROR: "#ff4444",
    SUCCESS: "#00c851",
    NEON_GLOW: "rgba(13, 127, 242, 0.8)", // Hiệu ứng tỏa sáng neon
  },

  // Các cấu hình hệ thống khác
  APP_INFO: {
    NAME: "GAMERENT",
    VERSION: "1.0.0",
    SYSTEM_STATUS: "INITIALIZED",
  }
};

export default CONFIG;