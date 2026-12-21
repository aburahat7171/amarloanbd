// ====================================================================
// MODULE: modules/admin-dashboard.js
// Dashboard Summary Cards, Fast Debounced Global Search (Max 24),
// and Device Login Logs
// ====================================================================

(function injectDashboardTemplate() {
    const mount = document.getElementById('mount-dashboard');
    if (!mount || document.getElementById('tab-dashboard')) return;

    const appName = sanitizeInput(localStorage.getItem('app_name') || 'amarloanbd.com');

    mount.innerHTML = `
    <div id="tab-dashboard" class="tab-content space-y-6">
        <div class="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-700 pb-4 gap-3">
            <div>
                <h2 class="text-xl sm:text-2xl font-bold text-white">ড্যাশবোর্ড সামারি</h2>
                <p class="text-xs text-slate-400"><span class="app-brand-name">${appName}</span> এর সার্বিক রিয়েলটাইম অবস্থা ও ভেরিফিকেশন সেন্টার</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="switchTab('failed-payments')" class="bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition-colors">
                    <i class="bx bxs-error-alt text-base"></i> ভুল ও অসম্পূর্ণ (<span id="dash-btn-failed-count">0</span>)
                </button>
                <button type="button" onclick="switchTab('receipts')" class="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow">
                    <i class="bx bx-receipt text-base"></i> আজকের স্ক্রিনশট দেখুন
                </button>
                <span class="hidden sm:flex bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-full text-xs font-semibold items-center gap-1.5">
                    <i class="bx bx-radio-circle-marked text-lg animate-pulse"></i> ফায়ারবেস লাইভ সিঙ্ক
                </span>
            </div>
        </div>

        <!-- GLOBAL SEARCH SECTION (Debounced + Max 24 Results) -->
        <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-primary-700/50 w-full relative z-10 shadow-[0_0_15px_rgba(245,158,11,0.22)]">
            <div class="flex items-center justify-between gap-2 mb-3">
                <h3 class="font-bold text-base text-white flex items-center gap-2">
                    <i class="bx bx-search-alt text-primary-500 text-xl"></i> গ্লোবাল সার্চ (User ID, প্রেরক নম্বর 015..., লোন আইডি #PF বা TrxID)
                </h3>
                <button type="button" id="dash-search-clear-btn" onclick="clearGlobalSearch()" class="hidden px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 text-[11px] font-bold">✕ মুছুন</button>
            </div>
            <input type="text" id="global-search-input" oninput="scheduleGlobalSearch()" placeholder="User ID, প্রেরক নম্বর (015...), অ্যাকাউন্ট নম্বর, #PF-... বা TrxID লিখে সার্চ করুন..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-primary-500 transition-colors">
            <p id="global-search-meta" class="hidden text-[11px] font-bold text-amber-300 mt-2.5"></p>
            <div id="global-search-results" class="hidden mt-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[600px] overflow-y-auto pr-2"></div>
        </div>

        <!-- SUMMARY CARDS -->
        <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4 w-full">
            <div onclick="switchTabWithFilter('users', 'all')" class="bg-admin-card p-4 rounded-2xl border border-slate-700 cursor-pointer hover:border-blue-500/50 hover:bg-slate-800/80 transition-all shadow-sm active:scale-95 flex flex-col justify-between h-full">
                <div class="flex justify-between items-start mb-2"><span class="text-[10px] sm:text-xs font-bold text-slate-400">মোট ইউজার</span><div class="p-1.5 bg-blue-500/10 text-blue-400 rounded-lg"><i class="bx bx-user text-lg"></i></div></div>
                <h3 class="text-xl font-black text-white" id="stat-total-users">0</h3>
            </div>

            <div onclick="switchTab('failed-payments')" class="bg-admin-card p-4 rounded-2xl border border-rose-500/40 cursor-pointer hover:border-rose-400 hover:bg-slate-800/80 transition-all shadow-sm active:scale-95 flex flex-col justify-between h-full">
                <div class="flex justify-between items-start mb-2"><span class="text-[10px] sm:text-xs font-bold text-rose-300">ভুল ও অসম্পূর্ণ পেমেন্ট</span><div class="p-1.5 bg-rose-500/15 text-rose-400 rounded-lg"><i class="bx bxs-error-alt text-lg"></i></div></div>
                <h3 class="text-xl font-black text-rose-400" id="stat-failed-payments">0</h3>
            </div>

            <div onclick="switchTabWithFilter('loan-apply', 'পেন্ডিং')" class="bg-admin-card p-4 rounded-2xl border border-slate-700 cursor-pointer hover:border-amber-500/50 hover:bg-slate-800/80 transition-all shadow-sm active:scale-95 flex flex-col justify-between h-full">
                <div class="flex justify-between items-start mb-2"><span class="text-[10px] sm:text-xs font-bold text-slate-400">পেন্ডিং লোন</span><div class="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg"><i class="bx bx-time text-lg"></i></div></div>
                <h3 class="text-xl font-black text-amber-400" id="stat-pending-loans">0</h3>
            </div>

            <div onclick="switchTabWithFilter('cashouts', 'পেন্ডিং')" class="bg-admin-card p-4 rounded-2xl border border-slate-700 cursor-pointer hover:border-purple-500/50 hover:bg-slate-800/80 transition-all shadow-sm active:scale-95 flex flex-col justify-between h-full">
                <div class="flex justify-between items-start mb-2"><span class="text-[10px] sm:text-xs font-bold text-slate-400">পেন্ডিং সঞ্চয়/উইথড্র</span><div class="p-1.5 bg-purple-500/10 text-purple-400 rounded-lg"><i class="bx bx-up-arrow-circle text-lg"></i></div></div>
                <h3 class="text-xl font-black text-purple-400" id="stat-pending-cashouts">0</h3>
            </div>

            <div onclick="switchTabWithFilter('emi', 'পেন্ডিং')" class="bg-admin-card p-4 rounded-2xl border border-slate-700 cursor-pointer hover:border-cyan-500/50 hover:bg-slate-800/80 transition-all shadow-sm active:scale-95 flex flex-col justify-between h-full">
                <div class="flex justify-between items-start mb-2"><span class="text-[10px] sm:text-xs font-bold text-slate-400">পেন্ডিং কিস্তি (EMI)</span><div class="p-1.5 bg-cyan-500/10 text-cyan-400 rounded-lg"><i class="bx bx-credit-card text-lg"></i></div></div>
                <h3 class="text-xl font-black text-cyan-400" id="stat-pending-emi">0</h3>
            </div>

            <div onclick="switchTabWithFilter('loan-apply', 'এপ্রুভড')" class="bg-admin-card p-4 rounded-2xl border border-slate-700 cursor-pointer hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all shadow-sm active:scale-95 flex flex-col justify-between h-full">
                <div class="flex justify-between items-start mb-2"><span class="text-[10px] sm:text-xs font-bold text-slate-400">এপ্রুভকৃত লোন</span><div class="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg"><i class="bx bx-check-double text-lg"></i></div></div>
                <h3 class="text-xl font-black text-emerald-400" id="stat-approved-loans">0</h3>
            </div>

            <div onclick="switchTab('receipts')" class="bg-admin-card p-4 rounded-2xl border border-emerald-500/30 cursor-pointer hover:border-emerald-400 hover:bg-slate-800/80 transition-all shadow-sm active:scale-95 flex flex-col justify-between h-full">
                <div class="flex justify-between items-start mb-2"><span class="text-[10px] sm:text-xs font-bold text-emerald-300">আজকের রিসিভ (টাকা)</span><div class="p-1.5 bg-emerald-500/15 text-emerald-400 rounded-lg"><i class="bx bx-receipt text-lg"></i></div></div>
                <h3 class="text-lg sm:text-xl font-black text-emerald-400" id="stat-today-received">৳ 0</h3>
            </div>

            <div onclick="switchTabWithFilter('emi', 'এপ্রুভড')" class="bg-admin-card p-4 rounded-2xl border border-slate-700 cursor-pointer hover:border-cyan-500/50 hover:bg-slate-800/80 transition-all shadow-sm active:scale-95 flex flex-col justify-between h-full">
                <div class="flex justify-between items-start mb-2"><span class="text-[10px] sm:text-xs font-bold text-slate-400">মোট কিস্তি আদায়</span><div class="p-1.5 bg-cyan-500/10 text-cyan-400 rounded-lg"><i class="bx bx-coin-stack text-lg"></i></div></div>
                <h3 class="text-lg sm:text-xl font-black text-cyan-300" id="stat-total-emi-collected">৳ 0</h3>
            </div>

            <div onclick="switchTabWithFilter('cashouts', 'all')" class="bg-admin-card p-4 rounded-2xl border border-slate-700 cursor-pointer hover:border-purple-500/50 hover:bg-slate-800/80 transition-all shadow-sm active:scale-95 flex flex-col justify-between h-full col-span-2 md:col-span-1">
                <div class="flex justify-between items-start mb-1">
                    <span class="text-[10px] sm:text-xs font-bold text-slate-400">মোট ক্যাশআউট / লোন ফি</span>
                    <div class="p-1.5 bg-purple-500/10 text-purple-400 rounded-lg"><i class="bx bx-wallet text-lg"></i></div>
                </div>
                <div>
                    <p class="text-[10px] font-bold text-purple-300"><span id="stat-total-cashout-count" class="text-white">0</span> জন | <span id="stat-total-loan-fee" class="text-blue-300">৳ 0</span></p>
                    <h3 class="text-lg sm:text-xl font-black text-purple-400" id="stat-total-cashout-fee">৳ 0</h3>
                </div>
            </div>
        </div>

        <!-- SECURITY LOGIN DEVICE LOGS -->
        <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-slate-700 w-full mt-6">
            <h3 class="font-bold text-base text-white mb-1 flex items-center gap-2"><i class="bx bx-shield-quarter text-orange-500 text-xl"></i> সিকিউরিটি আপডেট ও ডিভাইস লগ</h3>
            <p class="text-[10px] text-slate-400 mb-4">আপনার প্যানেলে সর্বশেষ লগইন করা ডিভাইসগুলোর তথ্য</p>
            <div class="overflow-x-auto w-full">
                <table class="w-full text-left text-sm text-slate-300 min-w-[500px]">
                    <thead class="bg-slate-800 text-slate-400 text-xs uppercase border-b border-slate-700">
                        <tr>
                            <th class="p-3">তারিখ ও সময়</th>
                            <th class="p-3">আইপি এড্রেস (IP)</th>
                            <th class="p-3">ডিভাইস / ব্রাউজার</th>
                            <th class="p-3">স্ট্যাটাস</th>
                        </tr>
                    </thead>
                    <tbody id="login-history-body"></tbody>
                </table>
            </div>
        </div>
    </div>`;
})();

