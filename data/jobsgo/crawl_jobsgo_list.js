// Crawler trang danh sách JobsGO
// Chạy trong Chrome DevTools trên jobsgo.vn
// Bản code có hỗ trợ từ ChatGPT

(() => {
    const ROOT = "https://jobsgo.vn";
    const DELAY = 5000;

    const SOURCES = {
        trung: "/viec-lam-tieng-trung.html",
        anh: "/viec-lam-tieng-anh.html",
        chung: "/viec-lam.html"
    };

    const FIELDS = [
        "id", "url", "src", "title", "company",
        "salary_text", "location", "exp_text",
        "page", "crawled_at"
    ];

    const clean = s =>
        String(s ?? "").replace(/\s+/g, " ").trim();

    const sleep = ms =>
        new Promise(resolve => setTimeout(resolve, ms));

    const salaryRE =
        /(?:thỏa thuận|thoả thuận|thương lượng)|(?:từ\s+|đến\s+|tới\s+|trên\s+|dưới\s+)?\d+(?:[.,]\d+)*(?:\s*[-–—]\s*\d+(?:[.,]\d+)*)?\s*(?:triệu(?:\s*(?:VNĐ|VND|đồng))?|USD|VNĐ|VND|đồng)/iu;

    const expRE =
        /(?:không yêu cầu(?: kinh nghiệm)?|(?:(?:dưới|trên|từ|đến)\s+)?\d+(?:[.,]\d+)*(?:\s*[-–—]\s*\d+(?:[.,]\d+)*)?\s*(?:năm|tháng))/iu;

    // Lấy ID và URL tin tuyển dụng
    function jobLink(href) {
        try {
            const url = new URL(href, ROOT);

            if (url.origin !== ROOT) return null;

            const match = url.pathname.match(
                /^\/viec-lam\/[^/]+-(\d+)\.html$/
            );

            return match ? {
                id: match[1],
                url: ROOT + url.pathname
            } : null;

        } catch {
            return null;
        }
    }

    // Đọc các thành phần văn bản trong HTML
    function tokens(el) {
        const walker =
            el.ownerDocument.createTreeWalker(el, 4);

        const result = [];

        for (let n = walker.nextNode(); n;
             n = walker.nextNode()) {

            if (n.parentElement?.closest(
                "script,style,noscript,svg"
            )) continue;

            const text = clean(n.nodeValue);

            if (text) result.push(text);
        }

        return result;
    }

    // Tìm thông tin công ty
    function companyNode(el) {
        return [...el.querySelectorAll("a[href]")]
            .find(a => {
                try {
                    return new URL(
                        a.getAttribute("href"), ROOT
                    ).pathname.startsWith("/tuyen-dung/")
                    && clean(a.textContent);

                } catch {
                    return false;
                }
            }) || el.querySelector(
                '[class*="company-name"],' +
                '[class*="companyName"],' +
                '[class*="employer-name"]'
            );
    }

    // Tìm thông tin lương
    function findSalary(ts, start) {
        for (let i = start; i < ts.length; i++) {
            const match = ts[i].match(salaryRE);

            if (match) {
                return {
                    value: match[0],
                    index: i,
                    rest: clean(ts[i].slice(
                        match.index + match[0].length
                    ))
                };
            }
        }

        return null;
    }

    // Trích xuất từng tin tuyển dụng
    function extractCard(anchor, link, src, page) {

        const heading = anchor.closest("h2,h3,h4")
            || anchor.querySelector("h2,h3,h4");

        const title = clean(
            heading?.textContent ||
            anchor.getAttribute("title") ||
            anchor.textContent
        );

        if (!title) return null;

        let card = anchor;

        for (let depth = 0;
             card && depth < 10;
             depth++, card = card.parentElement) {

            if (["BODY", "HTML", "MAIN"]
                .includes(card.tagName)) break;

            const ids = new Set(
                [...card.querySelectorAll("a[href]")]
                    .map(a => jobLink(
                        a.getAttribute("href")
                    )?.id)
                    .filter(Boolean)
            );

            if (ids.size > 1) break;

            const ts = tokens(card);
            let company = clean(
                companyNode(card)?.textContent
            );

            const ti = ts.findIndex(t => t === title);
            const ci = ts.findIndex(t => t === company);

            const sal = findSalary(
                ts, Math.max(ti, ci) + 1
            );

            if (!sal) continue;

            const tail = ts.slice(sal.index + 1);

            const exp = clean(arguments[0]?.closest?.(".job-card")?.querySelector('span[title="Yêu cầu kinh nghiệm"]')?.textContent) || tail
                .map(t => t.replace(
                    /\d+\s*(phút|giờ|ngày)\s+trước/iu, ""
                ).match(expRE)?.[0] || "")
                .find(Boolean) || "";

            if (!company && ti >= 0) {
                const middle = ts.slice(ti + 1, sal.index);
                if (middle.length === 1)
                    company = middle[0];
            }

            if (!company && !exp) continue;

            let location = clean(
                card.querySelector(
                    '[class*="location"],' +
                    '[class*="province"],' +
                    '[class*="address"]'
                )?.textContent
            );

            if (!location) {
                location = [sal.rest, ...tail]
                    .map(t => clean(t.replace(/^[|•,\s]+/, "")))
                    .find(t => t
                        && !expRE.test(t)
                        && !salaryRE.test(t)
                        && !/^(full-time|part-time|remote|thời vụ)/iu.test(t)
                        && !/\d+\s*(phút|giờ|ngày)\s+trước/iu.test(t))
                    || "";
            }

            return {
                id: link.id,
                url: link.url,
                src: [src],
                title,
                company,
                salary_text: sal.value,
                location,
                exp_text: exp,
                page,
                crawled_at: new Date().toISOString()
            };
        }

        return null;
    }

    // Lấy danh sách tin và loại trùng ID
    function parsePage(doc, src, page) {

        const found = new Map();

        for (const a of doc.querySelectorAll("a[href]")) {
            const link = jobLink(a.getAttribute("href"));

            if (!link || found.has(link.id)) continue;

            const row = extractCard(a, link, src, page);

            if (row) found.set(link.id, row);
        }

        return [...found.values()];
    }

    // Mở cơ sở dữ liệu IndexedDB
    function openDB(version) {

        return new Promise((resolve, reject) => {

            const request = version === undefined
                ? indexedDB.open("jobsgo")
                : indexedDB.open("jobsgo", version);

            request.onupgradeneeded = () => {

                const db = request.result;

                for (const store of ["list", "detail"]) {
                    if (!db.objectStoreNames.contains(store)) {
                        db.createObjectStore(store, {
                            keyPath: "id"
                        });
                    }
                }
            };

            request.onsuccess = () =>
                resolve(request.result);

            request.onerror = () =>
                reject(request.error);

            request.onblocked = () =>
                reject(new Error("IndexedDB dang bi khoa"));
        });
    }

    async function database() {

        let db = await openDB();

        if (!db.objectStoreNames.contains("list")
            || !db.objectStoreNames.contains("detail")) {

            const version = db.version + 1;
            db.close();
            db = await openDB(version);
        }

        return db;
    }

    function getAll(db, name) {

        return new Promise((resolve, reject) => {

            const request = db.transaction(name)
                .objectStore(name).getAll();

            request.onsuccess = () =>
                resolve(request.result);

            request.onerror = () =>
                reject(request.error);
        });
    }

    // Lưu kết quả, không xóa dữ liệu đã có
    async function saveRows(rows) {

        const db = await database();

        try {
            const old = new Map(
                (await getAll(db, "list"))
                    .map(x => [String(x.id), x])
            );

            await new Promise((resolve, reject) => {

                const tx = db.transaction("list", "readwrite");
                const store = tx.objectStore("list");

                tx.oncomplete = resolve;
                tx.onerror = () => reject(tx.error);
                tx.onabort = () => reject(tx.error);

                for (const row of rows) {

                    const prev = old.get(String(row.id));

                    const previousSrc = Array.isArray(prev?.src)
                        ? prev.src : clean(prev?.src)
                            .split(/[|,;]/).filter(Boolean);

                    const merged = {
                        ...prev,
                        ...Object.fromEntries(
                            Object.entries(row)
                                .filter(([, v]) => v !== "")
                        ),
                        id: prev?.id ?? row.id,
                        src: [...new Set([
                            ...previousSrc, ...row.src
                        ])]
                    };

                    if (store.keyPath === null)
                        store.put(merged, merged.id);
                    else if (store.keyPath === "id")
                        store.put(merged);
                    else {
                        tx.abort();
                        reject(new Error("KeyPath khong phu hop"));
                        return;
                    }
                }
            });

        } finally {
            db.close();
        }
    }

    function checkOrigin() {
        if (location.origin !== ROOT)
            throw new Error("Chi chay tren jobsgo.vn");
    }

    // Xem thử trang đang mở, không gửi request mới
    function preview() {

        checkOrigin();

        const src = Object.keys(SOURCES)
            .find(k => SOURCES[k] === location.pathname);

        if (!src) {
            throw new Error("Hay mo trang danh sach JobsGO");
        }

        const page = Number(
            new URL(location.href)
                .searchParams.get("page") || 1
        );

        const rows = parsePage(document, src, page);

        console.table(rows.slice(0, 10));
        console.log("So tin:", rows.length);

        return rows;
    }

    async function saveCurrentPage() {

        const rows = preview();

        if (!rows.length)
            throw new Error("Khong tim thay tin tuyen dung");

        await saveRows(rows);

        console.log("Da luu", rows.length, "tin");
    }

    // Crawl tuần tự, mỗi request cách nhau ít nhất 5 giây
    let running = false;
    let lastRequest = 0;

    async function crawl({
        src = "trung",
        startPage = 1,
        maxPages = 1,
        maxItems = 4000,
        confirmAllowed = false
    } = {}) {

        checkOrigin();

        if (!confirmAllowed)
            throw new Error("Can kiem tra robots.txt va quyen crawl");

        if (!Object.hasOwn(SOURCES, src)
            || !Number.isInteger(startPage)
            || startPage < 1
            || !Number.isInteger(maxPages)
            || maxPages < 1 || maxPages > 100
            || !Number.isInteger(maxItems)
            || maxItems < 1 || maxItems > 6000)
            throw new Error("Tham so khong hop le");

        if (running)
            throw new Error("Crawler dang chay");

        running = true;
        const seen = new Set();

        try {
            for (let page = startPage;
                 page < startPage + maxPages
                 && seen.size < maxItems;
                 page++) {

                await sleep(Math.max(
                    0, DELAY - (Date.now() - lastRequest)
                ));

                const url = new URL(SOURCES[src], ROOT);

                if (page > 1)
                    url.searchParams.set("page", page);

                lastRequest = Date.now();

                const response = await fetch(url.href, {
                    credentials: "omit"
                });

                if (!response.ok)
                    throw new Error("Dung crawl: HTTP " + response.status);

                if (new URL(response.url).origin !== ROOT)
                    throw new Error("Dung: chuyen huong ngoai JobsGO");

                const doc = new DOMParser()
                    .parseFromString(
                        await response.text(), "text/html"
                    );

                if (/security verification|just a moment|captcha|access denied/i.test(doc.title))
                    throw new Error("Dung: trang xac minh");

                const rows = parsePage(doc, src, page);

                const fresh = rows
                    .filter(r => !seen.has(r.id))
                    .slice(0, maxItems - seen.size);

                if (!fresh.length) break;

                fresh.forEach(r => seen.add(r.id));

                await saveRows(fresh);

                console.log("Trang", page,
                    "- So tin:", fresh.length);
            }

            console.log("Hoan tat:", seen.size, "tin");

            return await summary();

        } finally {
            running = false;
        }
    }

    // Thống kê dữ liệu đã lưu
    async function summary() {

        checkOrigin();
        const db = await database();

        try {
            const rows = await getAll(db, "list");
            const details = await getAll(db, "detail");

            const result = {
                totalUnique: new Set(
                    rows.map(r => String(r.id))
                ).size,
                detailCount: details.length
            };

            console.table(result);
            return result;

        } finally {
            db.close();
        }
    }

    // Xuất dữ liệu danh sách thành CSV
    async function exportCSV() {

        checkOrigin();
        const db = await database();

        try {
            const rows = await getAll(db, "list");

            if (!rows.length)
                throw new Error("Chua co du lieu");

            const escape = value =>
                '"' + String(Array.isArray(value)
                    ? value.join("|")
                    : value ?? "")
                    .replace(/"/g, '""') + '"';

            const csv = [
                FIELDS.join(","),
                ...rows.map(row =>
                    FIELDS.map(key =>
                        escape(row[key])
                    ).join(",")
                )
            ].join("\r\n");

            const blob = new Blob(
                ["\uFEFF" + csv],
                { type: "text/csv;charset=utf-8" }
            );

            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");

            a.href = url;
            a.download = "jobsgo_list.csv";

            document.body.appendChild(a);
            a.click();
            a.remove();

            setTimeout(() => URL.revokeObjectURL(url), 1000);

        } finally {
            db.close();
        }
    }

    window.JobsGOList = {
        preview,
        saveCurrentPage,
        crawl,
        summary,
        exportCSV,
        parsePage
    };

    console.log("JobsGOList san sang");

})();