export const DEMO_TASKS = [
  {
    id: "1",
    title: "Hoàn thiện báo cáo đánh giá vận hành tuần",
    category: "Công việc",
    dueDate: "Hôm nay, 16:00",
    priority: "High" as const,
    status: "In Progress" as const,
    completed: false,
  },
  {
    id: "2",
    title: "Cập nhật kế hoạch học tập AI & Automation tháng 1",
    category: "Học tập",
    dueDate: "Hôm nay, 20:00",
    priority: "Medium" as const,
    status: "Todo" as const,
    completed: false,
  },
  {
    id: "3",
    title: "Tập thể dục buổi sáng 30 phút",
    category: "Sức khỏe",
    dueDate: "Hôm nay, 06:30",
    priority: "Medium" as const,
    status: "Completed" as const,
    completed: true,
  },
  {
    id: "4",
    title: "Rà soát danh mục mục tiêu quý 1",
    category: "Phát triển bản thân",
    dueDate: "Hôm qua",
    priority: "High" as const,
    status: "Todo" as const,
    completed: false,
    overdue: true,
  },
];

export const DEMO_GOALS = [
  {
    id: "g1",
    title: "Đọc xong 12 cuốn sách chuyên môn & phát triển bản thân",
    category: "Học tập",
    progress: 65,
    current: "8/12 cuốn",
  },
  {
    id: "g2",
    title: "Tích lũy quỹ dự phòng tài chính năm 2027",
    category: "Tài chính",
    progress: 78,
    current: "78%",
  },
  {
    id: "g3",
    title: "Duy trì thói quen chạy bộ 3 lần/tuần",
    category: "Sức khỏe",
    progress: 50,
    current: "6/12 tuần",
  },
];

export const DEMO_EVENTS = [
  { id: "e1", title: "Họp tổng kết ca & kế hoạch tuần mới", time: "08:30 - 09:30", date: "Hôm nay" },
  { id: "e2", title: "Đào tạo nội bộ cho nhân sự mới", time: "14:00 - 16:00", date: "Ngày mai" },
  { id: "e3", title: "Review mục tiêu cá nhân cuối tháng", time: "19:30 - 20:30", date: "31/12/2026" },
];

export const DEMO_ACTIVITIES = [
  { id: "a1", type: "achievement", title: "Hoàn thành sáng kiến cải tiến quy trình Q4", time: "2 giờ trước" },
  { id: "a2", type: "journal", title: "Viết nhật ký: Bài học từ việc quản lý năng lượng", time: "Hôm qua" },
  { id: "a3", type: "habit", title: "Đạt chuỗi 14 ngày liên tục đọc sách buổi sáng", time: "2 ngày trước" },
];

export const DEMO_CHART_DATA = [
  { name: "T2", hoanThanh: 5, tongCong: 6 },
  { name: "T3", hoanThanh: 7, tongCong: 8 },
  { name: "T4", hoanThanh: 4, tongCong: 5 },
  { name: "T5", hoanThanh: 6, tongCong: 6 },
  { name: "T6", hoanThanh: 8, tongCong: 9 },
  { name: "T7", hoanThanh: 3, tongCong: 4 },
  { name: "CN", hoanThanh: 4, tongCong: 4 },
];