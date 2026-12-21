// ====================================================================
// MODULE: modules/admin-vault.js
// Money Receive & Screenshot Verification Vault +
// Google Drive 15GB Storage & 7-Day Image Manager (Paginated + Lazy)
// ====================================================================

(function injectVaultTemplates() {
    const mount = document.getElementById('mount-vault');
    if (!mount || document.getElementById('tab-receipts')) return;

    const driveFolder = sanitizeInput(localStorage.getItem('app_drive_folder_url') || DEFAULT_DRIVE_FOLDER_URL);

    mount.innerHTML = `
    <!-- TAB: MONEY RECEIVE & SCREENSHOT VERIFICATION VAULT -->
    <div id="tab-receipts" class="tab-content space-y-5">
        <div class="flex flex-col lg:flex-row justify-between lg:items-center border-b border-slate-700 pb-4 gap-4">
            <div>
                <h2 class="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <i class="bx bx-receipt text-emerald-400"></i> টাকা রিসিভ ও স্ক্রিনশট ভেরিফিকেশন
                </h2>
                <p class="text-xs text-slate-400">তারিখ ও ক্যাটাগরি অনুযায়ী রিয়েল টাকা রিসিভের স্ক্রিনশট, প্রেরক নম্বর (015...) ও TrxID ম্যাচিং করুন</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <a id="btn-open-drive-folder-receipts" href="${driveFolder}" target="_blank" rel="noopener noreferrer" class="bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5">
                    <i class="bx bxl-google-cloud text-base"></i> Google Drive ফোল্ডার খুলুন
                </a>
                <button type="button" onclick="switchTab('brand')" class="bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5">
                    <i class="bx bx-cog"></i> ড্রাইভ সেটিং
                </button>
            </div>
        </div>

        <div class="flex flex-wrap gap-2">
            <button type="button" id="rec-cat-all" onclick="setReceiptsCategory('all')" class="px-4 py-2 rounded-xl text-xs font-bold bg-primary-700 text-white shadow">সব পেমেন্ট</button>
            <button type="button" id="rec-cat-jamanot" onclick="setReceiptsCategory('jamanot')" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700">জামানত (লোন ফি)</button>
            <button type="button" id="rec-cat-savings" onclick="setReceiptsCategory('savings')" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700">সঞ্চয় জমা (ক্যাশআউট ফি)</button>
            <button type="button" id="rec-cat-emi" onclick="setReceiptsCategory('emi')" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700">কিস্তি পরিশোধ (EMI)</button>
        </div>

        <div class="bg-admin-card p-4 rounded-2xl border border-slate-700 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div class="md:col-span-3">
                <select id="receipts-date-mode" onchange="onReceiptsDateModeChange()" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white font-bold outline-none focus:border-primary-500">
                    <option value="today">আজকের তারিখ (Today)</option>
                    <option value="all" selected>সব তারিখ (All Dates)</option>
                    <option value="custom">নির্দিষ্ট তারিখ বাছুন</option>
                </select>
            </div>
            <div id="receipts-custom-date-wrap" class="md:col-span-3 hidden">
                <input type="date" id="receipts-custom-date" onchange="filterReceiptsVault(true)" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-primary-500">
            </div>
            <div class="md:col-span-5">
                <input type="text" id="receipts-search-input" oninput="debounceReceiptsSearch()" placeholder="প্রেরক নম্বর (015...), User ID, TrxID বা #PF লিখুন..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-primary-500">
            </div>
            <div class="md:col-span-4 lg:col-span-4 bg-slate-900 border border-emerald-500/30 rounded-xl px-3.5 py-2 flex items-center justify-between">
                <span class="text-[11px] text-slate-300 font-bold">মোট রিসিভ (<span id="receipts-summary-count">0</span>টি):</span>
                <span id="receipts-summary-total" class="text-sm font-black text-emerald-400">৳ 0</span>
            </div>
        </div>

        <div id="receipts-card-container" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full"></div>
        <div id="receipts-pagination" class="flex flex-wrap justify-center items-center gap-2 p-4 text-sm w-full mt-4"></div>
    </div>

    <!-- TAB: GOOGLE DRIVE 15GB STORAGE & 7-DAY IMAGE MANAGER -->
    <div id="tab-drive-storage" class="tab-content space-y-5">
        <div class="flex flex-col lg:flex-row justify-between lg:items-center border-b border-slate-700 pb-4 gap-4">
            <div>
                <h2 class="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <i class="bx bxs-hdd text-amber-400"></i> ড্রাইভ স্টোরেজ ও ৭ দিনের ছবি ম্যানেজার
                </h2>
                <p class="text-xs text-slate-400">প্রোফাইল পিকচার ও ব্র্যান্ড গ্যালারি বাদে শুধুমাত্র ট্রানজেকশনে ব্যবহৃত সকল ছবি (সঠিক, ভুল ও ড্রাফট) এখান থেকে পরিচালনা করুন</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <button type="button" id="btn-toggle-auto-7d" onclick="toggleDriveAutoDelete7Days()" class="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors">
                    <i class="bx bx-time-five text-base"></i> <span id="lbl-auto-7d-status">৭ দিন অটো-ডিলিট: চালু</span>
                </button>
                <button type="button" onclick="cleanupDriveOlderThan7Days()" class="bg-rose-600 hover:bg-rose-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition-colors">
                    <i class="bx bx-broom text-base"></i> ৭ দিনের আগের সব ডিলিট
                </button>
                <button type="button" onclick="loadDriveStorageManager(true)" class="bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors">
                    <i class="bx bx-refresh text-base"></i> রিফ্রেশ
                </button>
            </div>
        </div>

        <div class="bg-admin-card p-4 sm:p-5 rounded-2xl border border-amber-500/30 space-y-3 shadow-md">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                    <i class="bx bxl-google-cloud text-emerald-400 text-xl"></i> গুগল ড্রাইভ স্টোরেজ ব্যবহার (১৫ জিবি)
                </span>
                <span id="drive-quota-text" class="text-xs font-mono font-black text-amber-300">লোড হচ্ছে...</span>
            </div>
            <div class="w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800" style="height: 12px;">
                <div id="drive-quota-bar" class="rounded-full transition-all" style="width: 0%; height: 100%; background: #10b981;"></div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div class="bg-slate-900 border border-slate-800 rounded-xl p-3">
                    <span class="text-[11px] text-slate-400 font-bold block">মোট ট্রানজেকশন ছবি</span>
                    <h4 id="drive-stat-total" class="text-lg font-black text-white mt-0.5">0 টি (0 MB)</h4>
                </div>
                <div class="bg-slate-900 border border-emerald-500/30 rounded-xl p-3">
                    <span class="text-[11px] text-emerald-300 font-bold block">প্রথম ৭ দিনের ছবি (স্টকে থাকবে)</span>
                    <h4 id="drive-stat-within7" class="text-lg font-black text-emerald-400 mt-0.5">0 টি (0 MB)</h4>
                </div>
                <div class="bg-slate-900 border border-rose-500/30 rounded-xl p-3">
                    <span class="text-[11px] text-rose-300 font-bold block">৭ দিনের পুরোনো (ডিলিটযোগ্য)</span>
                    <h4 id="drive-stat-older7" class="text-lg font-black text-rose-400 mt-0.5">0 টি (0 MB)</h4>
                </div>
            </div>
            <p class="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                <i class="bx bxs-shield-check text-base"></i> প্রোফাইল পিকচার ও ব্র্যান্ড/গ্যালারি ছবি এখানে তালিকাভুক্ত হয় না এবং কখনোই ডিলিট হবে না।
            </p>
        </div>

        <div class="bg-admin-card p-4 rounded-2xl border border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            <div class="lg:col-span-4">
                <select id="drive-cat-filter" onchange="loadDriveStorageManager(true)" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white font-bold outline-none focus:border-amber-500">
                    <option value="all">সব ট্রানজেকশন ছবি</option>
                    <option value="drafts">ভুল ও অসম্পূর্ণ ড্রাফট ছবি</option>
                    <option value="jamanot">জামানত (লোন ফি) ছবি</option>
                    <option value="savings">সঞ্চয় জমা (উত্তোলন) ছবি</option>
                    <option value="emi">কিস্তি (EMI) ছবি</option>
                </select>
            </div>
            <div class="lg:col-span-3">
                <select id="drive-age-filter" onchange="loadDriveStorageManager(true)" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-amber-300 font-bold outline-none focus:border-amber-500">
                    <option value="all">সব তারিখ (৭ দিন + পুরোনো)</option>
                    <option value="within7">শুধু ৭ দিনের ভেতরের ছবি</option>
                    <option value="older7">শুধু ৭ দিনের পুরোনো ছবি</option>
                </select>
            </div>
            <div class="lg:col-span-5">
                <input type="text" id="drive-search-input" oninput="debounceDriveSearch()" placeholder="সার্চ (ফাইলের নাম, User ID, TrxID বা তারিখ)..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-amber-500">
            </div>
        </div>

        <div class="bg-admin-card p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
            <div class="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <label class="flex items-center gap-2 cursor-pointer text-sm text-slate-200 font-bold hover:text-white transition-colors">
                    <input type="checkbox" id="checkAllDriveImages" onclick="toggleAllDriveImages(this)" class="w-5 h-5 accent-primary-500 rounded">
                    <span>সব ছবি সিলেক্ট করুন (<span id="drive-visible-count">0 টি</span>)</span>
                </label>
                <span id="drive-selected-badge" class="text-xs font-black bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-full">সিলেক্টেড: 0 টি (0 MB)</span>
            </div>
            <button type="button" onclick="deleteSelectedDriveImagesUI()" class="w-full sm:w-auto bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-4 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center justify-center gap-1.5">
                <i class="bx bx-trash"></i> সিলেক্টেড ছবি ডিলিট করুন
            </button>
        </div>

        <div id="drive-images-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full"></div>
        <div id="drive-images-pagination" class="flex flex-wrap justify-center items-center gap-2 p-4 text-sm w-full mt-2"></div>
    </div>`;
})();

