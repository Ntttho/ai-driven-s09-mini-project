# Plan: Đặt lịch phòng họp tầng 3

**Spec:** `doc/specs/room-booking.md`
**Hợp đồng tham chiếu:** `docs/contract.md` (giữ nguyên, không sửa)
**Ràng buộc thực hiện:** Node thuần (CommonJS), không cài gói npm; chỉ đọc/ghi dữ liệu qua `readData`/`writeData` của `src/store.js` và lấy ngày hôm nay qua `today()` của `src/dates.js`. Không sửa `data/`, `scripts/`, `package.json`, `test/contract.test.js`, `docs/contract.md`, hoặc tệp spec. Không chạy `git commit` trong từng task (người làm tự kiểm rồi mới commit).

---

### Task 1: Thêm hàm trợ giúp giờ/ngày làm việc và lệnh `rooms`

**Phạm vi & tệp sửa:**
- `src/dates.js`: thêm và export 4 hàm dùng chung (giữ nguyên các hàm đã có):
  - `parseTime(s)`: kiểm tra chuỗi đúng dạng `/^\d{2}:\d{2}$/` với giờ `00`–`23`, phút `00`–`59`; trả tổng số phút từ `00:00` hoặc `null` nếu sai dạng.
  - `formatTime(totalMinutes)`: đổi tổng số phút về chuỗi `HH:MM` (2 chữ số cho giờ và phút).
  - `endTime(start, minutes)`: trả về `formatTime(parseTime(start) + minutes)`.
  - `isWorkday(dateStr)`: dùng `weekday(dateStr)`, trả `true` nếu thuộc `T2`–`T6`, `false` nếu là `T7` hoặc `CN`.
- `src/app.js`:
  - Import `readData` từ `./store`.
  - Viết hàm `cmdRooms()`: đọc `readData('rooms')`, giữ nguyên thứ tự, mỗi phòng thành `` `${r.code} | ${r.name} | ${r.seats} chỗ` ``, trả `{ code: 0, lines }`.
  - Trong `run(params)`: đọc `cmd = params[0]`; nếu `cmd === 'rooms'` gọi `cmdRooms()`, các trường hợp còn lại trả `{ code: 1, errors: USAGE }`.

**Tiêu chí spec phủ:** Tiêu chí 1.

**Kiểm tra:**
- `Run:` `node scripts/try.js rooms`
  `Expected:`
  ```text
  R301 | Sen | 4 chỗ
  R302 | Mai | 8 chỗ
  R303 | Đào | 12 chỗ
  mã thoát 0
  ```
- `Run:` `npm test`
  `Expected:` `3 pass, 17 fail` (qua ca `rooms: danh sách phòng` và 2 ca `Cách dùng`).

---

### Task 2: Cài đặt lệnh `schedule` xem lịch đặt theo ngày

**Phụ thuộc:** Task 1 (cần `endTime` trong `src/dates.js` và khung điều phối `run` trong `src/app.js`).

**Phạm vi & tệp sửa:**
- `src/app.js`:
  - Import `today`, `isDate`, `formatDate`, `endTime` từ `./dates`.
  - Viết hàm `cmdSchedule(args)`:
    - Lấy `date = args[0] ? args[0].trim() : today()`.
    - Nếu `!isDate(date)` trả `{ code: 1, errors: [`Ngày không hợp lệ: ${date}`] }`.
    - Đọc `rooms = readData('rooms')` (tạo tra cứu theo `code`) và `bookings = readData('bookings')`.
    - Lọc các lịch có `b.date === date`. Nếu không có lịch nào, trả `{ code: 0, lines: [`Ngày ${formatDate(date)} không có lịch đặt`] }`.
    - Sắp xếp theo `b.start` tăng dần, cùng `start` thì theo `b.room` tăng dần.
    - Mỗi dòng in ra: `` `${b.code} | ${b.room} ${room.name} | ${b.start}-${endTime(b.start, b.minutes)} | ${b.booked_by} | ${b.people} người` ``.
    - Trả `{ code: 0, lines }`.
  - Trong `run(params)`: nối nhánh `if (cmd === 'schedule') return cmdSchedule(params.slice(1));`.

**Tiêu chí spec phủ:** Tiêu chí 2, 3, 4, 5.

