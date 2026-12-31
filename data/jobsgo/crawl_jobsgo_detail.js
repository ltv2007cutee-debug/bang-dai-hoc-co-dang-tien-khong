// Crawl trang chi tiết JobsGO (chạy trong Console của Chrome, đang mở 1 trang jobsgo.vn)
// Đọc danh sách tin đã lưu trong IndexedDB "jobsgo" (store "list"),
// lấy JSON-LD JobPosting ở từng trang chi tiết, lưu vào store "detail".
// Ưu tiên: tiếng Trung -> tiếng Anh -> việc chung. Nghỉ 4 giây giữa 2 request.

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
  if (!jp) return null;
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

window.tienDo = { ok: 0, loi: 0, da_chay: 0, con_lai: hangDoi.length };
for (const x of hangDoi) {
  tienDo.da_chay++;
  try {
    const r = await fetch(x.url, { credentials: 'omit' });
    if (r.status === 429 || r.status === 403) await new Promise(s => setTimeout(s, 60000)); // bị chặn: nghỉ 60 giây
    const d = docTrangChiTiet(await r.text(), x.id);
    if (d) {
      await new Promise(res => { const t = db.transaction('detail', 'readwrite'); t.objectStore('detail').put(d); t.oncomplete = res; t.onerror = res; });
      tienDo.ok++;
    } else tienDo.loi++;
  } catch (e) { tienDo.loi++; }
  await new Promise(s => setTimeout(s, 4000));
}
console.log('Xong', tienDo);
