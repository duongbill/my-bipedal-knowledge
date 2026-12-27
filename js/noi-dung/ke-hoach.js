// Kế hoạch dạy học từng tiết: Tiểu học 18 tiết, THCS 35 tiết, THPT 50 tiết. Số tiết tự cộng lại, sửa ở đây là mọi trang đổi theo.
// Thứ tự chặng và bài khớp với TIEUHOC và LOTRINH trong js/noi-dung/lo-trinh.js. Mỗi tiết: 'Nội dung | Hoạt động chính | Sản phẩm'.
// "do": đồ dùng cần chuẩn bị cho cả chặng. "cuoi": tiết ôn tập, kiểm tra hoặc trưng bày cuối chặng. "hk2": chặng bắt đầu học kì II.
(() => {
  const KH = {
    'tieu-hoc': {
      phut: 35,
      nhip: 'Mỗi tuần 1 tiết, học gọn trong một học kì.',
      chang: [
        {
          do: 'Giấy bìa, kéo, đinh ghim hai chân, bút màu, máy tính hoặc máy tính bảng.',
          bai: [
            [
              'Hông, gối, cổ chân | Em đứng lên, ngồi xuống thật chậm và gọi tên chỗ đang gập. Sau đó chỉ đúng chỗ đó trên robot 3D. | Hình robot có dán nhãn hông, gối, cổ chân',
            ],
            [
              'Các bộ phận của một cái chân | Xếp thẻ hình bàn chân, cẳng chân, đùi, thân theo thứ tự từ dưới lên. Đoán xem thiếu một bộ phận thì sao. | Dãy thẻ xếp đúng thứ tự',
              'Làm robot bìa cứng | Cắt bìa, ghim khớp để chân gập được. Hai em đổi robot cho nhau và kiểm tra ba khớp. | Robot bìa có khớp cử động',
            ],
          ],
        },
        {
          do: 'Robot bìa của chặng 1, con rối dây hoặc búp bê vải, dây thun, que kem.',
          bai: [
            [
              'Thả robot xem sao | Em đoán: đứng yên, nghiêng hay sụp? Thả con rối, rồi chơi 7 màn trên web để tìm khớp nào mềm. | Phiếu "Em đoán, em thấy"',
            ],
            [
              'Động cơ giữ khớp cứng | Một em làm robot, bạn chạm vào gối thì gối "bật động cơ" và giữ cứng, bỏ tay thì mềm ra. | Kể được khớp nào cần động cơ',
              'Làm khớp có lực kéo | Buộc dây thun vào khớp của robot bìa, đổi dây lỏng và chặt, xem robot còn sụp không. | Robot bìa tự giữ được dáng đứng',
            ],
          ],
        },
        {
          do: 'Khối gỗ hoặc hộp giấy, băng dính màu, cốc nước, dây và vật nặng nhỏ.',
          bai: [
            [
              'Trò chơi đứng vững | Đứng chụm chân, dang chân, chùng gối. Bạn đẩy nhẹ vai, cả nhóm ghi dáng nào khó ngã nhất. | Bảng xếp hạng ba dáng đứng',
              'Dáng đứng cho robot | Đặt robot bìa ở ba dáng, thổi hoặc đẩy nhẹ như nhau, chọn dáng tốt nhất và nói lí do. | Hình vẽ dáng đứng em chọn',
            ],
            [
              'Cảm biến nghiêng | Làm "cảm biến" bằng dây treo vật nặng, nghiêng tấm bìa và đọc: thẳng, nghiêng trái, nghiêng phải. | Cảm biến nghiêng bằng dây và bìa',
            ],
          ],
        },
        {
          do: 'Bộ tranh các phần của một bước, băng dính kẻ đường đi, máy tính hoặc máy tính bảng.',
          bai: [
            [
              'Đi thật chậm | Đi như phim quay chậm, bạn hô: nhấc, đưa, đặt, đổi chân. Chỉ ra chân nào đang đứng trụ. | Lời kể một bước đi theo thứ tự',
              'Xếp tranh bước đi | Xếp bộ tranh lộn xộn thành một bước hoàn chỉnh, rồi cho bạn làm theo đúng tranh đã xếp. | Dải tranh một bước đi',
            ],
            [
              'Robot bước theo khối lệnh | Ghép khối "đi tới" trên web, chọn số giây, chạy thử đến khi robot tới vùng xanh. | Chương trình đưa robot tới đích',
              'Đi theo hình vuông | Một em đi theo lời bạn: đi thẳng, xoay, lặp lại 4 lần. Sau đó ghép khối lặp cho robot đi hình vuông. | Chương trình có khối lặp lại',
            ],
          ],
        },
        {
          do: 'Máy tính hoặc máy tính bảng (hai em một máy), thẻ lệnh giấy, hộp làm vật cản.',
          bai: [
            [
              'Lệnh và chương trình | Chơi màn 1 đến 4 trên web, sau đó xếp thẻ lệnh giấy để dẫn bạn đi trên sàn. | Dãy thẻ lệnh dẫn được bạn tới đích',
              'Ghép khối và bắt lỗi | Chơi màn 5 đến 7: ghép khối, chạy thử, tìm khối sai và sửa. | Chương trình chạy đúng ở màn 7',
              'Khối lặp lại và Thử tài | Chơi màn 8 đến 11, giải thích vì sao dùng khối lặp thì chương trình ngắn hơn. | Kết quả 5 câu Thử tài',
            ],
            [
              'Thiết kế đường có vật cản | Vẽ bản đồ trên giấy ô vuông, đặt vật cản, đổi bản đồ cho nhóm bạn và viết chương trình. | Bản đồ và chương trình của nhóm',
              'Ngày hội robot | Mỗi nhóm chạy chương trình, rồi kể lại hành trình: robot ngã, đứng, tập đi và đi được. | Phần kể chuyện 3 phút, giấy khen',
            ],
          ],
        },
      ],
    },

    thcs: {
      phut: 45,
      nhip: 'Mỗi tuần 1 tiết, học trong cả năm.',
      chang: [
        {
          do: 'Bìa cứng, đinh ghim hai chân, thước đo góc, pin, bóng đèn nhỏ, công tắc, dây nối.',
          bai: [
            [
              'Bốn nhóm bộ phận của robot | Quan sát mô hình 3D, xếp chi tiết vào bốn nhóm: khung, động cơ, điều khiển, cảm biến. | Sơ đồ khối của robot',
              'So sánh chân người và chân robot | Lập bảng giống và khác, nêu một việc chân người làm được mà robot chưa làm được. | Bảng so sánh có ít nhất 5 ý',
            ],
            [
              'Trục quay của năm khớp | Xoay từng khớp trên mô hình 3D, dùng bút chì chỉ hướng trục, ghi tên khớp. | Hình chân robot vẽ đủ 5 trục quay',
              'Bậc tự do | Làm chân bìa hai khớp, đánh dấu những nơi bàn chân tới được. Khóa một khớp rồi làm lại. | Hai hình vùng bàn chân tới được, có nhận xét',
            ],
            [
              'Từ pin đến động cơ | Lắp mạch pin, công tắc, đèn. Đối chiếu với sơ đồ robot: pin, mạch điều khiển, động cơ. | Mạch chạy được và sơ đồ mạch',
            ],
          ],
        },
        {
          do: 'Chai nước 0,5 lít, thước 50 cm, lực kế, dây, phiếu học tập bài Moment lực.',
          bai: [
            [
              'Dự đoán và thả robot | Dự đoán khớp gập trước, xem robot sụp khi động cơ tắt, quay chậm lại và ghi thứ tự. | Phiếu dự đoán và quan sát',
              'Vì sao khớp không giữ được | Vẽ trọng lực và trục quay của gối, giải thích bằng lời vì sao phần thân làm gối gập thêm. | Hình vẽ lực và 3 câu giải thích',
            ],
            [
              'Moment lực tại khớp gối | Học bài 2.2 trên web: chỉnh độ chùng gối, đo cánh tay đòn, tính moment lực. | Phiếu học tập và kết quả trên web',
              'Đo và tính ngoài đời thật | Giữ chai nước sát người rồi duỗi tay, dùng lực kế và thước, tính moment ở ba khoảng cách. | Bảng số liệu ba lần đo và kết luận',
            ],
            [
              'Quy tắc an toàn | Phân tích ba tình huống: ngắt điện khi robot đang đứng, kẹp tay vào khớp, pin nóng. | Bảng quy tắc an toàn của lớp',
            ],
          ],
          cuoi: 'Ôn tập: vì sao robot ngã | Trò chơi trả lời nhanh, sau đó mỗi nhóm giải thích một ảnh robot ngã bằng từ trọng lực, trục quay, moment. | Bài giải thích nhóm, chấm theo thang 10',
        },
        {
          do: 'Bìa cứng, đất nặn, dây dọi, hộp giấy, điện thoại có cảm biến nghiêng (nếu có).',
          bai: [
            [
              'Tìm trọng tâm bằng dây dọi | Treo tấm bìa hình robot ở hai điểm, kẻ đường dây dọi, tìm giao điểm. Gắn đất nặn rồi tìm lại. | Tấm bìa đánh dấu trọng tâm trước và sau',
            ],
            [
              'Vùng chân đế | Vẽ vùng chân đế khi đứng một chân, hai chân. Nghiêng hộp giấy tới lúc sắp đổ rồi kẻ đường dây dọi. | Hình vẽ chân đế và lúc sắp đổ',
              'Dự đoán đổ hay không | Mỗi nhóm nhận 6 tư thế, dự đoán bằng trọng tâm và chân đế, rồi thử trên mô hình. | Bảng dự đoán, kết quả, tỉ lệ đúng',
            ],
            [
              'Đo góc nghiêng | Đọc góc nghiêng bằng điện thoại hoặc dây dọi và thước đo góc, so hai cách đo. | Bảng 5 góc đo và sai lệch',
            ],
            [
              'Năm bước của vòng điều khiển | Năm em đóng vai cảm biến, máy tính, động cơ, khớp, phản hồi để giữ một cây thước thẳng đứng. | Sơ đồ vòng điều khiển kín',
              'Phản hồi chậm thì sao | Giữ thước khi nhìn bình thường và khi chỉ được nhìn mỗi giây một lần, so thời gian giữ được. | Bảng thời gian và kết luận về độ trễ',
            ],
          ],
          cuoi: 'Kiểm tra học kì I | Làm bài kiểm tra 10 câu về cấu tạo, lực và độ vững, sau đó chữa bài và tự ghi điều chưa chắc. | Bài kiểm tra, đạt từ 7/10',
        },
        {
          hk2: 1,
          do: 'Máy tính có Scratch và trình duyệt, thẻ pha bước đi, tay cầm chơi game (nếu có).',
          bai: [
            [
              'Pha chống và pha vung | Quay phim bạn đi bộ, dừng từng hình, đánh dấu chân nào chống, chân nào vung. | Dải thời gian của hai chân',
              'Viết thuật toán một chu kì | Viết các bước bằng lời, đổi cho nhóm khác làm theo đúng từng chữ, sửa chỗ mơ hồ. | Sơ đồ khối một chu kì bước',
            ],
            [
              'Vòng lặp | Lập trình nhân vật Scratch bước 10 lần, rút gọn bằng khối lặp, đổi tốc độ bằng biến. | Chương trình Scratch có vòng lặp',
              'Rẽ nhánh khi gặp vật cản | Thêm điều kiện: gặp vật cản thì dừng hoặc rẽ. Kiểm thử ít nhất ba tình huống. | Chương trình và bảng kiểm thử',
            ],
            [
              'Luật đổi chân | Đọc chương trình mẫu trên web, viết phần đổi chân bằng if/else để robot bước được 1,5 m. | Chương trình đi bộ chạy được',
              'Bước dài hay bước ngắn | Đổi độ dài bước và độ nhấc chân, mỗi lần chỉ đổi một số, đo quãng đường đi được trong 10 giây. | Bảng số liệu và kết luận',
            ],
            [
              'Đọc tay cầm | Viết vòng lặp đọc cần gạt, in ra giá trị, rồi chuyển thành lệnh tốc độ cho robot. | Chương trình nhận lệnh lái',
              'Thi lái robot | Lái robot qua đường vật cản bằng chương trình của nhóm, ghi thời gian và số lần chạm tường. | Bảng thành tích và một điều cần sửa',
            ],
          ],
          cuoi: 'Trình diễn thuật toán | Các nhóm trình diễn chương trình bước đi, nhóm khác đặt một tình huống lạ để thử. | Phiếu chấm chéo giữa các nhóm',
        },
        {
          do: 'Bìa, nhựa hoặc xốp làm bàn chân, vật nặng, thước, cân, băng dính, giấy khổ lớn.',
          bai: [
            [
              'Thế nào là đi được | Xem video robot đứng, đi, xoay, lùi. Cả lớp thống nhất tiêu chí đạt cho từng việc. | Bảng kiểm tra có tiêu chí rõ ràng',
              'Chấm dáng đi | Dùng bảng đã lập để chấm video, hai người chấm độc lập rồi so kết quả. | Bảng chấm và kết luận đạt, chưa đạt',
            ],
            [
              'Hai thế giới mô phỏng | Lăn một viên bi trên bàn trơn và trên khăn. Liên hệ: khác ma sát thì robot quen chỗ này có thể ngã ở chỗ kia. | Danh sách 4 điều hai phần mềm có thể khác nhau',
            ],
            [
              'Dự án 1: chọn vấn đề, vẽ thiết kế | Đo độ vững của bàn chân mẫu, nêu câu hỏi, vẽ hai phương án bàn chân mới. | Bản vẽ và giả thuyết',
              'Dự án 2: chế tạo | Làm hai bàn chân cùng khối lượng, chỉ đổi một yếu tố như chiều dài hoặc bề rộng. | Hai mẫu bàn chân',
              'Dự án 3: thử nghiệm | Tăng dần lực đẩy hoặc góc nghiêng, đo 5 lần mỗi mẫu, tính trung bình. | Bảng số liệu và biểu đồ cột',
              'Dự án 4: hoàn thiện và làm áp phích | Sửa mẫu theo số liệu, viết kết luận, làm áp phích có vấn đề, cách làm, kết quả. | Áp phích khổ A2',
            ],
          ],
          cuoi: 'Tổng kết: Từ ngã đến đi | Mỗi nhóm báo cáo 5 phút và trả lời câu hỏi. Cả lớp nối lại hành trình của robot qua năm chặng. | Điểm dự án và phiếu tự đánh giá',
        },
      ],
    },

    thpt: {
      phut: 45,
      nhip: 'Học kì I khoảng 3 tiết trong 2 tuần, học kì II thưa hơn một chút.',
      chang: [
        {
          do: 'Máy tính có Python (hoặc Google Colab), thước, thước đo góc, mô hình 3D trên web.',
          bai: [
            [
              'Hệ trục gắn với robot | Đặt hệ trục x tiến, y sang trái, z hướng lên. Ghi tọa độ khớp hông, gối, cổ chân từ hình vẽ. | Bảng tọa độ các khớp',
              'Cộng vector dọc theo chân | Biểu diễn đùi và cẳng chân bằng hai vector, cộng lại để có vị trí bàn chân ở ba tư thế. | Lời giải ba tư thế có hình vẽ',
            ],
            [
              'Lập công thức cho chân hai khâu | Dùng sin, cos để lập tọa độ bàn chân theo góc hông và góc gối, kiểm tra bằng trường hợp chân duỗi thẳng. | Công thức có chứng minh',
              'Viết hàm Python | Viết hàm nhận hai góc, trả về tọa độ. Kiểm tra với kết quả tính tay ở tiết trước. | Hàm Python kèm 3 phép kiểm tra',
              'Vẽ vùng làm việc | Quét các góc trong giới hạn khớp, vẽ mọi điểm bàn chân tới được, nhận xét hình dạng. | Đồ thị vùng làm việc có nhận xét',
            ],
            [
              'Đọc tệp mô tả robot | Tìm trong giáo trình khối lượng và giới hạn góc của các khớp, đổi radian sang độ. | Bảng thông số 5 khớp một chân',
              'Hai tệp mô tả lệch nhau | So giới hạn khớp gối trong URDF và MJCF, dự đoán điều gì xảy ra khi lệnh vượt giới hạn hẹp hơn. | Đoạn phân tích nửa trang',
            ],
          ],
          cuoi: 'Luyện tập động học | Giải bài toán ngược đơn giản: cho vị trí bàn chân, tìm góc bằng cách thử số trên Python. | Bài làm cá nhân, chấm 10 điểm',
        },
        {
          do: 'Máy tính có Python, con lắc tự làm, điện thoại quay chậm.',
          bai: [
            [
              'Thí nghiệm thả robot | Dự đoán, quan sát robot sụp khi Kp = Kd = 0, ghi khớp gập trước, hướng ngã, thời gian chạm đất. | Phiếu quan sát ba mục',
              'Giải thích bằng moment | Tính moment trọng lực ở gối theo góc, chỉ ra khi không có moment động cơ thì tư thế đứng không bền. | Lời giải có hình vẽ lực',
            ],
            [
              'Phương trình quay của khớp | Từ định luật II Newton cho chuyển động quay, lập phương trình gồm quán tính, ma sát, trọng lực, moment động cơ. | Phương trình kèm ý nghĩa từng số hạng',
              'Xấp xỉ góc nhỏ | Tuyến tính hóa quanh vị trí cân bằng, tìm tần số dao động riêng, so với con lắc thật. | Bảng so sánh lí thuyết và đo',
              'Bài tập động lực học | Đổi khối lượng, chiều dài, ma sát, dự đoán xu hướng rồi tính lại. | Bộ 4 bài tập có lời giải',
            ],
            [
              'Từ liên tục sang rời rạc | Viết phương pháp Euler cho con lắc, tính tay 3 bước rồi lập trình. | Chương trình mô phỏng con lắc',
              'Bước thời gian quá dài | Chạy cùng con lắc với ba bước thời gian, so năng lượng và chỉ ra lúc mô phỏng mất ổn định. | Đồ thị ba bước thời gian',
              'Bước vật lý và bước chính sách | Từ 0,005 giây và 4 bước vật lý, tính tần số chính sách. So với nhịp của chương trình chạy trên MuJoCo. | Sơ đồ nhịp thời gian',
            ],
          ],
          cuoi: 'Kiểm tra giữa học kì I | Bài kiểm tra gồm phần tính toán và phần giải thích đồ thị mô phỏng. | Bài kiểm tra, đạt từ 7/10',
        },
        {
          do: 'Máy tính có Python, lò xo, vật nặng, thước, bảng tính.',
          bai: [
            [
              'Ba chế độ tắt dần | Quan sát lò xo trong không khí và trong nước, đối chiếu với đồ thị tắt dần yếu, tới hạn, mạnh. | Bảng nhận dạng 6 đồ thị',
              'Tỉ số tắt dần | Tính tỉ số tắt dần từ quán tính, độ cứng, độ cản. Dự đoán chế độ trước khi chạy mô phỏng. | Lời giải và đồ thị kiểm chứng',
              'Đo tắt dần từ dữ liệu | Đo biên độ các đỉnh liên tiếp trong video quay chậm, suy ra mức tắt dần. | Bảng số liệu và kết quả',
            ],
            [
              'Vai trò của Kp | Thêm moment tỉ lệ với sai lệch góc vào mô phỏng khớp, tăng dần Kp, ghi độ võng và độ rung. | Đồ thị ba giá trị Kp',
              'Vai trò của Kd | Giữ Kp, thay đổi Kd, tìm khoảng khớp về đích nhanh mà ít vọt quá. | Đồ thị và cặp Kp, Kd đã chọn',
              'Giới hạn moment và độ trễ | Thêm giới hạn moment và trễ vài bước vật lý, xem cặp hệ số cũ còn tốt không. | Bảng kết quả trước và sau',
              'Thử thách chỉnh khớp | Các nhóm chỉnh PD để khớp bám quỹ đạo cho trước, chấm bằng một công thức chung. | Bảng xếp hạng và lời giải thích',
            ],
            [
              'Trung bình, độ lệch chuẩn, RMS | Tính tay với 6 số đo, chỉ ra vì sao trung bình bằng 0 mà sai số vẫn lớn. | Bài tính và nhận xét',
              'So sánh hai nguyên mẫu | Dùng bảng tính xử lí sai số bám của hai bản robot, kết luận kèm số liệu. | Báo cáo một trang',
            ],
          ],
          cuoi: 'Kiểm tra học kì I | Bài thực hành: giữ khớp ở góc cho trước, trình bày cách chọn Kp, Kd và chỉ số RMS. | Bài thực hành, đạt từ 7/10',
        },
        {
          hk2: 1,
          do: 'Máy tính có Python, tài khoản Google Colab, giáo trình chương 5 và 6.',
          bai: [
            [
              'Trạng thái, hành động, phần thưởng | Mô tả trò dò đường và robot đi bộ theo cùng một khung, chỉ ra điểm khác về số trạng thái. | Bảng mô tả hai bài toán',
              'Học bằng bảng Q | Cập nhật bảng Q bằng tay cho lưới nhỏ qua vài bước, sau đó chạy chương trình để so. | Bảng Q trước và sau',
            ],
            [
              'Thiết kế hàm thưởng | Học bài 4.2 trên web: chỉnh trọng số nhanh, thăng bằng, năng lượng và quan sát robot học. | Kết quả nhiệm vụ trên web',
              'Robot tìm kẽ hở của luật | Tìm bộ trọng số khiến robot đứng yên hoặc lao tới rồi ngã, giải thích vì sao luật dẫn tới việc đó. | Hai ví dụ có giải thích',
              'Đọc hàm thưởng thật | Đọc mục 5.7 của giáo trình, xếp các khoản thưởng phạt vào ba nhóm: bám lệnh, dáng đi, an toàn. | Bảng phân loại phần thưởng',
            ],
            [
              'Một nơ-ron, một lớp mạng | Tính tay đầu ra của mạng rất nhỏ, sau đó viết lại bằng phép nhân ma trận. | Bài tính và đoạn mã',
              'Từ 42 giá trị đến 10 khớp | Phân nhóm 42 giá trị quan sát, theo đường đi tới 10 hành động rồi tới góc khớp mong muốn. | Sơ đồ luồng dữ liệu',
            ],
            [
              'Vì sao phải thay đổi điều kiện | Chỉnh bộ điều khiển con lắc ở một khối lượng, thử ở 5 khối lượng khác, so với bộ chỉnh trên nhiều điều kiện. | Đồ thị so sánh hai cách',
              'Chọn khoảng thay đổi | Đọc khoảng ma sát, độ trễ trong giáo trình, tranh luận khoảng quá hẹp và quá rộng gây hậu quả gì. | Bảng đề xuất có lí do',
            ],
            [
              'Đọc đồ thị huấn luyện | Nhận biết đường thưởng, độ dài lượt chạy, độ nhiễu. Ghép với năm mốc từ ngã đến đi. | Đồ thị có chú thích mốc',
              'Chẩn đoán sự cố | Mỗi nhóm nhận một đồ thị bất thường, nêu giả thuyết và cách kiểm tra. | Phiếu chẩn đoán',
            ],
          ],
          cuoi: 'Kiểm tra giữa học kì II | Phân tích một hàm thưởng và một đồ thị huấn luyện cho trước, đề xuất chỉnh sửa. | Bài kiểm tra, đạt từ 7/10',
        },
        {
          do: 'Máy tính, video mô phỏng Isaac Lab và MuJoCo, bảng tính, phần mềm trình chiếu.',
          bai: [
            [
              'Lập tiêu chí đánh giá | Từ mục 8.7 của giáo trình, chọn bài kiểm tra đứng, đi, lùi, xoay và ngưỡng đạt. | Phiếu đánh giá chính sách',
              'Bám tốc độ được giao | Tính sai số giữa tốc độ được giao và tốc độ đạt từ bảng số liệu, vẽ đồ thị theo thời gian. | Đồ thị và chỉ số RMS',
              'Nhận xét dáng đi | Từ dữ liệu chạm đất của hai chân, vẽ pha chống và pha vung, nhận xét độ đều. | Biểu đồ pha dáng đi',
            ],
            [
              'Những thứ phải khớp nhau | Đọc bảng kiểm mục 8.6: thứ tự khớp, tư thế mặc định, Kp, Kd, tần số. Xếp theo mức nguy hiểm nếu sai. | Bảng kiểm rút gọn 8 mục',
              'Truy tìm lỗi chuyển đổi | Mỗi nhóm nhận một ca robot ngã trong MuJoCo, dựa vào bảng kiểm để khoanh vùng nguyên nhân. | Báo cáo chẩn đoán',
            ],
            [
              'Dự án 1: câu hỏi và kế hoạch | Chọn một câu hỏi về quá trình từ ngã đến đi, nêu giả thuyết, biến thay đổi và cách đo. | Đề cương một trang',
              'Dự án 2: dựng thí nghiệm | Viết hoặc chỉnh chương trình mô phỏng, chạy thử một lượt nhỏ, sửa cách đo nếu cần. | Chương trình chạy được',
              'Dự án 3: thu số liệu | Chạy đủ các trường hợp, mỗi trường hợp lặp lại nhiều lần, lưu số liệu gốc. | Bảng số liệu gốc',
              'Dự án 4: phân tích | Tính trung bình, độ lệch chuẩn, vẽ đồ thị. Nêu điều số liệu chưa chứng minh được. | Hai đồ thị và phần thảo luận',
              'Dự án 5: viết báo cáo | Viết theo cấu trúc câu hỏi, phương pháp, kết quả, hạn chế. Nhóm khác đọc và góp ý. | Báo cáo 4 đến 6 trang',
            ],
          ],
          cuoi: 'Hội nghị khoa học của lớp | Mỗi nhóm trình bày 7 phút, phản biện 3 phút, lớp bình chọn báo cáo có bằng chứng thuyết phục nhất. | Điểm dự án và phiếu phản biện',
        },
      ],
    },
  };

  const tach = s => {
    const [ten, lam, sp] = s.split(' | ');
    return { ten, lam, sp };
  };
  for (const b in KH) {
    let so = 0;
    const K = KH[b],
      goc = b == 'tieu-hoc' ? TIEUHOC : LOTRINH[b].chang;
    K.chang.forEach((c, i) => {
      c.tu = so + 1;
      c.bai.forEach((t, k) => {
        goc[i].bai[k].tiet = c.bai[k] = t.map(x => ({ so: ++so, ...tach(x) }));
      });
      if (c.cuoi) c.cuoi = { so: ++so, ...tach(c.cuoi) };
      c.den = so;
    });
    K.tong = so;
  }
  window.KEHOACH = KH;

  // các tiết của một bài, dùng ở trang giới thiệu bài và danh sách Tiểu học
  window.dsTiet = tiet =>
    `<ol class="kh-tiet">${tiet.map(t => `<li><b>Tiết ${t.so}. ${t.ten}</b><p>${t.lam}</p><p class="nho">Sản phẩm: ${t.sp}</p></li>`).join('')}</ol>`;

  const BAC = { 'tieu-hoc': 'Tiểu học', thcs: 'THCS', thpt: 'THPT' };
  window.trangKeHoach = (app, b) => {
    b = KH[b] ? b : 'tieu-hoc';
    const K = KH[b],
      goc = b == 'tieu-hoc' ? TIEUHOC : LOTRINH[b].chang;
    let baiSo = 0;
    const hk = K.chang.findIndex(c => c.hk2),
      hk1 = hk > 0 ? K.chang[hk].tu - 1 : 0;
    const hang = (t, bai) =>
      `<tr><td>${t.so}</td><td><small>${bai}</small><b>${t.ten}</b></td><td>${t.lam}</td><td>${t.sp}</td></tr>`;
    app.innerHTML = `<div class="ct3 kh"><p class="duong"><a href="#/lo-trinh/${b}">Chương trình ${BAC[b]}</a> / Kế hoạch dạy học</p><h1>Kế hoạch dạy học ${BAC[b]}: ${K.tong} tiết</h1>
 <p class="phu1">Mỗi tiết ${K.phut} phút. ${K.nhip}${hk1 ? ` Học kì I: tiết 1 đến ${hk1}. Học kì II: tiết ${hk1 + 1} đến ${K.tong}.` : ''}</p>
 <div class="kh-dk"><nav aria-label="Chọn cấp học">${Object.keys(KH)
   .map(
     x =>
       `<a href="#/ke-hoach/${x}" ${x == b ? 'aria-current="page"' : ''}>${BAC[x]}<small>${KH[x].tong} tiết</small></a>`,
   )
   .join('')}</nav><button type="button" class="nut phu kh-in">In hoặc lưu PDF</button></div>
 <p class="luuy">Đây là kế hoạch gợi ý, thầy cô chỉnh theo lịch và thiết bị của trường. Trên web, bài nào học được ngay thì có ghi "Có trên web". Các tiết khác dạy bằng hoạt động trên lớp, giáo trình và mô hình 3D có sẵn.</p>
 ${K.chang
   .map(
     (
       c,
       i,
     ) => `${c.hk2 ? '<h2 class="kh-hk">Học kì II</h2>' : i == 0 && hk1 ? '<h2 class="kh-hk">Học kì I</h2>' : ''}<section><h3>Chặng ${i + 1}. ${goc[i].ten}</h3><p>${HANHTRINH[i].robot} Tiết ${c.tu} đến ${c.den}.</p><p class="kh-do"><b>Chuẩn bị:</b> ${c.do}</p>
 <table><thead><tr><th>Tiết</th><th>Nội dung</th><th>Hoạt động chính</th><th>Sản phẩm</th></tr></thead><tbody>${c.bai
   .map((ts, k) => {
     baiSo++;
     const x = goc[i].bai[k],
       ten = x.ma ? BAI[x.ma].ten : x.ten,
       nhan = `Bài ${b == 'tieu-hoc' ? baiSo : `${i + 1}.${k + 1}`}. ${ten}`,
       di = x.di || (x.ma && '#/bai/' + x.ma);
     return ts.map((t, j) => hang(t, nhan + (di && (x.di || !j) ? ` <a href="${di}">Có trên web</a>` : ''))).join('');
   })
   .join('')}${c.cuoi ? hang(c.cuoi, 'Cuối chặng') : ''}</tbody></table></section>`,
   )
   .join('')}</div>`;
    app.querySelector('.kh-in').onclick = () => print();
    scrollTo(0, 0);
  };
})();
