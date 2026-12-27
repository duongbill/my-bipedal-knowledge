// Lộ trình của ba bậc. Sửa tên bài, mục tiêu, thứ tự ở đây.
// Cả ba bậc đi chung một hành trình năm chặng (HANHTRINH), theo mạch của giáo trình "Từ ngã đến đi": robot chưa đứng được -> đi được trong mô phỏng.
// Mỗi bậc có cách học riêng. Chặng thứ i của mỗi bậc ứng với HANHTRINH[i]; chặng thừa ra phía sau là phần mở rộng.
window.HANHTRINH = [
  {
    ten: 'Làm quen cơ thể robot',
    robot: 'Robot mới có hình dạng, chưa cử động được.',
    cach: [
      'So chân robot với chân mình, lắp robot bằng cách kéo thả.',
      'Gọi tên 5 khớp mỗi chân, chỉ ra trục quay và đường đi của điện.',
      'Mô tả vị trí khớp bằng vector, đọc khối lượng và giới hạn khớp.',
    ],
  },
  {
    ten: 'Robot bị ngã',
    robot: 'Robot đã lắp xong nhưng thả ra là sụp xuống.',
    cach: [
      'Thả robot xem nó ngã, rồi tìm hiểu động cơ giống cơ bắp.',
      'Làm thí nghiệm thả robot, tính moment lực ở khớp gối.',
      'Viết phương trình chuyển động của một khớp dưới trọng lực.',
    ],
  },
  {
    ten: 'Giúp robot đứng vững',
    robot: 'Robot đứng được, nhưng chưa biết bước.',
    cach: [
      'Chơi giữ thăng bằng, tìm hiểu robot biết mình nghiêng nhờ đâu.',
      'Tìm trọng tâm, chân đế và mô tả vòng điều khiển kín.',
      'Chỉnh Kp, Kd của bộ điều khiển PD, đo sai số bằng RMS.',
    ],
  },
  {
    ten: 'Dạy robot tập đi',
    robot: 'Robot tập đi, ngã nhiều lần rồi khá dần.',
    cach: [
      'Xếp tranh một bước đi, ghép khối lệnh cho robot bước đi.',
      'Tự viết dáng đi bằng if/else, nối tay cầm để lái robot.',
      'Thiết kế hàm thưởng, đọc đồ thị quá trình huấn luyện.',
    ],
  },
  {
    ten: 'Robot đi được trong mô phỏng',
    robot: 'Robot đi theo lệnh của em trong mô phỏng.',
    cach: [
      'Kéo thả khối lệnh kiểu Scratch để robot đi tới đích.',
      'Lập bảng kiểm tra dáng đi, thử một cải tiến có số liệu.',
      'Chuyển chính sách sang phần mềm mô phỏng thứ hai rồi đánh giá.',
    ],
  },
];

