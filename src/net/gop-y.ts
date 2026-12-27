// Dựng đoạn chữ góp ý gọn để người chơi tự chép gửi, không kèm đạo hiệu hay email (T99).
import { scrub } from './report';

export const MAX_GOP_Y_CHU = 500;

export type FeedbackQuestionId = 'doKho' | 'chieuThuc' | 'doMuot' | 'choChan';

export interface FeedbackQuestion {
  id: FeedbackQuestionId;
  label: string;
  options: readonly string[];
}

export const GOP_Y_CAU: readonly FeedbackQuestion[] = [
  { id: 'doKho', label: 'Độ khó', options: ['Hơi dễ', 'Vừa tay', 'Hơi khó', 'Quá khó'] },
  { id: 'chieuThuc', label: 'Chiêu thức', options: ['Đánh sướng tay', 'Tạm ổn', 'Khó hiểu cách dùng', 'Khó bấm'] },
  { id: 'doMuot', label: 'Độ mượt', options: ['Mượt', 'Hơi khựng khi đông', 'Giật nhiều'] },
  { id: 'choChan', label: 'Chỗ chán nhất', options: ['Mở đầu chậm', 'Khó tìm đường', 'Đánh quái lặp lại', 'Chưa thấy chán'] },
];

export type FeedbackAnswers = Partial<Record<FeedbackQuestionId, string>>;

export interface FeedbackInput {
  ban: string;
  realm: string;
  weapon: string;
  device: string;
  answers: FeedbackAnswers;
  note: string;
  /** đạo hiệu và tên tài khoản cần che khỏi lời nhắn */
  hide?: string[];
}

/** Nhận diện gọn loại máy từ User-Agent và cảm ứng */
export function detectDevice(agent: string, touch: boolean): string {
  if (/iPhone/i.test(agent)) {
    return 'iPhone';
  }
  if (/iPad/i.test(agent) || (/Macintosh/i.test(agent) && touch)) {
    return 'iPad';
  }
  if (/Android/i.test(agent)) {
    return 'Android';
  }
  if (/Windows/i.test(agent)) {
    return 'Máy tính Windows';
  }
  if (/Mac OS X|Macintosh/i.test(agent)) {
    return 'Máy tính Mac';
  }
  if (/Linux/i.test(agent)) {
    return 'Máy tính Linux';
  }
  return touch ? 'Điện thoại' : 'Máy tính';
}

/** Ghép câu góp ý gọn: số bản, cảnh giới, vũ khí, loại máy, các mục đã chọn và lời nhắn đã che thông tin riêng */
export function feedbackText(input: FeedbackInput): string {
  const lines = [
    'Góp ý Con Đường Bá Chủ',
    `Bản: ${input.ban}`,
    `Cảnh giới: ${input.realm}`,
    `Vũ khí: ${input.weapon}`,
    `Máy: ${input.device}`,
  ];
  for (const q of GOP_Y_CAU) {
    const val = input.answers[q.id];
    if (val) {
      lines.push(`${q.label}: ${val}`);
    }
  }
  const cleanNote = input.note.trim().slice(0, MAX_GOP_Y_CHU);
  if (cleanNote) {
    lines.push(`Lời nhắn: ${scrub(cleanNote, input.hide ?? [])}`);
  }
  return lines.join('\n');
}
