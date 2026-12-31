// Test bao quanh src/pricing.js: ghi lại hành vi đang có trước khi sửa bảng giá.
// Kết quả mong đợi chép từ đầu ra thật của mã cũ, không suy ra từ README.
// Test có chữ "chỗ lạ" ghi điều mã đang làm khác README hoặc README không nói tới: ghi lại, chưa sửa.
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculatePrice, invoiceLine } = require('../src/pricing');

// Hỏi mã cả hai điều cùng lúc: [giá, dòng hóa đơn].
const ask = order => [calculatePrice(order), invoiceLine(order)];

test('bao quanh: đơn giá và dòng hóa đơn của từng dịch vụ', () => {
  assert.deepEqual(ask({ service: 'wash_dry', kg: 3.5 }), [53000, 'Giặt sấy 3,5 kg x 15.000đ = 53.000đ']);
  assert.deepEqual(ask({ service: 'wash_iron', kg: 3.5 }), [88000, 'Giặt ủi 3,5 kg x 25.000đ = 88.000đ']);
  assert.deepEqual(ask({ service: 'iron', kg: 2.5 }), [30000, 'Ủi 2,5 kg x 12.000đ = 30.000đ']);
  assert.deepEqual(ask({ service: 'dry_clean', item_count: 2 }), [120000, 'Giặt khô 2 món x 60.000đ = 120.000đ']);
});

test('bao quanh: dưới mức tối thiểu thì tính 3 kg (ủi: 2 kg)', () => {
  assert.deepEqual(ask({ service: 'wash_dry', kg: 1 }), [45000, 'Giặt sấy 3 kg x 15.000đ = 45.000đ']);
  assert.deepEqual(ask({ service: 'wash_iron', kg: 1 }), [75000, 'Giặt ủi 3 kg x 25.000đ = 75.000đ']);
  assert.deepEqual(ask({ service: 'iron', kg: 1 }), [24000, 'Ủi 2 kg x 12.000đ = 24.000đ']);
});

test('bao quanh: cân làm tròn lên 0,5 kg', () => {
  assert.deepEqual(ask({ service: 'wash_dry', kg: 3.2 }), [53000, 'Giặt sấy 3,5 kg x 15.000đ = 53.000đ']);
  assert.deepEqual(ask({ service: 'wash_iron', kg: 3.2 }), [88000, 'Giặt ủi 3,5 kg x 25.000đ = 88.000đ']);
  assert.deepEqual(ask({ service: 'iron', kg: 2.1 }), [30000, 'Ủi 2,5 kg x 12.000đ = 30.000đ']);
});

test('bao quanh: gấp cộng 50%, riêng ủi cộng 30%', () => {
  assert.deepEqual(ask({ service: 'wash_dry', kg: 4, rush: true }), [90000, 'Giặt sấy 4 kg x 15.000đ, gấp +50% = 90.000đ']);
  assert.deepEqual(ask({ service: 'wash_iron', kg: 4, rush: true }), [150000, 'Giặt ủi 4 kg x 25.000đ, gấp +50% = 150.000đ']);
  assert.deepEqual(ask({ service: 'iron', kg: 4, rush: true }), [62000, 'Ủi 4 kg x 12.000đ, gấp +30% = 62.000đ']);
  assert.deepEqual(ask({ service: 'dry_clean', item_count: 1, rush: true }), [90000, 'Giặt khô 1 món x 60.000đ, gấp +50% = 90.000đ']);
});

test('bao quanh: thành viên trên 5 kg, trên 5 món được giảm 10%', () => {
  assert.deepEqual(ask({ service: 'wash_dry', kg: 6, member: true }), [81000, 'Giặt sấy 6 kg x 15.000đ, thành viên -10% = 81.000đ']);
  assert.deepEqual(ask({ service: 'wash_iron', kg: 6, member: true }), [135000, 'Giặt ủi 6 kg x 25.000đ, thành viên -10% = 135.000đ']);
  assert.deepEqual(ask({ service: 'iron', kg: 6, member: true }), [65000, 'Ủi 6 kg x 12.000đ, thành viên -10% = 65.000đ']);
  assert.deepEqual(ask({ service: 'dry_clean', item_count: 6, member: true }), [324000, 'Giặt khô 6 món x 60.000đ, thành viên -10% = 324.000đ']);
});

test('bao quanh: ngưỡng thành viên xét theo số cân đã làm tròn', () => {
  assert.deepEqual(ask({ service: 'wash_dry', kg: 5.1, member: true }), [74000, 'Giặt sấy 5,5 kg x 15.000đ, thành viên -10% = 74.000đ']);
});

test('bao quanh: vừa thành viên vừa gấp, giảm trước rồi cộng gấp', () => {
  assert.deepEqual(ask({ service: 'wash_dry', kg: 6, member: true, rush: true }), [122000, 'Giặt sấy 6 kg x 15.000đ, thành viên -10%, gấp +50% = 122.000đ']);
  assert.deepEqual(ask({ service: 'iron', kg: 6, member: true, rush: true }), [84000, 'Ủi 6 kg x 12.000đ, thành viên -10%, gấp +30% = 84.000đ']);
});

test('bao quanh: tổng làm tròn đến nghìn đồng gần nhất, có lúc xuống có lúc lên', () => {
  assert.equal(calculatePrice({ service: 'iron', kg: 4, rush: true }), 62000); // 62.400 làm tròn xuống
  assert.equal(calculatePrice({ service: 'iron', kg: 3.5, rush: true }), 55000); // 54.600 làm tròn lên
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 3.5 }), 53000); // 52.500 làm tròn lên
});

test('bao quanh: thành viên đúng 5 kg, đúng 5 món không được giảm (chỗ lạ: README ghi "từ 5 kg", "từ 5 món")', () => {
  assert.deepEqual(ask({ service: 'wash_dry', kg: 5, member: true }), [75000, 'Giặt sấy 5 kg x 15.000đ = 75.000đ']);
  assert.deepEqual(ask({ service: 'wash_iron', kg: 5, member: true }), [125000, 'Giặt ủi 5 kg x 25.000đ = 125.000đ']);
  assert.deepEqual(ask({ service: 'iron', kg: 5, member: true }), [60000, 'Ủi 5 kg x 12.000đ = 60.000đ']);
  assert.deepEqual(ask({ service: 'dry_clean', item_count: 5, member: true }), [300000, 'Giặt khô 5 món x 60.000đ = 300.000đ']);
});

test('bao quanh: dịch vụ không có trong bảng giá trả -1, không báo lỗi (chỗ lạ: README không nói tới)', () => {
  assert.deepEqual(ask({ service: 'shoes', kg: 3 }), [-1, 'Dịch vụ không rõ: shoes']);
});

test('bao quanh: giặt khô thiếu số món tính 0 đồng, không báo lỗi (chỗ lạ: README không nói tới)', () => {
  assert.deepEqual(ask({ service: 'dry_clean' }), [0, 'Giặt khô 0 món x 60.000đ = 0đ']);
});
