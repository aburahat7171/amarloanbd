// ====================================================================
// MODULE: modules/admin-customers.js
// Full Verified & Active EMI Customers + User Management & Server Search
// ====================================================================

(function injectCustomersTemplates() {
    const mount = document.getElementById('mount-customers');
    if (!mount || document.getElementById('tab-users')) return;

    mount.innerHTML = `
    <!-- TAB: FULL VERIFIED & ACTIVE EMI CUSTOMERS -->
    <div id="tab-full-verified" class="tab-content space-y-6">
        <div class="flex flex-col lg:flex-row justify-between lg:items-center border-b border-slate-700 pb-4 gap-4">
            <div>
                <h2 class="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <i class="bx bxs-badge-check text-emerald-400"></i> পূর্ণ ভেরিফাইড ও কিস্তি চলমান গ্রাহক
                </h2>
                <p class="text-xs text-slate-400">জামানত দিয়ে লোন এবং সঞ্চয় জমা দিয়ে উত্তোলন—উভয় ধাপ এপ্রুভ হওয়া কিস্তি গ্রাহকদের তালিকা</p>
            </div>
            <div class="flex flex-col md:flex-row items-center gap-2 w-full lg:w-auto">
                <select id="full-verified-emi-filter" onchange="filterFullVerifiedTable(true)" class="w-full sm:w-auto bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500">
                    <option value="all">সব পূর্ণ ভেরিফাইড গ্রাহক</option>
                    <option value="paying">কিস্তি শুরু করেছেন (১+ পরিশোধিত)</option>
                    <option value="not_started">এখনো কিস্তি দেননি (০ পরিশোধিত)</option>
                    <option value="completed">সকল কিস্তি সম্পন্ন</option>
                </select>
                <select id="full-verified-per-page" onchange="filterFullVerifiedTable(true)" class="w-full sm:w-auto bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-amber-300 font-bold outline-none focus:border-emerald-500">
                    <option value="25">পেজে ২৫ জন</option>
                    <option value="50" selected>পেজে ৫০ জন</option>
                    <option value="100">পেজে ১০০ জন</option>
                    <option value="200">পেজে ২০০ জন</option>
                </select>
                <input type="text" id="full-verified-search-input" oninput="debounceCustFilter('fv')" placeholder="সার্চ (নাম / User ID / মোবাইল / #PF)..." class="w-full sm:w-64 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500">
            </div>
        </div>

        <div class="bg-admin-card p-4 rounded-xl border border-emerald-500/30 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
            <div class="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <label class="flex items-center gap-2 cursor-pointer text-sm text-slate-200 font-bold hover:text-white transition-colors">
                    <input type="checkbox" id="checkAllFullVerified" onclick="toggleAllFullVerified(this)" class="w-5 h-5 accent-primary-500 rounded">
                    <span>সবাইকে সিলেক্ট করুন (<span id="full-verified-total-label">মোট ০ জন</span>)</span>
                </label>
                <span id="full-verified-selected-badge" class="text-xs font-black bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-full">সিলেক্টেড: ০ জন</span>
            </div>
            <button type="button" onclick="deleteSelectedFullVerified()" class="w-full sm:w-auto bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-4 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center justify-center gap-1.5">
                <i class="bx bx-trash"></i> সিলেক্টেড ডিলিট করুন
            </button>
        </div>

        <div id="full-verified-card-container" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full"></div>
        <div id="full-verified-pagination" class="flex flex-wrap justify-center items-center gap-2 p-4 text-sm w-full mt-4"></div>
    </div>

    <!-- TAB: USER MANAGEMENT & VERIFICATION -->
    <div id="tab-users" class="tab-content space-y-6">
        <div class="flex flex-col lg:flex-row justify-between lg:items-center border-b border-slate-700 pb-4 gap-4">
            <div>
                <h2 class="text-xl sm:text-2xl font-bold text-white">ইউজার ও এনআইডি ভেরিফিকেশন</h2>
                <p class="text-xs text-slate-400">ইউজারদের প্রোফাইল ছবি, এনআইডি ডকুমেন্ট, পাসওয়ার্ড দেখুন এবং ভেরিফাই/আন-ভেরিফাই করুন</p>
            </div>
            <div class="flex flex-col md:flex-row items-center gap-2 w-full lg:w-auto">
                <select id="user-status-filter" onchange="filterUserTable(true)" class="w-full sm:w-auto bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-primary-500">
                    <option value="all">সব ইউজার</option>
                    <option value="verified">ভেরিফাইড</option>
                    <option value="unverified">আনভেরিফাইড</option>
                </select>
                <input type="text" id="user-search-input" oninput="debounceCustFilter('users')" onkeydown="if(event.key==='Enter'){ event.preventDefault(); searchUserInServer(); }" placeholder="সার্চ (User ID / নাম / নাম্বার)..." class="w-full sm:w-56 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-primary-500">
                <button type="button" onclick="searchUserInServer()" class="w-full sm:w-auto bg-primary-700 hover:bg-primary-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center justify-center gap-1 shadow">
                    <i class="bx bx-search-alt text-sm"></i> সার্ভারে খুঁজুন
                </button>
            </div>
        </div>

        <div class="bg-admin-card p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
            <label class="flex items-center gap-2 cursor-pointer text-sm text-slate-300 font-bold hover:text-white transition-colors">
                <input type="checkbox" id="checkAllUsers" onclick="toggleAllUsers(this)" class="w-5 h-5 accent-primary-500 rounded">
                সকল ইউজার সিলেক্ট করুন
            </label>
            <button type="button" onclick="deleteSelectedUsers()" class="w-full sm:w-auto bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-4 py-2 rounded-xl text-xs font-bold transition-colors flex justify-center items-center gap-2 shadow-sm">
                <i class="bx bx-trash"></i> সিলেক্টেড ডিলিট করুন
            </button>
        </div>

        <div id="user-card-container" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full"></div>
        <div id="user-pagination" class="flex flex-wrap justify-center items-center gap-2 p-4 text-sm w-full mt-4"></div>
    </div>`;
})();

