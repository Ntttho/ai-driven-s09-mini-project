// Đặt lịch phòng họp tầng 3. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData } = require('./store');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js rooms                                                           danh sách phòng',
  '  node src/app.js schedule [YYYY-MM-DD]                                           lịch đặt của một ngày',
  '  node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>   đặt phòng',
  '  node src/app.js cancel <mã đặt>                                                 hủy một lịch đặt',
];

function cmdRooms() {
  const rooms = readData('rooms');
  const lines = rooms.map(r => `${r.code} | ${r.name} | ${r.seats} chỗ`);
  return { code: 0, lines };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['schedule', '2026-12-21'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const cmd = params[0];
  if (cmd === 'rooms') return cmdRooms();
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
