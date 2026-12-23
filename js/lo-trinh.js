// Hai lộ trình THCS và THPT. Sửa tên bài, mục tiêu, thứ tự ở đây.
// Bài nào có "ma" là bài đã soạn đầy đủ (nội dung ở js/bai-*.js). Bài chưa có "ma" chỉ hiện trang giới thiệu.
window.LOTRINH = {
thcs: { bac: 'THCS', ten: 'Hiểu robot', mota: 'Từ cấu tạo, lực và tín hiệu đến lập trình bước đi. Học bằng cách thử trước, công thức đến sau.', trinhdo: 'Dành cho lớp 6 đến lớp 9',
 mon: 'Khoa học tự nhiên, Công nghệ, Tin học, Toán',
 dat: ['Gọi đúng tên các khớp và trục quay của chân robot', 'Giải thích vì sao robot đứng vững, mỏi khớp hoặc ngã', 'Theo dõi tín hiệu đi từ cảm biến đến động cơ', 'Viết thuật toán bước đi bằng khối lệnh', 'Tính moment lực trong tình huống đơn giản', 'Đề xuất một cải tiến có số liệu chứng minh'],
 chang: [
  { ten: 'Cấu tạo và chuyển động', bai: [
   { ten: 'Cấu trúc cơ bản của robot hai chân', mt: 'Nêu được chức năng của thân, chân, động cơ và cảm biến.', phut: 35, loai: 'Mô phỏng 3D', can: 'Không yêu cầu' },
   { ten: 'Khớp, trục quay và bậc tự do', mt: 'Xác định được trục quay của 5 khớp ở mỗi chân.', phut: 40, loai: 'Mô phỏng 3D', can: 'Bài trước' },
   { ten: 'An toàn khi vận hành robot', mt: 'Nêu được sáu yêu cầu an toàn và giải thích được vì sao robot có thể rơi khi ngắt điện.', phut: 35, loai: 'Tình huống', can: 'Hai bài trước' }] },
  { ten: 'Lực và độ vững', bai: [
   { ten: 'Trọng lực và trọng tâm của robot', mt: 'Xác định được trọng tâm thay đổi thế nào khi robot đổi tư thế.', phut: 40, loai: 'Mô phỏng 3D', can: 'Khái niệm lực, khối lượng' },
   { ma: 'moment' },
   { ten: 'Chân đế và điều kiện đứng vững', mt: 'Dự đoán được khi nào robot đổ dựa vào trọng tâm và vùng chân đế.', phut: 40, loai: 'Mô phỏng 3D', can: 'Trọng tâm, moment lực' }] },
  { ten: 'Điện, cảm biến và phản hồi', bai: [
   { ten: 'Mạch nguồn và dòng điện trong robot', mt: 'Chỉ ra được đường đi của điện từ pin đến động cơ.', phut: 40, loai: 'Mô phỏng 3D', can: 'Mạch điện đơn giản' },
   { ten: 'Cảm biến quán tính và góc nghiêng', mt: 'Giải thích được robot biết mình đang nghiêng bằng cách nào.', phut: 40, loai: 'Mô phỏng 3D', can: 'Góc, lực' },
   { ten: 'Vòng điều khiển kín', mt: 'Mô tả được chu trình đọc, nghĩ, gửi, làm, báo lại.', phut: 35, loai: 'Mô phỏng 3D', can: 'Hai bài trước' }] },
  { ten: 'Lập trình bước đi', bai: [
   { ten: 'Thuật toán của một chu kì bước', mt: 'Chia được một bước đi thành pha chống và pha vung theo đúng thứ tự.', phut: 40, loai: 'Lập trình khối', can: 'Khớp và trục quay' },
   { ten: 'Cấu trúc lặp và rẽ nhánh trong điều khiển bước đi', mt: 'Rút gọn được chương trình bằng vòng lặp và xử lí được vật cản.', phut: 45, loai: 'Lập trình khối', can: 'Bài trước' },
   { ten: 'Dự án: Cải tiến bàn chân để tăng độ vững', mt: 'Đề xuất, thử nghiệm và trình bày được một phương án có số liệu.', phut: 90, loai: 'Dự án', can: 'Toàn bộ lộ trình' }] }] },

thpt: { bac: 'THPT', ten: 'Điều khiển và dạy robot', mota: 'Mô tả chuyển động bằng toán học, điều khiển khớp, để robot tự học đi và kiểm chứng bằng số liệu.', trinhdo: 'Dành cho lớp 10 đến lớp 12',
 mon: 'Toán, Vật lí, Tin học',
 dat: ['Mô tả vị trí bàn chân bằng vector và lượng giác', 'Giải thích vì sao khớp rung và cách hạn chế', 'Tính và diễn giải sai số RMS, độ lệch chuẩn', 'Phân tích bài toán theo trạng thái, hành động, phần thưởng', 'Thiết kế và đánh giá hàm thưởng', 'So sánh hai cách dạy robot: bằng phần thưởng và bằng làm mẫu', 'Viết báo cáo khoa học ngắn về Sim2Real'],
 chang: [
  { ten: 'Động học của chân robot', bai: [
   { ten: 'Hệ tọa độ và vector trong robot', mt: 'Biểu diễn được vị trí các khớp bằng vector.', phut: 45, loai: 'Mô phỏng 3D', can: 'Vector trong mặt phẳng' },
   { ten: 'Động học thuận của chân hai khâu', mt: 'Lập được công thức vị trí bàn chân theo góc hông và góc gối.', phut: 45, loai: 'Lập trình Python', can: 'Tỉ số lượng giác' }] },
  { ten: 'Điều khiển khớp và đo lường', bai: [
   { ten: 'Dao động tắt dần tại khớp robot', mt: 'Nhận biết được các chế độ tắt dần từ đồ thị.', phut: 45, loai: 'Mô phỏng 3D', can: 'Dao động điều hòa' },
   { ten: 'Bộ điều khiển tỉ lệ – vi phân (PD)', mt: 'Chỉnh được Kp, Kd để khớp bám nhanh và ít rung.', phut: 45, loai: 'Mô phỏng 3D', can: 'Dao động tắt dần' },
   { ten: 'Sai số phép đo và chỉ số RMS', mt: 'Tính được RMS và dùng nó để so sánh hai nguyên mẫu.', phut: 45, loai: 'Phân tích số liệu', can: 'Trung bình, phương sai' }] },
  { ten: 'Học tăng cường', bai: [
   { ten: 'Mô hình trạng thái, hành động, phần thưởng', mt: 'Mô tả được một nhiệm vụ dưới dạng bài toán học tăng cường.', phut: 40, loai: 'Bài đọc', can: 'Vòng điều khiển kín' },
   { ma: 'ham-thuong' },
   { ten: 'Mạng nơ-ron và chính sách điều khiển', mt: 'Giải thích được mạng nhận 39 giá trị quan sát và xuất 10 góc khớp như thế nào.', phut: 45, loai: 'Mô phỏng 3D', can: 'Hàm thưởng, chính sách' }] },
  { ten: 'Tay máy và dạy robot bằng làm mẫu', bai: [
   { ten: 'Tải trọng và điểm làm việc của tay kẹp', mt: 'Tính được tải trọng còn lại khi biết khối lượng bàn kẹp và xác định được điểm làm việc.', phut: 45, loai: 'Mô phỏng 3D', can: 'Moment lực, vector' },
   { ten: 'Điều khiển từ xa: tay dẫn và tay theo', mt: 'So sánh được điều khiển một chiều và hai chiều có phản hồi lực.', phut: 45, loai: 'Mô phỏng 3D', can: 'Bộ điều khiển PD' },
   { ten: 'Học bắt chước từ dữ liệu làm mẫu', mt: 'Phân biệt được học bắt chước với học tăng cường và chọn được cách phù hợp cho một nhiệm vụ.', phut: 45, loai: 'Phân tích số liệu', can: 'Hàm thưởng, chính sách' }] },
  { ten: 'Từ mô phỏng ra robot thật', bai: [
   { ten: 'Khoảng cách giữa mô phỏng và thực tế', mt: 'Chỉ ra được các nguồn sai khác và đo được mức chênh lệch.', phut: 45, loai: 'Phân tích số liệu', can: 'Chỉ số RMS' },
   { ten: 'Ngẫu nhiên hóa miền mô phỏng', mt: 'Giải thích được vì sao phải thay đổi điều kiện khi huấn luyện.', phut: 45, loai: 'Mô phỏng 3D', can: 'Bài trước' },
   { ten: 'Dự án: Báo cáo khoa học về khoảng cách Sim2Real', mt: 'Viết được báo cáo có giả thuyết, số liệu và kết luận.', phut: 135, loai: 'Dự án', can: 'Toàn bộ lộ trình' }] }] }
};

