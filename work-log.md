# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): room-booking
Bản Antigravity: ...
Mô hình agent đã dùng: ...
Preset quyền (Settings > General > Global Permissions > Permission preset): ...
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi yêu cầu của chị Thảo kèm đề bài và thư mục mẫu `room-booking`, giữ nguyên hợp đồng 4 lệnh, nhờ đọc dự án và hỏi từng câu một kèm phương án. | Đã đọc `docs/contract.md`, `src/`, `data/`, `scripts/try.js`, `test/contract.test.js`. Hỏi Câu 1: "Khi tra phòng trống, chị Thảo muốn nhập đầu vào theo kiểu nào?" Đưa 3 phương án: A (khung giờ cụ thể `<ngày> <giờ> <số phút> [số người]` — khuyên dùng), B (theo buổi `<ngày> <sang\|chieu>`), C (cả ngày `<ngày>`). | |
| 2 | Brainstorm | Xác nhận chốt phương án tra theo buổi (Phương án B), phần còn lại chọn cách đơn giản nhất và yêu cầu ghi spec vào `doc/specs/room-booking.md` rồi dừng. | Ghi spec vào `doc/specs/room-booking.md` gồm dòng trạng thái chờ duyệt, `User story`, 32 `Tiêu chí chấp nhận` (4 lệnh hợp đồng + lệnh mới `free <ngày> <buổi> [số người]`), và `Ngoài phạm vi`; không sửa tệp khác, không commit; nhắc kiểm tra đường dẫn `doc/specs/` so với `docs/specs/`. | Chốt lệnh mở rộng `free <ngày> <buổi> [số người]` (`sang` 08:00-12:00, `chieu` 13:00-18:00, lọc số người tùy chọn) và 32 tiêu chí chấp nhận trong spec. |
| 3 | Plan | Yêu cầu lập plan chia các task từ spec và ghi vào `doc/plans/room-booking.md`. | Đọc spec và `Agents.md`, ghi plan gồm 6 task (`Task 1`–`Task 6`) vào `doc/plans/room-booking.md`, mỗi task ghi rõ tệp, hàm, phụ thuộc và các lệnh kiểm `Run:`/`Expected:` phủ đủ 32 tiêu chí; chưa viết code, chưa commit. | Chốt plan 6 task: Task 1 (helper giờ/ngày + `rooms`), Task 2 (`schedule`), Task 3 (`book` kiểm tra cơ bản + lưu), Task 4 (`book` quy định tầng 3 + trùng lịch), Task 5 (`cancel`), Task 6 (`free` + cập nhật `USAGE`/`AGENTS.md`). |
| 4 | Task 1 | Yêu cầu bắt đầu làm theo từng task theo plan. | Kiểm tra `submission/room-booking` thấy chưa có tệp phát (`src/`, `data/`, `scripts/`, `test/`, `package.json`, `.git`). Hỏi: "Thư mục submission/room-booking hiện mới có Agents.md và doc/... Bạn muốn xử lý thế nào trước khi làm Task 1?" Kèm 3 lựa chọn (khuyên tự chép `starter/room-booking` và chuẩn bị git trước). | Chọn tự chép `starter/room-booking` và chuẩn bị git trước, sau đó mới giao agent làm Task 1. |
| 5 | Task 1 | Báo đã chuẩn bị xong, yêu cầu thực hiện plan theo từng task. | Thực hiện **Task 1**: thêm và export `parseTime`, `formatTime`, `endTime`, `isWorkday` vào `src/dates.js`; cài đặt `cmdRooms()` và điều phối `rooms` trong `src/app.js`. Chạy kiểm `node scripts/try.js rooms` (in 3 phòng, mã thoát 0) và `npm test` (3 pass, 17 fail); không commit, dừng chờ kiểm tra. | Hoàn thành mã Task 1; chờ người làm tự kiểm `git diff`, chạy lại lệnh kiểm và commit trước khi sang Task 2. |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.

### Lượt 1

@[c:\work\ai-driven\mini-project\session-09-mini-project\assignment.md] @[c:\work\ai-driven\mini-project\session-09-mini-project\starter\room-booking]
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Thảo: "Ba phòng họp tầng 3 đang đặt qua nhóm chat, tuần nào cũng có hai nhóm vào cùng một phòng. Em làm chương trình đặt, hủy, xem lịch phòng giúp chị, theo đúng quy định tầng 3. Thêm nữa, nhiều bạn nhắn hỏi chị kiểu "chiều mai còn phòng nào không", chị phải mở lịch từng phòng ra dò."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/room-booking.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.

### Lượt 2

Đủ rồi, mình xác nhận. Chốt theo các ý đã trả lời, phần còn lại bạn chọn cách đơn giản nhất và theo ý mình luôn đó là tra theo buổi. Ghi spec vào @[c:\work\ai-driven\mini-project\session-09-mini-project\submission\room-booking\doc\specs\room-booking.md] docs/specs/room-booking.md ngay theo đúng các mục đã dặn ở lượt 1, mỗi tiêu chí ghi lệnh, kết quả in ra đúng từng chữ, mã thoát. Ghi xong thì dừng.

### Lượt 3

alright @[c:\work\ai-driven\mini-project\session-09-mini-project\submission\room-booking\doc\specs\room-booking.md]  bayh hãy thực hiện lập plan chia các tasks ra và ghi vào plans/room-booking @[c:\work\ai-driven\mini-project\session-09-mini-project\submission\room-booking\doc\plans\room-booking.md]

### Lượt 4

làm theo từng task theo plan

*(Trả lời hộp chọn của agent: "Bạn tự chép starter/room-booking và chuẩn bị git trước, rồi báo mình làm Task 1")*

### Lượt 5

@[c:\work\ai-driven\mini-project\session-09-mini-project\submission\room-booking\doc\plans\room-booking.md] mình làm rồi, bayh việc của bạn là thực hiện plan theo từng task
