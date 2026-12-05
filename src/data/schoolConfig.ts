import { ProductCategory, QuizTopic } from '../types';

/**
 * ============================================================================
 * TỆP CẤU HÌNH DÀNH CHO GIÁO VIÊN — TRƯỜNG TIỂU HỌC VINH 6
 * Thầy/Cô có thể dễ dàng chỉnh sửa danh sách lớp, mã PIN giáo viên
 * và danh sách chủ đề Tin học lớp 5 ngay tại đây.
 * ============================================================================
 */

export const SCHOOL_INFO = {
  schoolName: 'Trường Tiểu học Vinh 6',
  subjectName: 'Tin học Lớp 5',
  academicYear: 'Năm học 2025 – 2026',
};

/**
 * Danh sách các lớp khối 5.
 * Thầy/Cô thêm hoặc bớt tên lớp tại mảng bên dưới (ví dụ: '5A', '5B'...).
 */
export const DANH_SACH_LOP: string[] = ['5A', '5B', '5C', '5D', '5E', '5G', '5H', '5I'];

/**
 * Mã PIN đăng nhập Góc Giáo viên.
 * Thầy/Cô có thể đổi thành mã bảo mật riêng của mình (mặc định: '1234').
 */
export const MA_PIN_GIAO_VIEN = '1234';

/**
 * 4 nhóm sản phẩm thực hành bắt buộc của học sinh lớp 5.
 */
export const NHOM_SAN_PHAM: ProductCategory[] = [
  'Word',
  'PowerPoint (PPT)',
  'Scratch',
  'Paint',
];

/**
 * Danh sách 5 chủ đề ôn tập theo chương trình Tin học lớp 5 (GDPT 2018).
 */
export const CHU_DE_TIN_HOC_5: QuizTopic[] = [
  {
    id: 'chu-de-1',
    orderLabel: 'Chủ đề 01',
    title: 'Máy tính và em',
    subtitle: 'Tìm hiểu vai trò máy tính, phần cứng, phần mềm và quản lý tệp thư mục.',
    accentColor: 'sky',
  },
  {
    id: 'chu-de-2',
    orderLabel: 'Chủ đề 02',
    title: 'Mạng máy tính và Internet',
    subtitle: 'Tìm kiếm thông tin an toàn trên web và bảo vệ dữ liệu cá nhân.',
    accentColor: 'indigo',
  },
  {
    id: 'chu-de-3',
    orderLabel: 'Chủ đề 03',
    title: 'Đạo đức, pháp luật trong môi trường số',
    subtitle: 'Ứng xử văn minh trên mạng, phòng tránh tin giả và tôn trọng bản quyền.',
    accentColor: 'emerald',
  },
  {
    id: 'chu-de-4',
    orderLabel: 'Chủ đề 04',
    title: 'Ứng dụng tin học (Word & PowerPoint)',
    subtitle: 'Soạn thảo văn bản đẹp mắt và thiết kế bài trình chiếu sinh động.',
    accentColor: 'amber',
  },
  {
    id: 'chu-de-5',
    orderLabel: 'Chủ đề 05',
    title: 'Lập trình trực quan với Scratch',
    subtitle: 'Sử dụng cấu trúc lặp, rẽ nhánh, biến số và tọa độ để tạo trò chơi.',
    accentColor: 'orange',
  },
];
