// Bài lập trình THCS: phần Kiến thức và Đúc kết.
(() => {
  const { KT, soIn, giua } = THCS;

  Object.assign(KT, {
    'co-the-robot': {
      mon: ['Công nghệ', 'Khoa học tự nhiên'],
      ten: 'Bốn nhóm bộ phận của robot',
      doan: '<p>Cơ thể em có xương, cơ, não và giác quan. Robot cũng có bốn nhóm bộ phận làm các việc tương tự:</p><ul><li><b>Khung</b> như xương: thân, đùi, cẳng chân, bàn chân in 3D.</li><li><b>Động cơ</b> như cơ bắp: mười động cơ quay mười khớp.</li><li><b>Điều khiển</b> như não: máy tính nhỏ trong thân, tính lệnh cho từng khớp.</li><li><b>Cảm biến</b> như giác quan: IMU đo độ nghiêng, encoder đo góc khớp.</li></ul><p>Pin cung cấp năng lượng cho tất cả, giống như thức ăn với cơ thể em.</p>',
      hinh: 'bonnhom',
      thu: 'Kéo để xem từng nhóm nằm ở đâu.',
      hoi: [
        {
          q: 'Robot biết gối đang gập bao nhiêu độ nhờ bộ phận nào?',
          ch: ['Khung', 'Encoder trong động cơ', 'Pin'],
          d: 1,
          g: 'Encoder là cảm biến góc, nằm trong từng động cơ.',
        },
        {
          q: 'Tháo máy tính ra, robot còn đứng được không?',
          ch: ['Có, vì động cơ vẫn khỏe', 'Không, vì không ai ra lệnh cho động cơ'],
          d: 1,
          g: 'Động cơ chỉ làm theo lệnh. Không có lệnh thì khớp mềm.',
        },
      ],
      nho: 'khung, động cơ, điều khiển, cảm biến.',
      ket: '<p>Mười động cơ nặng 3,28 kg, gần một nửa khối lượng 7,13 kg của mô hình robot. Vì vậy chỗ đặt động cơ quyết định robot nặng ở đâu.</p><p>Chân người có hàng chục cơ, còn mỗi chân robot chỉ có 5 động cơ. Robot làm được ít động tác hơn, nhưng dễ chế tạo và dễ điều khiển hơn.</p>',
      tiep: [
        'Bật "Nhìn xuyên vỏ" ở trang lắp robot và đếm lại động cơ ở mỗi chân.',
        'Tính xem hai chân nặng bao nhiêu phần trăm cả robot.',
      ],
    },
    'chan-thanh-tay': {
      mon: ['Công nghệ', 'Khoa học tự nhiên'],
      ten: 'Thiết kế mô-đun: một bộ phận, hai công việc',
      doan: '<p>Em thử so tay với chân của mình. Bắp tay và đùi đều có <b>một</b> xương dài. Cẳng tay và cẳng chân đều có <b>hai</b> xương. Vai giống hông, khuỷu giống gối, cổ tay giống cổ chân. Hai bộ phận cùng một kiểu xương, nhưng một bên để đi, một bên để cầm.</p><p>Robot này cũng vậy. <b>Thiết kế mô-đun</b> là chia máy thành các cụm tháo rời được, để lắp lại thành máy khác. Từ robot hai chân sang robot hai tay:</p><ul><li><b>Dùng lại</b>: thân, pin, đùi, cẳng chân và cả 10 động cơ.</li><li><b>Tháo ra</b>: hai bàn chân.</li><li><b>Lắp thêm</b>: cổ tay và tay kẹp, mỗi bên 3 động cơ.</li></ul><p>Tay cần nhiều khớp hơn vì phải xoay được bàn kẹp theo nhiều hướng để cầm vật.</p>',
      hinh: 'changtay',
      thu: 'Kéo để đi qua từng khớp. Khớp nào của tay không có ở chân?',
      hoi: [
        {
          q: 'Robot hai chân có 10 động cơ. Mỗi tay lắp thêm 3 động cơ. Robot hai tay có bao nhiêu động cơ?',
          so: 16,
          ss: 0,
          dv: 'động cơ',
          g: '10 + 2 × 3 = 16 động cơ.',
        },
        {
          q: 'Lợi ích chính của thiết kế mô-đun ở robot này là gì?',
          ch: ['Robot chạy nhanh hơn', 'Dùng lại được bộ phận cũ để làm robot mới', 'Không cần động cơ'],
          d: 1,
          g: 'Chỉ cần mua thêm phần còn thiếu, không phải làm lại cả robot.',
        },
      ],
      nho: 'hông → vai, gối → khuỷu, cổ chân → cổ tay.',
      ket: '<p>Mười trong mười sáu động cơ của robot hai tay lấy lại từ robot hai chân.</p><p>Vì sao hai cẳng chân phải đổi bên? Đùi xoay nửa vòng nên chỗ gắn cẳng chân cũng quay sang phía kia. Cẳng của bên đối diện là hình đối xứng, lắp vào thì vừa.</p><p>Phần cứng đổi được, còn chương trình phải học lại. Bộ não biết đi không biết cầm đồ vật.</p>',
      tiep: [
        'Mở <a href="#/san-choi/hai-tay">sân chơi hai tay</a> và cho robot gắp một khối.',
        'Tìm ở nhà một đồ vật có bộ phận thay được để làm việc khác.',
        'Vẽ một cụm thứ ba lắp được vào hông robot. Nó dùng để làm gì?',
      ],
    },
    'mach-nguon': {
      mon: ['Khoa học tự nhiên', 'Công nghệ'],
      ten: 'Năng lượng và công suất điện',
      doan: '<p>Trong robot, điện đi từ <b>pin</b> qua <b>công tắc</b> và mạch nguồn, rồi chia thành các nhánh song song tới từng động cơ và máy tính. Mắc song song nên mọi động cơ có cùng hiệu điện thế và chạy độc lập với nhau.</p><p><b>Công suất</b> cho biết mỗi giây dùng bao nhiêu năng lượng:</p><p class="kt-ct">P = U × I (oát = vôn × ampe)</p><p>Pin robot có hiệu điện thế 36 V và dung lượng 5 Ah, tức là cấp được 5 A trong 1 giờ. Năng lượng của pin:</p><p class="kt-ct">A = 36 V × 5 Ah = 180 Wh</p><p class="kt-ct">thời gian dùng = năng lượng / công suất</p>',
      hinh: 'mach',
      thu: 'Đổi công suất robot dùng. Dòng điện và thời gian dùng pin thay đổi thế nào?',
      hoi: [
        {
          q: 'Robot dùng 90 W ở 36 V. Dòng điện là bao nhiêu ampe?',
          so: 2.5,
          ss: 0.01,
          dv: 'A',
          g: 'I = P / U = 90 / 36 = 2,5 A.',
        },
        { q: 'Với công suất đó, pin 180 Wh dùng được mấy giờ?', so: 2, ss: 0.01, dv: 'giờ', g: '180 / 90 = 2 giờ.' },
      ],
      nho: 'thời gian (giờ) = năng lượng (Wh) / công suất (W).',
      dudoan: { q: 'Em đoán mười khớp cần tổng cộng bao nhiêu oát khi robot đi?', dv: 'W' },
      do: (S, n) => soIn(n).find(x => giua(3, x, 12)),
      ket: '<p>Khi đi 0,4 m/s, mười khớp trong mô phỏng sinh công trung bình khoảng 7 W, bằng một bóng đèn LED. Khi đứng yên, công suất cơ gần bằng 0 vì khớp không quay.</p><p>Robot thật tốn điện hơn nhiều. Động cơ nóng lên vì dòng điện chạy qua dây quấn, kể cả khi đứng yên giữ gối. Vì vậy số giờ em tính là <b>giới hạn trên</b>, không phải thời gian thật.</p>',
      tiep: [
        'Đổi tốc độ thành 0,2 m/s. Công suất giảm bao nhiêu?',
        'Tắt cả động cơ và tính thời gian pin nuôi riêng máy tính.',
      ],
    },
    'tha-robot': {
      mon: ['Khoa học tự nhiên'],
      ten: 'Trọng lực và khớp không được giữ',
      doan: '<p><b>Trọng lực</b> luôn kéo robot xuống. Mỗi 1 kg chịu lực hút khoảng 10 N, nên robot 7,13 kg chịu khoảng 71 N.</p><p>Gối đang chùng, nên trọng lực của thân không đi qua đúng trục gối mà lệch ra một đoạn. Lực đặt lệch trục thì làm vật <b>quay</b>, và gối gập thêm. Bình thường động cơ sinh lực quay ngược lại để giữ. Tắt động cơ thì không còn gì cản.</p><p>Gối càng gập, khoảng lệch càng lớn, tác dụng làm quay càng mạnh. Vì vậy robot sụp <b>nhanh dần</b>.</p>',
      hinh: 'sup',
      thu: 'Kéo góc gối và xem khoảng lệch d thay đổi.',
      hoi: [
        {
          q: 'Trọng lượng của robot 7,13 kg khoảng bao nhiêu niutơn? (lấy 10 N cho mỗi kg)',
          so: 71.3,
          ss: 0.5,
          dv: 'N',
          g: '7,13 × 10 = 71,3 N.',
        },
        {
          q: 'Vì sao robot sụp nhanh dần chứ không đều?',
          ch: ['Vì robot nặng thêm', 'Vì gối càng gập thì khoảng lệch càng lớn', 'Vì sàn hút robot'],
          d: 1,
          g: 'Khoảng lệch lớn hơn thì tác dụng làm quay mạnh hơn.',
        },
      ],
      nho: 'tắt động cơ thì không còn gì chống lại trọng lực ở khớp.',
      dudoan: { q: 'Em đoán sau bao nhiêu giây thì thân tụt từ 36 cm xuống 25 cm?', dv: 'giây' },
      theo: (S, X) => {
        if (S.trangThai == 'idle') {
          X.tTat ??= S.t;
          if (S.viTri[2] < 0.25) X.tRoi ??= S.t - X.tTat;
        }
      },
      do: (S, n, X) => X.tRoi,
      ket: '<p>Trong mô phỏng, gối gập trước tiên: sau 0,08 giây đã đổi 10 độ. Cổ chân theo sau ở 0,11 giây và hông ở 0,21 giây. Chưa tới nửa giây thân đã tụt 11 cm.</p><p>Người trông robot thật không thể kịp đỡ. Bài "Tắt robot cho an toàn" sẽ giải quyết việc này.</p>',
      tiep: [
        'In thêm góc hông và cổ chân để kiểm tra khớp nào gập trước.',
        'Cho robot duỗi thẳng rồi mới tắt. Nó có sụp nhanh như cũ không?',
      ],
    },
    'an-toan-ha': {
      mon: ['Khoa học tự nhiên', 'Công nghệ'],
      ten: 'Thế năng và quy tắc an toàn',
      doan: '<p>Vật ở trên cao có <b>thế năng</b>. Khi rơi, thế năng biến thành động năng, và khi chạm sàn năng lượng đó làm hỏng đồ hoặc gây đau.</p><p class="kt-ct">thế năng = trọng lượng × độ cao = 10 × m × h (J)</p><p>Hạ robot thấp xuống trước khi tắt thì phần rơi tự do ngắn lại, năng lượng va đập nhỏ đi. Lúc hạ, động cơ giữ lại phần năng lượng còn lại.</p><p><b>Sáu quy tắc với robot thật:</b></p><ol><li>Có người lớn hoặc giáo viên bên cạnh.</li><li>Kiểm tra dây treo hoặc giá đỡ trước khi bật nguồn.</li><li>Không đưa tay vào giữa các khớp.</li><li>Đứng cách robot ít nhất một sải tay khi nó chạy.</li><li>Hạ thấp robot rồi mới ngắt điện.</li><li>Pin nóng, phồng hoặc có mùi lạ thì dừng ngay và báo người lớn.</li></ol>',
      hinh: 'thenang',
      thu: 'Đổi độ cao lúc tắt động cơ. Năng lượng va đập giảm bao nhiêu?',
      hoi: [
        {
          q: 'Robot 7,13 kg có thân rơi xuống thêm 0,2 m. Thế năng mất đi khoảng bao nhiêu jun?',
          so: 14.3,
          ss: 0.3,
          dv: 'J',
          g: '10 × 7,13 × 0,2 ≈ 14,3 J.',
        },
        {
          q: 'Robot đang đứng thì pin bốc mùi khét. Việc đầu tiên nên làm?',
          ch: ['Chạm vào pin xem có nóng không', 'Tránh xa và báo người lớn ngắt nguồn', 'Cho robot đi về chỗ sạc'],
          d: 1,
          g: 'Pin hỏng có thể cháy. Không chạm tay vào.',
        },
      ],
      nho: 'hạ thấp trước, ngắt điện sau.',
      dudoan: {
        q: 'Rơi khi đang đứng nhanh tới 1,75 m/s. Hạ thấp rồi mới tắt thì em đoán tốc độ rơi lớn nhất là bao nhiêu?',
        dv: 'm/s',
      },
      theo: (S, X) => {
        if (S.trangThai == 'idle') {
          X.zTat ??= S.viTri[2];
          X.tTat ??= S.t;
          X.roi = Math.max(X.roi || 0, -S.vanToc[2]);
        }
      },
      do: (S, n, X) => X.roi,
      ket: '<p>Hạ tới góc gối 110 độ rồi mới tắt, tốc độ rơi trong mô phỏng giảm từ 1,75 xuống khoảng 0,9 m/s. Động năng tỉ lệ với bình phương tốc độ, nên năng lượng va đập chỉ còn khoảng một phần tư.</p><p>Robot thật của nhóm cũng có trạng thái trung gian để hạ xuống thay vì ngắt đột ngột.</p>',
      tiep: ['Chỉ hạ tới 70 độ rồi tắt. So tốc độ rơi.', 'Viết bảng quy tắc an toàn cho lớp em, có hình vẽ.'],
    },
    'trong-tam': {
      mon: ['Khoa học tự nhiên', 'Toán'],
      ten: 'Trọng tâm và trung bình có trọng số',
      doan: '<p><b>Trọng tâm</b> là điểm đặt của trọng lực lên cả vật. Đỡ đúng dưới trọng tâm thì vật nằm yên.</p><p>Vật gồm nhiều phần thì trọng tâm nằm gần phần nặng hơn. Ta tính bằng <b>trung bình có trọng số</b>, giống tính điểm trung bình môn có hệ số:</p><p class="kt-ct">z = (m₁z₁ + m₂z₂ + …) / (m₁ + m₂ + …)</p><p>Ví dụ: vật 3 kg ở cao 0,4 m, vật 1 kg ở cao 0 m. Trọng tâm ở (3 × 0,4 + 1 × 0) / 4 = 0,3 m, không phải ở giữa 0,2 m.</p>',
      hinh: 'trongtam',
      thu: 'Thêm vật nặng lên lưng robot. Trọng tâm dời đi đâu?',
      hoi: [
        {
          q: 'Vật 2 kg ở cao 0,5 m và vật 3 kg ở cao 0,1 m. Trọng tâm cao bao nhiêu mét?',
          so: 0.26,
          ss: 0.003,
          dv: 'm',
          g: '(2 × 0,5 + 3 × 0,1) / 5 = 1,3 / 5 = 0,26 m.',
        },
        {
          q: 'Muốn hạ trọng tâm mà không đổi tư thế, nên làm gì?',
          ch: ['Chuyển pin lên cao', 'Chuyển pin xuống thấp', 'Sơn robot màu khác'],
          d: 1,
          g: 'Phần nặng xuống thấp thì trung bình có trọng số giảm.',
        },
      ],
      nho: 'trọng tâm = tổng (m × z) chia cho tổng m.',
      dudoan: {
        q: 'Khi đứng, trọng tâm cao 29,5 cm. Chùng gối như chương trình của em thì đoán còn mấy cm?',
        dv: 'cm',
      },
      do: S => S.d.subtree_com[2] * 100,
      ket: '<p>Tính từ năm cụm ra 0,296 m. Mô phỏng tính từ 22 bộ phận ra 0,295 m, chỉ khác 1 mm do làm tròn. Chia nhóm khéo thì bài toán gọn đi mà kết quả không đổi.</p><p>Lúc gối vừa quá 60 độ, trọng tâm hạ còn gần 28 cm. Nó hạ ít hơn thân, vì cẳng chân và bàn chân gần như đứng nguyên.</p>',
      tiep: [
        'Bỏ pin (0,68 kg, cao khoảng 0,46 m) ra khỏi cụm thân rồi tính lại.',
        'Cắt bìa hình robot, treo ở hai điểm để tìm trọng tâm bằng dây dọi.',
      ],
    },
    'chan-de': {
      mon: ['Khoa học tự nhiên', 'Toán'],
      ten: 'Mặt chân đế và điều kiện đứng vững',
      doan: '<p><b>Mặt chân đế</b> là vùng bao quanh các chỗ chạm sàn. Với robot, đó là vùng bao cả hai bàn chân.</p><p>Vật đứng vững khi đường thẳng đứng đi qua trọng tâm <b>rơi vào trong</b> mặt chân đế. Ra tới mép là vật bắt đầu đổ.</p><p>Khi robot đứng, đường này cách mép trước bàn chân khoảng 8 cm và cách mép sau khoảng 6,5 cm. Trọng tâm cao 29,5 cm. Ngả góc α thì đường đó dời đi:</p><p class="kt-ct">độ dời ≈ 29,5 cm × tan α</p><p>Trọng tâm càng thấp hoặc bàn chân càng dài thì ngả được càng nhiều.</p>',
      hinh: 'chande',
      thu: 'Ngả robot ra trước và ra sau. Phía nào đổ sớm hơn?',
      hoi: [
        {
          q: 'tan 10° ≈ 0,18. Ngả 10° thì đường trọng lực dời khoảng mấy cm?',
          so: 5.3,
          ss: 0.15,
          dv: 'cm',
          g: '29,5 × 0,18 ≈ 5,3 cm, vẫn nhỏ hơn 8 cm nên chưa đổ.',
        },
        {
          q: 'Vì sao em dang chân khi đứng trên xe buýt?',
          ch: ['Để nặng hơn', 'Để mặt chân đế rộng hơn', 'Để cao hơn'],
          d: 1,
          g: 'Chân đế rộng thì đường trọng lực khó ra khỏi mép.',
        },
      ],
      nho: 'còn đứng được khi đường trọng lực rơi trong bàn chân.',
      dudoan: { q: 'Em đoán robot ngả ra trước nhiều nhất bao nhiêu độ mà không đổ?', dv: 'độ' },
      theo: (S, X) => {
        X.nga = Math.max(X.nga || 0, S.imu.pitch * 57.3);
      },
      do: (S, n, X) => X.nga,
      ket: '<p>Số đo là góc lớn nhất trong lần chạy của em. Theo công thức, giới hạn ra trước là tan α = 8 / 29,5, tức α ≈ 15 độ.</p><p>Trong mô phỏng, robot đổ sớm hơn một chút: đứng được ở khoảng 12 độ nhưng thêm một nấc nữa là đổ. Lúc đang ngả, thân có đà nên vượt quá mép.</p>',
      tiep: [
        'Chùng gối 60 độ rồi thử lại. Trọng tâm thấp hơn thì ngả được thêm bao nhiêu?',
        'Ngả ra sau bằng cách tăng góc cổ chân. Phía sau có ngả được nhiều bằng phía trước không?',
      ],
    },
    'vong-kin': {
      mon: ['Công nghệ', 'Tin học', 'Toán'],
      ten: 'Đo, so sánh, sửa, lặp lại',
      doan: '<p>Em rót nước vào cốc và mắt nhìn mực nước để biết lúc dừng. Đó là <b>vòng kín</b>: kết quả được đưa ngược lại để điều chỉnh. Nhắm mắt rót theo số giây là <b>vòng hở</b>.</p><p>Vòng kín của robot có năm việc: <b>đọc</b> cảm biến, <b>so</b> với đích, <b>tính</b> lệnh sửa, <b>gửi</b> cho động cơ, rồi khớp <b>quay</b> và lặp lại từ đầu.</p><p class="kt-ct">sai lệch = đích − góc đo được</p><p class="kt-ct">lệnh mới = lệnh cũ + k × sai lệch</p><p>Hệ số k cho biết mỗi vòng sửa bao nhiêu phần sai lệch. k = 0,5 thì sau mỗi vòng sai lệch còn một nửa: 1,6 → 0,8 → 0,4 → 0,2…</p>',
      hinh: 'suasai',
      thu: 'Đổi k. Khi nào sai lệch hết nhanh, khi nào nó nhảy qua nhảy lại?',
      hoi: [
        {
          q: 'Sai lệch 1,6 độ, k = 0,5. Sau 3 vòng còn bao nhiêu độ?',
          so: 0.2,
          ss: 0.005,
          dv: 'độ',
          g: '1,6 → 0,8 → 0,4 → 0,2.',
        },
        {
          q: 'k = 2,5 thì điều gì xảy ra?',
          ch: ['Hết sai lệch ngay', 'Sửa quá tay, sai lệch ngày càng lớn', 'Không sửa gì'],
          d: 1,
          g: 'Mỗi vòng sửa gấp 2,5 lần sai lệch nên vọt sang phía kia xa hơn.',
        },
      ],
      nho: 'lệnh mới = lệnh cũ + k × sai lệch.',
      dudoan: { q: 'Em đoán sau 20 vòng sửa, gối trái còn lệch mấy độ?', dv: 'độ' },
      do: S => Math.abs((S.goc[3] * 180) / Math.PI + 60),
      ket: '<p>Vòng hở để lại khoảng 1,6 độ sai lệch. Vòng kín đưa về gần 0 mà em không cần biết robot nặng bao nhiêu.</p><p>Lệnh cuối cùng khoảng −58,5 độ chứ không phải −60. Chương trình tự tìm ra phải ra lệnh "ít hơn" để bù phần lún.</p>',
      tiep: [
        'Thử k = 0,1 và k = 1. Vẽ sai lệch theo số vòng.',
        'Trong lúc chạy, vòng kín còn đúng không nếu có người đẩy robot?',
      ],
    },
    'chu-ki-buoc': {
      mon: ['Khoa học tự nhiên', 'Tin học'],
      ten: 'Pha chống và pha vung',
      doan: '<p>Hãy đi thật chậm và để ý một chân của em. Có lúc nó đứng trên sàn đỡ người: <b>pha chống</b>. Có lúc nó rời sàn đưa ra trước: <b>pha vung</b>. Hai chân thay phiên nhau.</p><p><b>Chu kì</b> bước là thời gian từ lúc một chân bắt đầu vung tới lần kế tiếp cũng chính chân đó bắt đầu vung. <b>Tần số</b> là số chu kì trong một giây:</p><p class="kt-ct">tần số = 1 / chu kì</p><p>Robot không có mắt nhìn chân mình, nhưng nó đọc được góc gối. Gối nào gập sâu hơn thì chân đó đang vung.</p>',
      hinh: 'haigoi',
      thu: 'Kéo thời gian và đọc xem chân nào đang vung.',
      hoi: [
        { q: 'Chu kì 0,25 giây thì mỗi giây có mấy chu kì?', so: 4, ss: 0, dv: 'chu kì', g: '1 / 0,25 = 4.' },
        {
          q: 'Góc gối trái −44°, gối phải −31°. Chân nào đang vung?',
          ch: ['Chân trái', 'Chân phải'],
          d: 0,
          g: '−44 nhỏ hơn −31, gối trái gập sâu hơn nên đang vung.',
        },
      ],
      nho: 'gối gập sâu hơn (góc nhỏ hơn) là chân đang vung.',
      dudoan: { q: 'Em đoán một chu kì bước của robot dài mấy giây?', dv: 'giây' },
      theo: (S, X) => {
        const d = S.goc[3] - S.goc[8],
          b = d < -0.05 ? 1 : d > 0.05 ? -1 : 0;
        if (b == 1 && X.cN != 1 && S.t > 2) {
          (X.mocV ??= []).push(S.t);
        }
        if (b) X.cN = b;
      },
      do: (S, n, X) => (X.mocV?.length > 1 ? (X.mocV.at(-1) - X.mocV[0]) / (X.mocV.length - 1) : null),
      ket: '<p>Policy của robot bước với chu kì khoảng 0,29 giây, tức hơn ba chu kì mỗi giây. Người lớn đi bộ bình thường có chu kì khoảng 1 giây. Chân robot ngắn nên phải bước mau.</p><p>Bài "Đi bộ bằng if/else" sẽ dùng chính ý này theo chiều ngược lại: em ra lệnh cho hai chân đổi vai.</p>',
      tiep: [
        'Đo chu kì của chính em: đếm số bước trong 20 giây.',
        'Đổi tốc độ 0,3 và 0,6. Robot bước mau hơn hay bước dài hơn?',
      ],
    },
    'kiem-tra-dang-di': {
      mon: ['Tin học', 'Toán', 'Khoa học tự nhiên'],
      ten: 'Tiêu chí bằng số và kiểm thử',
      doan: '<p>"Robot đi tốt" là ý kiến, mỗi người nghĩ một khác. "Robot đi được ít nhất 0,8 m trong 5 giây mà không ngã" là <b>tiêu chí</b>: ai đo cũng ra cùng kết luận.</p><p>Một tiêu chí tốt có ba phần: <b>đo cái gì</b>, <b>đo thế nào</b>, <b>bao nhiêu thì đạt</b>.</p><p>Phép đo luôn có sai số nên ta cho một <b>khoảng chấp nhận</b>. Ví dụ xoay 90 độ, sai không quá 10 độ thì đạt:</p><p class="kt-ct">80 &lt; góc xoay &lt; 100</p><p>Khoảng quá hẹp thì robot tốt cũng trượt. Khoảng quá rộng thì robot kém cũng qua.</p>',
      hinh: 'tieuchi',
      thu: 'Đổi khoảng chấp nhận. Bao nhiêu trong 8 lần đo được tính là đạt?',
      hoi: [
        {
          q: 'Câu nào là tiêu chí kiểm tra tốt?',
          ch: ['Robot đi trông tự nhiên', 'Robot xoay 90° ± 10° trong 5 giây', 'Robot đi khá nhanh'],
          d: 1,
          g: 'Có đại lượng, cách đo và khoảng đạt.',
        },
        {
          q: 'Lệnh 0,3 m/s trong 5 giây. Nếu robot đi đúng lệnh thì được bao nhiêu mét?',
          so: 1.5,
          ss: 0.01,
          dv: 'm',
          g: '0,3 × 5 = 1,5 m.',
        },
      ],
      nho: 'mỗi phép thử cần một con số đo và một khoảng đạt.',
      dudoan: { q: 'Lệnh 0,3 m/s trong 5 giây. Em đoán robot đi thật được bao nhiêu mét?', dv: 'm' },
      do: (S, n, X) => X.xMax,
      ket: '<p>Theo lệnh thì được 1,5 m, nhưng robot chỉ đi khoảng 1 m vì mất thời gian tăng tốc và luôn đi chậm hơn lệnh. Nếu đặt tiêu chí 1,5 m, robot nào cũng trượt.</p><p>Nhóm chế tạo robot cũng dùng bảng kiểm như vậy trước khi nạp chương trình vào robot thật.</p>',
      tiep: [
        'Thêm phép thử thứ tư: đi lùi 3 giây.',
        'Chạy lại 3 lần. Kết quả có giống hệt nhau không, và vì sao trong mô phỏng lại như vậy?',
      ],
    },
    'hai-mo-phong': {
      mon: ['Khoa học tự nhiên', 'Tin học'],
      ten: 'Mô hình, điều kiện và so sánh công bằng',
      doan: '<p><b>Mô phỏng</b> là bản tính toán của thế giới thật. Nó luôn đơn giản hơn: ma sát, độ cứng của sàn, độ trễ động cơ đều là số do người nhập vào.</p><p>Robot học đi trong một phần mềm có thể <b>quen</b> với các số đó. Sang phần mềm khác hoặc ra đời thật, các số đổi đi một chút thì robot có thể đi chậm hoặc ngã. Vì vậy nhóm thử ở <b>hai phần mềm</b> trước khi thử robot thật.</p><p>Muốn biết một điều kiện ảnh hưởng ra sao, ta <b>so sánh công bằng</b>: chỉ đổi điều kiện đó, giữ nguyên mọi thứ khác.</p><p>Trong bài này điều kiện được đổi là mặt đường. Trên dốc, một phần trọng lực kéo robot ngược xuống.</p>',
      hinh: 'doc',
      thu: 'Tăng độ dốc và xem phần lực kéo ngược lớn lên.',
      hoi: [
        {
          q: 'Muốn biết ma sát ảnh hưởng thế nào, em nên đổi gì giữa hai lần thử?',
          ch: ['Chỉ đổi mặt sàn', 'Đổi mặt sàn và tốc độ', 'Đổi cả robot'],
          d: 0,
          g: 'Chỉ đổi một yếu tố thì mới biết yếu tố đó gây ra khác biệt.',
        },
        {
          q: 'Robot đi tốt ở phần mềm A nhưng ngã ở phần mềm B. Kết luận nào hợp lí nhất?',
          ch: ['Phần mềm B sai', 'Robot chưa đủ vững khi điều kiện thay đổi', 'Robot hỏng'],
          d: 1,
          g: 'Đời thật cũng khác phần mềm A. Ngã ở B là lời cảnh báo sớm.',
        },
      ],
      nho: 'giữ nguyên lệnh 0,4 m/s, chỉ khác mặt đường.',
      dudoan: { q: 'Trên sàn phẳng robot đi khoảng 0,31 m/s. Em đoán trên dốc còn bao nhiêu?', dv: 'm/s' },
      do: (S, n) => soIn(n).at(-1),
      ket: '<p>Cùng lệnh 0,4 m/s, robot chậm đi hơn một phần ba khi leo dốc 5 độ. Policy này chỉ được học trên sàn phẳng nên không biết cách bù.</p><p>Muốn robot quen nhiều điều kiện, người ta thay đổi ma sát, khối lượng, địa hình trong lúc huấn luyện. Ở THPT em sẽ gặp lại ý này với tên "ngẫu nhiên hóa miền".</p>',
      tiep: [
        'Vào sân chơi, thử sàn trơn và bậc 2,5 cm. Điều kiện nào làm robot ngã?',
        'Liệt kê bốn điều mô phỏng có thể khác đời thật.',
      ],
    },
    'ban-chan': {
      mon: ['Công nghệ', 'Khoa học tự nhiên', 'Toán'],
      ten: 'Quy trình thiết kế kỹ thuật',
      doan: '<p>Kỹ sư không đoán một lần là đúng. Họ đi theo vòng: <b>nêu vấn đề → đề xuất → làm mẫu → thử → sửa</b>, và lặp lại.</p><p>Kiến thức để đề xuất em đã có: robot đổ khi đường trọng lực ra khỏi mép bàn chân.</p><p class="kt-ct">tan(góc đổ) = khoảng cách tới mép / độ cao trọng tâm</p><p>Bàn chân dài hơn thì góc đổ lớn hơn. Nhưng bàn chân dài cũng nặng hơn, vung chậm hơn và dễ vấp. Thiết kế là tìm điểm <b>cân bằng</b> giữa lợi và hại.</p><p>Mỗi lần đo ra một số hơi khác nhau, nên cần đo nhiều lần rồi lấy <b>trung bình</b>.</p>',
      hinh: 'thietke',
      thu: 'Đổi khoảng cách tới mép trước và độ cao trọng tâm. Đổi cái nào lợi hơn?',
      hoi: [
        {
          q: 'Năm lần đo góc đổ: 14, 15, 13, 16, 14 độ. Trung bình là bao nhiêu?',
          so: 14.4,
          ss: 0.05,
          dv: 'độ',
          g: '(14 + 15 + 13 + 16 + 14) / 5 = 72 / 5 = 14,4.',
        },
        {
          q: 'Bàn chân mới đổ ở trung bình 14,9°, bàn chân cũ 14,4°, mỗi lần đo dao động khoảng ±1,5°. Kết luận nào đúng?',
          ch: ['Bàn chân mới tốt hơn hẳn', 'Chưa đủ chắc, cần đo thêm', 'Bàn chân mới tệ hơn'],
          d: 1,
          g: 'Chênh 0,5° nhỏ hơn độ dao động của phép đo.',
        },
      ],
      nho: 'mỗi lần chỉ đổi một yếu tố, đo ít nhất 5 lần.',
      ket: '<p>Bài làm tốt không nhất thiết phải có bàn chân vững hơn. Bài tốt là bài có <b>câu hỏi rõ, so sánh công bằng, đủ số liệu</b> và kết luận đúng với số liệu, kể cả khi ý tưởng không hiệu quả.</p>',
      tiep: ['Vẽ bàn chân của nhóm trên Onshape.', 'Làm áp phích có bốn phần: vấn đề, cách làm, số liệu, kết luận.'],
    },
  });
})();