// ====================================================================
// 1. RECEIPTS VAULT (Money Receive & Screenshot Verification)
// ====================================================================
const RECEIPTS_PER_PAGE = 12;
let currentReceiptPage = 1;
let activeReceiptCategory = 'all';
let filteredReceiptsGlobal = [];
let _receiptsSearchTimer = null;

function debounceReceiptsSearch() {
    if (_receiptsSearchTimer) clearTimeout(_receiptsSearchTimer);
    _receiptsSearchTimer = setTimeout(() => filterReceiptsVault(true), 200);
}

function setReceiptsCategory(cat) {
    activeReceiptCategory = cat;
    ['all', 'jamanot', 'savings', 'emi'].forEach(c => {
        const btn = document.getElementById('rec-cat-' + c);
        if (btn) btn.className = c === cat ? 'px-4 py-2 rounded-xl text-xs font-bold bg-primary-700 text-white shadow' : 'px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700';
    });
    filterReceiptsVault(true);
}

function onReceiptsDateModeChange() {
    const mode = document.getElementById('receipts-date-mode')?.value;
    const wrap = document.getElementById('receipts-custom-date-wrap');
    if (wrap) {
        if (mode === 'custom') {
            wrap.classList.remove('hidden');
            const input = document.getElementById('receipts-custom-date');
            if (input && !input.value) input.value = toBdDateIso(Date.now());
        } else {
            wrap.classList.add('hidden');
        }
    }
    filterReceiptsVault(true);
}

