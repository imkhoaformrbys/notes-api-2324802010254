const assert = require('node:assert');

const rawUrl = process.argv[2] || process.env.BASE_URL;
if (!rawUrl) {
  console.error('Cách dùng: node scripts/verify_lab6.js <BASE_URL>');
  console.error('Ví dụ local:  node scripts/verify_lab6.js http://localhost:3000');
  console.error('Ví dụ Vercel: node scripts/verify_lab6.js https://notes-api-2324802010254.vercel.app');
  process.exit(1);
}

const baseUrl = rawUrl.replace(/\/+$/, '');
const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(baseUrl);

async function verifyLab6() {
  console.log(`--- BẮT ĐẦU KIỂM THỬ LAB 6 TRÊN: ${baseUrl} ---\n`);

  // 1. Kiểm tra GET /health
  console.log('1. Kiểm tra GET /health:');
  let res = await fetch(`${baseUrl}/health`);
  const health = await res.json();
  console.log(`   HTTP ${res.status}:`, health);
  assert.strictEqual(res.status, 200, 'Kỳ vọng /health trả về 200 khi DB đang hoạt động');
  assert.strictEqual(health.status, 'ok');
  assert.strictEqual(health.db, 'up');

  // 2. Kiểm tra GET /metrics
  console.log('\n2. Kiểm tra GET /metrics:');
  res = await fetch(`${baseUrl}/metrics`);
  if (isLocal) {
    const metricsText = await res.text();
    console.log(`   HTTP ${res.status} (Local Compose: kỳ vọng 200)`);
    assert.strictEqual(res.status, 200);
    assert.ok(metricsText.includes('http_request_duration_seconds'), 'Thiếu metric http_request_duration_seconds');
    assert.ok(metricsText.includes('process_resident_memory_bytes'), 'Thiếu metric process_resident_memory_bytes');
    console.log('   Đã xác nhận có http_request_duration_seconds và process_resident_memory_bytes');
  } else {
    console.log(`   HTTP ${res.status} (Vercel public: kỳ vọng 404 để không lộ số đo nội bộ)`);
    assert.strictEqual(res.status, 404);
  }

  // 3. Tạo tài khoản & lấy TOKEN phục vụ kiểm thử tải k6
  console.log('\n3. Đăng ký & đăng nhập để lấy TOKEN cho k6:');
  const email = `lab6_${Date.now()}@tdmu.edu.vn`;
  const password = 'MatKhauLab6@123';

  res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  assert.strictEqual(res.status, 201);

  res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  assert.strictEqual(res.status, 200);
  const { token } = await res.json();
  assert.ok(token);

  // Tạo 1 ghi chú mẫu và gọi GET /notes
  res = await fetch(`${baseUrl}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      title: 'Ghi chú kiểm thử tải Lab 6',
      content: 'Dữ liệu mẫu phục vụ k6 load test',
      tags: ['lab6', 'monitoring']
    })
  });
  assert.strictEqual(res.status, 201);

  res = await fetch(`${baseUrl}/notes`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.strictEqual(res.status, 200);
  console.log('   GET /notes -> HTTP 200 OK');

  console.log('\n--- HOÀN TẤT KIỂM THỬ LAB 6! ---');
  console.log('Sao chép lệnh dưới đây để chạy k6 load test:');
  console.log(`export BASE_URL="${baseUrl}"`);
  console.log(`export TOKEN="${token}"`);
}

verifyLab6().catch((err) => {
  console.error('\n[LỖI KIỂM THỬ LAB 6]:', err);
  process.exit(1);
});
