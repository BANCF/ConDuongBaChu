// Bảng yêu hình: mỗi tấm thân dựng từ mô hình nào, cỡ ô, tâm nhìn.
import * as HL from './ho_ly.mjs';
import * as H from './ho.mjs';
import * as X from './xa.mjs';
import * as U from './ung.mjs';
import * as Q from './quy.mjs';

/** thân: [hàm dựng, nhịp, ba góc quay, cỡ ô, tâm nhìn] */
export const THAN = {
  ho_ly3: [(o) => HL.hoLy({ ...o, duoi: 3 }), HL.nhip, HL.HUONG, 132, 116, [-4, 38, 0]],
  ho_ly6: [(o) => HL.hoLy({ ...o, duoi: 6 }), HL.nhip, HL.HUONG, 132, 116, [-4, 38, 0]],
  ho_ly9: [(o) => HL.hoLy({ ...o, duoi: 9 }), HL.nhip, HL.HUONG, 140, 124, [-4, 40, 0]],
  ho: [H.ho, H.nhip, H.HUONG, 136, 108, [0, 36, 0]],
  xa: [X.xa, X.nhip, X.HUONG, 152, 112, [-2, 34, 0]],
  ung: [U.ung, U.nhip, U.HUONG, 144, 132, [0, 42, 0]],
  quy: [Q.quy, Q.nhip, Q.HUONG, 136, 104, [-4, 32, 0]],
};
