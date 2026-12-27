// Phần kiến thức đi kèm từng bài lập trình: mỗi bài học theo ba bước Kiến thức -> Lập trình -> Đúc kết. Khung bài ở js/lap-trinh/lap-trinh.js, đề bài ở js/noi-dung/bai-lap-trinh.js.
// Mỗi mục: mon: môn học liên quan | ten: kiến thức chính | doan: lời giảng | hinh: hình tương tác trong HINH | thu: việc cần thử với hình
//  hoi: câu kiểm tra {q, ch: [lựa chọn], d: chỉ số đúng} hoặc {q, so: đáp số, ss: sai số cho phép, dv}, kèm g: giải thích
//  nho: câu nhắc lại hiện trong bước Lập trình | dudoan: {q, dv} | theo(S, X): đo trong lúc chạy | do(S, n, X): số robot đo được khi đạt bài
//  ket: đúc kết | tiep: thí nghiệm nên làm thêm
// Các con số về robot (tốc độ thật, moment, chiều cao, độ lún) đo từ mô phỏng trong web này bằng js/mophong/mo-phong.js.
(() => {
  const vn = (x, n = 2) =>
      (+x)
        .toFixed(n)
        .replace(/(\.\d*?)0+$/, '$1')
        .replace(/\.$/, '')
        .replace('.', ',')
        .replace(/^-/, '−'),
    RAD = Math.PI / 180;
  const soIn = n => (n.in.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  const KT = {
    'buoc-dau-tien': {
      mon: ['Toán'],
      ten: 'Đi càng lâu thì đi càng xa',
      doan: '<p>Robot đi đều. Mỗi giây nó đi được khoảng <b>20 cm</b>.</p><p>Đi 2 giây thì được 20 + 20 = 40 cm. Đi 3 giây thì được 20 × 3 = 60 cm.</p><p class="kt-ct">Đoạn đường = đoạn đi mỗi giây × số giây</p>',
      hinh: 'duong',
      thu: 'Kéo số giây để robot tới vùng xanh.',
      hoi: [
        {
          q: 'Robot đi 4 giây thì được bao xa?',
          ch: ['24 cm', '40 cm', '80 cm'],
          d: 2,
          g: 'Mỗi giây 20 cm, bốn giây là 20 × 4 = 80 cm.',
        },
        {
          q: 'Vùng xanh bắt đầu ở chỗ cách robot 120 cm. Robot cần đi mấy giây?',
          ch: ['3 giây', '6 giây', '12 giây'],
          d: 1,
          g: '120 : 20 = 6 giây.',
        },
      ],
      nho: 'mỗi giây robot đi khoảng 20 cm.',
      dudoan: { q: 'Em đoán robot tới vùng xanh sau mấy giây?', dv: 'giây' },
      do: S => S.t,
      ket: '<p>Em đã dùng phép nhân và phép chia để chọn số giây.</p><p>Robot có thể tới chậm hơn em tính một chút. Lúc mới bước, robot còn đi chậm, giống em bắt đầu chạy.</p>',
      tiep: [
        'Cho robot đi tới rồi đi lùi về chỗ cũ. Hai khối cần số giây thế nào?',
        'Lấy thước đo xem 20 cm dài bằng mấy gang tay của em.',
      ],
    },
    'di-hinh-vuong': {
      mon: ['Toán'],
      ten: 'Góc vuông và hình khép kín',
      doan: '<p>Hình vuông có <b>4 cạnh bằng nhau</b> và <b>4 góc vuông</b>. Một góc vuông là 90 độ.</p><p>Đi hết hình vuông, robot quay mặt về đúng hướng lúc đầu. Nó đã xoay đủ một vòng: 90 × 4 = 360 độ.</p><p>Bốn cạnh giống nhau nên em không cần viết lệnh bốn lần. Em chỉ viết một cạnh rồi bảo robot <b>lặp lại</b>.</p>',
      hinh: 'dagiac',
      thu: 'Đổi góc xoay và số lần lặp. Lúc nào đường đi khép kín?',
      hoi: [
        {
          q: 'Một vòng tròn đầy đủ có bao nhiêu độ?',
          ch: ['90 độ', '180 độ', '360 độ'],
          d: 2,
          g: 'Bốn góc vuông ghép lại thành một vòng: 90 × 4 = 360 độ.',
        },
        {
          q: 'Muốn đi hình tam giác đều, robot lặp 3 lần. Mỗi lần xoay bao nhiêu độ?',
          ch: ['60 độ', '90 độ', '120 độ'],
          d: 2,
          g: '360 : 3 = 120 độ. Em thử lại trên hình xem.',
        },
      ],
      nho: 'xoay đủ 360 độ thì đường đi khép kín, mỗi góc vuông là 90 độ.',
      dudoan: { q: 'Mỗi cạnh đi 3 giây. Em đoán robot đi tất cả bao nhiêu mét?', dv: 'm' },
      do: S => S.quangDuong,
      ket: '<p>Số lần lặp nhân với góc xoay bằng 360 thì robot về đúng hướng cũ. Quy tắc này đúng với mọi hình có các cạnh bằng nhau và các góc bằng nhau.</p><p>Số mét robot đo được nhiều hơn hẳn bốn cạnh cộng lại, vì lúc xoay ở mỗi góc robot vẫn phải bước.</p><p>Em nhìn kĩ sẽ thấy robot chưa quay về đúng hẳn hướng cũ. Mỗi lần xoay, nó thiếu khoảng 8 độ. Robot không làm chính xác được như hình vẽ.</p>',
      tiep: [
        'Sửa chương trình để robot đi hình tam giác đều.',
        'Hình lục giác đều có 6 cạnh. Mỗi góc xoay bao nhiêu độ?',
      ],
    },
    'gap-tuong': {
      mon: ['Tin học', 'Toán'],
      ten: 'Nếu … thì … còn không …',
      doan: '<p>Hằng ngày em vẫn chọn theo điều kiện: <b>nếu</b> trời mưa <b>thì</b> mang ô, <b>còn không</b> thì đội mũ.</p><p>Robot cũng vậy. Nó đo khoảng cách tới tường rồi so với một số em chọn, ví dụ 0,8 m (80 cm).</p><ul><li>Gần hơn 80 cm: câu "gần tường" là <b>đúng</b>, robot rẽ.</li><li>Xa hơn 80 cm: câu đó <b>sai</b>, robot đi tiếp.</li></ul>',
      hinh: 'neuthi',
      thu: 'Kéo robot lại gần tường. Khi nào robot đổi ý?',
      hoi: [
        {
          q: 'Tường cách 50 cm, em chọn mốc 80 cm. Robot làm gì?',
          ch: ['Rẽ', 'Đi tiếp', 'Đứng yên'],
          d: 0,
          g: '50 bé hơn 80 nên điều kiện đúng, robot rẽ.',
        },
        {
          q: 'Vì sao phải lặp lại việc kiểm tra nhiều lần?',
          ch: ['Cho chương trình dài hơn', 'Vì robot đi thì khoảng cách thay đổi', 'Vì robot hay quên'],
          d: 1,
          g: 'Đi một bước là khoảng cách đã khác, nên phải đo lại.',
        },
      ],
      nho: 'so khoảng cách với một mốc, đúng thì rẽ, sai thì đi tiếp.',
      dudoan: { q: 'Em đoán robot phải rẽ mấy lần mới tới vùng xanh?', dv: 'lần' },
      do: (S, n, X) => Math.round(Math.abs(X.xoayDau) / (Math.PI / 2)),
      ket: '<p>Robot không "biết" đường. Nó chỉ đo, so sánh rồi chọn một trong hai việc. Lặp lại nhiều lần thì robot tự tìm được đường.</p>',
      tiep: [
        'Đổi mốc 80 cm thành 50 cm rồi 150 cm. Robot rẽ sớm hay muộn hơn?',
        'Kể ba câu "nếu … thì …" em gặp ở nhà.',
      ],
    },

    'doc-goc-khop': {
      mon: ['Toán', 'Công nghệ'],
      ten: 'Số đo góc: độ và radian',
      doan: '<p>Mỗi khớp của robot là một chỗ quay, nên vị trí của nó được đo bằng <b>góc</b>. Bộ mã hóa (encoder) trong động cơ đếm xem trục đã quay bao nhiêu.</p><p>Em quen đo góc bằng độ. Robot dùng <b>radian</b>: lấy độ dài cung tròn chia cho bán kính. Cả vòng tròn có chu vi 2πr, nên:</p><p class="kt-ct">360° = 2π rad, vậy 1 rad ≈ 57,3°</p><p class="kt-ct">số radian = số độ × π / 180</p><p>Góc còn có <b>dấu</b> để chỉ chiều quay. Ở gối robot, góc âm nghĩa là gập lại.</p>',
      hinh: 'goc',
      thu: 'Kéo để gập gối. So số đo độ với radian, và xem cổ chân đi được cung dài bao nhiêu.',
      hoi: [
        {
          q: '180° bằng bao nhiêu radian? (lấy 2 chữ số sau dấu phẩy)',
          so: 3.14,
          ss: 0.02,
          dv: 'rad',
          g: '180 × π / 180 = π ≈ 3,14.',
        },
        {
          q: 'Robot trả về −0,5 rad. Đổi ra khoảng bao nhiêu độ?',
          ch: ['−0,5°', '−29°', '−50°', '−90°'],
          d: 1,
          g: '−0,5 × 57,3 ≈ −28,6°. Đây chính là góc gối khi robot đứng.',
        },
      ],
      nho: 'math.degrees đổi radian sang độ: nhân với 180/π.',
      dudoan: { q: 'Ra lệnh gập gối 60°. Em đoán góc robot đo được lệch mấy độ so với 60°?', dv: 'độ' },
      do: (S, n) => {
        const a = soIn(n).filter(x => x > -68 && x < -52);
        return a.length ? Math.abs(-60 - a.at(-1)) : null;
      },
      ket: '<p>Góc đo được không đúng bằng góc ra lệnh. Sức nặng của robot ép khớp lún thêm một chút, và động cơ chỉ kéo lại khi đã có sai lệch.</p><p>Vì vậy robot luôn phải <b>đo</b>, không được tin rằng lệnh đã làm xong đúng như ý.</p>',
      tiep: [
        'In thêm góc hông và cổ chân. Ba góc cộng lại có gì đặc biệt?',
        'Đọc góc ngay sau khi ra lệnh, không chờ 1 giây. Vì sao số khác đi?',
      ],
    },
    'ngoi-xuom': {
      mon: ['Toán', 'Khoa học tự nhiên'],
      ten: 'Hình học của cái chân và trọng tâm',
      doan: '<p>Nhìn từ bên cạnh, chân robot là hai đoạn thẳng: từ hông tới gối dài 188 mm, từ gối tới cổ chân dài 154 mm.</p><p>Gối gập góc <i>a</i>. Nếu hông và cổ chân mỗi khớp gập <i>a</i>/2 thì ba góc bù trừ nhau: <i>a</i>/2 + <i>a</i>/2 − <i>a</i> = 0. Thân vẫn thẳng đứng và bàn chân vẫn song song với sàn.</p><p>Hông cao hơn cổ chân một đoạn:</p><p class="kt-ct">h = (188 + 154) × cos(a/2) mm</p><p>Gập càng sâu, cos(<i>a</i>/2) càng nhỏ, thân càng thấp. <b>Trọng tâm</b>, điểm đặt của trọng lực, cũng hạ theo. Trọng tâm thấp thì khó đổ hơn.</p>',
      hinh: 'ngoixuom',
      thu: 'Gập gối từ 0° tới 90° và theo dõi chiều cao h.',
      hoi: [
        {
          q: 'Gối gập 80°. Để bàn chân phẳng, cổ chân gập bao nhiêu độ?',
          so: 40,
          ss: 0.5,
          dv: 'độ',
          g: 'Bằng nửa góc gối: 80 / 2 = 40°.',
        },
        {
          q: 'cos 40° ≈ 0,77. Khi gối gập 80°, h bằng khoảng bao nhiêu mm?',
          so: 263,
          ss: 5,
          dv: 'mm',
          g: '342 × 0,77 ≈ 263 mm.',
        },
        {
          q: 'Vì sao đi từng nấc nhỏ thì robot ít ngã hơn?',
          ch: ['Động cơ khỏe hơn', 'Thân không bị tăng tốc đột ngột', 'Robot nhẹ đi'],
          d: 1,
          g: 'Đổi góc quá nhanh làm thân bị giật, quán tính của thân có thể kéo robot đổ.',
        },
      ],
      nho: 'hông và cổ chân mỗi khớp gập một nửa góc gối.',
      dudoan: { q: 'Lúc đứng, gối gập khoảng 29°. Gập tới 80° thì em đoán thân hạ thấp mấy cm?', dv: 'cm' },
      do: (S, n, X) => (0.356 - X.zMin) * 100,
      ket: '<p>Tính bằng công thức: 342 × (cos 14,5° − cos 40°) ≈ 69 mm. Trong mô phỏng, robot gập 80° hạ được khoảng 72 mm. Hai số lệch nhau vì khớp còn lún thêm dưới sức nặng.</p><p>Nếu em gập sâu hoặc nông hơn 80° thì số của em sẽ khác.</p>',
      tiep: [
        'Tính xem gập bao nhiêu độ thì thân hạ đúng 5 cm, rồi kiểm tra bằng robot.',
        'Chỉ gập gối mà không gập hông và cổ chân. Đoán xem robot đổ về phía nào.',
      ],
    },
    'cam-bien-nghieng': {
      mon: ['Khoa học tự nhiên', 'Toán', 'Tin học'],
      ten: 'Cảm biến nghiêng và ngưỡng',
      doan: '<p>Tai trong của em giúp em biết mình đang nghiêng. Robot dùng <b>IMU</b>, gồm hai loại cảm biến:</p><ul><li>Cảm biến gia tốc: khi đứng yên, nó cho biết hướng của trọng lực, tức là đâu là phía dưới.</li><li>Con quay hồi chuyển: đo tốc độ quay của thân.</li></ul><p>Ghép hai số đo lại thì ra góc nghiêng. Robot không đo liên tục mà đo <b>từng lúc cách đều nhau</b>. Khoảng cách giữa hai lần đo càng dài, robot càng phát hiện muộn.</p><p>So với một <b>ngưỡng</b>: góc &gt; 3° thì báo động. Ngưỡng quá nhỏ thì báo nhầm vì robot luôn rung nhẹ. Ngưỡng quá lớn thì báo muộn.</p>',
      hinh: 'laymau',
      thu: 'Đổi thời gian giữa hai lần đo và ngưỡng. Báo động trễ bao lâu sau cú đẩy?',
      hoi: [
        { q: 'Đo mỗi 0,05 giây thì một giây đo được mấy lần?', so: 20, ss: 0, dv: 'lần', g: '1 / 0,05 = 20 lần.' },
        {
          q: 'Lúc đứng yên thân rung khoảng ±0,5°. Ngưỡng nào hay báo nhầm nhất?',
          ch: ['0,3°', '3°', '10°'],
          d: 0,
          g: 'Ngưỡng 0,3° nhỏ hơn cả độ rung bình thường nên báo liên tục.',
        },
      ],
      nho: 'đo thường xuyên, rồi so góc nghiêng với ngưỡng 3°.',
      dudoan: { q: 'Em đoán bao nhiêu giây sau cú đẩy thì robot báo động?', dv: 'giây' },
      do: (S, n, X) => (X.sk ? S.t - X.tsk : null),
      ket: '<p>Báo động đến trễ vì hai lí do: thân cần thời gian để nghiêng tới 3°, và chương trình cần chờ tới lần đo kế tiếp.</p><p>Trong mô phỏng, cú đẩy này làm robot chúi nhiều nhất khoảng 11° sau 0,6 giây. Báo càng sớm thì robot càng có thời gian phản ứng.</p>',
      tiep: [
        'Đổi thời gian chờ thành 0,5 giây rồi so độ trễ.',
        'Đặt ngưỡng 8°. Robot còn đủ thời gian để tự cứu mình không?',
      ],
    },
    'tay-cam': {
      mon: ['Toán', 'Khoa học tự nhiên', 'Tin học'],
      ten: 'Tỉ lệ thuận và cộng hai chuyển động',
      doan: '<p>Cần trên tay cầm gửi về một số từ −1 đến 1. Đẩy nửa cần thì được 0,5. Chương trình đổi số đó sang tốc độ bằng quan hệ <b>tỉ lệ thuận</b>:</p><p class="kt-ct">tốc độ tiến = 0,5 m/s × vị trí cần</p><p>Đẩy cần về 0 thì robot dừng, đẩy hết cần thì robot đi nhanh nhất. Dấu âm là đi lùi.</p><p>Vừa tiến vừa sang ngang thì robot đi <b>chéo</b>. Hai tốc độ vuông góc với nhau nên tốc độ chung tính theo định lí Pythagoras:</p><p class="kt-ct">v = √(v<sub>tiến</sub>² + v<sub>ngang</sub>²)</p>',
      hinh: 'taycam',
      thu: 'Kéo hai cần để robot đi chéo sang trái. Đọc tốc độ chung.',
      hoi: [
        {
          q: 'Đẩy cần tiến ở mức 0,6. Tốc độ lệnh là bao nhiêu m/s?',
          so: 0.3,
          ss: 0.005,
          dv: 'm/s',
          g: '0,5 × 0,6 = 0,3 m/s.',
        },
        {
          q: 'Tiến 0,4 m/s và sang ngang 0,3 m/s cùng lúc. Tốc độ chung là bao nhiêu?',
          so: 0.5,
          ss: 0.005,
          dv: 'm/s',
          g: '√(0,16 + 0,09) = √0,25 = 0,5 m/s.',
        },
      ],
      nho: 'robot chỉ làm theo số mới nhất, nên phải đọc cần và gửi tốc độ liên tục.',
      dudoan: {
        q: 'Đích cách robot 4,4 m, nhưng em phải vòng qua hai khối. Em đoán lái hết bao nhiêu giây?',
        dv: 'giây',
      },
      do: S => S.t,
      ket: '<p>Chương trình của em là một <b>vòng lặp truyền tín hiệu</b>: đọc cần, đổi thành tốc độ, gửi cho robot, chờ một chút, làm lại. Xe điều khiển và máy bay không người lái cũng chạy theo cách này.</p><p>Lấy quãng đường chia cho thời gian em vừa lái để ra tốc độ trung bình. Nó nhỏ hơn 0,5 m/s vì có lúc em dừng hoặc rẽ.</p>',
      tiep: [
        'Nhân tốc độ tiến với 0,5 trước khi gửi. Lái dễ hơn hay khó hơn?',
        'Đổi thời gian chờ thành 1 giây. Vì sao robot khó lái hẳn?',
      ],
    },
    'tranh-vat-can': {
      mon: ['Khoa học tự nhiên', 'Toán', 'Tin học'],
      ten: 'Quãng đường phản ứng',
      doan: '<p>Người lái xe thấy vật cản rồi mới đạp phanh. Trong lúc phản ứng, xe vẫn chạy. Robot cũng vậy: giữa hai lần đo khoảng cách, nó vẫn đi tiếp.</p><p class="kt-ct">quãng đường phản ứng = tốc độ × thời gian giữa hai lần đo</p><p>Ngưỡng rẽ phải lớn hơn quãng đường phản ứng cộng với phần thân và chân nhô ra phía trước. Nếu không, robot đụng tường trước khi kịp rẽ.</p><p>Bài này ghép ba ý trong Tin học: <b>lặp</b> để đo liên tục, <b>điều kiện</b> để chọn, <b>cảm biến</b> để có số liệu.</p>',
      hinh: 'phanung',
      thu: 'Tăng tốc độ và thời gian giữa hai lần đo. Khi nào robot đụng tường?',
      hoi: [
        {
          q: 'Robot đi 0,3 m/s, đo mỗi 0,1 giây. Giữa hai lần đo nó đi được mấy cm?',
          so: 3,
          ss: 0.05,
          dv: 'cm',
          g: '0,3 × 0,1 = 0,03 m = 3 cm.',
        },
        {
          q: 'Vẫn tốc độ đó nhưng đo mỗi 2 giây. Ngưỡng nào chắc chắn không đủ?',
          ch: ['0,5 m', '0,9 m', '1,2 m'],
          d: 0,
          g: 'Quãng đường phản ứng đã là 0,3 × 2 = 0,6 m, lớn hơn 0,5 m.',
        },
      ],
      nho: 'đo thường xuyên (0,1 giây) và đặt ngưỡng dư ra so với quãng đường phản ứng.',
      dudoan: { q: 'Em đoán lúc gần nhất, robot cách tường bao nhiêu mét?', dv: 'm' },
      theo: (S, X) => {
        X.gan = Math.min(X.gan ?? 9, S.khoangCach());
      },
      do: (S, n, X) => X.gan,
      ket: '<p>Khoảng cách gần nhất có thể nhỏ hơn ngưỡng em đặt. Robot còn đi thêm trong lúc phản ứng và lúc giảm tốc, và khi xoay, góc nhìn tới tường cũng thay đổi.</p><p>Xe tự lái tính đúng bài toán này, chỉ khác là tốc độ lớn hơn nhiều.</p>',
      tiep: [
        'Giảm ngưỡng dần: 0,9; 0,7; 0,5. Tới đâu thì robot đụng tường?',
        'Cho robot rẽ về phía trống hơn: so khoảng cách bên trái và bên phải.',
      ],
    },
    'di-if-else': {
      mon: ['Khoa học tự nhiên', 'Toán', 'Tin học'],
      ten: 'Chu kì bước và chân trụ',
      doan: '<p>Đi bộ là chuyển động <b>lặp lại đều đặn</b>. Thời gian để lặp lại một lần gọi là <b>chu kì</b>. Một chu kì gồm hai bước: chân trái nhấc, rồi chân phải nhấc.</p><p>Ở mỗi lúc có một chân <b>trụ</b> đỡ cả người và một chân <b>vung</b>. Trọng tâm phải ở gần chân trụ. Nếu một chân nhấc mãi, trọng tâm lệch hẳn khỏi chỗ đỡ và robot đổ.</p><p>Chương trình chia mỗi bước thành 9 nhịp, mỗi nhịp 0,02 giây. Số <b>pha</b> cho biết đã qua bao nhiêu phần của bước:</p><p class="kt-ct">pha = số nhịp đã qua / 9</p>',
      hinh: 'chuki',
      thu: 'Kéo thanh thời gian và xem lúc nào hai chân đổi vai.',
      hoi: [
        {
          q: 'Một bước có 9 nhịp, mỗi nhịp 0,02 giây. Một bước dài bao nhiêu giây?',
          so: 0.18,
          ss: 0.001,
          dv: 'giây',
          g: '9 × 0,02 = 0,18 giây.',
        },
        {
          q: 'Vậy một chu kì (hai bước) dài bao nhiêu giây?',
          so: 0.36,
          ss: 0.001,
          dv: 'giây',
          g: '0,18 × 2 = 0,36 giây.',
        },
        {
          q: 'Chân đang nhấc là "trai". Hết bước thì biến chan phải đổi thành gì?',
          ch: ['"trai"', '"phai"', '0'],
          d: 1,
          g: 'Hai chân đổi vai: đang trái thì sang phải, đang phải thì sang trái.',
        },
      ],
      nho: 'hết một bước (9 nhịp) thì chân trụ và chân vung đổi vai.',
      dudoan: { q: 'Em đoán robot cần mấy bước để đi 1,5 m?', dv: 'bước' },
      theo: (S, X) => {
        const d = S.goc[3] - S.goc[8],
          b = d < -0.25 ? -1 : d > 0.25 ? 1 : 0;
        if (b && b != X.chanN) {
          X.chanN = b;
          X.soBuoc = (X.soBuoc || 0) + 1;
        }
      },
      do: (S, n, X) => X.soBuoc,
      ket: '<p>Chia 1,5 m cho số bước để ra <b>độ dài trung bình một bước</b>. Nhân độ dài bước với số bước mỗi giây thì ra tốc độ. Muốn đi nhanh hơn, có thể bước dài hơn hoặc bước mau hơn.</p><p>Robot đi được mà không cần AI. Nhưng luật này do người viết ra cho sàn phẳng, gặp dốc hay gờ thì dễ ngã.</p>',
      tiep: [
        'Đổi SAI từ 0.30 thành 0.20 rồi tính lại độ dài bước.',
        'Đổi 9 nhịp thành 12 nhịp ở cả hai chỗ. Robot còn đứng vững không?',
      ],
    },

    'kp-kd': {
      mon: ['Vật lí', 'Toán'],
      ten: 'Cân bằng moment và sai số tĩnh',
      doan: '<p>Khi robot đứng chùng gối, trọng lực gây ra một <b>moment</b> làm gối gập thêm. Động cơ phải sinh moment ngược lại đúng bằng nó thì khớp mới đứng yên.</p><p>Bộ điều khiển PD hoạt động như một lò xo xoắn có giảm chấn:</p><p class="kt-ct">τ = Kp·(q<sub>đặt</sub> − q) − Kd·q̇</p><p>Lúc đứng yên q̇ = 0, nên muốn có moment thì <b>phải có sai lệch</b>:</p><p class="kt-ct">sai lệch = τ / Kp (rad)</p><p>Kp giống độ cứng của lò xo trong định luật Hooke: lò xo càng cứng thì cùng một tải càng ít biến dạng. Kd không ảnh hưởng tới sai số này, nó chỉ dập dao động.</p>',
      hinh: 'saiso',
      thu: 'Đổi Kp và moment tải. Đường cong có dạng gì?',
      hoi: [
        {
          q: 'Gối chùng 50° chịu khoảng 1,8 N·m, Kp = 80 N·m/rad. Sai lệch bằng bao nhiêu độ?',
          so: 1.29,
          ss: 0.05,
          dv: 'độ',
          g: '1,8 / 80 = 0,0225 rad; nhân 57,3 được 1,29°.',
        },
        {
          q: 'Tăng Kp thật lớn để sai lệch gần 0. Điều gì dễ xảy ra?',
          ch: ['Khớp yếu đi', 'Khớp rung và va đập mạnh', 'Không có gì khác'],
          d: 1,
          g: 'Hệ rất cứng mà đo và điều khiển luôn có trễ thì dễ dao động.',
        },
      ],
      nho: 'khi đứng yên, sai lệch = moment tải / Kp.',
      dudoan: { q: 'Kp giảm từ 80 xuống 40. Em đoán sai lệch tăng lên mấy lần?', dv: 'lần' },
      do: (S, n) => {
        const a = soIn(n).slice(-3).map(Math.abs);
        return a[1] ? a[2] / a[1] : null;
      },
      ket: '<p>Mô phỏng cho kết quả với gối chùng 50°: Kp = 150 lệch 0,69°; Kp = 80 lệch 1,29°; Kp = 40 lệch 2,73°. Lấy 1,80 / 80 rồi đổi sang độ được đúng 1,29°.</p><p>Tỉ số khi giảm Kp một nửa lớn hơn 2 một chút. Khớp lún sâu hơn nên cánh tay đòn dài ra, moment tải cũng tăng theo (từ 1,80 lên 1,91 N·m).</p>',
      tiep: [
        'Vẽ đồ thị sai lệch theo 1/Kp. Các điểm có thẳng hàng không?',
        'Cộng thêm moment bù trọng lực bằng tham số torque để triệt sai số mà không tăng Kp.',
      ],
    },
    'may-trang-thai': {
      mon: ['Vật lí', 'Tin học'],
      ten: 'Điều kiện cân bằng và góc đổ',
      doan: '<p>Vật còn đứng khi đường thẳng đứng qua <b>trọng tâm</b> đi qua <b>mặt chân đế</b>. Nghiêng tới lúc đường đó ra khỏi mép chân đế, trọng lực không kéo vật về nữa mà làm nó đổ nhanh hơn.</p><p>Robot đứng: trọng tâm cao khoảng 0,295 m, mép ngoài bàn chân cách trục giữa khoảng 0,15 m. Góc đổ sang bên:</p><p class="kt-ct">tan α = 0,15 / 0,295 → α ≈ 27°</p><p>Phải ngắt động cơ <b>trước</b> góc này. Nếu động cơ còn chạy khi thân đã đổ, chân sẽ quẫy và tự làm hỏng mình.</p><p>Trong Tin học, cách tổ chức này gọi là <b>máy trạng thái</b>: robot luôn ở đúng một trạng thái và chỉ chuyển theo các đường đã định.</p>',
      hinh: 'gocdo',
      thu: 'Nghiêng robot và đổi độ cao trọng tâm. Khi nào đường trọng lực ra khỏi chân đế?',
      hoi: [
        {
          q: 'Trọng tâm hạ xuống 0,24 m, chân đế giữ nguyên. Góc đổ sẽ thế nào?',
          ch: ['Nhỏ hơn 27°', 'Vẫn 27°', 'Lớn hơn 27°'],
          d: 2,
          g: 'arctan(0,15 / 0,24) ≈ 32°. Hạ thấp trọng tâm thì khó đổ hơn.',
        },
        {
          q: 'Robot đang ở walk. Muốn về idle phải qua trạng thái nào?',
          ch: ['zero', 'stand', 'Đi thẳng được'],
          d: 1,
          g: 'Đường hợp lệ là walk → stand → idle.',
        },
      ],
      nho: 'góc đổ khoảng 27° nên ngắt ở 25°; từ walk phải qua stand rồi mới về idle.',
      dudoan: { q: 'Em đoán từ lúc bị đẩy tới lúc ngắt động cơ mất bao nhiêu giây?', dv: 'giây' },
      theo: (S, X) => {
        if (X.sk && S.trangThai == 'idle') X.tat ??= S.t;
      },
      do: (S, n, X) => (X.tat ? X.tat - X.tsk : null),
      ket: '<p>Thời gian từ cú đẩy tới lúc đổ rất ngắn, người đứng cạnh khó bấm nút kịp. Vì thế phần an toàn phải do chương trình tự làm, và phải chạy liên tục.</p><p>27° là góc tính cho robot đứng yên. Khi đang bước hoặc đang có vận tốc nghiêng, robot có thể đổ ở góc nhỏ hơn.</p>',
      tiep: [
        'Đổi ngưỡng thành 15° và 40°. Cái nào an toàn hơn, cái nào hay ngắt nhầm?',
        'Thêm điều kiện theo tốc độ nghiêng, lấy từ gyro, để phát hiện sớm hơn.',
      ],
    },
    'giu-thang-bang': {
      mon: ['Vật lí', 'Toán'],
      ten: 'Con lắc ngược và phản hồi',
      doan: '<p>Robot đứng một chân giống cây gậy dựng trên bàn tay: một <b>con lắc ngược</b>. Lệch càng nhiều thì trọng lực kéo lệch càng mạnh. Với góc nhỏ:</p><p class="kt-ct">θ̈ = (g / l)·θ</p><p>Nghiệm tăng theo hàm mũ. Với l ≈ 0,3 m, độ lệch tăng gấp đôi sau mỗi 0,12 giây. Không có gì sửa thì chắc chắn ngã.</p><p>Muốn đứng được phải có <b>phản hồi</b>: đo góc nghiêng rồi tạo tác động ngược chiều, tỉ lệ với góc đó.</p><p class="kt-ct">θ̈ = (g / l)·(1 − k)·θ − c·θ̇</p><p>k &gt; 1 thì dấu đảo lại, trọng lực thua và robot trở về thẳng đứng. k quá nhỏ thì vẫn ngã.</p>',
      hinh: 'conlac',
      thu: 'Tăng k từ 0 và xem góc nghiêng theo thời gian. Đây là mô hình đơn giản, k không phải là GIU_NGANG.',
      hoi: [
        {
          q: 'k = 0,8. Con lắc sẽ thế nào?',
          ch: ['Về thẳng đứng', 'Vẫn ngã, nhưng chậm hơn', 'Đứng yên ở góc cũ'],
          d: 1,
          g: '1 − k = 0,2 vẫn dương nên góc vẫn tăng, chỉ chậm hơn.',
        },
        {
          q: 'Vì sao dáng đi theo kịch bản cố định bị ngã dù kịch bản đúng?',
          ch: ['Động cơ yếu', 'Sai lệch nhỏ tự lớn lên mà không ai sửa', 'Sàn không phẳng'],
          d: 1,
          g: 'Hệ không ổn định khuếch đại mọi sai lệch nhỏ.',
        },
      ],
      nho: 'hệ số phản hồi phải đủ lớn để thắng trọng lực, nhưng quá lớn thì robot lắc mạnh.',
      dudoan: { q: 'Em đoán GIU_NGANG cần khoảng bao nhiêu?', dv: '' },
      do: (S, n, X) => +(X.ma.match(/^GIU_NGANG\s*=\s*([\d.]+)/m) || [])[1] || null,
      ket: '<p>Cùng một kịch bản bước, chỉ thêm hai phép nhân lấy từ IMU là robot đi được lâu. Phản hồi quan trọng hơn kịch bản.</p><p>Em vừa tìm hai hệ số bằng cách thử. Học tăng cường cũng thử rồi giữ cái tốt, nhưng cho hàng trăm nghìn tham số cùng lúc.</p>',
      tiep: [
        'Lập bảng: GIU_NGANG 0,2 / 0,4 / 0,6 / 0,8 đi được mấy giây.',
        'Thêm thành phần theo tốc độ nghiêng (gyro), giống Kd trong bộ PD.',
      ],
    },
    'bam-huong': {
      mon: ['Vật lí', 'Toán'],
      ten: 'Điều khiển vòng kín',
      doan: '<p><b>Vòng hở</b>: ra lệnh rồi không kiểm tra. Sai lệch nhỏ ở mỗi bước cộng dồn mãi.</p><p><b>Vòng kín</b>: đo sai lệch rồi đưa ngược lại vào lệnh. Bộ điều khiển đơn giản nhất là <b>tỉ lệ</b>: lệch nhiều thì sửa mạnh, lệch ít thì sửa nhẹ.</p><p>Robot đi với tốc độ v, hướng lệch yaw nhỏ, thì độ lệch ngang y thay đổi theo:</p><p class="kt-ct">ẏ ≈ v·yaw &nbsp;&nbsp;&nbsp; ẏaw = −K·yaw − K₂·y</p><p>Ghép lại được phương trình dao động tắt dần. Không vọt lố khi:</p><p class="kt-ct">K² ≥ 4·K₂·v</p><p>Với v = 0,3 m/s, K = 2, K₂ = 3: 4 ≥ 3,6, vừa đủ.</p>',
      hinh: 'bamhuong',
      thu: 'Đặt K = 0 và K₂ = 3 để thấy robot lượn sóng. Sau đó tăng K.',
      hoi: [
        {
          q: 'K = 2, K₂ = 10, v = 0,3 m/s. Robot sẽ thế nào?',
          ch: ['Về đường thẳng êm', 'Lượn qua lại rồi mới về', 'Không sửa hướng'],
          d: 1,
          g: 'K² = 4 nhỏ hơn 4·10·0,3 = 12 nên có dao động.',
        },
        {
          q: 'Chỉ dùng K, bỏ K₂. Điều gì còn sót?',
          ch: ['Hướng vẫn lệch', 'Hướng đúng nhưng đã lệch ngang thì không quay lại đường', 'Không sót gì'],
          d: 1,
          g: 'K chỉ sửa hướng. Phần lệch ngang đã có không được đo nên không được sửa.',
        },
      ],
      nho: 'wz = −K·yaw − K₂·y, chọn K² ≥ 4·K₂·v để không lượn sóng.',
      dudoan: { q: 'Có phản hồi, em đoán robot lệch ngang nhiều nhất bao nhiêu cm trên 3 m?', dv: 'cm' },
      theo: (S, X) => {
        X.yL = Math.max(X.yL || 0, Math.abs(S.viTri[1]));
      },
      do: (S, n, X) => X.yL * 100,
      ket: '<p>Khi không sửa hướng, robot trong mô phỏng lệch 9 cm tới 22 cm chỉ sau khoảng 2 m tới 3 m, tùy tốc độ. Vòng kín giữ được đường đi dù em không biết nguyên nhân gây lệch.</p><p>Trên robot thật, góc yaw tính từ IMU trôi dần theo thời gian, nên đi lâu cần thêm mốc bên ngoài như camera.</p>',
      tiep: ['Thử K₂ = 10 và so đường đi với hình tương tác.', 'Cho robot đi theo đường xiên 30° thay vì đường thẳng.'],
    },
    'sai-so-toc-do': {
      mon: ['Vật lí', 'Toán'],
      ten: 'Tốc độ trung bình và sai số',
      doan: '<p>Tốc độ thật không đo trực tiếp được bằng một lần đọc: khi bước, thân robot nhanh chậm liên tục. Ta đo <b>tốc độ trung bình</b> trên một khoảng thời gian đủ dài:</p><p class="kt-ct">v<sub>tb</sub> = Δx / Δt</p><p>Lúc đầu robot còn đang tăng tốc. Nếu tính cả đoạn này thì kết quả bị kéo thấp xuống. Vì vậy phải chờ cho chuyển động <b>ổn định</b> rồi mới bắt đầu đo.</p><p>So với giá trị mong muốn bằng <b>sai số tương đối</b>:</p><p class="kt-ct">δ = (v<sub>đo</sub> − v<sub>lệnh</sub>) / v<sub>lệnh</sub> × 100 %</p><p>Dấu âm nghĩa là robot chậm hơn lệnh. Sai lệch luôn về một phía là <b>sai số hệ thống</b>, lặp lại nhiều lần rồi lấy trung bình cũng không mất.</p>',
      hinh: 'dotocdo',
      thu: 'Dời lúc bắt đầu đo. Đo từ giây 0 và đo từ giây 3 khác nhau thế nào?',
      hoi: [
        {
          q: 'Lệnh 0,4 m/s. Trong 4 giây robot đi 1,26 m. Tốc độ trung bình là bao nhiêu?',
          so: 0.315,
          ss: 0.006,
          dv: 'm/s',
          g: '1,26 / 4 = 0,315 m/s.',
        },
        {
          q: 'Sai số tương đối khi đó là bao nhiêu phần trăm? (nhớ dấu)',
          so: -21.25,
          ss: 1.3,
          dv: '%',
          g: '(0,315 − 0,4) / 0,4 × 100 ≈ −21 %.',
        },
      ],
      nho: 'chờ ổn định, đo Δx trong Δt, rồi tính sai số tương đối có dấu.',
      dudoan: { q: 'Ở lệnh 0,6 m/s, em đoán tốc độ thật là bao nhiêu?', dv: 'm/s' },
      do: (S, n) => {
        const d = n.in
          .trim()
          .split('\n')
          .map(l => (l.match(/-?\d+(?:\.\d+)?/g) || []).map(Number))
          .filter(a => a.length >= 3);
        return d.at(-1)?.[1] ?? null;
      },
      ket: '<p>Trong mô phỏng, robot luôn chậm hơn lệnh khoảng 0,1 m/s. Vì phần hụt gần như không đổi, sai số <b>tương đối</b> lớn nhất ở lệnh nhỏ: gần 50 % ở 0,2 m/s nhưng chỉ khoảng 17 % ở 0,6 m/s.</p><p>Cùng một phép đo, sai số tuyệt đối và sai số tương đối kể hai câu chuyện khác nhau. Báo cáo nên ghi cả hai.</p>',
      tiep: ['Tìm công thức bù: lệnh cần gửi để robot đi thật 0,3 m/s.', 'Đo mỗi mức ba lần rồi tính độ lệch chuẩn.'],
    },
  };

  window.KTCHUNG = { vn, RAD, KT };
})();