// ====================================================================
// STATE & DEBOUNCER
// ====================================================================
const USERS_PER_PAGE = 12;
let currentFullVerifiedPage = 1;
let filteredFullVerifiedGlobal = [];
let currentUserPage = 1;
let filteredUsersGlobal = [];
const _custTimers = {};
window.selectedFullVerifiedKeys = new Set();

function debounceCustFilter(kind) {
    if (_custTimers[kind]) clearTimeout(_custTimers[kind]);
    _custTimers[kind] = setTimeout(() => {
        if (kind === 'fv') filterFullVerifiedTable(true);
        else filterUserTable(true);
    }, 200);
}

// ====================================================================
// 1. FULL VERIFIED & ACTIVE EMI CUSTOMERS
// ====================================================================
function buildFullVerifiedCustomers() {
    const ver = window.AdminStore.version;
    if (window._fullVerifiedCache && window._fullVerifiedCache._ver === ver) {
        return window._fullVerifiedCache.list;
    }

    const loans = window.AdminStore.realLoans;
    const map = new Map();
    for (let i = 0; i < loans.length; i++) {
        const l = loans[i];
        const rawKey = (l.userId || l.phone || l.userPhone || ('ID_' + l.id)).toString().trim().toLowerCase();
        let entry = map.get(rawKey);
        if (!entry) { entry = { key: rawKey, records: [] }; map.set(rawKey, entry); }
        entry.records.push(l);
    }

    const result = [];
    map.forEach((entry) => {
        const recs = entry.records;
        const approvedLoans = recs.filter(r => (!r.type || r.type === 'LOAN') && r.status === 'এপ্রুভড')
            .sort((a, b) => (Number(b.approvedAt || b.id) || 0) - (Number(a.approvedAt || a.id) || 0));
        const approvedCashouts = recs.filter(r => r.type === 'CASHOUT' && r.status === 'এপ্রুভড')
            .sort((a, b) => (Number(b.approvedAt || b.id) || 0) - (Number(a.approvedAt || a.id) || 0));
        if (approvedLoans.length === 0 || approvedCashouts.length === 0) return;

        const latestLoan = approvedLoans[0];
        const latestCashout = approvedCashouts[0];
        const approvedEmis = recs.filter(r => r.type === 'EMI' && r.status === 'এপ্রুভড');
        const pendingEmis = recs.filter(r => r.type === 'EMI' && r.status === 'পেন্ডিং');

        const totalLoanAmt = approvedLoans.reduce((s, r) => s + parseAdminAmount(r.amount), 0);
        const totalJamanotAmt = approvedLoans.reduce((s, r) => s + parseAdminAmount(r.depositFee || 0), 0);
        const totalCashoutAmt = approvedCashouts.reduce((s, r) => s + parseAdminAmount(r.amount), 0);
        const totalSavingsAmt = approvedCashouts.reduce((s, r) => s + parseAdminAmount(r.savingsFee || r.depositFee || 0), 0);
        const totalInstallments = parseAdminAmount(latestLoan.duration) || 12;
        const rate = latestLoan.interestRate ? parseFloat(latestLoan.interestRate) : 3;
        const totalPayable = Math.round(totalLoanAmt * (1 + rate / 100));
        const emiAmt = latestLoan.monthlyInstallment ? Number(latestLoan.monthlyInstallment) : Math.ceil(totalPayable / totalInstallments);
        const paidEmiTotal = approvedEmis.reduce((s, r) => s + parseAdminAmount(r.amount), 0);
        const dueAmount = Math.max(0, totalPayable - paidEmiTotal);

        result.push({
            key: entry.key,
            name: latestLoan.name || latestCashout.name || 'অজানা গ্রাহক',
            userId: latestLoan.userId || latestCashout.userId || '-',
            phone: latestLoan.phone || latestLoan.userPhone || latestCashout.phone || '-',
            appId: latestLoan.appId || ('#PF-' + String(latestLoan.id).slice(-5)),
            bankName: latestLoan.bankName || 'নির্ধারিত ব্যাংক',
            totalLoanAmt, totalJamanotAmt, totalCashoutAmt, totalSavingsAmt,
            totalInstallments, emiAmt,
            paidEmiCount: approvedEmis.length,
            pendingEmiCount: pendingEmis.length,
            paidEmiTotal, dueAmount,
            isCompleted: (approvedEmis.length >= totalInstallments) || (dueAmount <= 0 && totalPayable > 0),
            latestTs: Math.max(Number(latestCashout.approvedAt || latestCashout.id) || 0, Number(latestLoan.approvedAt || latestLoan.id) || 0),
            records: recs,
            recordIds: recs.map(r => r.id)
        });
    });

    result.sort((a, b) => b.latestTs - a.latestTs);
    window._fullVerifiedCache = { _ver: ver, list: result };
    return result;
}

