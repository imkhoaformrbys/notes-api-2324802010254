const assert = require('node:assert');

const rawUrl = process.argv[2] || process.env.BASE_URL;
if (!rawUrl) {
  console.error('Cách dùng: node scripts/verify_lab5.js <BASE_URL>');
  console.error('Ví dụ:    node scripts/verify_lab5.js https://notes-api-2324802010254.vercel.app');
  process.exit(1);
}

const baseUrl = rawUrl.replace(/\/+$/, '');

async function verifyDeployment() {
  console.log(`--- BẮT ĐẦU KIỂM THỬ LAB 5 TRÊN: ${baseUrl} ---\n`);

  const email = `lab5_${Date.now()}@tdmu.edu.vn`;
  const password = 'MatKhauLab5@123';

  // 1. Kiểm tra GET /
  console.log('1. Kiểm tra GET / (Health check & thông tin serverless):');
  let res = await fetch(`${baseUrl}/`);
  const home = await res.json();
  console.log(`   HTTP ${res.status}:`, home);
  assert.strictEqual(res.status, 200);
  assert.ok(home.message);

  // 2. Đăng ký tài khoản mới
  console.log('\n2. Đăng ký tài khoản (POST /auth/register):');
  res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const regData = await res.json();
  console.log(`   HTTP ${res.status}:`, regData);
  assert.strictEqual(res.status, 201);

  // 3. Đăng nhập nhận JWT
  console.log('\n3. Đăng nhập lấy JWT Token (POST /auth/login):');
  res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const loginData = await res.json();
  const token = loginData.token;
  console.log(`   HTTP ${res.status}, JWT: ${token ? token.slice(0, 28) + '...' : 'Không có'}`);
  assert.strictEqual(res.status, 200);
  assert.ok(token);

  const authHeaders = { Authorization: `Bearer ${token}` };

  // 4. Tạo ghi chú (Create)
  console.log('\n4. Tạo ghi chú mới (POST /notes):');
  res = await fetch(`${baseUrl}/notes`, {
    method: 'POST',
    headers: { ...authHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Ghi chú kiểm thử Lab 5',
      content: 'Triển khai trên Vercel PaaS/Serverless',
      tags: ['lab5', 'vercel']
    })
  });
  const created = await res.json();
  console.log(`   HTTP ${res.status}, ID: ${created._id}`);
  assert.strictEqual(res.status, 201);
  assert.ok(created._id);

  // 5. Đọc danh sách và chi tiết (Read)
  console.log('\n5. Đọc ghi chú (GET /notes và GET /notes/:id):');
  res = await fetch(`${baseUrl}/notes`, { headers: authHeaders });
  const list = await res.json();
  console.log(`   GET /notes -> HTTP ${res.status}, Số lượng: ${list.length}`);
  assert.strictEqual(res.status, 200);
  assert.ok(list.some((n) => n._id === created._id));

  res = await fetch(`${baseUrl}/notes/${created._id}`, { headers: authHeaders });
  const single = await res.json();
  console.log(`   GET /notes/${created._id} -> HTTP ${res.status}, Title: "${single.title}"`);
  assert.strictEqual(res.status, 200);

  // 6. Cập nhật ghi chú (Update)
  console.log('\n6. Cập nhật ghi chú (PUT /notes/:id):');
  res = await fetch(`${baseUrl}/notes/${created._id}`, {
    method: 'PUT',
    headers: { ...authHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Ghi chú Lab 5 (Đã cập nhật)',
      content: 'Cập nhật thành công qua Vercel',
      tags: ['lab5', 'updated']
    })
  });
  const updated = await res.json();
  console.log(`   HTTP ${res.status}, Title mới: "${updated.title}"`);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(updated.title, 'Ghi chú Lab 5 (Đã cập nhật)');

  // 7. Tải tệp đính kèm lên Supabase Storage (Upload Attachment)
  console.log('\n7. Tải tệp đính kèm (POST /notes/:id/attachment):');
  const form = new FormData();
  const sampleContent = `Lab 5 test attachment at ${new Date().toISOString()}\n`;
  form.append('file', new Blob([sampleContent], { type: 'text/plain' }), 'lab5-test.txt');

  res = await fetch(`${baseUrl}/notes/${created._id}/attachment`, {
    method: 'POST',
    headers: authHeaders,
    body: form
  });
  const withFile = await res.json();
  console.log(`   HTTP ${res.status}, attachmentUrl: ${withFile.attachmentUrl}`);
  assert.strictEqual(res.status, 200);
  assert.ok(withFile.attachmentUrl && withFile.attachmentUrl.startsWith('http'));

  // 8. Xóa ghi chú (Delete)
  console.log('\n8. Xóa ghi chú (DELETE /notes/:id):');
  res = await fetch(`${baseUrl}/notes/${created._id}`, {
    method: 'DELETE',
    headers: authHeaders
  });
  console.log(`   HTTP ${res.status} (Kỳ vọng: 204)`);
  assert.strictEqual(res.status, 204);

  res = await fetch(`${baseUrl}/notes/${created._id}`, { headers: authHeaders });
  console.log(`   Kiểm tra lại GET sau khi xóa -> HTTP ${res.status} (Kỳ vọng: 404)`);
  assert.strictEqual(res.status, 404);

  console.log('\n--- HOÀN TẤT: TẤT CẢ 8 BƯỚC KIỂM THỬ LAB 5 ĐỀU ĐẠT 100%! ---');
}

verifyDeployment().catch((err) => {
  console.error('\n[LỖI KIỂM THỬ]:', err);
  process.exit(1);
});
