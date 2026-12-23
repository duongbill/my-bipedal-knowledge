# Ảnh minh họa tạo bằng AI

Tài liệu có sẵn 10 chỗ chờ ảnh AI. Mỗi chỗ được đánh dấu trong file `.md` bằng một dòng như sau:

```
<!-- anh-ai: robot-nga | Không có bộ điều khiển, robot đổ sụp như con rối đứt dây -->
```

Khi chưa có ảnh, dòng này không hiện gì trên web. Muốn ảnh hiện ra:

1. Dán prompt bên dưới vào công cụ tạo ảnh (ChatGPT, Gemini, Midjourney…).
2. Lưu ảnh vào **thư mục này** với đúng tên, ví dụ `robot-nga.png`. Hỗ trợ đuôi `.webp`, `.png`, `.jpg`. Nên dùng tỉ lệ 16:9 và bề rộng khoảng 1600 px. Nên nén sang WebP cho nhẹ.
3. Chạy `npm run build` ở thư mục gốc của web.

Chú thích dưới ảnh lấy từ phần sau dấu `|`, và web tự ghi thêm "(ảnh minh họa tạo bằng AI)".

## Phong cách chung (dán kèm vào mọi prompt)

> Warm, friendly semi-realistic cartoon digital illustration, soft studio lighting, clean background, color palette of mustard yellow (#fcc038), burnt orange (#c4470d), cream (#fdf6e6) and deep navy (#12304b). The robot is a small black 3D-printed bipedal robot about 40 cm tall: a boxy torso open at the top showing a green single-board computer and wires, two legs with no arms, each leg having round black disc-shaped actuators at the hip, knee and ankle, and flat rounded feet. No text, no letters, no logos, no watermark. 16:9.

Nếu công cụ cho phép đưa ảnh tham chiếu, hãy đính kèm `../robot-that.webp` để robot giống thật hơn. Mascot `anh/mascot.png` của web cũng theo đúng phong cách này.

## Danh sách ảnh

| Tên file | Ở mục | Prompt (ghép với phong cách chung) |
|---|---|---|
| `bia-tong-quan` | Trang tổng quan | The robot taking its first wobbly steps on a cream-colored floor, little motion lines around its feet, a trail of footprints behind it changing from messy to neat, cheerful mood. |
| `robot-nga` | 3.3 | The robot collapsed on the floor like a puppet with cut strings, legs folded awkwardly, a few comic stars spinning above it, in a simple blue grid simulation world. |
| `lo-xo-giam-chan` | 4.1 | Close-up of the robot's leg where each joint is shown connected to a stylized metal spring and a small hydraulic damper, illustrating a spring-damper system holding the leg in place, educational diagram feel. |
| `phong-tap` | 5.1 | A huge bright training hall seen from above with hundreds of identical small robots in neat rows, some walking, some falling, glowing score numbers floating above them, sense of massive parallel practice. |
| `cham-diem` | 5.7 | The robot walking along a dashed arrow path, golden stars popping up when it stays on the path, small red minus signs when it wobbles or slips, game-like scoreboard mood. |
| `ngau-nhien-hoa` | 5.9 | A grid of six small tiles, each showing the same robot in a different world: icy slippery floor, rough carpet, carrying a heavy backpack, a slightly tilted floor, a stronger and a weaker version glowing differently. |
| `gpu-huan-luyen` | 6.3 | A graphics card chip drawn as a glowing city seen from above, where thousands of tiny robots walk along the circuit traces like streets, night scene with yellow and orange lights. |
| `sim2sim` | 8.6 | The robot stepping through a glowing doorway between two simulation worlds: on the left a grey checkered-floor world, on the right a dark starry sky with a blue tiled floor, its "brain" shown as a small glowing chip it carries along. |
| `di-duoc` | 8.7 | The robot walking confidently across a finish line ribbon on a blue tiled simulation floor under a starry sky, confetti in yellow and orange, triumphant mood. |
| `robot-that` | Phụ lục I | The robot stepping out of a laptop screen into a real university lab hallway with white tiled floor, half of its body still rendered as simulation wireframe, half real. |

## Lưu ý

- Ảnh AI chỉ để minh họa cho sinh động. Mọi con số và chi tiết kỹ thuật vẫn lấy theo chữ và sơ đồ trong tài liệu.
- Kiểm tra ảnh trước khi dùng: robot phải có **2 chân, không có tay**, và trong ảnh không có chữ sai.
