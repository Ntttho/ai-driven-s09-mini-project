# AGENTS.md

## Project Overview
- Mô tả ngắn: Hệ thống web full-stack (Backend API + Frontend).
- Tech stack: [VD: Java 21, Spring Boot 3, MySQL, React, TypeScript, Tailwind CSS]

## Repository Structure '/room-booking'
session-09-mini-project/
├── check.mjs
└── submission/
    ├── work-log.md                  # Chép từ starter/work-log.md rồi ghi (KHÔNG nằm trong .git)
    └── room-booking/                # Repo Git của đề
        ├── .git/
        ├── AGENTS.md                # Thêm ở commit "Quy ước"
        ├── docs/
        │   ├── contract.md
        │   ├── specs/
        │   │   └── room-booking.md  # Thêm ở commit "Spec"
        │   └── plans/
        │       └── room-booking.md  # Thêm ở commit "Plan"
        ├── data/
        ├── scripts/
        ├── src/
        └── test/

## Essential Commands
- Chạy test: `npm test` (hoặc `node --test test/contract.test.js` nếu dùng Node built-in test runner)
- Chạy thử script: `node scripts/try.js`
- Chạy ứng dụng: `node src/app.js`
- Kiểm tra cú pháp (nếu có): `npm run lint`

## Coding Conventions
- Tuân thủ cấu trúc phân lớp hiện có; không viết business logic trong Controller/UI component.
- Tái sử dụng các helper/component có sẵn thay vì tạo mới trùng lặp.
- Đặt tên biến/hàm rõ nghĩa, giữ nguyên phong cách format của file đang sửa.
- API response và xử lý lỗi phải theo format chung của dự án.

## Do Not
- Không chỉnh sửa hoặc xóa file cấu hình môi trường (`.env`, `application-prod.yml`).
- Không tự ý cài thêm thư viện mới khi chưa được xác nhận.
- Không sửa các file migration cũ đã chạy; luôn tạo file migration mới và tương tự với dữ liệu data.
- Không refactor những phần code không liên quan đến yêu cầu hiện tại.

## Verification Before Finishing
1. Chạy lệnh test/build liên quan đến phần vừa thay đổi.
2. Kiểm tra lại không có code thừa, comment tạm hoặc log debug.
3. Tóm tắt ngắn gọn các file đã sửa và kết quả test.