async function displayReceiptsPage(page) {
    currentReceiptPage = page;
    const container = document.getElementById('receipts-card-container');
    if (!container) return;

    // Ensure shared card engine is loaded on demand
    if (typeof window.generateLoanCardsHTML !== 'function') {
        container.innerHTML = '<div class="col-span-full p-8 text-center text-amber-300 text-xs font-bold bg-slate-900 rounded-xl border border-slate-800"><i class="bx bx-loader-alt bx-spin text-xl mr-1"></i> কার্ড ইঞ্জিন লোড হচ্ছে...</div>';
        try {
            await ensureAdminModuleLoaded('requests', 'modules/admin-requests.js', 'mount-requests');
        } catch (e) {
            return;
        }
    }

    const startIndex = (page - 1) * RECEIPTS_PER_PAGE;
    const pageData = filteredReceiptsGlobal.slice(startIndex, startIndex + RECEIPTS_PER_PAGE);
    container.innerHTML = window.generateLoanCardsHTML(pageData, 'chk-receipts') || '<div class="col-span-full p-8 text-center text-slate-500 text-sm bg-slate-900 rounded-xl border border-slate-800">এই ফিল্টারে কোনো টাকা রিসিভের স্ক্রিনশট পাওয়া যায়নি</div>';
    renderPaginationButtons(filteredReceiptsGlobal.length, currentReceiptPage, 'receipts-pagination', 'displayReceiptsPage', RECEIPTS_PER_PAGE);
}

