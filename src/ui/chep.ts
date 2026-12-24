// Chép chữ vào bộ nhớ tạm, có cách dự phòng cho trình duyệt trong ứng dụng.
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Thử cách dự phòng bên dưới nếu trình duyệt trong ứng dụng chặn Clipboard API.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', 'true');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    // trong hộp thoại thì phải nằm trong hộp thoại mới chọn được chữ
    (document.querySelector('dialog[open]') ?? document.body).appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}