// ====================================================================
// FAST DEBOUNCED GLOBAL SEARCH (Max 24 Cards, O(1) Duplicate Badges)
// ====================================================================
const GLOBAL_SEARCH_LIMIT = 24;
let _globalSearchTimer = null;

function scheduleGlobalSearch() {
    if (_globalSearchTimer) clearTimeout(_globalSearchTimer);
    _globalSearchTimer = setTimeout(handleGlobalSearch, 250);
}

function clearGlobalSearch() {
    const inp = document.getElementById('global-search-input');
    if (inp) inp.value = '';
    handleGlobalSearch();
}

function buildCompactSearchCardHtml(loan) {
    const isDraft = !!(loan.isAutoDraft || loan.status === 'অসম্পূর্ণ');
    const statusBadge = isDraft
        ? '<span class="bg-rose-500/20 text-rose-300 px-2.5 py-0.5 rounded-lg text-[10px] font-bold border border-rose-500/40">⚠️ অসম্পূর্ণ</span>'
        : (loan.status === 'পেন্ডিং'
            ? '<span class="bg-orange-500/10 text-orange-400 px-2.5 py-0.5 rounded-lg text-[10px] font-bold border border-orange-500/20">পেন্ডিং</span>'
            : (loan.status === 'এপ্রুভড'
                ? '<span class="bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-lg text-[10px] font-bold border border-emerald-500/20">এপ্রুভড</span>'
                : '<span class="bg-red-500/10 text-red-400 px-2.5 py-0.5 rounded-lg text-[10px] font-bold border border-red-500/20">বাতিল</span>'));

    const typeLabel = loan.type === 'CASHOUT' ? 'উত্তোলন ও সঞ্চয়' : (loan.type === 'EMI' ? 'কিস্তি (EMI)' : 'লোন আবেদন');
    const appIdStr = loan.appId || ('#PF-' + String(loan.id).slice(-5));
    const userIdStr = loan.userId || '-';
    const senderPhone = loan.senderPhone || loan.savingsSenderPhone || loan.phone || '-';
    const receiverPhone = loan.receiverPhone || 'সংরক্ষিত নেই';
    const trxDisplay = loan.secondTrx ? `${loan.rawTrx || ''} + ${loan.secondTrx}` : (loan.rawTrx || loan.trx || 'N/A');
    const paidAmt = getPaidAmountForReceipt(loan);
    const safeName = sanitizeInput(String(loan.name || 'অজানা ইউজার').replace(/['"\\]/g, ''));
    const imgUrl = getReceiptImgUrl(loan);
    const canAct = (loan.status === 'পেন্ডিং' || isDraft);

    // O(1) duplicate warning using AdminStore precomputed Maps
    const tKey = String(loan.rawTrx || loan.trx || '').trim().toUpperCase().split(' ')[0];
    const tStat = (tKey && tKey !== 'N/A' && tKey !== 'MANUAL-ADMIN') ? window.AdminStore.trxMap.get(tKey) : null;
    const hKey = String(loan.imageHash || '').trim().toLowerCase();
    const hStat = hKey ? window.AdminStore.hashMap.get(hKey) : null;
    const dupWarn = (loan.status !== 'এপ্রুভড' && ((tStat && tStat.approved > 0) || (hStat && hStat.approved > 0)))
        ? '<p class="bg-red-600/30 border border-red-500 text-red-200 px-2 py-1 rounded text-[10px] font-black mb-2">⚠️ এই TrxID/ছবি আগে এপ্রুভ হয়েছে!</p>'
        : '';

    const shotBtn = imgUrl
        ? `<button type="button" onclick="openReceiptZoomModal('${loan.id}', false)" class="w-full mb-2.5 h-24 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 relative block">
               <img src="${sanitizeInput(imgUrl)}" loading="lazy" class="w-full h-full object-cover" alt="Receipt">
               <span class="absolute top-1.5 right-1.5 bg-black/75 text-white text-[10px] px-2 py-0.5 rounded font-bold">বড় করে দেখুন</span>
           </button>`
        : `<div class="mb-2.5 p-2 bg-slate-900/60 border border-slate-800 rounded-lg text-center text-[10px] text-slate-400">স্ক্রিনশট নেই</div>`;

    return `
        <div class="bg-admin-card border ${isDraft ? 'border-rose-500/50' : 'border-slate-700'} rounded-2xl p-4 flex flex-col shadow-md">
            <div class="flex justify-between items-start gap-2 mb-2">
                <div class="min-w-0">
                    <div class="flex items-center gap-1 flex-wrap">
                        <span class="text-[10px] font-mono font-black bg-slate-900 text-amber-300 px-1.5 py-0.5 rounded border border-slate-700">${sanitizeInput(appIdStr)}</span>
                        <span class="text-[10px] font-mono font-bold bg-blue-500/15 text-blue-300 px-1.5 py-0.5 rounded">ID: ${sanitizeInput(userIdStr)}</span>
                    </div>
                    <h4 class="text-white font-bold text-sm mt-1 truncate">${sanitizeInput(loan.name || 'অজানা ইউজার')}</h4>
                    <span class="text-[10px] text-slate-400 block">${typeLabel} • ${sanitizeInput(loan.submittedAt || toBdDateIso(loan.id))}</span>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                    <button type="button" onclick="openEditLoanModal('${loan.id}')" class="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs" title="এডিট"><i class="bx bx-edit-alt"></i></button>
                    ${statusBadge}
                </div>
            </div>

            <div class="bg-slate-900 border border-slate-800 rounded-xl p-2.5 mb-2 flex justify-between items-center text-xs">
                <span class="text-emerald-400 font-black text-base">৳ ${parseAdminAmount(loan.amount || 0).toLocaleString('bn-BD')}</span>
                <span class="text-amber-300 font-bold text-[11px]">ফি/জমা: ৳ ${paidAmt.toLocaleString('bn-BD')}</span>
            </div>

            <div class="grid grid-cols-2 gap-1.5 mb-2 text-[10px]">
                <div class="bg-slate-950 border border-slate-800 p-1.5 rounded flex items-center justify-between gap-1">
                    <span class="font-mono font-bold text-emerald-400 truncate">${sanitizeInput(senderPhone)}</span>
                    <button type="button" data-copy="${sanitizeInput(senderPhone)}" onclick="copyFromDataAttr(this)" class="bg-slate-800 text-slate-200 px-1 py-0.5 rounded shrink-0"><i class="bx bx-copy"></i></button>
                </div>
                <div class="bg-slate-950 border border-slate-800 p-1.5 rounded flex items-center justify-between gap-1">
                    <span class="font-mono font-bold text-cyan-300 truncate">${sanitizeInput(receiverPhone)}</span>
                    ${loan.receiverPhone ? `<button type="button" data-copy="${sanitizeInput(loan.receiverPhone)}" onclick="copyFromDataAttr(this)" class="bg-slate-800 text-slate-200 px-1 py-0.5 rounded shrink-0"><i class="bx bx-copy"></i></button>` : ''}
                </div>
            </div>
            <div class="bg-slate-950 border border-amber-500/30 p-1.5 rounded flex items-center justify-between gap-1 mb-2 text-[10px]">
                <span class="font-mono font-bold text-amber-300 truncate">Trx: ${sanitizeInput(trxDisplay)}</span>
                <button type="button" data-copy="${sanitizeInput(trxDisplay)}" onclick="copyFromDataAttr(this)" class="bg-slate-800 text-slate-200 px-1.5 py-0.5 rounded shrink-0"><i class="bx bx-copy"></i></button>
            </div>

            ${dupWarn}
            ${shotBtn}

            <div class="flex items-center gap-2 mt-auto">
                ${canAct ? `
                    <button type="button" onclick="confirmLoanStatus(${loan.id}, 'এপ্রুভড', '${safeName}')" class="flex-1 bg-emerald-500/15 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 py-2 rounded-xl text-xs font-bold transition-colors">এপ্রুভ</button>
                    <button type="button" onclick="confirmLoanStatus(${loan.id}, 'বাতিল', '${safeName}')" class="flex-1 bg-orange-500/15 hover:bg-orange-600 text-orange-300 hover:text-white border border-orange-500/30 py-2 rounded-xl text-xs font-bold transition-colors">বাতিল</button>
                ` : ''}
                <button type="button" onclick="confirmDeleteLoan(${loan.id}, '${safeName}', '${loan.type || 'LOAN'}')" class="${canAct ? 'px-3' : 'flex-1'} bg-red-500/15 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1">
                    <i class="bx bx-trash"></i> ${!canAct ? 'ডিলিট' : ''}
                </button>
            </div>
        </div>`;
}

function handleGlobalSearch() {
    const inputEl = document.getElementById('global-search-input');
    const resultsEl = document.getElementById('global-search-results');
    const metaEl = document.getElementById('global-search-meta');
    const clearBtn = document.getElementById('dash-search-clear-btn');
    if (!inputEl || !resultsEl) return;

    const query = inputEl.value.toLowerCase().trim();
    if (clearBtn) clearBtn.classList.toggle('hidden', query.length === 0);

    if (query.length === 0) {
        resultsEl.classList.add('hidden');
        resultsEl.innerHTML = '';
        if (metaEl) metaEl.classList.add('hidden');
        return;
    }

    const allLoans = window.AdminStore.allLoans;
    const matched = [];
    let totalMatched = 0;

    for (let i = 0; i < allLoans.length; i++) {
        const l = allLoans[i];
        if (!l) continue;
        const hay = [
            l.name, l.userId, l.phone, l.userPhone, l.senderPhone, l.savingsSenderPhone,
            l.receiverPhone, l.receiverPhone2, l.trx, l.rawTrx, l.secondTrx, l.appId,
            l.reason, l.loanType, l.bankName, l.amount
        ].filter(Boolean).join(' ').toLowerCase();

        if (hay.includes(query)) {
            totalMatched++;
            if (matched.length < GLOBAL_SEARCH_LIMIT) matched.push(l);
        }
    }

    resultsEl.classList.remove('hidden');
    if (totalMatched === 0) {
        if (metaEl) metaEl.classList.add('hidden');
        resultsEl.innerHTML = '<div class="col-span-full p-4 text-center text-slate-500 text-sm bg-slate-900 rounded-xl border border-slate-800">কোনো রেকর্ড পাওয়া যায়নি</div>';
        return;
    }

    if (metaEl) {
        metaEl.classList.remove('hidden');
        metaEl.innerText = totalMatched > GLOBAL_SEARCH_LIMIT
            ? `মোট ${toBnNum(totalMatched)} টি রেকর্ড পাওয়া গেছে — দ্রুত লোডের জন্য সর্বশেষ ${toBnNum(GLOBAL_SEARCH_LIMIT)} টি দেখানো হচ্ছে। আরও নির্দিষ্ট করে লিখুন।`
            : `মোট ${toBnNum(totalMatched)} টি রেকর্ড পাওয়া গেছে।`;
    }

    resultsEl.innerHTML = matched.map(buildCompactSearchCardHtml).join('');
}

// ====================================================================
// DEVICE LOGIN HISTORY
// ====================================================================
window.renderDeviceLogs = function () {
    const el = document.getElementById('login-history-body');
    if (!el) return;
    let logs = [];
    try { logs = JSON.parse(localStorage.getItem('device_login_logs') || '[]'); } catch (e) {}
    if (logs.length === 0) {
        el.innerHTML = '<tr><td colspan="4" class="p-4 text-center text-slate-500">কোনো লগইন রেকর্ড নেই</td></tr>';
        return;
    }
    el.innerHTML = logs.map(l => `
        <tr class="border-b border-slate-700/50 hover:bg-slate-800/50">
            <td class="p-3 text-[11px]">${sanitizeInput(l.time)}</td>
            <td class="p-3 font-mono text-blue-400 text-[11px]">${sanitizeInput(l.ip)}</td>
            <td class="p-3 text-[11px]">${sanitizeInput(l.device)}</td>
            <td class="p-3 text-[11px]">${l.status === 'Success'
                ? '<span class="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-bold">সফল</span>'
                : '<span class="text-red-400 bg-red-500/10 px-2 py-0.5 rounded font-bold">ব্যর্থ</span>'}</td>
        </tr>`).join('');
};

// ====================================================================
// MODULE HOOK REGISTRATION
// ====================================================================
window.AdminModuleHooks.dashboard = {
    onShowTab() {
        updateSidebarBadges();
        window.renderDeviceLogs();
        const inp = document.getElementById('global-search-input');
        if (inp && inp.value.trim().length > 0) handleGlobalSearch();
    },
    onDataChange() {
        const inp = document.getElementById('global-search-input');
        if (inp && inp.value.trim().length > 0) handleGlobalSearch();
    }
};