**Kiểm tra:**
- `Run:` `node scripts/try.js schedule`
  `Expected:`
  ```text
  D002 | R302 Mai | 08:30-10:00 | Thảo | 6 người
  D003 | R303 Đào | 14:00-16:00 | Quân | 10 người
  mã thoát 0
  ```
- `Run:` `node scripts/try.js schedule 2026-12-21`
  `Expected:`
  ```text
  D004 | R301 Sen | 09:00-10:00 | Khánh | 4 người
  D005 | R302 Mai | 09:30-10:30 | Vy | 5 người
  D008 | R301 Sen | 10:00-10:30 | Long | 2 người
  D006 | R302 Mai | 13:00-13:30 | Thảo | 2 người
  mã thoát 0
  ```
- `Run:` `node scripts/try.js schedule 2026-12-19`
  `Expected:`
  ```text
  Ngày 19/12/2026 không có lịch đặt
  mã thoát 0
  ```
- `Run:` `node scripts/try.js schedule 2026-02-30`
  `Expected:`
  ```text
  Ngày không hợp lệ: 2026-02-30
  mã thoát 1
  ```
- `Run:` `npm test`
  `Expected:` `6 pass, 14 fail` (qua thêm 3 ca `schedule`).

---

### Task 3: Cài đặt lệnh `book` — kiểm tra đầu vào cơ bản và lưu lịch đặt mới

**Phụ thuộc:** Task 1 (cần `parseTime`, `endTime`) và Task 2 (để kiểm tra lịch vừa đặt hiển thị trong `schedule`).

**Phạm vi & tệp sửa:**
- `src/app.js`:
  - Import thêm `writeData` từ `./store`, `parseTime` từ `./dates`.
  - Viết hàm `nextBookingCode(bookings)`: lấy số lớn nhất từ các mã `D<số>` hiện có (0 nếu rỗng), trả `'D' + String(max + 1).padStart(3, '0')`.
  - Viết hàm `validateBookInput(args, rooms)` kiểm đúng thứ tự bước 1–6 của hợp đồng:
    1. `args.length < 6` hoặc tên người đặt sau khi ghép rỗng → `Cách dùng: node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>`.
    2. `rawRoom = args[0].trim()`, tìm phòng có `r.code === rawRoom.toUpperCase()`. Không thấy → `Không có phòng ${rawRoom}`.
    3. `date = args[1].trim()`. `!isDate(date)` → `Ngày không hợp lệ: ${date}`.
    4. `start = args[2].trim()`, `startMin = parseTime(start)`. Nếu `startMin === null || startMin % 30 !== 0` → `Giờ không hợp lệ: ${start} (cần HH:MM, phút 00 hoặc 30)`.
    5. `rawMinutes = args[3].trim()`. Không khớp `/^\d+$/` hoặc `minutes < 30 || minutes > 240 || minutes % 30 !== 0` → `Số phút không hợp lệ: ${rawMinutes} (bội của 30, từ 30 đến 240)`.
    6. `rawPeople = args[4].trim()`. Không khớp `/^\d+$/` hoặc `Number(rawPeople) < 1` → `Số người không hợp lệ: ${rawPeople}`.
    - Ghép `bookedBy = args.slice(5).join(' ').trim()`.
  - Viết hàm `cmdBook(args)`: gọi `validateBookInput`; nếu hợp lệ, tạo bản ghi `{ code, room: room.code, date, start, minutes, people, booked_by: bookedBy }`, thêm vào mảng `bookings`, gọi `writeData('bookings', bookings)`, trả `{ code: 0, lines: [`Đã đặt ${code}: ${room.code} ${room.name}, ${formatDate(date)} ${start}-${endTime(start, minutes)}, ${people} người`] }`.
  - Trong `run(params)`: nối nhánh `if (cmd === 'book') return cmdBook(params.slice(1));`.

**Tiêu chí spec phủ:** Tiêu chí 6, 7, 8, 9, 10, 11, 12, 13.

**Kiểm tra:**
- `Run:` `node scripts/try.js book r302 2026-12-21 10:30 60 5 Nguyễn Văn An`
  `Expected:`
  ```text
  Đã đặt D010: R302 Mai, 21/12/2026 10:30-11:30, 5 người
  mã thoát 0
  ```
- `Run:` `node scripts/try.js book R301 2026-12-18 16:00 120 4 Minh`
  `Expected:`
  ```text
  Đã đặt D010: R301 Sen, 18/12/2026 16:00-18:00, 4 người
  mã thoát 0
  ```
