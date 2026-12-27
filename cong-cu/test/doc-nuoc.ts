// Đọc bản đồ nước public/assets/nen/<khu>.nuoc cho bài kiểm (T106), giải y như lúc game nạp.
import { readFileSync } from 'node:fs';
import { giaiNuoc } from '../../src/core/mat-nuoc';

export const docNuoc = (tep: string): Uint8Array => giaiNuoc(new Uint8Array(readFileSync(tep)));