// Đạt bài kiểm tra trong một chặng thì lắp thêm phần robot tương ứng: [nhóm khớp trong js/robot3d.js, tên hiện ra]
LOTRINH.thcs.lap = [[['ankle'], 'bàn chân'], [['knee'], 'cẳng chân và khớp gối'], [['root', 'pitch', 'roll', 'yaw'], 'hông và đùi'], [['than'], 'thân máy']];
LOTRINH.thpt.lap = [[['ankle'], 'bàn chân'], [['knee'], 'cẳng chân và khớp gối'], [['yaw'], 'đùi'], [['root', 'pitch', 'roll'], 'khớp hông'], [['than'], 'thân máy']];

window.THANGDO = ['Hoàn toàn không đồng ý', 'Không đồng ý', 'Bình thường', 'Đồng ý', 'Hoàn toàn đồng ý'];
window.PHANHOI = [['hieu', 'Em hiểu nội dung chính của bài.'], ['tutin', 'Em tự tin làm được bài tập tương tự.'], ['mophong', 'Mô phỏng 3D giúp em hiểu hơn so với chỉ đọc chữ.'], ['hungthu', 'Bài học khiến em muốn tìm hiểu thêm.'], ['dokho', 'Độ khó của bài phù hợp với em.']];
window.BAI = {};