// Tiểu học: "lam" là việc em làm trong bài, "hoc" là điều em nói hoặc làm được sau bài. Bài có "di" là bài đã chơi được.
window.TIEUHOC = [
  {
    ten: 'Gặp bạn robot',
    bai: [
      {
        ten: 'Cơ thể của robot',
        lam: 'Ghép khối để gập hông, gối, cổ chân của robot, rồi chỉ vào chân mình.',
        hoc: 'Gọi đúng tên ba chỗ gập ở chân robot.',
        di: '#/lap-trinh/ba-cho-gap',
      },
      {
        ten: 'Lắp robot',
        lam: 'Kéo từng bộ phận vào đúng chỗ, từ thân xuống tới bàn chân.',
        hoc: 'Kể được thứ tự lắp một cái chân.',
        di: '#/lap-trinh/lap-chan',
      },
    ],
  },
  {
    ten: 'Ôi, robot ngã rồi!',
    bai: [
      {
        ten: 'Vì sao robot ngã?',
        lam: 'Đoán trước, rồi thả robot khi động cơ đang tắt.',
        hoc: 'Nói được: động cơ tắt thì khớp mềm, robot sụp xuống.',
        di: '#/choi/vi-sao-nga',
      },
      {
        ten: 'Động cơ là cơ bắp của robot',
        lam: 'Bật động cơ ở từng chỗ gập, rồi hạ robot xuống sàn xem nó có đứng được không.',
        hoc: 'Chỉ ra được động cơ giữ hông, gối và cổ chân.',
        di: '#/lap-trinh/dong-co',
      },
    ],
  },
  {
    ten: 'Giúp robot đứng vững',
    bai: [
      {
        ten: 'Đứng thế nào cho khỏi ngã',
        lam: 'Đổi dáng đứng của robot rồi đẩy nhẹ. Em cũng thử với bạn mình.',
        hoc: 'Chọn được dáng đứng vững hơn và nói lí do.',
        di: '#/lap-trinh/dung-vung',
      },
      {
        ten: 'Robot biết mình đang nghiêng',
        lam: 'Dạy robot tự nói khi nó bị nghiêng.',
        hoc: 'Nói được cảm biến giúp robot biết mình nghiêng.',
        di: '#/lap-trinh/biet-nghieng',
      },
    ],
  },
  {
    ten: 'Dạy robot tập đi',
    bai: [
      {
        ten: 'Một bước đi có mấy phần',
        lam: 'Đi thật chậm, rồi xếp khối lệnh: nhấc chân, đưa chân, đặt chân.',
        hoc: 'Xếp đúng thứ tự của một bước đi.',
        di: '#/lap-trinh/mot-buoc-di',
      },
      {
        ten: 'Robot bước theo lệnh của em',
        lam: 'Ghép khối lệnh, bấm Chạy và xem robot bước tới vùng xanh.',
        hoc: 'Nói được: chương trình chạy lần lượt từng lệnh, từ trên xuống dưới.',
        di: '#/lap-trinh/buoc-dau-tien',
      },
    ],
  },
  {
    ten: 'Robot đi được rồi!',
    bai: [
      {
        ten: 'Ra lệnh cho robot',
        lam: 'Kéo thả khối lệnh kiểu Scratch để robot đi tới cục pin.',
        hoc: 'Viết được chương trình ngắn, sửa lỗi và dùng khối "lặp lại".',
        di: '#/choi/ra-lenh',
      },
      {
        ten: 'Thử thách cuối: đường có vật cản',
        lam: 'Viết chương trình để robot tự rẽ khi gặp tường và tới được vùng xanh.',
        hoc: 'Dùng được khối "nếu … còn không" và kể lại hành trình của robot.',
        di: '#/lap-trinh/gap-tuong',
      },
    ],
  },
];