- `Run:` `node scripts/try.js book R301 2026-12-22 09:00`
  `Expected:`
  ```text
  Cách dùng: node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>
  mã thoát 1
  ```
- `Run:` `node scripts/try.js book r399 2026-12-22 09:00 60 2 Hà`
  `Expected:`
  ```text
  Không có phòng r399
  mã thoát 1
  ```
- `Run:` `node scripts/try.js book R301 2026-02-30 09:00 60 2 Hà`
  `Expected:`
  ```text
  Ngày không hợp lệ: 2026-02-30
  mã thoát 1
  ```
- `Run:` `node scripts/try.js book R301 2026-12-22 09:15 60 2 Hà`
  `Expected:`
  ```text
  Giờ không hợp lệ: 09:15 (cần HH:MM, phút 00 hoặc 30)
  mã thoát 1
  ```
- `Run:` `node scripts/try.js book R301 2026-12-22 09:00 45 2 Hà`
  `Expected:`
  ```text
  Số phút không hợp lệ: 45 (bội của 30, từ 30 đến 240)
  mã thoát 1
  ```
- `Run:` `node scripts/try.js book R301 2026-12-22 09:00 60 0 Hà`
  `Expected:`
  ```text
  Số người không hợp lệ: 0
  mã thoát 1
  ```
- `Run:` `npm test`
  `Expected:` `12 pass, 8 fail` (qua thêm 6 ca `book` cơ bản).

---

### Task 4: Bổ sung quy định tầng 3 và kiểm tra trùng lịch cho lệnh `book`

**Phụ thuộc:** Task 3 (cần hàm `cmdBook` và kết quả phân tích tham số từ `validateBookInput`).

**Phạm vi & tệp sửa:**
- `src/app.js`:
  - Import thêm `daysBetween`, `isWorkday` từ `./dates`.
  - Viết hàm `validateBookRules(parsed, bookings)` kiểm đúng thứ tự bước 7–11 của hợp đồng:
    7. Ngày trước hôm nay (`daysBetween(today(), date) < 0`) → `Không đặt được ngày đã qua: ${formatDate(date)}`.
    8. Thứ Bảy hoặc Chủ nhật (`!isWorkday(date)`) → `Phòng chỉ mở thứ Hai đến thứ Sáu`.
    9. Bắt đầu trước `08:00` hoặc kết thúc sau `18:00` (`startMin < 480 || startMin + minutes > 1080`) → `Ngoài giờ mở cửa 08:00-18:00`.
    10. Quá số chỗ (`people > room.seats`) → `Phòng ${room.code} ${room.name} chỉ có ${room.seats} chỗ`.
    11. Chồng giờ với lịch khác cùng phòng cùng ngày: lọc các lịch `b` có `b.room === room.code && b.date === date` và thỏa `startMin < bEnd && bStart < startMin + minutes` (sát giờ không tính trùng). Sắp các lịch trùng theo `b.start` tăng dần, lấy lịch sớm nhất `first` → `Trùng lịch ${first.code} (${first.start}-${endTime(first.start, first.minutes)}) của ${first.booked_by}`.
  - Gọi `validateBookRules` trong `cmdBook` trước khi ghi `bookings.json`; gặp lỗi trả `{ code: 1, errors: [msg] }` và không gọi `writeData`.

**Tiêu chí spec phủ:** Tiêu chí 14, 15, 16, 17, 18, 19.

**Kiểm tra:**
- `Run:` `node scripts/try.js book R301 2026-12-17 15:00 60 2 Hà`
  `Expected:`
  ```text
  Không đặt được ngày đã qua: 17/12/2026
  mã thoát 1
  ```
- `Run:` `node scripts/try.js book R301 2026-12-19 09:00 60 2 Hà`
  `Expected:`
  ```text
  Phòng chỉ mở thứ Hai đến thứ Sáu
  mã thoát 1
  ```
- `Run:` `node scripts/try.js book R303 2026-12-22 17:30 60 4 Hà`
  `Expected:`
  ```text
  Ngoài giờ mở cửa 08:00-18:00
  mã thoát 1
  ```
- `Run:` `node scripts/try.js book R301 2026-12-22 09:00 60 6 Hà`
  `Expected:`
  ```text
  Phòng R301 Sen chỉ có 4 chỗ
  mã thoát 1
  ```