function filterReceiptsVault(resetPage = true) {
    const query = (document.getElementById('receipts-search-input')?.value || '').toLowerCase().trim();
    const dateMode = document.getElementById('receipts-date-mode')?.value || 'all';
    const customDate = document.getElementById('receipts-custom-date')?.value || '';
    const todayIso = toBdDateIso(Date.now());

    const folderLink = document.getElementById('btn-open-drive-folder-receipts');
    if (folderLink) folderLink.href = localStorage.getItem('app_drive_folder_url') || DEFAULT_DRIVE_FOLDER_URL;

    let totalMoney = 0;
    filteredReceiptsGlobal = window.AdminStore.realLoans.filter(l => {
        const amt = getPaidAmountForReceipt(l);
        const img = getReceiptImgUrl(l);
        if (amt <= 0 && !img) return false;
        if (activeReceiptCategory === 'jamanot' && (l.type === 'CASHOUT' || l.type === 'EMI')) return false;
        if (activeReceiptCategory === 'savings' && l.type !== 'CASHOUT') return false;
        if (activeReceiptCategory === 'emi' && l.type !== 'EMI') return false;

        const itemIso = toBdDateIso(l.id);
        if (dateMode === 'today' && itemIso !== todayIso) return false;
        if (dateMode === 'custom' && customDate && itemIso !== customDate) return false;

        if (query) {
            const hay = [l.name, l.userId, l.phone, l.userPhone, l.senderPhone, l.savingsSenderPhone, l.receiverPhone, l.receiverPhone2, l.trx, l.rawTrx, l.secondTrx, l.appId, l.paymentMethod, l.savingsMethod, amt].filter(Boolean).join(' ').toLowerCase();
            if (!hay.includes(query)) return false;
        }
        totalMoney += amt;
        return true;
    });

    updateStatIfChanged('receipts-summary-count', filteredReceiptsGlobal.length);
    updateStatIfChanged('receipts-summary-total', '৳ ' + totalMoney.toLocaleString('bn-BD'));

    const totalPages = Math.ceil(filteredReceiptsGlobal.length / RECEIPTS_PER_PAGE);
    if (resetPage || totalPages === 0) currentReceiptPage = 1;
    else if (currentReceiptPage > totalPages) currentReceiptPage = totalPages;

    displayReceiptsPage(currentReceiptPage);
}