// Bài nào có "ma" là bài đã soạn đầy đủ (nội dung ở js/bai-*.js). Bài có "di" là bài lập trình trên mô phỏng (js/noi-dung/bai-lap-trinh.js). Bài không có cả hai chỉ hiện trang giới thiệu.
// "anh": ảnh của chặng trong anh/chang. "tl": mục giáo trình nên đọc cùng bài.
window.LOTRINH = {
  thcs: {
    bac: 'THCS',
    ten: 'Hiểu robot',
    mota: 'Đi từ lúc robot còn sụp xuống đến khi bước được trong mô phỏng. Học bằng cách thử trước, công thức đến sau.',
    trinhdo: 'Dành cho lớp 6 đến lớp 9',
    mon: 'Khoa học tự nhiên, Công nghệ, Tin học, Toán',
    dat: [
      'Gọi đúng tên các khớp và trục quay của chân robot',
      'Giải thích vì sao robot sụp, mỏi khớp hoặc ngã',
      'Tính moment lực trong tình huống đơn giản',
      'Mô tả cách cảm biến và động cơ giữ robot đứng vững',
      'Viết thuật toán bước đi bằng khối lệnh',
      'Viết dáng đi bằng if/else và lái robot bằng tay cầm',
      'Đề xuất một cải tiến có số liệu chứng minh',
    ],
    chang: [
      {
        ten: 'Cơ thể của robot',
        anh: 'thcs-1',
        bai: [
          {
            ten: 'Cấu trúc cơ bản của robot hai chân',
            mt: 'Nêu được chức năng của thân, chân, động cơ và cảm biến.',
            phut: 35,
            loai: 'Mô phỏng 3D',
            can: 'Không yêu cầu',
            tl: '2.1-co-the-va-muoi-khop',
            di: '#/lap-trinh/co-the-robot',
          },
          {
            ten: 'Khớp, trục quay và bậc tự do',
            mt: 'Xác định được trục quay của 5 khớp ở mỗi chân.',
            phut: 40,
            loai: 'Lập trình',
            can: 'Bài trước',
            tl: '2.1-co-the-va-muoi-khop',
            di: '#/lap-trinh/doc-goc-khop',
          },
          {
            ten: 'Mạch nguồn và dòng điện trong robot',
            mt: 'Chỉ ra được đường đi của điện từ pin đến động cơ.',
            phut: 40,
            loai: 'Mô phỏng 3D',
            can: 'Mạch điện đơn giản',
            di: '#/lap-trinh/mach-nguon',
          },
        ],
      },
      {
        ten: 'Vì sao robot ngã',
        anh: 'thcs-2',
        bai: [
          {
            ten: 'Thí nghiệm thả robot khi động cơ tắt',
            mt: 'Quan sát, ghi lại được khớp nào gập trước và nêu được nguyên nhân robot sụp.',
            phut: 35,
            loai: 'Mô phỏng 3D',
            can: 'Khái niệm lực, trọng lượng',
            tl: '3.3-tha-robot-khong-dieu-khien',
            di: '#/lap-trinh/tha-robot',
          },
          { ma: 'moment' },
          {
            ten: 'An toàn khi vận hành robot',
            mt: 'Nêu được sáu yêu cầu an toàn và giải thích được vì sao robot có thể rơi khi ngắt điện.',
            phut: 35,
            loai: 'Tình huống',
            can: 'Hai bài trước',
            di: '#/lap-trinh/an-toan-ha',
          },
        ],
      },
      {
        ten: 'Giúp robot đứng vững',
        anh: 'thcs-3',
        bai: [
          {
            ten: 'Trọng tâm của robot',
            mt: 'Xác định được trọng tâm thay đổi thế nào khi robot đổi tư thế.',
            phut: 40,
            loai: 'Mô phỏng 3D',
            can: 'Khái niệm lực, khối lượng',
            di: '#/lap-trinh/trong-tam',
          },
          {
            ten: 'Chân đế và điều kiện đứng vững',
            mt: 'Dự đoán được khi nào robot đổ dựa vào trọng tâm và vùng chân đế.',
            phut: 40,
            loai: 'Mô phỏng 3D',
            can: 'Trọng tâm, moment lực',
            di: '#/lap-trinh/chan-de',
          },
          {
            ten: 'Cảm biến quán tính và góc nghiêng',
            mt: 'Giải thích được robot biết mình đang nghiêng bằng cách nào.',
            phut: 40,
            loai: 'Lập trình',
            can: 'Góc, lực',
            di: '#/lap-trinh/cam-bien-nghieng',
          },
          {
            ten: 'Vòng điều khiển kín',
            mt: 'Mô tả được chu trình đọc, nghĩ, gửi, làm, báo lại giúp khớp giữ đúng góc.',
            phut: 35,
            loai: 'Mô phỏng 3D',
            can: 'Hai bài trước',
            tl: '4.1-bo-dieu-khien-pd',
            di: '#/lap-trinh/vong-kin',
          },
        ],
      },
      {
        ten: 'Dạy robot tập đi',
        anh: 'thpt-3',
        bai: [
          {
            ten: 'Thuật toán của một chu kì bước',
            mt: 'Chia được một bước đi thành pha chống và pha vung theo đúng thứ tự.',
            phut: 40,
            loai: 'Lập trình khối',
            can: 'Khớp và trục quay',
            di: '#/lap-trinh/chu-ki-buoc',
          },
          {
            ten: 'Cấu trúc lặp và rẽ nhánh trong điều khiển bước đi',
            mt: 'Rút gọn được chương trình bằng vòng lặp và xử lí được vật cản.',
            phut: 45,
            loai: 'Lập trình',
            can: 'Bài trước',
            di: '#/lap-trinh/tranh-vat-can',
          },
          {
            ten: 'Đi bộ bằng if/else',
            mt: 'Viết được luật đổi chân để robot bước đi trong mô phỏng.',
            phut: 40,
            loai: 'Lập trình',
            can: 'Vòng điều khiển kín, rẽ nhánh',
            di: '#/lap-trinh/di-if-else',
          },
          {
            ten: 'Nối tay cầm với robot',
            mt: 'Viết được chương trình đọc tay cầm, chuyển thành lệnh tốc độ và lái robot tới đích.',
            phut: 35,
            loai: 'Lập trình',
            can: 'Vòng lặp',
            di: '#/lap-trinh/tay-cam',
          },
        ],
      },
      {
        ten: 'Robot đi được trong mô phỏng',
        anh: 'thcs-4',
        bai: [
          {
            ten: 'Kiểm tra dáng đi trong mô phỏng',
            mt: 'Lập được bảng kiểm tra đứng, đi, xoay và kết luận robot đạt hay chưa đạt.',
            phut: 40,
            loai: 'Mô phỏng 3D',
            can: 'Nối tay cầm với robot',
            tl: '8.7-robot-di-duoc',
            di: '#/lap-trinh/kiem-tra-dang-di',
          },
          {
            ten: 'Vì sao phải thử ở hai phần mềm mô phỏng',
            mt: 'Nêu được lí do robot đi tốt ở phần mềm này có thể ngã ở phần mềm khác.',
            phut: 35,
            loai: 'Tình huống',
            can: 'Bài trước',
            tl: '0.2-ban-do-hanh-trinh',
            di: '#/lap-trinh/hai-mo-phong',
          },
          {
            ten: 'Dự án: Cải tiến bàn chân để tăng độ vững',
            mt: 'Đề xuất, thử nghiệm và trình bày được một phương án có số liệu.',
            phut: 90,
            loai: 'Dự án',
            can: 'Toàn bộ lộ trình',
            di: '#/lap-trinh/ban-chan',
          },
        ],
      },
    ],
  },

  thpt: {
    bac: 'THPT',
    ten: 'Điều khiển và dạy robot',
    mota: 'Dùng toán, vật lí và lập trình để đưa robot từ chỗ sụp xuống tới đi được trong mô phỏng, và kiểm chứng bằng số liệu.',
    trinhdo: 'Dành cho lớp 10 đến lớp 12',
    mon: 'Toán, Vật lí, Tin học',
    dat: [
      'Mô tả vị trí bàn chân bằng vector và lượng giác',
      'Lập phương trình chuyển động của một khớp dưới trọng lực',
      'Chỉnh bộ điều khiển PD để robot đứng vững và ít rung',
      'Tính và diễn giải sai số RMS, độ lệch chuẩn',
      'Phân tích bài toán theo trạng thái, hành động, phần thưởng',
      'Thiết kế, đánh giá hàm thưởng và đọc đồ thị huấn luyện',
      'Kiểm chứng chính sách trên phần mềm mô phỏng thứ hai',
    ],
    chang: [
      {
        ten: 'Mô tả robot bằng toán học',
        anh: 'thpt-1',
        bai: [
          {
            ten: 'Hệ tọa độ và vector trong robot',
            mt: 'Biểu diễn được vị trí các khớp bằng vector.',
            phut: 45,
            loai: 'Mô phỏng 3D',
            can: 'Vector trong mặt phẳng',
            tl: 'N.1-he-truc-phep-quay',
            di: '#/lap-trinh/vector-chan',
          },
          {
            ten: 'Động học thuận của chân hai khâu',
            mt: 'Lập được công thức vị trí bàn chân theo góc hông và góc gối.',
            phut: 45,
            loai: 'Lập trình Python',
            can: 'Tỉ số lượng giác',
            di: '#/lap-trinh/dong-hoc-thuan',
          },
          {
            ten: 'Mô hình robot trong máy tính',
            mt: 'Đọc được khối lượng, quán tính và giới hạn khớp trong tệp mô tả robot.',
            phut: 45,
            loai: 'Phân tích số liệu',
            can: 'Hai bài trước',
            tl: '2.5-gioi-han-khoi-luong-quan-tinh',
            di: '#/lap-trinh/mo-hinh-robot',
          },
        ],
      },
      {
        ten: 'Vì sao robot sụp',
        anh: 'thcs-2',
        bai: [
          {
            ten: 'Thí nghiệm thả robot không điều khiển',
            mt: 'Giải thích được vì sao Kp = Kd = 0 thì khớp không giữ được góc.',
            phut: 40,
            loai: 'Mô phỏng 3D',
            can: 'Moment lực',
            tl: '3.3-tha-robot-khong-dieu-khien',
            di: '#/lap-trinh/tha-khop',
          },
          {
            ten: 'Động lực học của một khớp',
            mt: 'Viết được phương trình chuyển động quay của khớp dưới tác dụng của trọng lực và động cơ.',
            phut: 45,
            loai: 'Mô phỏng 3D',
            can: 'Định luật II Newton, moment lực',
            tl: 'N.2-dong-luc-hoc-khop',
            di: '#/lap-trinh/con-lac-khop',
          },
          {
            ten: 'Thời gian rời rạc trong mô phỏng',
            mt: 'Phân biệt được bước vật lý với bước chính sách và dự đoán được hậu quả khi bước quá dài.',
            phut: 45,
            loai: 'Lập trình Python',
            can: 'Bài trước',
            tl: '3.5-thoi-gian-mo-phong',
            di: '#/lap-trinh/thoi-gian-roi-rac',
          },
        ],
      },
      {
        ten: 'Đứng vững bằng bộ điều khiển',
        anh: 'thpt-2',
        bai: [
          {
            ten: 'Dao động tắt dần tại khớp robot',
            mt: 'Nhận biết được các chế độ tắt dần từ đồ thị.',
            phut: 45,
            loai: 'Mô phỏng 3D',
            can: 'Dao động điều hòa',
            tl: 'N.2-dong-luc-hoc-khop',
            di: '#/lap-trinh/dao-dong-tat-dan',
          },
          {
            ten: 'Bộ điều khiển tỉ lệ – vi phân (PD)',
            mt: 'Chỉnh được Kp, Kd để khớp bám nhanh và ít rung.',
            phut: 45,
            loai: 'Lập trình Python',
            can: 'Dao động tắt dần',
            tl: '4.1-bo-dieu-khien-pd',
            di: '#/lap-trinh/kp-kd',
          },
          {
            ten: 'Sai số phép đo và chỉ số RMS',
            mt: 'Tính được RMS và dùng nó để so sánh hai nguyên mẫu.',
            phut: 45,
            loai: 'Phân tích số liệu',
            can: 'Trung bình, phương sai',
            di: '#/lap-trinh/sai-so-rms',
          },
        ],
      },
      {
        ten: 'Dạy robot tập đi',
        anh: 'thpt-3',
        bai: [
          {
            ten: 'Mô hình trạng thái, hành động, phần thưởng',
            mt: 'Mô tả được một nhiệm vụ dưới dạng bài toán học tăng cường.',
            phut: 40,
            loai: 'Lập trình Python',
            can: 'Vòng điều khiển kín',
            tl: '5.1-rl-va-ppo',
            di: '#/lap-trinh/trang-thai-thuong',
          },
          { ma: 'ham-thuong' },
          {
            ten: 'Mạng nơ-ron và chính sách điều khiển',
            mt: 'Giải thích được mạng dùng 42 giá trị quan sát để ra lệnh cho 10 khớp như thế nào.',
            phut: 45,
            loai: 'Mô phỏng 3D',
            can: 'Hàm thưởng, chính sách',
            tl: '5.4-quan-sat-chinh-sach',
            di: '#/lap-trinh/mang-no-ron',
          },
          {
            ten: 'Ngẫu nhiên hóa miền mô phỏng',
            mt: 'Giải thích được vì sao phải thay đổi điều kiện khi huấn luyện.',
            phut: 45,
            loai: 'Mô phỏng 3D',
            can: 'Bài trước',
            tl: '5.9-ngau-nhien-hoa',
            di: '#/lap-trinh/ngau-nhien-hoa',
          },
          {
            ten: 'Huấn luyện và đọc đồ thị',
            mt: 'Đọc được đồ thị huấn luyện và chỉ ra robot đang ở mốc nào từ ngã đến đi.',
            phut: 45,
            loai: 'Phân tích số liệu',
            can: 'Hàm thưởng',
            tl: '6.4-doc-log-tensorboard',
            di: '#/lap-trinh/doc-do-thi',
          },
        ],
      },
      {
        ten: 'Robot đi được trong mô phỏng',
        anh: 'thpt-5',
        bai: [
          {
            ten: 'Đánh giá chính sách: tốc độ giao và tốc độ đạt',
            mt: 'So sánh được tốc độ robot đạt với tốc độ được giao và nhận xét dáng đi.',
            phut: 45,
            loai: 'Phân tích số liệu',
            can: 'Chỉ số RMS',
            tl: '7.1-play',
            di: '#/lap-trinh/danh-gia-bam-lenh',
          },
          {
            ten: 'Chuyển sang MuJoCo (Sim2Sim)',
            mt: 'Nêu được những điểm phải khớp nhau giữa hai phần mềm mô phỏng để robot không ngã.',
            phut: 45,
            loai: 'Phân tích số liệu',
            can: 'Bài trước',
            tl: '8.6-checklist-sim2sim',
            di: '#/lap-trinh/sim2sim',
          },
          {
            ten: 'Dự án: Từ ngã đến đi',
            mt: 'Trình bày được cả quá trình robot học đi, có số liệu ở từng mốc và kết quả bài kiểm tra cuối.',
            phut: 135,
            loai: 'Dự án',
            can: 'Năm chặng của hành trình',
            tl: '8.7-robot-di-duoc',
            di: '#/lap-trinh/tu-nga-den-di',
          },
        ],
      },
      {
        ten: 'Mở rộng: robot thật và tay máy',
        anh: 'thpt-4',
        robot: 'Phần học thêm, sau khi robot đã đi được trong mô phỏng.',
        bai: [
          {
            ten: 'Khoảng cách giữa mô phỏng và thực tế',
            mt: 'Chỉ ra được các nguồn sai khác và đo được mức chênh lệch.',
            phut: 45,
            loai: 'Phân tích số liệu',
            can: 'Chỉ số RMS',
            di: '#/lap-trinh/sim2real',
          },
          {
            ten: 'Dự án: Báo cáo khoa học về khoảng cách Sim2Real',
            mt: 'Viết được báo cáo có giả thuyết, số liệu và kết luận.',
            phut: 135,
            loai: 'Dự án',
            can: 'Bài trước',
            di: '#/lap-trinh/bao-cao-sim2real',
          },
          {
            ten: 'Tải trọng và điểm làm việc của tay kẹp',
            mt: 'Tính được tải trọng còn lại khi biết khối lượng bàn kẹp và xác định được điểm làm việc.',
            phut: 45,
            loai: 'Mô phỏng 3D',
            can: 'Moment lực, vector',
            di: '#/lap-trinh/tay-kep',
          },
          {
            ten: 'Điều khiển từ xa: tay dẫn và tay theo',
            mt: 'So sánh được điều khiển một chiều và hai chiều có phản hồi lực.',
            phut: 45,
            loai: 'Mô phỏng 3D',
            can: 'Bộ điều khiển PD',
            di: '#/lap-trinh/tay-dan-tay-theo',
          },
          {
            ten: 'Học bắt chước từ dữ liệu làm mẫu',
            mt: 'Phân biệt được học bắt chước với học tăng cường và chọn được cách phù hợp cho một nhiệm vụ.',
            phut: 45,
            loai: 'Phân tích số liệu',
            can: 'Hàm thưởng, chính sách',
            di: '#/lap-trinh/hoc-bat-chuoc',
          },
        ],
      },
    ],
  },
};

