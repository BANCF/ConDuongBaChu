// Chương hai ở Hoàng Sa (T35, docs/42): Kim Ô Thành, Cốt Long Sa Hải, Xích Diễm Hiệp. Bốn việc chính. Chỉ dữ liệu.
import type { Quest, QuestPlaces } from '../../../types';

export const HOANG_SA_QUESTS_2: Quest[] = [
  {
    id: 'hs7',
    ten: 'Lệnh triệu từ Kim Ô Thành',
    loai: 'chinh',
    vung: 'viem',
    giao: 'sathuaan',
    tra: 'xichbachthien',
    sau: ['hs6'],
    lanLuot: true,
    goals: [
      { t: 'realm', realm: 2, stage: 1 },
      {
        t: 'talk',
        npc: 'xichbachthien',
        thoai: [
          ['xichbachthien', 'Đứng thẳng lên! Người cứu Chu Tước không phải cúi đầu trước ai trong thành này, kể cả ta.'],
          ['toi', 'Thành chủ gọi ta tới có việc gì?'],
          ['xichbachthien', 'Trụ Kim Ô giữa thành xưa nay trưa nào cũng nóng rực. Bảy ngày rồi, sờ vào thấy lạnh.'],
        ],
      },
    ],
    thuong: { exp: 320, coin: 220 },
    thoai: {
      giao: [
        ['sathuaan', '{Goi}, có lệnh triệu từ Kim Ô Thành. Lần này ta đọc to cho cả trấn nghe, không giấu nữa.'],
        ['sathuaan', 'Thành chủ Xích Bách Thiên muốn gặp người đã lên Chu Tước Đài. Ký tên, đóng dấu, có cả vết trà đổ.'],
        ['toi', 'Vết trà đổ?'],
        ['sathuaan', 'Tức là viết vội. Ông ấy chưa bao giờ viết vội. {Goi} lên Trúc Cơ rồi hãy đi, đường phía nam nắng lắm.'],
      ],
      dang: [['sathuaan', 'Khe tường phía nam trấn là đường tới Kim Ô Thành. Đột phá xong hẵng đi, xin {goi} nghe ta.']],
      tra: [
        ['xichbachthien', 'Quan trấn Sa viết rằng ông ta từng giấu chuyện giếng cạn. Người dám tự nhận lỗi thì ta tin.'],
        ['xichbachthien', '{Goi} cũng vậy: ta tin. Lò rèn, sách, hàng hóa trong thành, cứ tới mà dùng.'],
      ],
    },
    tom: 'Thành chủ Kim Ô Thành gọi người cứu Chu Tước tới gặp. Phải lên Trúc Cơ mới qua được đường nắng.',
    ket: 'Trụ Kim Ô bảy ngày nay lạnh ngắt. Có thứ gì đang hút mất hơi nóng của Hoàng Sa.',
  },
  {
    id: 'hs8',
    ten: 'Xương rồng biết nói',
    loai: 'chinh',
    vung: 'viem',
    giao: 'xichbachthien',
    sau: ['hs7'],
    goals: [
      { t: 'kill', la: 'sa_ngo', n: 12 },
      {
        t: 'reach',
        spot: 'dau_rong',
        chu: 'Tới đầu bộ xương rồng ở Cốt Long Sa Hải',
        canh: [
          ['ke', 'Trong hốc mắt rồng có người ngồi mấy đêm liền: tro bếp, vỏ dưa, và một vòng máu vẽ dở trên hộp sọ.'],
          ['toi', 'Vẽ dở, tức là chỉ vẽ thử. Trận thật nằm chỗ khác.'],
          ['ke', 'Gió lùa qua xương sườn thành tiếng rì rầm. Lắng kỹ thì nghe được hai chữ: hẻm đỏ.'],
        ],
      },
    ],
    thuong: { exp: 420, coin: 240, dan: { hoi_xuan: 2 } },
    thoai: {
      giao: [
        ['xichbachthien', 'Ngoài cổng đông là Cốt Long Sa Hải. Rồng chết ở đó trước khi có thành này, xương còn nguyên.'],
        ['xichbachthien', 'Tháng này rết cát bỏ hang chui lên cả đàn. Chúng sợ thứ gì ở dưới, hoặc ở phía sau.'],
        ['toi', 'Để ta đi xem chúng sợ cái gì.'],
        ['xichbachthien', 'Tốt! Ngày trẻ ta cũng nói y như vậy, rồi bị rết rượt ba dặm. {Goi} dẹp bớt mười hai con cho ta.'],
      ],
      dang: [['xichbachthien', 'Rết cát lặn dưới đất, thấy cát phồng lên là tránh ngay. Đầu rồng nằm ở phía đông bộ xương.']],
      tra: [
        ['toi', 'Có kẻ vẽ thử trận máu trên sọ rồng. Hắn sắp vẽ thật, ở một cái hẻm đỏ.'],
        ['xichbachthien', 'Xích Diễm Hiệp! Dưới đáy hẻm là sông lửa. Vẽ máu ở đó thì cháy hết còn gì?'],
        ['toi', 'Trừ khi hơi nóng bị hút đi trước.'],
        ['xichbachthien', 'Nên trụ của ta mới lạnh. Giỏi! Nhưng muốn qua sông lửa thì phải hỏi một người, không phải ta.'],
      ],
    },
    tom: 'Rết cát bỏ hang chui lên cả đàn. Có kẻ từng ngồi trong đầu bộ xương rồng.',
    ket: 'Kẻ lạ vẽ thử trận trên sọ rồng, trận thật nằm ở Xích Diễm Hiệp.',
  },
  {
    id: 'hs9',
    ten: 'Móng sắt cho lạc đà',
    loai: 'chinh',
    vung: 'viem',
    giao: 'dalac',
    sau: ['hs8'],
    goals: [{ t: 'drop', la: 'sa_tru', item: 'nanh_sat', n: 8 }],
    thuong: { exp: 560, coin: 260, dan: { thanh_linh: 2 } },
    thoai: {
      giao: [
        ['dalac', 'Vào hẻm đỏ? Người thì được. Con Bướu Nhỏ của tôi thì không, nó sợ bỏng chân.'],
        ['toi', 'Ta đâu có cần lạc đà.'],
        ['dalac', 'Ai cũng nói vậy, rồi đi lạc. Bướu Nhỏ nhớ đường, tôi thì không. Nó mà không đi thì khỏi ai dẫn {goi}.'],
        ['dalac', 'Nanh Thiết Nha Sa Trư đóng móng thì giẫm lên lửa cũng được. Bốn chân, mỗi chân hai cái. Tám.'],
      ],
      dang: [['dalac', 'Sa Trư nanh sắt ở Cốt Long Sa Hải. Bướu Nhỏ bảo {goi} nhanh lên. Nó không nói, nhưng tôi hiểu nó.']],
      tra: [
        ['dalac', 'Tám cái. Vừa khít. Nó đang đi tới đi lui khoe kìa, thấy chưa.'],
        ['dalac', 'Đêm qua nó dẫn tôi đi thử tới miệng hẻm. Có người to bằng cái nhà, cả người đỏ rực, ngồi ôm gối.'],
        ['toi', 'Ngồi ôm gối?'],
        ['dalac', 'Ừ. Tôi thấy nó buồn hơn là dữ. Nhưng {goi} đừng tin tôi, tôi thấy con nào cũng buồn.'],
      ],
    },
    tom: 'Đà Lạc chỉ dẫn đường vào hẻm đỏ khi con lạc đà của ông có móng chịu được lửa.',
    ket: 'Bướu Nhỏ có móng mới. Trong hẻm có một người khổng lồ lửa ngồi ôm gối.',
  },
  {
    id: 'hs10',
    ten: 'Ngọn lửa bị lấy cắp',
    loai: 'chinh',
    vung: 'viem',
    giao: 'xichbachthien',
    sau: ['hs9'],
    lanLuot: true,
    goals: [
      {
        t: 'kill',
        la: 'viem_nhan_vuong',
        n: 1,
        canh: [
          ['ke', 'Người khổng lồ đổ xuống như một sườn núi. Dưới lưng nó là vòng máu, đang uống cạn hơi nóng của sông lửa.'],
          ['ke', 'Nó đã nằm đè lên đó bảy ngày, lấy thân mình che cho lửa khỏi bị hút đi.'],
          ['toi', 'Vậy mà ta cứ tưởng ngươi canh cho hắn.'],
          ['ke', 'Vòng máu nứt ra. Lửa dưới sông bùng lên, người khổng lồ thở một hơi dài, rồi ấm lại.'],
        ],
      },
      {
        t: 'talk',
        npc: 'aotim',
        thoai: [
          ['aotim', 'Kẻ khỏe nhất hẻm lại chọn cách nằm yên mà che. Ta học được từ nó đấy.'],
          ['toi', 'Các hạ hứa trả lời ta khi ta lên Trúc Cơ.'],
          ['aotim', 'Trận này là một phần tư của một cái cửa. Bốn đại lục, bốn trận. Đủ bốn thì có thứ từ ngoài kia bước vào.'],
          ['aotim', 'Cả bốn cùng hướng về Hiểm Địa Tứ Lục ở giữa bốn đại lục. Bao giờ có đường vào, {goi} sẽ gặp ta.'],
        ],
      },
    ],
    thuong: { exp: 760, coin: 400, lenh: 1, dan: { tu_linh: 1 } },
    thoai: {
      giao: [
        ['xichbachthien', 'Sáng nay trụ Kim Ô đóng sương. Sương, giữa Hoàng Sa! Bọn trẻ chạy ra liếm thử, ta phải la.'],
        [
          'xichbachthien',
          'Không chờ được nữa. {Goi} vào hẻm, ai ngồi trên trận thì bắt đứng dậy, bằng tay hay bằng miệng đều được.',
        ],
        ['toi', 'Nếu nó không phải kẻ xấu thì sao?'],
        ['xichbachthien', 'Thì đánh nhẹ thôi. Ta già rồi, nhìn nhầm nhiều người, nên không dám dặn {goi} giết ai.'],
      ],
      dang: [['xichbachthien', 'Xích Diễm Hiệp ở sau Cốt Long Sa Hải. Chỗ đất nứt có lửa thì đừng đặt chân lên.']],
      tra: [
        ['toi', 'Trận vỡ rồi. Người khổng lồ nằm che lửa suốt bảy ngày, không phải canh trận.'],
        ['xichbachthien', 'Trụ Kim Ô ấm lại từ giữa trưa. Cả thành ra sờ, xếp hàng dài tới cổng tây.'],
        ['xichbachthien', 'Ta sẽ khắc hình nó dưới chân trụ. Kim Ô giữ lửa trên trời, nó giữ lửa dưới đất.'],
      ],
    },
    tom: 'Trụ Kim Ô đóng sương giữa sa mạc. Vào Xích Diễm Hiệp phá trận máu đang hút lửa.',
    ket: 'Trận máu ở Hoàng Sa đã vỡ, lửa về lại lòng hẻm và trụ Kim Ô.',
  },
];

export const HOANG_SA_PLACES_2: QuestPlaces = {
  hs_cot: { spots: [{ id: 'dau_rong', x: 972, y: 452, r: 44 }] },
  hs_hiep: { npcs: [{ id: 'aotim', x: 1130, y: 540, need: { luc: ['hs10', 1, 1] } }] },
};