// ====================================================================
// 2. GOOGLE DRIVE 15GB STORAGE & 7-DAY IMAGE MANAGER (Paginated!)
// ====================================================================
const DRIVE_PER_PAGE = 24;
let driveCurrentPage = 1;
let driveAllFilesCache = [];
let driveFilteredFilesCache = [];
let driveLoadedOnce = false;
let driveAuto7dEnabled = true;
let _driveSearchTimer = null;
window.selectedDriveFileIds = new Set();

function debounceDriveSearch() {
    if (_driveSearchTimer) clearTimeout(_driveSearchTimer);
    _driveSearchTimer = setTimeout(() => { driveCurrentPage = 1; renderDriveStorageGrid(); }, 200);
}

function formatDriveBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b >= 1024 * 1024 * 1024) return (b / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    if (b >= 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + ' MB';
    if (b >= 1024) return Math.round(b / 1024) + ' KB';
    return b + ' B';
}

function updateAuto7dToggleUI(isOn) {
    driveAuto7dEnabled = !!isOn;
    const btn = document.getElementById('btn-toggle-auto-7d');
    const lbl = document.getElementById('lbl-auto-7d-status');
    if (!btn || !lbl) return;
    if (driveAuto7dEnabled) {
        lbl.innerText = '৭ দিন অটো-ডিলিট: চালু';
        btn.className = 'bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors';
    } else {
        lbl.innerText = '৭ দিন অটো-ডিলিট: বন্ধ';
        btn.className = 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors';
    }
}

async function loadDriveStorageManager(force = false) {
    if (driveLoadedOnce && !force) { renderDriveStorageGrid(); return; }
    const grid = document.getElementById('drive-images-grid');
    if (grid) {
        grid.innerHTML = '<div class="col-span-full p-8 text-center text-amber-300 text-xs font-bold bg-slate-900 rounded-2xl border border-slate-800"><i class="bx bx-loader-alt bx-spin text-2xl mb-1 block"></i> গুগল ড্রাইভ থেকে ট্রানজেকশন ছবির তালিকা লোড হচ্ছে...</div>';
    }

    const catFilter = document.getElementById('drive-cat-filter')?.value || 'all';
    const ageFilter = document.getElementById('drive-age-filter')?.value || 'all';

    try {
        const res = await fetch(getAdminDriveApiUrl(), {
            method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'listTransactionImages', categoryFilter: catFilter, ageFilter: ageFilter })
        });
        const data = JSON.parse(await res.text());
        if (!data || !data.success) throw new Error((data && data.error) || 'ড্রাইভ থেকে তথ্য আনা যায়নি');

        driveLoadedOnce = true;
        driveAllFilesCache = Array.isArray(data.files) ? data.files : [];
        driveCurrentPage = 1;
        window.selectedDriveFileIds.clear();

        const usedB = Number(data.storageUsedBytes) || 0;
        const limB = Number(data.storageLimitBytes) || (15 * 1024 * 1024 * 1024);
        const pct = Math.min(100, Math.max(0, Math.round((usedB / limB) * 100)));

        const quotaTxt = document.getElementById('drive-quota-text');
        const quotaBar = document.getElementById('drive-quota-bar');
        if (quotaTxt) quotaTxt.innerText = `${formatDriveBytes(usedB)} / ${formatDriveBytes(limB)} (${pct}% পূর্ণ)`;
        if (quotaBar) { quotaBar.style.width = pct + '%'; quotaBar.style.background = pct >= 85 ? '#ef4444' : (pct >= 65 ? '#f59e0b' : '#10b981'); }

        updateStatIfChanged('drive-stat-total', `${(data.totalCount || 0).toLocaleString('bn-BD')} টি (${formatDriveBytes(data.totalBytes)})`);
        updateStatIfChanged('drive-stat-within7', `${(data.within7Count || 0).toLocaleString('bn-BD')} টি (${formatDriveBytes(data.within7Bytes)})`);
        updateStatIfChanged('drive-stat-older7', `${(data.older7Count || 0).toLocaleString('bn-BD')} টি (${formatDriveBytes(data.older7Bytes)})`);
        updateStatIfChanged('badge-drive-older7', data.older7Count || 0);
        updateAuto7dToggleUI(data.autoDeleteEnabled !== false);

        renderDriveStorageGrid();
    } catch (err) {
        if (grid) {
            grid.innerHTML = `<div class="col-span-full p-8 text-center text-red-400 text-xs font-bold bg-slate-900 rounded-2xl border border-red-500/30">লোড করতে সমস্যা হয়েছে: ${sanitizeInput((err && err.message) || String(err))}</div>`;
        }
    }
}

