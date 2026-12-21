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