function syncFullVerifiedSelectionUI() {
    const total = filteredFullVerifiedGlobal.length;
    let selectedInFilter = 0;
    for (let i = 0; i < total; i++) {
        if (window.selectedFullVerifiedKeys.has(filteredFullVerifiedGlobal[i].key)) selectedInFilter++;
    }
    const lbl = document.getElementById('full-verified-total-label');
    if (lbl) lbl.innerText = `মোট ${total.toLocaleString('bn-BD')} জন`;
    const badge = document.getElementById('full-verified-selected-badge');
    if (badge) badge.innerText = `সিলেক্টেড: ${selectedInFilter.toLocaleString('bn-BD')} জন`;
    const masterChk = document.getElementById('checkAllFullVerified');
    if (masterChk) masterChk.checked = (total > 0 && selectedInFilter === total);
}

function toggleAllFullVerified(source) {
    if (source && source.checked) filteredFullVerifiedGlobal.forEach(c => window.selectedFullVerifiedKeys.add(c.key));
    else filteredFullVerifiedGlobal.forEach(c => window.selectedFullVerifiedKeys.delete(c.key));
    document.querySelectorAll('.chk-full-verified').forEach(chk => { chk.checked = window.selectedFullVerifiedKeys.has(chk.value); });
    syncFullVerifiedSelectionUI();
}

function toggleSingleFullVerified(custKey, isChecked) {
    if (isChecked) window.selectedFullVerifiedKeys.add(custKey);
    else window.selectedFullVerifiedKeys.delete(custKey);
    syncFullVerifiedSelectionUI();
}