function syncDriveSelectionUI() {
    const visibleCount = driveFilteredFilesCache.length;
    let selCount = 0, selBytes = 0;
    for (let i = 0; i < visibleCount; i++) {
        const f = driveFilteredFilesCache[i];
        if (window.selectedDriveFileIds.has(f.fileId)) { selCount++; selBytes += (Number(f.sizeBytes) || 0); }
    }
    const visEl = document.getElementById('drive-visible-count');
    if (visEl) visEl.innerText = `${visibleCount.toLocaleString('bn-BD')} টি`;
    const badgeEl = document.getElementById('drive-selected-badge');
    if (badgeEl) badgeEl.innerText = `সিলেক্টেড: ${selCount.toLocaleString('bn-BD')} টি (${formatDriveBytes(selBytes)})`;
    const masterChk = document.getElementById('checkAllDriveImages');
    if (masterChk) masterChk.checked = (visibleCount > 0 && selCount === visibleCount);
}

function toggleAllDriveImages(source) {
    if (source && source.checked) driveFilteredFilesCache.forEach(f => window.selectedDriveFileIds.add(f.fileId));
    else driveFilteredFilesCache.forEach(f => window.selectedDriveFileIds.delete(f.fileId));
    document.querySelectorAll('.chk-drive-img').forEach(chk => { chk.checked = window.selectedDriveFileIds.has(chk.value); });
    syncDriveSelectionUI();
}

function toggleSingleDriveImage(fileId, isChecked) {
    if (isChecked) window.selectedDriveFileIds.add(fileId);
    else window.selectedDriveFileIds.delete(fileId);
    syncDriveSelectionUI();
}

