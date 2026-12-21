# TOPIK 180 · Tổng hợp sửa lỗi rà soát từng chương, từng bài (#96–#101)

## Các ticket đã xử lý

### [#96 · AUDIT-01 · Sửa trùng mã ngữ pháp `g-t1-07` và `g-t1-08`](https://github.com/LinhHH21/topik-180/issues/96)

Đổi hai mã trùng lặp trong `src/data/grammar-bank-extended.ts` (`N + 은 / 는`, `N + 이 / 가`) thành `g-t1-27` và `g-t1-28`, đảm bảo toàn bộ 80 mẫu ngữ pháp có mã duy nhất trên cả 180 ngày.

### [#97 · AUDIT-03 · Sửa lỗi cắt giữa từ trong bài Điền từ trong ngữ cảnh](https://github.com/LinhHH21/topik-180/issues/97)

Cập nhật `ContextPractice` trong `src/components/ExtraPractice.tsx` để chỉ khớp nguyên từ hoặc tiền tố từ đứng đầu token kèm tiểu từ hợp lệ và thay đúng ranh giới từ — xử lý dứt điểm 26 lỗi cắt giữa từ (như `할아버지께서`, `걸어서`, `갑자기`, `쓰레기도`, `확대가`).

### [#98 · AUDIT-04 · Sửa lỗi tra từ bài Đọc ghép tiền tố sai nghĩa](https://github.com/LinhHH21/topik-180/issues/98)

Cập nhật thuật toán tra từ trong `src/app/day/[day]/page.tsx` để chỉ chấp nhận khớp tiền tố khi hậu tố còn lại là tiểu từ/đuôi chia hợp lệ của tiếng Hàn (loại trừ `새우기보다 → 새우`, `사고력이 → 사고`, `실시간으로 → 실시`, `의사소통에 → 의사`, `지원자일수록 → 지원`, `마련이다 → 마련`, `자연스럽게 → 자연`) mà vẫn giữ nguyên tra danh từ ghép (`점심시간에`, `사이즈에`, `기차표에`).

### [#99 · AUDIT-05 · Sửa 12 mẹo phát âm ở bài Nói và ví dụ `까페` ở bảng Hangul](https://github.com/LinhHH21/topik-180/issues/99)

- Sửa 12 mẹo `tipVi` trong `src/data/lesson-scenarios.ts` (lặp `[될까요/될까요]`, sai chuẩn `확인해서 → [화기내서]`, ghi biến âm cho từ không đổi và ghi nhầm tên quy tắc Bật hơi hóa / Patchim đôi / 7 âm đại diện thành Nối âm).
- Thay ví dụ sai chính tả ngoại lai `까페` trong `src/data/hangul-guide.ts` bằng từ chuẩn âm căng `까치` (chim ác là).

### [#100 · AUDIT-06 · Khởi động 4 từ khóa bài Đọc bám sát đoạn đọc và ánh xạ Seoul 1A cho chủ đề Bệnh viện](https://github.com/LinhHH21/topik-180/issues/100)

- `ReadingSection` ưu tiên chọn 4 từ khóa xuất hiện thực tế trong đoạn đọc trước khi lấp đầy từ danh sách ngày.
- Bổ sung ánh xạ `SEOUL_BY_SCENARIO["p1-s9"]` trong `src/data/curriculum.ts` cho chủ đề Bệnh viện & Hiệu thuốc (Ngày 9, 19, 29, 39, 49, 59).

### [#101 · AUDIT-02 · Sửa lỗi nghĩa tiếng Việt, tách nghĩa trùng và thay 30 ví dụ giữ chỗ](https://github.com/LinhHH21/topik-180/issues/101)

- Sửa `팔십` (`"팔십"` → `"tám mươi (Hán-Hàn)"`), `찌개` (`"jigae"` → `"canh hầm đặc (jjigae)"`), `시설` và `전문` (hết cắt cụt `...`), `맨` và `그다지` (hết lỗi dấu chấm/khoảng trắng).
- Phân biệt rõ nghĩa tiếng Việt cho các cặp từ đồng nghĩa trong cùng ngày (số thuần Hàn vs Hán-Hàn ở Ngày 52–53, và Ngày 40, 45, 46).
- Bổ sung 30 câu ví dụ tiếng Hàn kèm bản dịch tiếng Việt tự nhiên thay thế toàn bộ câu giữ chỗ `오늘 ‘...’이라는 단어를 배웠어요.`, giữ nguyên 2.880 mã thẻ SRS cũ.

## Kiểm tra bản dựng

Chạy `npm run typecheck`, `npm run lint`, `npm run build` và `npx playwright test` (67/67 bài kiểm thử đạt).
