// Crawl trang chi tiết JobsGO (chạy trong Console của Chrome, đang mở 1 trang jobsgo.vn)
// Đọc danh sách tin đã lưu trong IndexedDB "jobsgo" (store "list"),
// lấy JSON-LD JobPosting ở từng trang chi tiết, lưu vào store "detail".
// Ưu tiên: tiếng Trung -> tiếng Anh -> việc chung. Nghỉ 4 giây giữa 2 request.
// Cập nhật 02/01/2027: tin hết hạn (trang vẫn mở nhưng không còn JSON-LD) thì đọc
// thẳng chữ trên trang: "Mức lương", "Ngành nghề", "Mô tả công việc" (source = 'html').
// Tin bị gỡ (HTTP 410/404) thì bỏ qua.

const db = await new Promise(r => { const q = indexedDB.open('jobsgo'); q.onsuccess = () => r(q.result); });
const getAll = s => new Promise(r => { const q = db.transaction(s).objectStore(s).getAll(); q.onsuccess = () => r(q.result); });

const list = await getAll('list');
const done = new Set((await getAll('detail')).map(d => d.id));
const uuTien = x => (x.src || []).includes('trung') ? 0 : ((x.src || []).includes('anh') ? 1 : 2);
const hangDoi = list.filter(x => !done.has(x.id)).sort((a, b) => uuTien(a) - uuTien(b));

function htmlSangChu(html) {
  const d = new DOMParser().parseFromString(html || '', 'text/html');
  return (d.body.innerText || d.body.textContent || '').trim();
}

function docTrangChiTiet(html, id) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  let jp = null;
  for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const j = JSON.parse(s.textContent);
      const arr = Array.isArray(j) ? j : (j['@graph'] || [j]);
      for (const o of arr) if (o['@type'] === 'JobPosting') jp = o;
    } catch (e) { }
  }
  if (!jp) return null;   // không có JSON-LD -> dùng docChuTrenTrang()
  const bs = jp.baseSalary || {};
  const v = bs.value || {};
  const noi = [].concat(jp.jobLocation || [])[0] || {};
  return {
    id,
    title: jp.title || '',
    date_posted: jp.datePosted || '',
    valid_through: jp.validThrough || '',
    employment_type: [].concat(jp.employmentType || []).join('|'),
    company: (jp.hiringOrganization || {}).name || '',
    industry: [].concat(jp.industry || []).join('|'),
    exp_months: (jp.experienceRequirements || {}).monthsOfExperience || '',
    education: (jp.educationRequirements || {}).credentialCategory || '',
    sal_min: v.minValue || '',
    sal_max: v.maxValue || '',
    sal_value: v.value || '',
    sal_unit: v.unitText || '',
    currency: bs.currency || '',
    region: (noi.address || {}).addressRegion || '',
    description: htmlSangChu(jp.description),
    requirements: htmlSangChu(jp.qualifications || ''),
    responsibilities: htmlSangChu(jp.responsibilities || ''),
  };
}

function docChuTrenTrang(doc, x) {
  const t = (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  const luong = t.match(/Mức lương:?\s*(.{0,50}?(?:triệu(?: VNĐ)?|Thỏa thuận|USD))/i);
  const nganh = t.match(/Ngành nghề:?\s*(.{0,120}?)(?: Chú ý| Hạn nộp| Kinh nghiệm|$)/);
  const moTa = t.match(/Mô tả công việc(.{0,6000})/);
  return {
    id: x.id, source: 'html', expired: /Đã hết hạn/.test(t),
    title: x.title, company: x.company, region: x.location || '',
    industry: nganh ? nganh[1] : '', luong_text: luong ? luong[1] : '',
    description: moTa ? moTa[1] : '',
  };
}

window.tienDo = { ok: 0, loi: 0, da_chay: 0, con_lai: hangDoi.length };
for (const x of hangDoi) {
  tienDo.da_chay++;
  try {
    const r = await fetch(x.url, { credentials: 'omit' });
    if (r.status === 410 || r.status === 404) { tienDo.loi++; await new Promise(s => setTimeout(s, 4000)); continue; } // tin đã bị gỡ
    if (r.status === 429 || r.status === 403) await new Promise(s => setTimeout(s, 60000)); // bị chặn: nghỉ 60 giây
    const html = await r.text();
    const d = docTrangChiTiet(html, x.id) || docChuTrenTrang(new DOMParser().parseFromString(html, 'text/html'), x);
    if (d) {
      await new Promise(res => { const t = db.transaction('detail', 'readwrite'); t.objectStore('detail').put(d); t.oncomplete = res; t.onerror = res; });
      tienDo.ok++;
    } else tienDo.loi++;
  } catch (e) { tienDo.loi++; }
  await new Promise(s => setTimeout(s, 4000));
}
console.log('Xong', tienDo);