function displayDriveImagesPage(page) {
    driveCurrentPage = page;
    const grid = document.getElementById('drive-images-grid');
    if (!grid) return;

    const startIdx = (page - 1) * DRIVE_PER_PAGE;
    const pageItems = driveFilteredFilesCache.slice(startIdx, startIdx + DRIVE_PER_PAGE);

    if (pageItems.length === 0) {
        grid.innerHTML = '<div class="col-span-full p-8 text-center text-slate-500 text-sm bg-slate-900 rounded-xl border border-slate-800">এই ফিল্টারে ড্রাইভে কোনো ট্রানজেকশন ছবি নেই</div>';
        renderPaginationButtons(0, 1, 'drive-images-pagination', 'displayDriveImagesPage', DRIVE_PER_PAGE);
        syncDriveSelectionUI();
        return;
    }

    let html = '';
    for (let i = 0; i < pageItems.length; i++) {
        const f = pageItems[i];
        const isChecked = window.selectedDriveFileIds.has(f.fileId);
        const safeId = sanitizeInput(f.fileId).replace(/'/g, '');
        const safeName = sanitizeInput(f.name || 'Image').replace(/'/g, '');
        const ageBadge = f.isOlderThan7Days
            ? `<span class="text-[10px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded">${f.ageDays} দিন পুরোনো</span>`
            : `<span class="text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded">${f.ageDays === 0 ? 'আজকের' : f.ageDays + ' দিন আগে'}</span>`;

        html += `
            <div class="bg-admin-card border ${f.isOlderThan7Days ? 'border-rose-500/40' : 'border-slate-700'} rounded-2xl p-3.5 flex flex-col gap-2.5 shadow-sm">
                <div class="flex items-start justify-between gap-2">
                    <label class="flex items-center gap-2 cursor-pointer min-w-0">
                        <input type="checkbox" class="chk-drive-img w-5 h-5 accent-primary-500 rounded shrink-0" value="${safeId}" ${isChecked ? 'checked' : ''} onchange="toggleSingleDriveImage('${safeId}', this.checked)">
                        <span class="text-[10px] font-bold bg-slate-900 text-amber-300 border border-slate-700 px-2 py-0.5 rounded truncate">${sanitizeInput(f.categoryLabel)}</span>
                    </label>
                    ${ageBadge}
                </div>
                <div onclick="openNidViewer('${sanitizeInput(f.url)}', '${safeName}')" class="relative h-32 w-full rounded-xl overflow-hidden border border-slate-700 bg-slate-950 cursor-pointer group">
                    <img src="${sanitizeInput(f.url)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform" alt="Drive Image">
                </div>
                <div class="text-[11px] space-y-0.5">
                    <p class="font-bold text-white truncate" title="${safeName}">${safeName}</p>
                    <p class="text-slate-400 font-mono text-[10px]">তারিখ: ${sanitizeInput(f.dateStr)} • সাইজ: <strong class="text-cyan-300">${formatDriveBytes(f.sizeBytes)}</strong></p>
                </div>
                <div class="flex items-center gap-2 mt-auto">
                    <a href="${sanitizeInput(f.driveViewUrl)}" target="_blank" rel="noopener noreferrer" class="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 py-1.5 rounded-xl text-[11px] font-bold text-center">Drive-এ দেখুন</a>
                    <button type="button" onclick="deleteSingleDriveImageUI('${safeId}', '${safeName}')" class="px-3 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 py-1.5 rounded-xl text-[11px] font-bold transition-colors"><i class="bx bx-trash"></i></button>
                </div>
            </div>`;
    }
    grid.innerHTML = html;
    renderPaginationButtons(driveFilteredFilesCache.length, driveCurrentPage, 'drive-images-pagination', 'displayDriveImagesPage', DRIVE_PER_PAGE);
    syncDriveSelectionUI();
}

function renderDriveStorageGrid() {
    const query = (document.getElementById('drive-search-input')?.value || '').toLowerCase().trim();
    driveFilteredFilesCache = driveAllFilesCache.filter(f => {
        if (!query) return true;
        return `${f.name} ${f.categoryLabel} ${f.dateStr}`.toLowerCase().includes(query);
    });
    const totalPages = Math.ceil(driveFilteredFilesCache.length / DRIVE_PER_PAGE);
    if (totalPages === 0) driveCurrentPage = 1;
    else if (driveCurrentPage > totalPages) driveCurrentPage = totalPages;
    displayDriveImagesPage(driveCurrentPage);
}

async function executeDriveFilesDeletion(fileIds) {
    if (!fileIds || fileIds.length === 0) return;
    openCustomAlert('অপেক্ষা করুন...', `ড্রাইভ থেকে ${fileIds.length}টি ট্রানজেকশন ছবি ডিলিট হচ্ছে...`, 'info');
    let totalDeleted = 0, totalFreed = 0;
    try {
        for (let i = 0; i < fileIds.length; i += 50) {
            const res = await fetch(getAdminDriveApiUrl(), {
                method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ action: 'deleteSelectedDriveImages', fileIds: fileIds.slice(i, i + 50) })
            });
            const data = JSON.parse(await res.text());
            if (data && data.success) { totalDeleted += Number(data.deletedCount || 0); totalFreed += Number(data.freedBytes || 0); }
        }
        await loadDriveStorageManager(true);
        openCustomAlert('সফল!', `${totalDeleted}টি ছবি ডিলিট হয়েছে এবং ${formatDriveBytes(totalFreed)} জায়গা খালি হয়েছে।`, 'success');
    } catch (err) {
        openCustomAlert('ত্রুটি!', 'ড্রাইভ থেকে ছবি ডিলিট করতে সমস্যা হয়েছে।', 'error');
    }
}

