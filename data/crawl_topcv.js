// Thu thập tin tuyển dụng TopCV (trang "Việc làm mới nhất")
// Cách chạy: mở https://www.topcv.vn/tim-viec-lam-moi-nhat trong Chrome,
// mở DevTools (F12) > Console, dán toàn bộ file này rồi Enter.
// Xem tiến độ: await crawlStatus()     Dừng: CRAWL.stopped = true
// Xuất CSV khi xong: await exportCsv()  -> tải về topcv_jobs.csv
//
// Lịch sử lỗi và cách sửa: xem AI_LOG.md mục 001, 002, 004.
// - Chỉ 1 request mỗi lần, nghỉ 3 giây giữa các trang, gặp lỗi 429 thì nghỉ 60 giây (mục 001)
// - Lưu từng trang vào IndexedDB của trình duyệt, đóng tab vẫn còn, chạy lại sẽ làm tiếp (mục 002)
// - Học vấn, kỹ năng, ngành nằm trong .item-tag và thuộc tính title của .remaining-items (mục 004)

const MAX_PAGE = 200;
const DELAY_MS = 3000;

function parsePage(doc) {
  return [...doc.querySelectorAll('.job-item-search-result')].map(card => {
    const a = card.querySelector('h3 a');
    const href = a ? a.getAttribute('href') || '' : '';
    const idMatch = href.match(/(\d{5,})\.html/);
    const text = sel => { const el = card.querySelector(sel); return el ? el.innerText.trim() : ''; };
    // Tag hiện ra trên thẻ tin
    const shown = [...card.querySelectorAll('.item-tag')]
      .map(el => (el.getAttribute('title') || el.innerText).trim()).filter(Boolean);
    // Tag bị ẩn sau "+6": nằm trong thuộc tính title, cách nhau bởi dấu phẩy (không tách phẩy trong ngoặc)
    const more = card.querySelector('.remaining-items');
    const hidden = more
      ? (more.getAttribute('title') || more.getAttribute('data-original-title') || '')
          .split(/,\s*(?![^()]*\))/).map(s => s.trim()).filter(Boolean)
      : [];
    return {
      id: idMatch ? idMatch[1] : href.slice(-40),
      url: href.split('?')[0],
      title: a ? a.innerText.trim() : '',
      company: text('.company-name'),
      salary: text('.title-salary') || text('.salary'),
      location: text('.city-text') || text('.address'),
      exp: text('.exp'),
      tags: [...new Set([...shown, ...hidden])].join(' | '),
      posted: text('.label-update'),
    };
  });
}

const openDb = () => new Promise((ok, fail) => {
  const req = indexedDB.open('topcv2', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('jobs', { keyPath: 'id' });
  req.onsuccess = () => ok(req.result);
  req.onerror = () => fail(req.error);
});

async function saveAll(db, rows) {
  await new Promise((ok, fail) => {
    const tx = db.transaction('jobs', 'readwrite');
    rows.forEach(r => tx.objectStore('jobs').put(r));   // put theo id: tin trùng sẽ ghi đè, không bị nhân đôi
    tx.oncomplete = ok;
    tx.onerror = () => fail(tx.error);
  });
}

async function readAll(db) {
  return new Promise(ok => { const r = db.transaction('jobs').objectStore('jobs').getAll(); r.onsuccess = () => ok(r.result); });
}

window.CRAWL = { page: Number(localStorage.getItem('__topcv2_page') || 0), errors429: 0, done: false, stopped: false };

window.crawlStatus = async () => {
  const db = await openDb();
  return { ...CRAWL, saved: (await readAll(db)).length };
};

window.exportCsv = async () => {
  const db = await openDb();
  const rows = await readAll(db);
  const cols = ['id', 'url', 'title', 'company', 'salary', 'location', 'exp', 'tags', 'posted', 'page', 'crawled_at'];
  const cell = v => { const s = String(v ?? '').replace(/\r?\n/g, ' '); return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const csv = '\ufeff' + cols.join(',') + '\n' + rows.map(r => cols.map(c => cell(r[c])).join(',')).join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'topcv_jobs.csv';
  link.click();
  return rows.length + ' tin';
};

(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const db = await openDb();
  const crawledAt = new Date().toISOString();
  for (let p = CRAWL.page + 1; p <= MAX_PAGE && !CRAWL.stopped; p++) {
    const res = await fetch('/tim-viec-lam-moi-nhat?page=' + p, { credentials: 'include' });
    if (res.status === 429) {
      CRAWL.errors429++;
      if (CRAWL.errors429 >= 6) break;        // bị chặn liên tục thì dừng hẳn
      await sleep(60000); p--; continue;      // nghỉ 60 giây rồi thử lại trang này
    }
    CRAWL.errors429 = 0;
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const rows = parsePage(doc).map(r => ({ ...r, page: p, crawled_at: crawledAt }));
    if (!rows.length) break;                  // hết trang
    await saveAll(db, rows);
    CRAWL.page = p;
    localStorage.setItem('__topcv2_page', String(p));
    await sleep(DELAY_MS);
  }
  CRAWL.done = true;
  console.log('Xong:', await crawlStatus());
})();
