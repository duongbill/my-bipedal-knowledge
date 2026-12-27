// Bài lập trình THPT, nhóm bài đầu: phần Kiến thức và Đúc kết.
(() => {
  const { KT, RAD, dongSo, vt, CO } = THPT;

  Object.assign(KT, {
    'vector-chan': {
      mon: ['Toán', 'Vật lí'],
      ten: 'Tọa độ của vector và phép đổi gốc',
      doan: '<p>Muốn nói bàn chân đang ở đâu, ta phải nói <b>so với điểm nào</b>. Chọn gốc O ở trục hông, trục x hướng ra trước, trục z hướng lên. Khi đó gối là đầu mút của một vector dài 188 mm.</p><p>Góc hông q đo từ phương thẳng đứng. Trên robot này, q <b>âm</b> khi đùi đưa ra trước, nên:</p><p class="kt-ct">đùi = (−188·sin q ; −188·cos q)</p><p>Hai quy tắc đủ cho bài này:</p><ul><li><b>Nối tiếp thì cộng.</b> Vị trí cổ chân = vector đùi + vector cẳng chân, cộng từng thành phần.</li><li><b>Cùng hướng thì nhân.</b> Gối duỗi thẳng nên vector cẳng chân = vector đùi × 154/188.</li></ul><p>Đổi gốc từ hông xuống sàn cũng là cộng vector: lấy tọa độ cũ cộng vị trí của hông trong hệ mới.</p>',
      hinh: 'vectochan',
      thu: 'Đổi góc hông, rồi chuyển gốc tọa độ xuống sàn. Số nào đổi, số nào giữ nguyên?',
      hoi: [
        {
          q: 'q = −30°, sin q = −0,5. Thành phần x của vector đùi bằng bao nhiêu mm?',
          so: 94,
          ss: 0.5,
          dv: 'mm',
          g: '−188 × (−0,5) = 94 mm. Dương là ở phía trước hông.',
        },
        {
          q: 'Chuyển gốc tọa độ từ hông xuống sàn. Điều gì không đổi?',
          ch: ['Tọa độ của cổ chân', 'Độ dài và hướng của vector đùi', 'Tọa độ của trục hông'],
          d: 1,
          g: 'Vector đùi là hiệu hai vị trí nên không phụ thuộc gốc.',
        },
      ],
      nho: 'đùi = (−188·sin q ; −188·cos q); đổi gốc thì cộng vị trí của hông.',
      dudoan: { q: 'Em đoán cổ chân cách sàn bao nhiêu mm khi hông ở −30 độ?', dv: 'mm' },
      do: S => vt(S, CO, 1)[1],
      ket: '<p>Ra lệnh −30° nhưng góc hông thật chỉ khoảng −28,8°, vì trọng lực kéo chân xuống. Nếu thay −30 vào công thức, vị trí cổ chân lệch khoảng 7 mm. Vì vậy chương trình dùng góc <b>đo được</b>.</p><p>Phần mềm robot thật cũng giữ nhiều hệ tọa độ cùng lúc: hệ của sàn, của thân và của từng khâu.</p>',
      tiep: [
        'Tính vị trí trung điểm của đùi trong hai hệ tọa độ.',
        'Lấy vị trí cổ chân trừ vị trí gối trong từng hệ. Hai hiệu có bằng nhau không?',
      ],
    },
    'dong-hoc-thuan': {
      mon: ['Toán', 'Vật lí', 'Tin học'],
      ten: 'Từ góc khớp ra vị trí bàn chân',
      doan: '<p><b>Động học thuận</b> trả lời câu hỏi: biết các góc khớp thì bàn chân ở đâu? Chân robot nhìn ngang gồm hai khâu nối tiếp: đùi 188 mm và cẳng chân 154 mm.</p><p>Gọi h là góc hông, k là góc gối. Đùi lệch góc h so với phương thẳng đứng. Gối gập (k âm) đưa cẳng chân ra <b>sau</b>, nên cẳng chân lệch góc h − k.</p><p class="kt-ct">x = −188·sin h − 154·sin(h − k)</p><p class="kt-ct">z = −188·cos h − 154·cos(h − k)</p><p>Bài toán ngược lại, từ vị trí tìm góc, gọi là <b>động học nghịch</b>. Có thể giải bằng lượng giác, hoặc cho máy thử từng góc rồi chọn góc tốt nhất như trong bài này.</p>',
      hinh: 'haikhau',
      thu: 'Giữ gối ở −60 độ, tìm góc hông để cổ chân nằm thẳng dưới trục hông.',
      hoi: [
        {
          q: 'h = −40°, k = −80°. Cẳng chân lệch bao nhiêu độ so với phương thẳng đứng?',
          so: 40,
          ss: 0.1,
          dv: 'độ',
          g: 'h − k = −40 − (−80) = 40°. Dương nên cẳng chân hướng ra sau.',
        },
        {
          q: 'Khi nào cổ chân ở xa trục hông nhất?',
          ch: ['Gối duỗi thẳng, k = 0', 'Gối gập vuông góc', 'Hông nằm ngang'],
          d: 0,
          g: 'Hai khâu thẳng hàng thì khoảng cách là 188 + 154 = 342 mm.',
        },
      ],
      nho: 'cẳng chân lệch góc h − k; cộng vector đùi với vector cẳng chân.',
      dudoan: { q: 'Gối ở −60 độ. Em đoán góc hông nào đưa cổ chân về thẳng dưới trục hông?', dv: 'độ' },
      theo: (S, X) => {
        if (S.t < 0.5 || Math.abs(S.tocDo[0]) > 0.01 || Math.abs(S.tocDo[3]) > 0.01) return;
        const p = vt(S, CO),
          c = (X.tu ??= []);
        if (c.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 12)) c.push(p);
      },
      do: S => S.goc[0] / RAD,
      ket: '<p>Góc cần tìm khoảng −27°, không phải −30°. Đùi dài hơn cẳng chân nên phải nghiêng ít hơn thì hai thành phần x mới bù nhau: 188·sin 27° ≈ 154·sin 33°.</p><p>Công thức lệch với mô phỏng chưa tới 1 mm. Phần lệch đó do trục gối và trục hông của mô hình không nằm thật thẳng hàng.</p>',
      tiep: [
        'Làm lại với gối −90 độ. Góc hông cần là bao nhiêu?',
        'Cho gối chạy từ 0 tới −90 độ, hông từ −60 tới 30 độ và vẽ vùng cổ chân tới được.',
      ],
    },
    'mo-hinh-robot': {
      mon: ['Vật lí', 'Tin học', 'Toán'],
      ten: 'Khối lượng, quán tính và giới hạn khớp',
      doan: '<p>Mô phỏng không nhìn thấy robot. Nó đọc một <b>tệp mô tả</b> bằng văn bản. Đây là dòng viết về khớp hông trái (đã bỏ bớt vài thuộc tính):</p><p class="kt-ct" style="text-align:left">joint name="left_hip_pitch_joint" axis="0 1 0" range="-3.14 2.61" actuatorfrcrange="-17 17"</p><p>Khớp quay quanh trục y, góc từ −3,14 tới 2,61 rad, moment tối đa 17 N·m. Với mỗi bộ phận, tệp còn ghi:</p><ul><li><b>Khối lượng</b> m và vị trí <b>trọng tâm</b>.</li><li><b>Quán tính</b> I: vật khó đổi tốc độ quay tới mức nào. Phần nặng ở xa trục thì I lớn, vì mỗi phần góp m·d².</li></ul><p>Từ các số đó ta dự đoán được động cơ có đủ khỏe hay không. Chân nằm ngang thì moment trọng lực quanh hông lớn nhất:</p><p class="kt-ct">τ = m₁·g·d₁ + m₂·g·d₂ + …</p>',
      hinh: 'nangchan',
      thu: 'Nâng chân tới nằm ngang rồi thêm vật nặng ở bàn chân. Khi nào vượt giới hạn 17 N·m?',
      hoi: [
        {
          q: 'Động cơ 0,325 kg đặt cách trục hông 0,342 m. Khi chân nằm ngang, nó gây moment bao nhiêu? (g = 9,81)',
          so: 1.09,
          ss: 0.02,
          dv: 'N·m',
          g: '0,325 × 9,81 × 0,342 ≈ 1,09 N·m.',
        },
        {
          q: 'Dời động cơ đó lên gần hông, cách trục 0,171 m. Phần m·d² của nó còn bao nhiêu so với ban đầu?',
          ch: ['Một nửa', 'Một phần tư', 'Không đổi'],
          d: 1,
          g: 'd giảm một nửa thì d² còn một phần tư.',
        },
      ],
      nho: 'mỗi bộ phận góp moment m·g·d khi chân nằm ngang.',
      dudoan: { q: 'Giới hạn của động cơ hông là 17 N·m. Em đoán giữ chân nằm ngang cần bao nhiêu?', dv: 'N·m' },
      do: S => Math.abs(S.momen[0]),
      ket: '<p>Tính từ bảng ra 3,45 N·m, mô phỏng đo khoảng 3,44 N·m, bằng một phần năm giới hạn 17 N·m. Phần dư dành cho lúc tăng tốc chân và lúc chân đỡ cả thân.</p><p>Hai động cơ ở cẳng chân cách hông 0,188 m và 0,342 m, riêng chúng gây ra nửa moment này. Đó là lí do nhiều robot chân đặt động cơ gần thân.</p>',
      tiep: [
        'Tính tổng m·d² để ước lượng quán tính của chân quanh trục hông.',
        'Thêm quả tạ 1 kg ở bàn chân (d = 0,37 m) vào bảng. Moment tăng bao nhiêu?',
      ],
    },
    'tha-khop': {
      mon: ['Vật lí', 'Toán'],
      ten: 'Vì sao Kp = Kd = 0 thì khớp không giữ được góc',
      doan: '<p>Gối đang gập, trọng lực của cẳng chân tạo một moment kéo nó về phương thẳng đứng. Muốn khớp đứng yên, động cơ phải tạo moment ngược lại:</p><p class="kt-ct">τ = Kp·(q<sub>đặt</sub> − q) − Kd·q̇</p><ul><li><b>Kp = Kd = 0:</b> τ luôn bằng 0. Chỉ còn trọng lực, cẳng chân rơi rồi đung đưa.</li><li><b>Chỉ có Kd:</b> khi khớp đứng yên thì q̇ = 0 nên τ cũng bằng 0, không có gì giữ. Khớp vẫn trôi, nhưng trôi chậm vì càng nhanh càng bị cản.</li><li><b>Có Kp:</b> lệch càng nhiều thì moment kéo về càng lớn, tới lúc cân bằng với trọng lực.</li></ul><p>Kp phản ứng với <b>vị trí</b>, giống lò xo. Kd phản ứng với <b>tốc độ</b>, giống ống giảm chấn.</p>',
      hinh: 'thakhop',
      thu: 'Bắt đầu với Kp = Kd = 0. Tăng riêng Kd, rồi mới tăng Kp.',
      hoi: [
        {
          q: 'Kp = 0, Kd = 2,3. Lúc khớp đang đứng yên, động cơ tạo moment bao nhiêu?',
          so: 0,
          ss: 0,
          dv: 'N·m',
          g: 'q̇ = 0 và Kp = 0 nên cả hai số hạng đều bằng 0.',
        },
        {
          q: 'Kp = 80 N·m/rad, khớp lệch 0,01 rad và đứng yên. Moment là bao nhiêu?',
          so: 0.8,
          ss: 0.005,
          dv: 'N·m',
          g: '80 × 0,01 = 0,8 N·m.',
        },
      ],
      nho: 'Kp chống lệch vị trí, Kd chỉ chống chuyển động.',
      dudoan: { q: 'Chỉ có Kd = 2,3. Em đoán sau 2 giây gối trôi đi bao nhiêu độ?', dv: 'độ' },
      theo: (S, X) => {
        const kp = S.dich.kp[3],
          kd = S.dich.kd[3],
          q = S.goc[3];
        if (S.trangThai != 'manual') return;
        const c = kp ? '' : !kd ? 'khong' : Math.abs(kd - 2.3) < 0.05 ? 'chiKd' : '';
        if (c != X.che) {
          X.che = c;
          X.qDau = q;
        }
        if (c) X[c] = Math.max(X[c] || 0, Math.abs(q - X.qDau));
      },
      do: (S, n, X) => X.chiKd / RAD,
      ket: '<p>Kp = Kd = 0: cẳng chân rơi qua phương thẳng đứng tới khi chạm giới hạn +14 độ của khớp gối, lệch khoảng 76 độ. Chỉ có Kd: trôi khoảng 31 độ sau 2 giây và vẫn đang trôi. Có Kp = 80: gần như đứng yên.</p><p>Tắt điện robot thật thì cả hai hệ số coi như bằng 0. Đó là lí do robot sụp xuống ngay khi mất nguồn.</p>',
      tiep: [
        'Thử Kp = 80, Kd = 0 rồi đẩy góc đặt đi 20 độ. Khớp có dừng êm không?',
        'Thử Kp = 5. Gối dừng ở góc nào? Kiểm tra bằng phép cân bằng moment.',
      ],
    },
    'con-lac-khop': {
      mon: ['Vật lí', 'Toán', 'Tin học'],
      ten: 'Phương trình chuyển động quay',
      doan: '<p>Định luật II Newton cho chuyển động quay: tổng moment bằng quán tính nhân gia tốc góc. Với cẳng chân quay quanh gối, gọi θ là góc lệch so với phương thẳng đứng, γ là gia tốc góc (đạo hàm bậc hai của θ):</p><p class="kt-ct">I·γ = τ<sub>động cơ</sub> − m·g·d·sin θ</p><ul><li>m = 1,05 kg: cẳng chân cùng bàn chân.</li><li>d = 0,0913 m: từ trục gối tới trọng tâm.</li><li>I = 0,0258 kg·m²: gồm 0,0158 của chân và 0,01 của rotor động cơ. Rotor nhẹ nhưng quay nhanh hơn khớp nhiều lần nên góp phần đáng kể.</li></ul><p>Tắt động cơ thì τ = 0. Khi góc nhỏ, sin θ ≈ θ và phương trình thành:</p><p class="kt-ct">γ = −(m·g·d / I)·θ</p><p>Gia tốc luôn tỉ lệ và ngược dấu với độ lệch. Đây là <b>dao động điều hòa</b> với chu kì:</p><p class="kt-ct">T = 2π·√(I / (m·g·d))</p>',
      hinh: 'lackhop',
      thu: 'Tăng góc thả từ 5 lên 90 độ. Chu kì thay đổi nhiều hay ít?',
      hoi: [
        {
          q: 'Moment trọng lực lớn nhất của cẳng chân, m·g·d, bằng bao nhiêu? (g = 9,81)',
          so: 0.94,
          ss: 0.01,
          dv: 'N·m',
          g: '1,05 × 9,81 × 0,0913 ≈ 0,94 N·m.',
        },
        {
          q: 'Bỏ quên quán tính của rotor (lấy I = 0,0158) thì chu kì tính ra sẽ thế nào?',
          ch: ['Ngắn hơn thực tế', 'Đúng như cũ', 'Dài hơn thực tế'],
          d: 0,
          g: 'I nhỏ thì T nhỏ: 0,81 giây thay vì 1,04 giây.',
        },
      ],
      nho: 'T = 2π√(I / (m·g·d)); từ mốc đầu tới mốc cuối có 5 chu kì.',
      dudoan: { q: 'Em đoán cẳng chân đung đưa một vòng đi và về mất mấy giây?', dv: 'giây' },
      theo: (S, X) => {
        const v = S.tocDo[3];
        if (S.dich.kp[3] == 0 && S.dich.kd[3] == 0) {
          if (X.vCu > 0 && v <= 0) X.doi = (X.doi || 0) + 1;
          X.vCu = v;
        }
      },
      do: (S, n) => dongSo(n).at(-2)?.at(-1),
      ket: '<p>Công thức cho 1,041 giây và số đo chênh không quá 1 %. Phần chênh có hai nguyên nhân: thả từ góc 20 độ nên sin θ không thật bằng θ, và phép đo cách nhau 0,005 giây hoặc hơn.</p><p>Biên độ giảm dần vì khớp có ma sát. Thêm bộ điều khiển PD vào phương trình này, em sẽ được bài dao động tắt dần ở chặng sau.</p>',
      tiep: [
        'Thả gối từ −85 độ. Chu kì dài thêm bao nhiêu?',
        'In góc gối theo thời gian và vẽ đồ thị. Biên độ giảm bao nhiêu phần trăm sau mỗi chu kì?',
      ],
    },
  });
})();
