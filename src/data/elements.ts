// Linh căn, phản ứng, màu và tên.

export const ELEMENTS = {
  kim: {
    n: 'Kim',
    c: '#f4d873',
    d: '#a8842c',
  },
  moc: {
    n: 'Mộc',
    c: '#7fd36a',
    d: '#3a7a35',
  },
  thuy: {
    n: 'Thủy',
    c: '#58aeea',
    d: '#24619a',
  },
  hoa: {
    n: 'Hỏa',
    c: '#ff8142',
    d: '#b53a1c',
  },
  tho: {
    n: 'Thổ',
    c: '#cfa468',
    d: '#7c5a2e',
  },
  bang: {
    n: 'Băng',
    c: '#b2eef6',
    d: '#4d9db2',
  },
  phong: {
    n: 'Phong',
    c: '#c4f2cc',
    d: '#5aa57c',
  },
  loi: {
    n: 'Lôi',
    c: '#cfa8ff',
    d: '#6b48b4',
  },
};

export const REACTIONS: Record<string, [string, string]> = {
  'hoa+loi': ['Thiêu Đốt Chuỗi', 'nổ mạnh, lửa lan sang quái gần'],
  'bang+thuy': ['Hàn Vực', 'vùng băng làm chậm, đóng băng'],
  'bang+tho': ['Băng Giáp', 'tạo khiên cho mình'],
  'moc+phong': ['Tương Sinh', 'hồi sinh lực, chạy nhanh'],
  'bang+hoa': ['Băng Diễm', 'sát thương lớn một mục tiêu'],
  'hoa+moc': ['Cháy Lan', 'đốt lâu trên diện rộng'],
  'kim+loi': ['Dẫn Lôi', 'phá giáp mục tiêu 5 giây'],
};

// tên và mô tả khi vũ khí hợp với linh căn: [đòn kết]
export const ELEMENT_TITLE = {
  kim: 'Duệ Kim',
  moc: 'Thanh Mộc',
  thuy: 'Thương Lãng',
  hoa: 'Phần Thiên',
  tho: 'Hậu Thổ',
  bang: 'Huyền Băng',
  phong: 'Cuồng Phong',
  loi: 'Tử Lôi',
};
