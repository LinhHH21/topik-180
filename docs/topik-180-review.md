# Đánh giá TOPIK 180 ngày 21/12/2026

**Ưu tiên cho lần cập nhật tới** là giúp người học hiểu đúng ví dụ, nhận phản hồi đáng tin khi viết và bắt đầu học ngay trên điện thoại. Có thể giữ nguyên lộ trình, cơ chế ôn cách quãng và quy tắc mở bài ở mức 80% trong đợt này.

## 1. Sửa phản hồi chấm viết trước khi dùng điểm để đánh giá năng lực

**Thử nghiệm có thể lặp lại.** Chọn đề câu 53 về tỷ lệ học ngoại ngữ qua ứng dụng di động. Chạy bộ chấm cục bộ với chuỗi `"조사 결과 증가 원인 전망이다. ".repeat(12).trim()`. Bài dài 215 ký tự, không nêu số liệu, vẫn nhận **30/30** và nhãn “Đạt chuẩn TOPIK 4–5”. Thử nghiệm chỉ áp dụng cho bộ chấm cục bộ.

[Hàm chấm](../src/app/api/ai/grade-writing/route.ts#L15) cho sẵn 8 điểm, cộng 6 cho độ dài, 5 cho đuôi câu và tối đa 11 cho bốn nhóm từ khóa. Hàm chưa đối chiếu bài với biểu đồ. [Trang thống kê](../src/app/analytics/page.tsx#L39) gộp điểm này với cả bài xếp câu sơ cấp vào chỉ số viết.

- Trước mắt, đổi nhãn thành “Kiểm tra hình thức”, hiển thị độ dài, lỗi lặp, đuôi câu và các cấu trúc đã dùng. Bỏ suy đoán cấp TOPIK từ kết quả này. Giữ lịch sử để người học xem lại.
- Tách điểm luyện câu cơ bản khỏi kết quả viết TOPIK II. Khi chưa có bài đủ điều kiện đánh giá, hiện “Chưa đủ dữ liệu”.
- Khi bổ sung chấm nội dung, đối chiếu con số, thời điểm và chiều biến động với dữ kiện từng đề. Thử cả bài đúng ý nhưng dùng từ khác đáp án mẫu. [Hướng dẫn viết của TOPIK](https://exam.topik.go.kr/nasdata/webnas/raonkeditordata/uploadId/2024/02/20240227_175504804_07236.pdf#page=4) đánh giá cả nội dung, bố cục và ngôn ngữ.

**Kiểm tra sau sửa** bằng bài lặp trên và một bài đảo ngược xu hướng của biểu đồ. Cả hai phải nhận cảnh báo phù hợp hoặc thông báo giới hạn chấm, không được làm tăng chỉ số sẵn sàng thi.

## 2. Tách nghĩa của từ khỏi bản dịch câu ví dụ

Trong 2.880 lượt thẻ của 180 ngày, 2.051 lượt có từ và trường `exampleVi` trùng với dữ liệu NIKL nhập vào. Đây là số lượt cần phân loại, chưa phải số lỗi. [Bộ nhập](../src/data/vocab-bank.ts#L163) đưa cột cuối vào `exampleVi`. [Mặt sau thẻ](../src/components/VocabFlashcardPlayer.tsx#L753) hiển thị nó ngay dưới câu tiếng Hàn.

| Thẻ | Nội dung hiện tại | Cách trình bày đề xuất |
| --- | --- | --- |
| Ngày 8, thẻ 15 · 맑다 | 바닥이 보일 정도로 바닷물이 맑았다. Bên dưới là định nghĩa của “trong”. | “Nước biển trong đến mức nhìn thấy cả đáy.” |
| Ngày 11, thẻ 2 · 안녕 | 지수야, 안녕? Bên dưới là mô tả cách dùng lời chào. | “Chào Jisu!” Đưa cách dùng vào mục riêng. |
| Ngày 11, thẻ 3 · 한국 | Ví dụ chỉ có “한국.” và phần tiếng Việt kết thúc dở dang. | Thay bằng “저는 한국에 살아요.” và “Tôi sống ở Hàn Quốc.” |

[Danh sách 126 thẻ cần rà soát](topik-180-vocab-review.csv) gồm 121 trường tiếng Việt kết thúc bằng `...` và 31 ví dụ chỉ gồm từ đang học kèm dấu chấm. Có 26 thẻ thuộc cả hai nhóm. Cột cuối là vị trí tính từ 0 trong mảng JSON tại thời điểm khảo sát. Lỗi nhầm định nghĩa và bản dịch vẫn có thể xuất hiện ngoài danh sách này.

**Cách sửa** là tách `definitionVi` và `exampleTranslationVi`. Khi chỉ có định nghĩa, hiện nhãn “Giải thích nghĩa”. Áp dụng cùng quy tắc ở thẻ, bài nghe chọn nghĩa và từ điển. Kiểm tra ba thẻ trên ở cả ba nơi. Giữ nguyên mã thẻ và lịch ôn của người đang học.

## 3. Đưa hoạt động học lên đầu màn hình điện thoại

Ở trang `/day/1`, khung nhìn 390 × 844, chữ 안녕하세요 bắt đầu ở khoảng 1.126 px tính từ đầu trang. Trên màn hình 1.366 × 768, vị trí này khoảng 661 px. Phần giáo trình, lựa chọn chế độ và tùy chỉnh hiển thị đứng trước thẻ. Thanh kỹ năng cuộn ngang nên người mới dễ bỏ sót các mục cuối.

- Trên điện thoại, thu “Giáo trình đồng hành” thành một dòng có thể mở rộng. Ghi nhớ lựa chọn của người học. Chuyển Romaja và chọn hiệp vào nút tùy chỉnh.
- Giữ tiêu đề ngắn, tên kỹ năng, tiến độ thẻ, từ tiếng Hàn và nút nghe/lật ở vùng nhìn thấy đầu tiên. Hiện “Tiếp theo · Ngữ pháp” khi hoàn thành bộ thẻ.
- Ở trang chủ, ghi rõ “Mục tiêu cá nhân 15 từ” và “Bộ thẻ bài này 16 từ”. Phân biệt “Đã qua quiz” với “Đã học đủ các phần” cho người chọn làm quiz trước.

**Kiểm tra sau sửa** ở 360 × 800 và 390 × 844. Người học thấy từ, nút nghe và nút lật trước khi cuộn. Mở lại bài phải về đúng thẻ dang dở. Vẫn truy cập được giáo trình và đủ bảy mục học.

## 4. Tăng độ đa dạng và độ bao phủ của bài kiểm tra

| Phát hiện từ dữ liệu | Thay đổi nên thử | Tiêu chí kiểm tra |
| --- | --- | --- |
| 180 ngày có 30 đoạn đọc, 30 hội thoại chính và 30 bộ câu nói khác nhau. Ngày 1, 11, 21, 31, 41, 51 dùng chung đoạn đọc. Số này không tính kho nghe Seoul 1A. | Giữ chủ đề, thay nhiệm vụ qua từng lượt. Ví dụ làm quen ở ngày 1, nghe giới thiệu người khác ở ngày 11, suy luận nghề nghiệp ở ngày 21. | Thử trước trên một chủ đề. Bài mới phải buộc người học đọc hoặc nghe lại dữ kiện. Gắn nhãn cho các lần ôn nguyên văn. |
| [Khởi động nghe](../src/data/curriculum.ts#L428) và [quiz từ vựng](../src/data/curriculum.ts#L473) cùng chọn bốn từ đầu. Trên 155 ngày dùng quiz thường, 12 vị trí sau không bao giờ là đáp án đích của phần từ vựng ngày đó. | Lấy một từ ở mỗi nhóm bốn thẻ, ưu tiên từ sai hoặc chưa kiểm tra. Lưu bộ câu hỏi theo lượt làm. | Kiểm thử cả 16 vị trí qua nhiều lượt, tải lại không đổi đề giữa chừng. |
| Ngày 18 có chủ đề thời tiết nhưng chứa “tủ lạnh”, “số 8”, “số 9” và “đôi đũa”. | Tách nhóm từ theo chủ đề và nhóm bổ trợ. Áp dụng nhãn chủ đề rõ ràng khi kho từ phù hợp đã hết. | Rà ngày 8, 18, 28, 38, 48 và 58 cạnh nhau. |
| 2.880 lượt thẻ có 2.835 dạng từ tiếng Hàn khác nhau. Mã thẻ phụ thuộc ngày và vị trí. | Liên kết cùng từ và cùng nghĩa với một lịch ôn chung. Giữ mã riêng cho lần xuất hiện trong bài. | Thử với 날씨 ở ngày 8 và 58. Khi đổi thứ tự từ, lịch ôn cũ vẫn gắn đúng từ. |

## 5. Nối mốc thi tháng với phòng thi

Ngày 30, 60, 90, 120, 150 và 180 có nhãn thi thử. [Trang ngày](../src/app/day/%5Bday%5D/page.tsx#L39) vẫn chọn quiz ngày hoặc bài ôn tuần. Ví dụ `/day/30?tab=quiz` hiện 10 câu, còn ngày 180 có 9 câu.

Đặt nút “Vào đề thi tháng” ngay trên từng mốc, kèm số câu, thời lượng và kỹ năng. Giữ quiz ngắn như một lựa chọn riêng. Sau khi nộp, cho xem kỹ năng yếu và mở đúng câu sai. Hiển thị rõ phần nào đã được chấm.

Phòng thi hiện ghi rõ thang 200 cho nghe và đọc. Nếu muốn mô phỏng đầy đủ TOPIK II thi giấy, cần thêm phần viết gồm bốn câu, bao gồm câu 54 dài 600–700 ký tự. Nên giữ điểm luyện hai kỹ năng tách biệt với tổng điểm 300 của bài đầy đủ. Xem [cấu trúc thi của NIIED](https://www.niied.go.kr/web/niied/contents/niied_topik) và [hướng dẫn câu 54](https://exam.topik.go.kr/nasdata/webnas/raonkeditordata/uploadId/2024/02/20240227_175504804_07236.pdf#page=5).

## 6. Sửa lỗi ngày đích khi mở trang chủ

Bản dựng ngày 18/12/2026 trả về HTML có ngày đích 15/06/2027. Ngày 21/12/2026, trình duyệt mới tính ra 18/06/2027 và React báo lỗi #418. Khi đặt đồng hồ trình duyệt về ngày tạo bản dựng, lỗi biến mất.

[Kho trạng thái](../src/lib/store.tsx#L39) khởi tạo ngày bắt đầu theo ngày hiện tại. [Trang chủ](../src/app/page.tsx#L60) dùng ngay giá trị đó để tính ngày đích. Chờ tải xong ngày và hồ sơ từ thiết bị trước khi hiện lịch cá nhân. Kiểm thử cùng bản dựng với hai ngày khác nhau, có và không có hồ sơ cũ. Xác nhận không có lỗi React và ngày bắt đầu đã lưu được giữ nguyên.

## Phạm vi kiểm tra

Đã chạy bản dựng production có sẵn trên máy, kiểm tra bằng Chromium, chạy đạt 20/20 bài Playwright và thống kê dữ liệu do `getAllLessons()` sinh ra. Bài thử viết gọi riêng bộ chấm cục bộ. Chưa đánh giá bản triển khai công khai, Gemini, đồng bộ tài khoản thật hay trải nghiệm trên thiết bị vật lý. Các đề xuất giao diện cần được kiểm chứng thêm với người học.
