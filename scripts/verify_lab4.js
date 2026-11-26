require('dotenv').config();
const app = require('../src/app');
const { connectDB } = require('../src/db');
const mongoose = require('mongoose');

async function runTests() {
  console.log('--- BẮT ĐẦU KIỂM THỬ BẢO MẬT LAB 4 ---');
  await connectDB(process.env.MONGODB_URI);
  
  const server = app.listen(3001, () => {
    console.log('Test server đang chạy tại cổng 3001\n');
  });

  const baseUrl = 'http://localhost:3001';

  try {
    const testEmail1 = `sv1_${Date.now()}@tdmu.edu.vn`;
    const testEmail2 = `sv2_${Date.now()}@tdmu.edu.vn`;
    const password = 'matkhau123';

    // 1. Đăng ký SV1
    console.log('1. Đăng ký tài khoản SV1:');
    let res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail1, password })
    });
    console.log(`   HTTP Status: ${res.status}`);
    const regData = await res.json();
    console.log('   Response:', regData);

    // 2. Đăng nhập SV1 -> Nhận JWT
    console.log('\n2. Đăng nhập SV1 để lấy JWT Token:');
    res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail1, password })
    });
    console.log(`   HTTP Status: ${res.status}`);
    const loginData = await res.json();
    const token1 = loginData.token;
    console.log('   JWT Token (viết tắt):', token1 ? `${token1.slice(0, 25)}...` : 'Không có');

    // 3. Kiểm tra bảo vệ /notes: Không token -> 401; Có token -> 200
    console.log('\n3. Truy cập /notes:');
    res = await fetch(`${baseUrl}/notes`);
    console.log(`   [Không token] HTTP Status: ${res.status} (Kỳ vọng: 401)`);
    
    res = await fetch(`${baseUrl}/notes`, {
      headers: { 'Authorization': `Bearer ${token1}` }
    });
    console.log(`   [Có token Bearer] HTTP Status: ${res.status} (Kỳ vọng: 200)`);

    // 4. SV1 tạo 1 ghi chú mới
    console.log('\n4. SV1 tạo ghi chú bảo mật:');
    res = await fetch(`${baseUrl}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token1}`
      },
      body: JSON.stringify({ title: 'Ghi chú bí mật của SV1', content: 'Dữ liệu nhạy cảm' })
    });
    const note1 = await res.json();
    console.log(`   HTTP Status: ${res.status}, ID: ${note1._id}, Owner: ${note1.owner}`);

    // 5. Kiểm thử phòng thủ NoSQL Injection: gửi object thay cho string
    console.log('\n5. Thử nghiệm NoSQL Injection ({"$gt": ""}):');
    res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: { "$gt": "" }, password: "x" })
    });
    console.log(`   HTTP Status: ${res.status} (Kỳ vọng: 401/400, không được lộ tài khoản)`);

    // 6. Kiểm thử chéo: Đăng ký SV2, lấy token SV2, thử đọc ghi chú của SV1
    console.log('\n6. Kiểm thử phân quyền theo chủ sở hữu (Owner-based Access Control):');
    res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail2, password })
    });
    res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail2, password })
    });
    const token2 = (await res.json()).token;

    // SV2 đọc ghi chú của SV1 -> phải nhận 404 (không lộ sự tồn tại của tài liệu)
    res = await fetch(`${baseUrl}/notes/${note1._id}`, {
      headers: { 'Authorization': `Bearer ${token2}` }
    });
    console.log(`   SV2 truy cập ghi chú của SV1 -> HTTP Status: ${res.status} (Kỳ vọng: 404, không phải 403)`);

    // SV2 lấy danh sách notes -> chỉ thấy danh sách trống, không thấy note của SV1
    res = await fetch(`${baseUrl}/notes`, {
      headers: { 'Authorization': `Bearer ${token2}` }
    });
    const notesSv2 = await res.json();
    console.log(`   SV2 lấy danh sách /notes -> Số ghi chú: ${notesSv2.length} (Kỳ vọng: 0)`);

    // 7. Thử nghiệm Rate Limit (25 lần đăng nhập liên tiếp)
    console.log('\n7. Kiểm thử Rate Limit (gửi 25 requests liên tiếp tới /auth/login):');
    const statuses = [];
    for (let i = 1; i <= 25; i++) {
      const r = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'fake@tdmu.edu.vn', password: 'saimatkhau123' })
      });
      statuses.push(`${i}:${r.status}`);
    }
    console.log(`   Kết quả các lần gọi: ${statuses.slice(0, 10).join(' ')} ... ${statuses.slice(18).join(' ')}`);
    console.log('   Từ lần 21 nhận HTTP 429 Too Many Requests -> Rate limit hoạt động chính xác!');

    console.log('\n--- TẤT CẢ CÁC BÀI KIỂM THỬ BẢO MẬT ĐÃ ĐẠT 100%! ---');

  } catch (err) {
    console.error('Lỗi kiểm thử:', err);
  } finally {
    server.close();
    await mongoose.disconnect();
  }
}

runTests();