function deleteSingleDriveImageUI(fileId, fileName) {
    promptSecurityPin('ছবি ডিলিট কনফার্ম করুন', `আপনি কি নিশ্চিত যে "${fileName}" ছবিটি গুগল ড্রাইভ থেকে ডিলিট করতে চান?`, () => executeDriveFilesDeletion([fileId]));
}

function deleteSelectedDriveImagesUI() {
    const ids = driveFilteredFilesCache.filter(f => window.selectedDriveFileIds.has(f.fileId)).map(f => f.fileId);
    if (ids.length === 0) return openCustomAlert('সতর্কতা', 'কোনো ছবি সিলেক্ট করা হয়নি!', 'info');
    promptSecurityPin('সিলেক্টেড ছবি ডিলিট কনফার্ম করুন', `আপনি কি নিশ্চিত যে সিলেক্ট করা ${ids.length}টি ছবি স্থায়ীভাবে ডিলিট করতে চান?`, () => executeDriveFilesDeletion(ids));
}

function cleanupDriveOlderThan7Days() {
    promptSecurityPin(
        '৭ দিনের আগের ছবি ডিলিট করুন',
        'প্রথম ৭ দিনের ছবিগুলো স্টকে রেখে ৮ম দিন ও তার আগের সব ট্রানজেকশন ছবি ড্রাইভ থেকে ডিলিট করা হবে। চালু করবেন?',
        async () => {
            openCustomAlert('অপেক্ষা করুন...', '৭ দিনের আগের সব ট্রানজেকশন ছবি পরিষ্কার করা হচ্ছে...', 'info');
            try {
                const res = await fetch(getAdminDriveApiUrl(), {
                    method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify({ action: 'cleanupOlderThan7Days' })
                });
                const data = JSON.parse(await res.text());
                if (data && data.success) {
                    await loadDriveStorageManager(true);
                    openCustomAlert('সম্পন্ন!', `৭ দিনের আগের ${data.deletedCount || 0}টি ছবি ডিলিট হয়েছে ও ${formatDriveBytes(data.freedBytes)} জায়গা খালি হয়েছে।`, 'success');
                } else {
                    openCustomAlert('ত্রুটি!', (data && data.error) || 'ক্লিনআপ ব্যর্থ হয়েছে।', 'error');
                }
            } catch (err) {
                openCustomAlert('ত্রুটি!', 'সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।', 'error');
            }
        }
    );
}

async function toggleDriveAutoDelete7Days() {
    const nextState = !driveAuto7dEnabled;
    openCustomAlert('অপেক্ষা করুন...', 'অটো-ডিলিট সেটিং আপডেট হচ্ছে...', 'info');
    try {
        const res = await fetch(getAdminDriveApiUrl(), {
            method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'setAutoDelete7Days', enabled: nextState })
        });
        const data = JSON.parse(await res.text());
        if (data && data.success) {
            updateAuto7dToggleUI(data.autoDeleteEnabled);
            openCustomAlert('সফল!', data.autoDeleteEnabled ? '৭ দিন পর স্বয়ংক্রিয় ডিলিট চালু করা হয়েছে।' : '৭ দিন পর স্বয়ংক্রিয় ডিলিট বন্ধ করা হয়েছে।', 'success');
        } else {
            openCustomAlert('ত্রুটি!', 'সেটিং আপডেট করা যায়নি।', 'error');
        }
    } catch (err) {
        openCustomAlert('ত্রুটি!', 'সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।', 'error');
    }
}

// ====================================================================
// MODULE HOOK REGISTRATION
// ====================================================================
window.AdminModuleHooks.vault = {
    onShowTab(tabId) {
        if (tabId === 'receipts') filterReceiptsVault(false);
        else if (tabId === 'drive-storage') loadDriveStorageManager(false);
    },
    onDataChange(tabId) {
        if (tabId === 'receipts') filterReceiptsVault(false);
    }
};