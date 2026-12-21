# Kiểm tra hiệu năng TOPIK 180

## Cách đo lại

Dùng Node 22, cài phụ thuộc bằng pnpm, chạy `pnpm exec playwright install chromium`. Chạy `pnpm build`, sau đó `pnpm start`. Trong cửa sổ khác, chạy lần lượt

```sh
node scripts/performance.mjs --repeat=2
node scripts/performance.mjs --slow
node scripts/performance.mjs https://topik-180.vercel.app --repeat=2
```

Mỗi dòng JSON ghi một lượt Chromium với hồ sơ mới, khung 390 × 844, không dùng service worker, CPU chậm 4 lần. Chế độ `--slow` thêm độ trễ 150 ms, giới hạn tải xuống 1,6 Mbps và tải lên 0,75 Mbps. Đây là mô phỏng trên máy tính.

- `readyMs` ghi thời điểm có tiêu đề và trạng thái học. Với từ điển, đợi thêm trang kết quả đầu tiên. Với ngày 1, đợi thẻ đầu tiên.
- `ttfb`, `fcp`, `lcp` dùng mili giây. Lấy mẫu sau khi sẵn sàng 2,1 giây. `blockingMs` cộng phần vượt 50 ms của tác vụ dài cho tới lúc lấy mẫu.
- `slowest` ghi đường dẫn, thời điểm bắt đầu và thời lượng của bốn tài nguyên chậm nhất. Không ghi chuỗi truy vấn. `measuredKiB` chỉ tính phần thân đã mã hóa mà Resource Timing cho phép đọc.
- `keyMs` ghi sự kiện keydown được Chromium báo khi gõ han, cách nhau 400 ms. Thời gian được làm tròn và có ngưỡng 16 ms. Đây là mẫu thử cho bàn phím, không đại diện INP thực địa.

## Kiểm thử tự động

Sau khi build, `pnpm test:e2e` chạy cả `e2e/performance.spec.ts`. Kiểm tra giới hạn JavaScript đã tải ở kích thước điện thoại và dưới 1.100 phần tử HTML. Ngưỡng là 350 KiB cho ngày 1 và từ điển, 320 KiB cho lộ trình, 300 KiB cho SRS. Kịch bản 180 ngày tạo dữ liệu trong hồ sơ trình duyệt biệt lập, kiểm tra cả sáu tháng, yêu cầu ID của thẻ đến hạn và chấm thẻ. Kiểm thử ngoại tuyến tải bài nghe rồi mở ngữ pháp và từ vựng khi đã ngắt mạng.

## Dữ liệu và quyền riêng tư

Chỉ bật báo cáo trong Cài đặt khi người học đồng ý trên thiết bị. Sau khi tải lại, trình duyệt có thể gửi tên và giá trị LCP, INP hoặc CLS đến `/api/performance`. Ứng dụng ghi các mẫu hợp lệ với tiền tố `web-vital` trong nhật ký máy chủ. Mẫu không có URL, mã người dùng, câu trả lời hay từ khóa. Trình duyệt có thể chỉ gửi INP và CLS khi ẩn hoặc rời trang. Không dùng các mẫu này để suy ra số người học.

Từ điển tải chỉ mục tĩnh cho 3.600 từ. Mọi thao tác gõ và lọc diễn ra trên thiết bị. Trang SRS gửi danh sách ID thẻ giáo trình đến hạn hoặc số ngày của bộ khởi động cho `/api/review`. Từ tự thêm được tra tại máy. Cần mạng khi mở bộ SRS có thẻ giáo trình. Người học vẫn có thể lưu bài và audio để mở từng ngày ngoại tuyến.

## Số đo ngày 21/12/2026

Vercel, commit `ebe2851`. Hai lượt mạng không giới hạn và một lượt mô phỏng mạng chậm. Từ điển tại mốc này chưa tải trước chỉ mục. Các cột thời gian dùng ms. Tốc độ máy, tải nền và bộ nhớ đệm CDN có thể ảnh hưởng kết quả.

Trang | Lượt | TTFB | FCP | LCP | Sẵn sàng | JS (KiB) | Phần tử
---|---|---:|---:|---:|---:|---:|---:
/day/1 | 1 | 398 | 772 | 3164 | 4635 | 320 | 393
/dictionary | 1 | 172 | 572 | 1256 | 5489 | 343 | 477
/roadmap | 1 | 185 | 388 | 3352 | 5181 | 306 | 613
/review | 1 | 156 | 364 | 700 | 2674 | 307 | 247
/ | 1 | 156 | 592 | 1276 | 3105 | 300 | 440
/day/1 | 2 | 162 | 484 | 3416 | 4504 | 320 | 389
/dictionary | 2 | 707 | 1084 | 1620 | 5760 | 343 | 476
/roadmap | 2 | 399 | 732 | 2812 | 4311 | 306 | 613
/review | 2 | 168 | 576 | 844 | 2841 | 307 | 247
/ | 2 | 172 | 564 | 2176 | 4402 | 300 | 440
/day/1 | 1,6 Mbps | 565 | 1288 | 5148 | 6458 | 320 | 393
/dictionary | 1,6 Mbps | 167 | 808 | 1440 | 8621 | 343 | 476
/roadmap | 1,6 Mbps | 156 | 728 | 4540 | 5951 | 306 | 612
/review | 1,6 Mbps | 149 | 1224 | 1772 | 3467 | 307 | 246
/ | 1,6 Mbps | 149 | 1012 | 2088 | 3741 | 300 | 439

### Điều tra ngày 1 (#91)

Ở mốc `7261fd1`, lượt chậm có TTFB 1.435 ms, FCP 13.600 ms và LCP 16.256 ms. Phần lớn thời gian nằm giữa byte đầu tiên và lần vẽ đầu. Lượt còn lại có LCP 5.204 ms. Cả hai lần đều MISS trên Vercel. Không có đủ dữ liệu mạng từ lần chậm để kết luận nguyên nhân duy nhất.

Sau khi tạo sẵn 180 bài, tách mã và bỏ CSS font chặn hiển thị, cả hai lượt đo thông thường ngày 1 đều HIT. Kiểm tra các tài nguyên tải lâu nhất theo dạng đường dẫn, thời điểm bắt đầu và thời lượng (ms)

```json
[["/api/tts",3642,1014],["/css2",2296,699],["/_next/static/chunks/23eb4ee7-105e32e87a67976b.js",468,491],["/_next/static/chunks/7036-61850319909d4cd5.js",473,489]]
[["/css2",1808,376],["/_next/static/chunks/7036-61850319909d4cd5.js",209,332],["/_next/static/chunks/5310-176c0d36b71caef1.js",211,330],["/_next/static/chunks/4563-aa84ea5d255c3404.js",211,330]]
[["/_next/static/chunks/7036-61850319909d4cd5.js",744,1698],["/_next/static/chunks/23eb4ee7-105e32e87a67976b.js",738,1658],["/_next/static/chunks/9342-bb87aa01d73a5a7f.js",740,1567],["/api/tts",5834,1297]]
```

Trang lộ trình giảm từ khoảng 2.365 phần tử xuống còn 613 nhờ hiển thị một tháng. Trên mạng mô phỏng, từ điển có LCP thấp nhưng kết quả đầu tiên chỉ tương tác được sau khoảng 8,6 giây. Theo dõi cả thời gian sẵn sàng và độ trễ gõ để tránh đánh giá chỉ dựa trên LCP.