- `Run:` `node scripts/try.js book R301 2026-12-21 09:30 60 3 Hà`
  `Expected:`
  ```text
  Trùng lịch D004 (09:00-10:00) của Khánh
  mã thoát 1
  ```
- `Run:` `node scripts/try.js book R301 2026-12-19 17:30 60 99 Hà`
  `Expected:`
  ```text
  Phòng chỉ mở thứ Hai đến thứ Sáu
  mã thoát 1
  ```
- `Run:` `npm test`
  `Expected:` `17 pass, 3 fail` (qua toàn bộ các ca `rooms`, `schedule`, `book`; còn 3 ca `cancel`).

---

### Task 5: Cài đặt lệnh `cancel` hủy lịch đặt

**Phụ thuộc:** Task 1 (khung điều phối `run` trong `src/app.js`).

**Phạm vi & tệp sửa:**
- `src/app.js`:
  - Viết hàm `cmdCancel(args)` kiểm đúng thứ tự bước 1–3 của hợp đồng:
    1. Thiếu mã (`args.length < 1 || !args[0].trim()`) → `{ code: 1, errors: ['Cách dùng: node src/app.js cancel <mã đặt>'] }`.
    2. Đọc `bookings = readData('bookings')`, lấy `rawCode = args[0].trim()`, tìm `idx` có `b.code === rawCode.toUpperCase()`. Nếu `idx === -1` → `{ code: 1, errors: [`Không có lịch đặt ${rawCode}`] }`.
    3. Nếu `daysBetween(today(), bookings[idx].date) < 0` → `{ code: 1, errors: [`Không hủy được lịch đã qua: ${bookings[idx].code}`] }`.
    - Hợp lệ: lấy `code = bookings[idx].code`, xóa phần tử tại `idx` khỏi mảng, gọi `writeData('bookings', bookings)`, trả `{ code: 0, lines: [`Đã hủy ${code}`] }`.
  - Trong `run(params)`: nối nhánh `if (cmd === 'cancel') return cmdCancel(params.slice(1));`.

**Tiêu chí spec phủ:** Tiêu chí 20, 21, 22, 23, 24.

**Kiểm tra:**
- `Run:` `node scripts/try.js cancel d005`
  `Expected:`
  ```text
  Đã hủy D005
  mã thoát 0
  ```
- `Run:` `node scripts/try.js cancel D002`
  `Expected:`
  ```text
  Đã hủy D002
  mã thoát 0
  ```
- `Run:` `node scripts/try.js cancel`
  `Expected:`
  ```text
  Cách dùng: node src/app.js cancel <mã đặt>
  mã thoát 1
  ```
- `Run:` `node scripts/try.js cancel d099`
  `Expected:`
  ```text
  Không có lịch đặt d099
  mã thoát 1
  ```
- `Run:` `node scripts/try.js cancel D001`
  `Expected:`
  ```text
  Không hủy được lịch đã qua: D001
  mã thoát 1
  ```
- `Run:` `npm test`
  `Expected:` `20 pass, 0 fail` (toàn bộ 20/20 ca hợp đồng qua).

---

### Task 6: Cài đặt lệnh mở rộng `free` tra phòng trống theo buổi và cập nhật `USAGE`

**Phụ thuộc:** Task 1 (cần `parseTime`, `formatTime`, `isWorkday` trong `src/dates.js`).

