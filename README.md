# ImportChineseGoods - Unified Frontend

Dự án frontend thống nhất cho hệ thống đặt hàng hộ từ Trung Quốc về Việt Nam. Gộp 2 site Customer và Admin/Staff thành 1 ứng dụng duy nhất.

## 📋 Tổng Quan

### Công Nghệ
- **React 18.3.1** - UI Framework
- **Vite 5.3.1** - Build tool
- **React Router v6.27** - Routing
- **Ant Design 5.22** - UI Components
- **Axios 1.7.2** - HTTP Client
- **Cloudinary** - Image upload
- **Moment.js** - Date/time handling

### Kiến Trúc
- **Multi-tenant**: 1 app phục vụ 2 loại users (Customer & Employee)
- **URL-based routing**: `/customer/*` và `/admin/*`
- **Unified authentication**: AuthContext tự động detect user type
- **Role-based access control**: Admin portal hỗ trợ 5 roles

## 🚀 Quick Start

### Cài Đặt

```bash
npm install
```

### Chạy Development

```bash
npm run dev
# → http://localhost:3000
```

### Build Production

```bash
npm run build
npm run preview
```