// Đạt bài kiểm tra trong một chặng thì lắp thêm phần robot tương ứng: [nhóm khớp trong js/mophong/robot3d.js, tên hiện ra]
LOTRINH.thcs.lap = LOTRINH.thpt.lap = [
  [['ankle'], 'bàn chân'],
  [['knee'], 'cẳng chân và khớp gối'],
  [['yaw'], 'đùi'],
  [['root', 'pitch', 'roll'], 'khớp hông'],
  [['than'], 'thân máy'],
];

// Bài lập trình học thêm trong từng chặng (chỉ số chặng tính từ 0). Mỗi bài có đủ ba bước Kiến thức, Lập trình, Đúc kết (js/noi-dung/kien-thuc-chung.js)
window.THUCHANH = {
  'tieu-hoc': { 4: ['di-hinh-vuong'] },
  thcs: { 0: ['chan-thanh-tay'], 2: ['ngoi-xuom'] },
  thpt: { 2: ['may-trang-thai'], 3: ['giu-thang-bang', 'bam-huong'], 4: ['sai-so-toc-do'] },
};

window.THANGDO = ['Hoàn toàn không đồng ý', 'Không đồng ý', 'Bình thường', 'Đồng ý', 'Hoàn toàn đồng ý'];
window.PHANHOI = [
  ['hieu', 'Em hiểu nội dung chính của bài.'],
  ['tutin', 'Em tự tin làm được bài tập tương tự.'],
  ['mophong', 'Mô phỏng 3D giúp em hiểu hơn so với chỉ đọc chữ.'],
  ['hungthu', 'Bài học khiến em muốn tìm hiểu thêm.'],
  ['dokho', 'Độ khó của bài phù hợp với em.'],
];
window.BAI = {};