**Phạm vi & tệp sửa:**
- `src/app.js`:
  - Import thêm `formatTime` từ `./dates`.
  - Bổ sung vào cuối mảng `USAGE`:
    `'  node src/app.js free <ngày> <buổi> [số người]                                   xem phòng trống theo buổi'`
  - Viết hàm `freeSlotsInWindow(roomBookings, winStart, winEnd)`:
    - Chuyển từng lịch của phòng sang đoạn giao `[Math.max(winStart, bStart), Math.min(winEnd, bEnd)]`, giữ đoạn có `start < end`, sắp theo `start` tăng dần.
    - Duyệt `cursor = winStart`: khi `seg.start > cursor` thì ghi khoảng `[cursor, seg.start]`, cập nhật `cursor = Math.max(cursor, seg.end)`. Cuối vòng, nếu `cursor < winEnd` ghi thêm `[cursor, winEnd]`.
    - Trả mảng chuỗi `` `${formatTime(s)}-${formatTime(e)}` ``.
  - Viết hàm `cmdFree(args)` kiểm lỗi theo đúng thứ tự trong spec:
    1. `args.length < 2 || args.length > 3` → `Cách dùng: node src/app.js free <ngày> <buổi> [số người]`.
    2. `date = args[0].trim()`, `!isDate(date)` → `Ngày không hợp lệ: ${date}`.
    3. `rawSession = args[1].trim()`, `session = rawSession.toLowerCase()`: `sang` → `[480, 720, 'sáng']`, `chieu` → `[780, 1080, 'chiều']`; khác → `Buổi không hợp lệ: ${rawSession} (chỉ nhận sang hoặc chieu)`.
    4. Nếu có `args[2]`: `rawPeople = args[2].trim()`, không khớp `/^\d+$/` hoặc `Number(rawPeople) < 1` → `Số người không hợp lệ: ${rawPeople}`.
    5. `daysBetween(today(), date) < 0` → `Không tra được ngày đã qua: ${formatDate(date)}`.
    6. `!isWorkday(date)` → `Phòng chỉ mở thứ Hai đến thứ Sáu`.
    - Lọc `rooms` theo thứ tự trong `rooms.json` có `r.seats >= minPeople` (mặc định `1`), tính `slots = freeSlotsInWindow(...)`; nếu `slots.length > 0`, thêm dòng `` `${r.code} ${r.name} (${r.seats} chỗ) | ${slots.join(', ')}` ``.
    - Nếu không có dòng nào, trả `{ code: 0, lines: [`Không có phòng trống buổi ${label} ${formatDate(date)}`] }`; ngược lại trả `{ code: 0, lines }`.
  - Trong `run(params)`: nối nhánh `if (cmd === 'free') return cmdFree(params.slice(1));`.
- `AGENTS.md`: thêm dòng lệnh ví dụ `` `node scripts/try.js free 2026-12-21 sang` `` vào mục lệnh chạy thử.

**Tiêu chí spec phủ:** Tiêu chí 25, 26, 27, 28, 29, 30, 31, 32.

**Kiểm tra:**
- `Run:` `node scripts/try.js free 2026-12-21 sang`
  `Expected:`
  ```text
  R301 Sen (4 chỗ) | 08:00-09:00, 10:30-12:00
  R302 Mai (8 chỗ) | 08:00-09:30, 10:30-12:00
  R303 Đào (12 chỗ) | 08:00-12:00
  mã thoát 0
  ```
- `Run:` `node scripts/try.js free 2026-12-18 CHIEU 8`
  `Expected:`
  ```text
  R302 Mai (8 chỗ) | 13:00-18:00
  R303 Đào (12 chỗ) | 13:00-14:00, 16:00-18:00
  mã thoát 0
  ```
- `Run:` `node scripts/try.js free 2026-12-21 chieu 15`
  `Expected:`
  ```text
  Không có phòng trống buổi chiều 21/12/2026
  mã thoát 0
  ```
- `Run:` `node scripts/try.js free 2026-12-21`
  `Expected:`
  ```text
  Cách dùng: node src/app.js free <ngày> <buổi> [số người]
  mã thoát 1
  ```
- `Run:` `node scripts/try.js free 2026-12-21 toi`
  `Expected:`
  ```text
  Buổi không hợp lệ: toi (chỉ nhận sang hoặc chieu)
  mã thoát 1
  ```
- `Run:` `node scripts/try.js free 2026-12-17 sang`
  `Expected:`
  ```text
  Không tra được ngày đã qua: 17/12/2026
  mã thoát 1
  ```
- `Run:` `node scripts/try.js free 2026-12-19 chieu`
  `Expected:`
  ```text
  Phòng chỉ mở thứ Hai đến thứ Sáu
  mã thoát 1
  ```
- `Run:` `node scripts/try.js delete-all`
  `Expected:`
  ```text
  Cách dùng:
    node src/app.js rooms                                                           danh sách phòng
    node src/app.js schedule [YYYY-MM-DD]                                           lịch đặt của một ngày
    node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>   đặt phòng
    node src/app.js cancel <mã đặt>                                                 hủy một lịch đặt
    node src/app.js free <ngày> <buổi> [số người]                                   xem phòng trống theo buổi
  mã thoát 1
  ```
- `Run:` `npm test`
  `Expected:` `20 pass, 0 fail`.
