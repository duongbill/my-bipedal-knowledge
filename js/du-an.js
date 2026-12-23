// Trang "Dự án", "Chương trình học", "Tiểu học" và thẻ ba cấp học.
// Số liệu lấy từ báo cáo dự án A2.LC.H,P. Sửa chữ và số ở đây.
(() => {
const hinh = (f, w, h, alt, t) => `<figure><img src="${f}" alt="${alt}" width="${w}" height="${h}" loading="lazy"><figcaption>${t}</figcaption></figure>`;
const bang = (h, r) => `<div class="cuon"><table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x => `<tr>${x.map((y, i) => i ? `<td>${y}</td>` : `<th scope="row">${y}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const MUC = [
['van-de', 'Vì sao làm robot này', `
 <p>Robot hai chân đi được ở nơi con người đi: bậc thang, lối hẹp, ngưỡng cửa. Nhưng học sinh khó có một con để tìm hiểu tận bên trong.</p>
 <ul><li><b>Bộ kit robot giáo dục</b> dễ dùng nhưng che kín phần điều khiển và thuật toán.</li><li><b>Robot nghiên cứu</b> cho sửa sâu nhưng quá đắt. Unitree G1 có giá khởi điểm khoảng 16.000 USD.</li><li><b>Robot tự làm giá rẻ</b> hay có khớp rơ và phản ứng trễ. Robot đi tốt trong máy tính, ra ngoài lại ngã.</li></ul>
 <p>Nhóm đặt câu hỏi: làm sao để một robot in 3D giá rẻ học đi trên máy tính, rồi đi được như vậy ngoài đời thật?</p>`],
['robot', 'Robot My Bipedal', `
 ${hinh('tai-lieu/hinh/dong-co-can-id.webp', 1100, 788, 'Bản vẽ phân rã robot: thân, pin và năm động cơ của một chân, có ghi tên từng khớp', 'Mỗi chân có 5 động cơ: ba ở hông, một ở gối, một ở cổ chân')}
 ${bang(['Hạng mục', 'Thông số'], [['Khối lượng', '8,4 kg'], ['Kích thước', 'Cao 550 mm, hông rộng 195 mm'], ['Khớp có động cơ', '10, mỗi chân 5 khớp'], ['Khung', '38 chi tiết in 3D bằng nhựa ABS pha sợi carbon'], ['Động cơ', 'Loại hộp số tỉ số thấp, gắn thẳng tại từng khớp'], ['Máy tính trên robot', 'Radxa Rock 5B+, ra lệnh 50 lần mỗi giây'], ['Nguồn', 'Pin 36 V, 5000 mAh'], ['Chi phí vật tư', 'Dưới 30 triệu đồng']])}
 <p>Bàn chân tháo ra được để thay bằng tay kẹp, mất khoảng 15 phút mỗi bên. Phần cứng của chế độ hai tay đã xong, phần điều khiển sẽ làm ở giai đoạn sau.</p>`],
['cach-lam', 'Bốn cách kéo mô phỏng lại gần đời thật', `
 <ol class="buoc"><li><h3>Bỏ thanh nối, gắn động cơ vào khớp</h3><p>Bản đầu truyền lực xuống gối bằng thanh nhựa, chốt mòn dần nên khớp bị rơ. Bản thứ hai gắn động cơ ngay tại khớp.</p></li><li><h3>Đo động cơ thật</h3><p>Cho từng khớp lắc từ chậm đến nhanh, ghi lại độ lệch và độ trễ, rồi chỉnh mô phỏng cho khớp với số đo.</p></li><li><h3>Tập trong nhiều điều kiện khác nhau</h3><p>4096 robot ảo cùng tập đi. Khối lượng, ma sát sàn và độ trễ thay đổi quanh giá trị đã đo.</p></li><li><h3>Qua đủ 6 cổng mới chạy thật</h3><p>Chương trình điều khiển phải đạt từng bước kiểm tra trước khi nạp vào robot.</p></li></ol>
 <div class="so-sanh"><p>Độ lệch giữa khớp thật và khớp mô phỏng, trước và sau khi bỏ thanh nối</p><dl><div><dt>Khớp gối</dt><dd>41,7 % <span>còn</span> 8,3 %</dd></div><div><dt>Khớp cổ chân</dt><dd>16,7 % <span>còn</span> 3,8 %</dd></div></dl></div>`],
['sau-cong', 'Sáu cổng kiểm tra', bang(['Cổng', 'Yêu cầu', 'Kết quả'], [['1. Quá trình học', 'Điểm thưởng ổn định, ít ngã', 'Đạt sau 3000 vòng huấn luyện'], ['2. Mô phỏng Isaac Sim', 'Đi đúng tốc độ được giao', 'Lệch 0,02 đến 0,06 m/s'], ['3. Bị đẩy trong mô phỏng', 'Đứng vững ít nhất 95 % số lần', '96,2 %'], ['4. Mô phỏng MuJoCo', 'Vẫn đi tốt trong phần mềm khác', 'Thân nghiêng 1,4°'], ['5. Sức của động cơ', 'Dưới 80 % giới hạn', 'Cao nhất 72 %'], ['6. Treo robot thật trên giá', 'Khớp chạy mượt, động cơ dưới 50 °C', '41 °C']])],
['ket-qua', 'Kết quả trên robot thật', `
 <div class="doi-anh">${hinh('anh/mo-phong-isaac.webp', 770, 447, 'Nhiều robot ảo tập đi trên nền lưới', 'Tập đi trong mô phỏng')}${hinh('tai-lieu/hinh/that-di-thang.webp', 480, 316, 'Robot thật đang đi trong hành lang', 'Robot thật đi trong hành lang')}</div>
 <p>Robot đi ổn định ở tốc độ 0,2–0,3 m/s trên sàn phẳng. Sai số tốc độ ngoài đời cao hơn trong mô phỏng trung bình 16,9 %, đạt mục tiêu dưới 20 %.</p>
 ${bang(['Tình huống', 'Số lần thử', 'Số lần ngã', 'Chênh lệch với mô phỏng'], [['Đứng yên', 10, 0, '0 %'], ['Đi thẳng 0,1–0,3 m/s', 20, 0, '13,3 %'], ['Đi thẳng 0,5 m/s', 10, 2, '16,0 %'], ['Rẽ hướng chậm', 15, 1, '15,0 %'], ['Đổi lệnh đột ngột', 10, 4, '20,0 %'], ['Bị đẩy nhẹ', 10, 3, '20,0 %']])}`],
['tiep-theo', 'Còn hạn chế gì, làm gì tiếp', `
 <ul><li>Robot mới đi trên mặt phẳng, chưa thử cầu thang hay nền gồ ghề.</li><li>Robot dễ ngã khi đổi lệnh đột ngột hoặc đi nhanh tới 0,5 m/s.</li><li>Khung nhựa vẫn cong nhẹ khi va đập mạnh. Nhóm dự định thay giá đỡ ở hông và gối bằng nhôm.</li><li>Giai đoạn sau, robot sẽ học dùng hai tay để nhặt và phân loại đồ vật.</li></ul>`],
['hoc-lieu', 'Từ dự án đến bài học', `
 <p>Mỗi phần việc của dự án trở thành một bài học: lắp chân robot, tìm hiểu lực ở khớp gối, viết luật thưởng cho robot tập đi. Học sinh thử trên mô hình 3D trước, công thức đến sau.</p>
 <div class="hang"><a class="nut" href="#/lo-trinh">Xem chương trình học</a><a class="nut phu" href="#/tai-lieu">Đọc giáo trình kỹ thuật</a></div>`]];

let mat = null;
window.trangDuAn = (app, neo) => {
 app.innerHTML = `<header class="bia-da"><div><h1>Dự án My Bipedal</h1><p>Robot hai chân in 3D giá rẻ do học sinh trung học chế tạo. Robot tự tập đi trong mô phỏng, rồi đi bằng đôi chân thật.</p><p class="nho">Dự án dự thi Nghiên cứu khoa học kĩ thuật dành cho học sinh trung học, năm học 2026–2027. Lĩnh vực: Robot và máy thông minh.</p></div><img src="tai-lieu/hinh/that-di-thang.webp" alt="Robot thật đang đi trong hành lang" width="480" height="316"></header>
 <div class="trang-da"><nav aria-label="Nội dung trang">${MUC.map(m => `<a href="#/du-an/${m[0]}">${m[1]}</a>`).join('')}</nav><article>${MUC.map(m => `<section id="${m[0]}"><h2>${m[1]}</h2>${m[2]}</section>`).join('')}</article></div>`;
 const a = [...app.querySelectorAll('.trang-da nav a')], s = [...app.querySelectorAll('.trang-da section')];
 mat?.disconnect(); mat = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) a.forEach((l, i) => l.toggleAttribute('data-on', s[i] == x.target)) }), { rootMargin: '-20% 0px -70%' }); s.forEach(x => mat.observe(x));
 const d = neo && document.getElementById(neo); if (d) d.scrollIntoView(); else scrollTo(0, 0) };

// Ba cấp học, dùng chung cho trang chủ và trang Chương trình học
window.theBac = dem => `<div class="bac3">${[
 ['tieu-hoc', 'Tiểu học', 'Làm quen với robot', 'Gọi tên bộ phận, lắp robot và ra lệnh bằng khối hình.', 'Lớp 3 đến lớp 5', '6 bài, đã mở 1 bài mẫu', '<img src="anh/tac-gia-a.webp" alt="" width="648" height="1000" class="nv">'],
 ['thcs', 'THCS', LOTRINH.thcs.ten, 'Tìm hiểu cấu tạo, lực, cảm biến và lập trình bước đi.', 'Lớp 6 đến lớp 9', dem.thcs + ' bài, đã mở 1 bài mẫu', '<img src="anh/chang/thcs-4.webp" alt="" width="960" height="540">'],
 ['thpt', 'THPT', LOTRINH.thpt.ten, 'Dùng toán, vật lí và lập trình để robot tự học đi.', 'Lớp 10 đến lớp 12', dem.thpt + ' bài, đã mở 1 bài mẫu', '<img src="anh/chang/thpt-5.webp" alt="" width="960" height="540">']
].map(x => `<a href="#/lo-trinh/${x[0]}"><span class="anh">${x[6]}</span><span class="chu"><b>${x[1]}</b><strong>${x[2]}</strong><span>${x[3]}</span><small>${x[4]}. ${x[5]}.</small></span></a>`).join('')}</div>`;

window.trangChuongTrinh = (app, dem) => { app.innerHTML = `<div class="ct3"><h1>Chương trình học</h1><p class="phu1">Cùng một robot, mỗi cấp tìm hiểu sâu hơn một bậc.</p>${theBac(dem)}
 <section class="cach"><h2>Mỗi bài học diễn ra thế nào</h2><ol class="buoc"><li><h3>Đoán trước</h3><p>Đọc một trang truyện tranh ngắn rồi chọn điều em nghĩ sẽ xảy ra.</p></li><li><h3>Thử trên robot 3D</h3><p>Kéo, đẩy, chỉnh số và ghi lại kết quả.</p></li><li><h3>Hiểu và luyện tập</h3><p>Đọc lời giải thích, làm bài tập có gợi ý.</p></li><li><h3>Kiểm tra</h3><p>Đúng từ 7/10 và xong nhiệm vụ 3D thì mở bài tiếp theo.</p></li></ol><p>Các bước trên dành cho THCS và THPT. Bài Tiểu học là những màn chơi ngắn: mỗi màn học một điều mới, sai thì làm lại, cuối bài có 5 câu Thử tài.</p></section></div>`; scrollTo(0, 0) };

window.trangTieuHoc = app => { app.innerHTML = `<div class="ct3"><p class="duong"><a href="#/lo-trinh">Chương trình học</a> / Tiểu học</p><h1>Tiểu học: Làm quen với robot</h1><p class="phu1">Dành cho lớp 3 đến lớp 5. Ít chữ, nút to, học bằng cách lắp và thử.</p>
 <div class="tacgia"><img src="anh/tac-gia-a.webp" alt="" width="648" height="1000"><div><h2>Bài mẫu: Ra lệnh cho robot</h2><p>Robot sắp hết pin rồi! Em kéo các khối lệnh, viết chương trình đưa bạn ấy tới cục pin nhé.</p><a class="nut choi-vao" href="#/choi/ra-lenh">Chơi ngay</a></div></div>
 <section class="cach"><h2>Em sẽ học gì</h2><ol class="buoc"><li><h3>Cơ thể robot</h3><p>So chân robot với chân mình: hông, gối, cổ chân.</p></li><li><h3>Lắp robot</h3><p>Kéo từng bộ phận vào đúng chỗ, đúng thứ tự.</p></li><li><h3>Robot biết mình nghiêng</h3><p>Tìm hiểu pin, máy tính và cảm biến giữ thăng bằng.</p></li><li><h3><a href="#/choi/ra-lenh">Ra lệnh cho robot</a></h3><p>Kéo thả khối lệnh kiểu Scratch để robot tới đích. Đã có bài mẫu.</p></li><li><h3>Dạy robot bằng sao thưởng</h3><p>Thưởng sao khi robot làm đúng và xem nó thay đổi.</p></li><li><h3>Thử thách cuối</h3><p>Đưa robot đi qua một đường có vật cản.</p></li></ol></section>
 <section class="cach choi-gv"><h2>Dành cho thầy cô và phụ huynh</h2><p>Bài "Ra lệnh cho robot" gồm 11 màn, dự kiến 35 phút, chia được thành hai buổi (màn 1 đến 6, màn 7 đến 11). Em lập trình bằng cách kéo thả khối lệnh như trong Scratch. Bài hợp với nội dung thực hiện công việc theo các bước và làm quen lập trình trực quan của môn Tin học. Sau bài này, em có thể:</p><ul><li>Nói được lệnh là gì, chương trình là gì.</li><li>Ghép được các khối lệnh đúng thứ tự để robot tới đích.</li><li>Tìm và sửa được một khối sai trong chương trình.</li><li>Dùng được khối "lặp lại" để chương trình ngắn hơn.</li></ul><p>Qua mỗi màn, em nhận một thẻ "Từ mới". Thầy cô có thể dừng lại để em nhắc lại bằng lời của mình. Màn cuối là 5 câu Thử tài, đúng từ 4 câu thì đạt và được làm lại nhiều lần.</p><p>Màn 2 cần em đứng dậy vận động, nên chừa khoảng trống quanh ghế. Lớp có ít máy thì hai em học chung: một em chỉ đường, một em kéo khối.</p></section></div>`; scrollTo(0, 0) };
})();