function displayFullVerifiedPage(page) {
    currentFullVerifiedPage = page;
    const perPage = parseInt(document.getElementById('full-verified-per-page')?.value || '50') || 50;
    const pageData = filteredFullVerifiedGlobal.slice((page - 1) * perPage, page * perPage);
    const container = document.getElementById('full-verified-card-container');

    if (container) {
        if (pageData.length === 0) {
            container.innerHTML = '<div class="col-span-full p-8 text-center text-slate-500 text-sm bg-slate-900 rounded-xl border border-slate-800">কোনো পূর্ণ ভেরিফাইড গ্রাহক পাওয়া যায়নি</div>';
        } else {
            container.innerHTML = pageData.map(c => {
                const isChecked = window.selectedFullVerifiedKeys.has(c.key);
                const safeKeyAttr = sanitizeInput(c.key).replace(/'/g, '');
                const statusPill = c.isCompleted
                    ? '<span class="bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-emerald-500/30">কিস্তি সম্পন্ন ✓</span>'
                    : '<span class="bg-cyan-500/15 text-cyan-300 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-cyan-500/30">কিস্তি চলমান</span>';
                const dateBn = c.latestTs ? new Date(c.latestTs).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

                return `
                    <div class="bg-admin-card border border-emerald-500/30 rounded-2xl p-4 flex flex-col gap-3 shadow-md hover:border-emerald-400 transition-colors">
                        <div class="flex justify-between items-start gap-2">
                            <div class="flex items-start gap-2.5 min-w-0">
                                <input type="checkbox" class="chk-full-verified w-5 h-5 cursor-pointer accent-primary-500 rounded mt-1 shrink-0" value="${safeKeyAttr}" ${isChecked ? 'checked' : ''} onchange="toggleSingleFullVerified('${safeKeyAttr}', this.checked)">
                                <div class="min-w-0">
                                    <div class="flex items-center gap-1.5 flex-wrap">
                                        <span class="text-[10px] font-mono font-black bg-slate-900 text-amber-300 px-2 py-0.5 rounded border border-slate-700">${sanitizeInput(c.appId)}</span>
                                        <span class="text-[10px] font-mono font-bold bg-blue-500/15 text-blue-300 px-2 py-0.5 rounded border border-blue-500/20">ID: ${sanitizeInput(c.userId)}</span>
                                    </div>
                                    <h4 class="text-white font-bold text-sm mt-1 truncate">${sanitizeInput(c.name)}</h4>
                                    <p class="text-slate-400 font-mono text-[11px]">${sanitizeInput(c.phone)} • ${sanitizeInput(dateBn)}</p>
                                </div>
                            </div>
                            <div class="shrink-0">${statusPill}</div>
                        </div>
                        <div class="bg-slate-900 rounded-xl p-3 border border-slate-800 grid grid-cols-2 gap-2 text-xs">
                            <div>
                                <span class="text-[10px] text-slate-400 block">মোট লোন (${sanitizeInput(c.bankName)})</span>
                                <span class="text-base font-black text-emerald-400">৳ ${c.totalLoanAmt.toLocaleString('bn-BD')}</span>
                                <span class="text-[10px] text-amber-300 block">জামানত: ৳ ${c.totalJamanotAmt.toLocaleString('bn-BD')}</span>
                            </div>
                            <div class="text-right">
                                <span class="text-[10px] text-slate-400 block">উত্তোলন / সঞ্চয়</span>
                                <span class="text-base font-black text-purple-300">৳ ${c.totalCashoutAmt.toLocaleString('bn-BD')}</span>
                                <span class="text-[10px] text-emerald-300 block">সঞ্চয়: ৳ ${c.totalSavingsAmt.toLocaleString('bn-BD')}</span>
                            </div>
                        </div>
                        <div class="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px] space-y-1">
                            <div class="flex justify-between"><span class="text-slate-400">মাসিক কিস্তি:</span><span class="font-black text-white">৳ ${c.emiAmt.toLocaleString('bn-BD')} (${c.paidEmiCount}/${c.totalInstallments} টি)</span></div>
                            <div class="flex justify-between"><span class="text-slate-400">কিস্তি আদায় / বকেয়া:</span><span><strong class="text-emerald-400">৳ ${c.paidEmiTotal.toLocaleString('bn-BD')}</strong> / <strong class="text-rose-400">৳ ${c.dueAmount.toLocaleString('bn-BD')}</strong></span></div>
                            ${c.pendingEmiCount > 0 ? `<div class="text-amber-300 font-bold text-[10px]">⏳ পেন্ডিং কিস্তি রয়েছে: ${c.pendingEmiCount}টি</div>` : ''}
                        </div>
                        <div class="flex items-center gap-2 mt-auto">
                            <button type="button" onclick="openFullVerifiedHistory('${safeKeyAttr}')" class="flex-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1"><i class="bx bx-list-ul"></i> বিস্তারিত (${c.records.length})</button>
                            <button type="button" onclick="deleteSingleFullVerified('${safeKeyAttr}')" class="px-3.5 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1"><i class="bx bx-trash"></i> ডিলিট</button>
                        </div>
                    </div>`;
            }).join('');
        }
    }
    renderPaginationButtons(filteredFullVerifiedGlobal.length, page, 'full-verified-pagination', 'displayFullVerifiedPage', perPage);
    syncFullVerifiedSelectionUI();
}

function filterFullVerifiedTable(resetPage = true) {
    const query = (document.getElementById('full-verified-search-input')?.value || '').toLowerCase().trim();
    const emiFilter = document.getElementById('full-verified-emi-filter')?.value || 'all';
    const perPage = parseInt(document.getElementById('full-verified-per-page')?.value || '50') || 50;

    filteredFullVerifiedGlobal = buildFullVerifiedCustomers().filter(c => {
        if (emiFilter === 'paying' && c.paidEmiCount === 0) return false;
        if (emiFilter === 'not_started' && c.paidEmiCount > 0) return false;
        if (emiFilter === 'completed' && !c.isCompleted) return false;
        if (query && !`${c.name} ${c.userId} ${c.phone} ${c.appId} ${c.bankName} ${c.totalLoanAmt}`.toLowerCase().includes(query)) return false;
        return true;
    });

    const totalPages = Math.ceil(filteredFullVerifiedGlobal.length / perPage);
    if (resetPage || totalPages === 0) currentFullVerifiedPage = 1;
    else if (currentFullVerifiedPage > totalPages) currentFullVerifiedPage = totalPages;
    displayFullVerifiedPage(currentFullVerifiedPage);
}

function openFullVerifiedHistory(custKey) {
    const cust = filteredFullVerifiedGlobal.find(c => c.key === custKey) || buildFullVerifiedCustomers().find(c => c.key === custKey);
    if (!cust) return;
    document.getElementById('ledger-detail-title').innerHTML = `<i class="bx bxs-badge-check text-emerald-400 text-xl"></i> ${sanitizeInput(cust.name)} — পূর্ণ লোন ও কিস্তি হিস্ট্রি`;
    document.getElementById('ledger-detail-subtitle').innerText = `User ID: ${cust.userId} | মোবাইল: ${cust.phone} | লোন: ৳${cust.totalLoanAmt.toLocaleString('bn-BD')} | কিস্তি: ${cust.paidEmiCount}/${cust.totalInstallments}`;
    document.getElementById('ledger-detail-tabs')?.classList.add('hidden');
    const sorted = [...cust.records].sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
    document.getElementById('ledger-detail-body').innerHTML = sorted.map((r, i) => {
        const tLabel = r.type === 'CASHOUT' ? 'উত্তোলন ও সঞ্চয়' : (r.type === 'EMI' ? `কিস্তি-${r.installmentNumber || ''}` : 'লোন ও জামানত');
        return `<div class="bg-slate-900 border border-slate-700 rounded-xl p-3 flex flex-wrap justify-between items-center gap-2 text-xs"><div><span class="font-bold text-white">#${i + 1} ${tLabel} (${sanitizeInput(r.appId || '')})</span><span class="block text-[10px] text-slate-400">${sanitizeInput(r.submittedAt || '')} | TrxID: ${sanitizeInput(r.rawTrx || r.trx || '-')}</span></div><div class="text-right"><span class="font-black text-emerald-400 block">৳ ${parseAdminAmount(r.amount).toLocaleString('bn-BD')}</span><span class="text-[10px] font-bold text-amber-300">${sanitizeInput(r.status || '')}</span></div></div>`;
    }).join('');
    const modal = document.getElementById('ledger-detail-modal');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
}

async function executeBulkDeleteFullVerified(targetCustomers) {
    const idSet = new Set();
    targetCustomers.forEach(c => (c.recordIds || []).forEach(id => idSet.add(String(id))));
    const idsToRemove = Array.from(idSet);
    if (idsToRemove.length === 0) return;

    openCustomAlert('অপেক্ষা করুন...', `${targetCustomers.length} জন গ্রাহকের ${idsToRemove.length}টি রেকর্ড দ্রুত ডিলিট হচ্ছে...`, 'info');
    try {
        await batchRemoveFromFirebase('loans', idsToRemove);
        window.AdminStore.removeLoansLocal(idsToRemove);
        targetCustomers.forEach(c => window.selectedFullVerifiedKeys.delete(c.key));
        loadStatsAndTables();
        openCustomAlert('সফল!', `${targetCustomers.length} জন গ্রাহকের সব রেকর্ড মুছে ফেলা হয়েছে।`, 'success');
    } catch (err) {
        openCustomAlert('ডিলিট ব্যর্থ!', (err && err.message) || 'Unknown Error', 'error');
    }
}

function deleteSingleFullVerified(custKey) {
    const cust = filteredFullVerifiedGlobal.find(c => c.key === custKey) || buildFullVerifiedCustomers().find(c => c.key === custKey);
    if (!cust) return;
    promptSecurityPin('গ্রাহকের রেকর্ড ডিলিট', `"${cust.name}" এর মোট ${cust.recordIds.length}টি রেকর্ড ডিলিট করতে চান?`, () => executeBulkDeleteFullVerified([cust]));
}

function deleteSelectedFullVerified() {
    const selected = filteredFullVerifiedGlobal.filter(c => window.selectedFullVerifiedKeys.has(c.key));
    if (selected.length === 0) return openCustomAlert('সতর্কতা', 'কোনো গ্রাহক সিলেক্ট করা হয়নি!', 'info');
    const totalRecords = selected.reduce((s, c) => s + c.recordIds.length, 0);
    promptSecurityPin('একাধিক গ্রাহক ডিলিট', `সিলেক্ট করা ${selected.length} জন গ্রাহকের (মোট ${totalRecords}টি রেকর্ড) ডিলিট করতে চান?`, () => executeBulkDeleteFullVerified(selected));
}

// ====================================================================
// 2. USER MANAGEMENT & SERVER SEARCH
// ====================================================================
function toggleAllUsers(source) {
    document.querySelectorAll('.chk-users').forEach(chk => { chk.checked = source.checked; });
}

async function openManualApproveFromUser(userId) {
    if (typeof openManualApproveModal !== 'function') {
        try {
            await ensureAdminModuleLoaded('requests', 'modules/admin-requests.js', 'mount-requests');
        } catch (e) { return; }
    }
    if (typeof openManualApproveModal === 'function') openManualApproveModal(userId, 'LOAN');
}

function displayUserPage(page) {
    currentUserPage = page;
    const pageData = filteredUsersGlobal.slice((page - 1) * USERS_PER_PAGE, page * USERS_PER_PAGE);
    const el = document.getElementById('user-card-container');
    if (el) {
        el.innerHTML = pageData.map(user => {
            const verificationBadge = user.verified
                ? '<span class="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-bold flex items-center justify-center gap-1"><i class="bx bx-check-circle"></i> ভেরিফাইড</span>'
                : '<span class="bg-amber-500/10 text-amber-400 px-3 py-1 rounded-full text-[10px] font-bold flex items-center justify-center gap-1"><i class="bx bx-time"></i> আনভেরিফাইড</span>';
            const initial = user.name ? user.name.charAt(0).toUpperCase() : 'U';
            const safeName = sanitizeInput(String(user.name || 'অজানা ইউজার').replace(/['"\\]/g, ''));
            const avatarHtml = user.profilePic
                ? `<img loading="lazy" onclick="openNidViewer('${sanitizeInput(user.profilePic)}', '${safeName} - প্রোফাইল ছবি')" src="${sanitizeInput(user.profilePic)}" class="w-16 h-16 rounded-full object-cover mb-2.5 shadow-lg ring-4 ring-primary-700/30 cursor-pointer" alt="Avatar">`
                : `<div class="w-16 h-16 bg-gradient-to-tr from-primary-700 to-primary-500 text-white rounded-full flex items-center justify-center text-2xl font-black mb-2.5 shadow-lg ring-4 ring-primary-700/20">${sanitizeInput(initial)}</div>`;

            return `
                <div class="bg-admin-card border border-slate-700 rounded-2xl p-5 flex flex-col items-center relative shadow-md hover:border-slate-500 transition-colors text-center">
                    <div class="absolute top-4 left-4"><input type="checkbox" class="chk-users w-5 h-5 cursor-pointer accent-primary-500 rounded" value="${user.id}"></div>
                    ${avatarHtml}
                    <span class="text-[10px] font-mono font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30 px-2.5 py-0.5 rounded-full mb-1">ID: ${sanitizeInput(user.userId || '-')}</span>
                    <h4 class="text-white font-bold text-sm mb-1 leading-tight">${sanitizeInput(user.name || 'অজানা ইউজার')}</h4>
                    <p class="text-slate-300 font-mono text-[11px] mb-2 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">${sanitizeInput(user.phone || user.email || 'N/A')}</p>
                    <div class="w-full bg-slate-900 rounded-xl p-2.5 mb-2.5 flex justify-between items-center text-xs border border-slate-800">
                        <div class="text-center w-1/2 border-r border-slate-700"><span class="block text-slate-500 text-[9px] uppercase font-bold mb-0.5">পাসওয়ার্ড</span><span class="text-amber-300 font-mono font-bold text-[11px] select-all">${sanitizeInput(user.pass || 'N/A')}</span></div>
                        <div class="text-center w-1/2 px-1"><span class="block text-slate-500 text-[9px] uppercase font-bold mb-0.5">স্ট্যাটাস</span>${verificationBadge}</div>
                    </div>
                    <div class="w-full bg-slate-900/70 border border-slate-800 rounded-xl p-2.5 mb-3 text-left text-[10px] space-y-1 text-slate-300">
                        <div class="flex justify-between"><span class="text-slate-500">NID:</span><span class="font-mono">${sanitizeInput(user.nid || '-')}</span></div>
                        <div class="flex justify-between"><span class="text-slate-500">পেশা:</span><span>${sanitizeInput(user.occupation || '-')}</span></div>
                        <div class="flex justify-between"><span class="text-slate-500">ব্যাংক:</span><span class="truncate max-w-[140px]">${sanitizeInput(user.bankName || '-')} (${sanitizeInput(user.bankAccount || '-')})</span></div>
                    </div>
                    <div class="w-full bg-slate-900/90 border border-slate-800 p-3 rounded-xl mb-3 text-left">
                        <div class="flex justify-between items-center mb-2"><span class="text-[10px] text-slate-400 font-bold">বর্তমান ব্যালেন্স:</span><span class="text-sm font-black text-emerald-400">৳ ${getAdminUserBalance(user).toLocaleString('bn-BD')}</span></div>
                        <input type="number" id="bal_input_${user.id}" placeholder="টাকার পরিমাণ লিখুন (৳)" class="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-primary-500 mb-2">
                        <div class="grid grid-cols-2 gap-2">
                            <button type="button" onclick="adjustUserBalance('${user.id}', 'add')" class="bg-emerald-600 hover:bg-emerald-500 text-white py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1"><i class="bx bx-plus-circle"></i> + অ্যাড</button>
                            <button type="button" onclick="adjustUserBalance('${user.id}', 'sub')" class="bg-rose-600 hover:bg-rose-500 text-white py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1"><i class="bx bx-minus-circle"></i> - মাইনাস</button>
                        </div>
                    </div>
                    <button type="button" onclick="openManualApproveFromUser('${user.id}')" class="w-full mb-2 bg-emerald-600/15 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1"><i class="bx bx-check-shield text-base"></i> ম্যানুয়াল লোন/পেমেন্ট এপ্রুভ</button>
                    <div class="flex items-center gap-2 w-full mt-auto">
                        ${!user.verified
                            ? `<button type="button" onclick="confirmVerifyUser(${user.id}, '${safeName}')" class="flex-1 bg-emerald-500/10 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/20 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1"><i class="bx bx-check"></i> ভেরিফাই</button>`
                            : `<button type="button" onclick="confirmUnverifyUser(${user.id}, '${safeName}')" class="flex-1 bg-amber-500/10 hover:bg-amber-600 text-amber-400 hover:text-white border border-amber-500/20 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1"><i class="bx bx-x"></i> আন-ভেরিফাই</button>`}
                        <button type="button" onclick="confirmDeleteUser(${user.id}, '${safeName}')" class="flex-1 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1"><i class="bx bx-trash text-sm"></i> ডিলিট</button>
                    </div>
                </div>`;
        }).join('') || '<div class="col-span-full p-8 text-center text-slate-500 text-sm bg-slate-900 rounded-xl border border-slate-800">কোনো ইউজার নেই</div>';
    }
    renderPaginationButtons(filteredUsersGlobal.length, currentUserPage, 'user-pagination', 'displayUserPage', USERS_PER_PAGE);
}

function filterUserTable(resetPage = true) {
    const query = (document.getElementById('user-search-input')?.value || '').toLowerCase().trim();
    const statusFilter = document.getElementById('user-status-filter')?.value || 'all';
    filteredUsersGlobal = window.AdminStore.users.filter(u => {
        if (statusFilter === 'verified' && u.verified !== true) return false;
        if (statusFilter === 'unverified' && u.verified === true) return false;
        if (query && ![u.name, u.userId, u.phone, u.email, u.nid].filter(Boolean).join(' ').toLowerCase().includes(query)) return false;
        return true;
    });
    const totalPages = Math.ceil(filteredUsersGlobal.length / USERS_PER_PAGE);
    if (resetPage || totalPages === 0) currentUserPage = 1;
    else if (currentUserPage > totalPages) currentUserPage = totalPages;
    displayUserPage(currentUserPage);
}

async function searchUserInServer() {
    const q = (document.getElementById('user-search-input')?.value || '').trim();
    if (!q) return filterUserTable(true);

    const container = document.getElementById('user-card-container');
    if (container) container.innerHTML = '<div class="col-span-full p-8 text-center text-amber-300 text-xs font-bold bg-slate-900 rounded-xl border border-slate-800"><i class="bx bx-loader-alt bx-spin text-xl mr-1"></i> সার্ভারে খোঁজা হচ্ছে...</div>';

    try {
        const qLower = q.toLowerCase();
        let authQuery = '';
        const authUser = firebase.auth().currentUser;
        if (authUser) {
            try { const tok = await authUser.getIdToken(); if (tok) authQuery = '&auth=' + encodeURIComponent(tok); } catch (e) {}
        }
        const base = firebaseConfig.databaseURL.replace(/\/$/, '') + '/users.json';
        const [byUidRes, byPhoneRes] = await Promise.all([
            fetch(`${base}?orderBy=${encodeURIComponent('"userId"')}&equalTo=${encodeURIComponent('"' + qLower + '"')}${authQuery}`),
            fetch(`${base}?orderBy=${encodeURIComponent('"phone"')}&equalTo=${encodeURIComponent('"' + q + '"')}${authQuery}`)
        ]);
        const uidData = await byUidRes.json();
        const phoneData = await byPhoneRes.json();
        const hasErr = (uidData && uidData.error) || (phoneData && phoneData.error);
        let foundUsers = !hasErr ? Object.values({ ...(uidData || {}), ...(phoneData || {}) }) : [];

        if (hasErr || foundUsers.length === 0) {
            const allObj = await (await fetch(base + (authQuery ? ('?' + authQuery.slice(1)) : ''))).json();
            foundUsers = (allObj ? Object.values(allObj) : []).filter(u => [u.name, u.userId, u.phone, u.email, u.nid].filter(Boolean).join(' ').toLowerCase().includes(qLower));
        }

        if (foundUsers.length > 0) window.AdminStore.mergeUsersLocal(foundUsers);
        filteredUsersGlobal = foundUsers.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
        displayUserPage(1);
    } catch (err) {
        filterUserTable(true);
    }
}

async function adjustUserBalance(userId, action) {
    const inputEl = document.getElementById('bal_input_' + userId);
    const amount = parseInt(inputEl ? inputEl.value : 0);
    if (!amount || amount <= 0) return openCustomAlert('সতর্কতা', 'সঠিক টাকার পরিমাণ লিখুন।', 'error');

    const user = window.AdminStore.usersById.get(String(userId));
    if (!user) return;
    const newManual = action === 'add' ? ((Number(user.manualBalance) || 0) + amount) : ((Number(user.manualBalance) || 0) - amount);
    try {
        await window.firebaseDb.ref('users/' + userId).update({ manualBalance: newManual });
        window.AdminStore.patchUserLocal(userId, { manualBalance: newManual });
        if (inputEl) inputEl.value = '';
        loadStatsAndTables();
        openCustomAlert('ব্যালেন্স আপডেট সফল!', `${user.name}-এর একাউন্টে ৳ ${amount} ${action === 'add' ? 'যোগ (+)' : 'মাইনাস (-)'} করা হয়েছে।`, 'success');
    } catch (err) {
        openCustomAlert('ব্যর্থ!', (err && err.message) || 'Unknown Error', 'error');
    }
}

// ====================================================================
// MODULE HOOK REGISTRATION
// ====================================================================
window.AdminModuleHooks.customers = {
    onShowTab(tabId) {
        if (tabId === 'full-verified') filterFullVerifiedTable(false);
        else if (tabId === 'users') filterUserTable(false);
    },
    onDataChange(tabId) {
        if (tabId === 'full-verified') filterFullVerifiedTable(false);
        else if (tabId === 'users') filterUserTable(false);
    }
};