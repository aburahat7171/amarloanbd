// ====================================================================
// MODULE: modules/admin-requests.js
// Shared Fast Card Engine (O(1) Trx/Hash Map + Lazy Images),
// Failed Payments, Loan Apply, Cashouts, EMI & Manual Approve
// ====================================================================

(function injectRequestsTemplates() {
    const mount = document.getElementById('mount-requests');
    if (!mount || document.getElementById('tab-loan-apply')) return;

    mount.innerHTML = `
    <!-- TAB: FAILED & INCOMPLETE PAYMENTS -->
    <div id="tab-failed-payments" class="tab-content space-y-5">
        <div class="flex flex-col lg:flex-row justify-between lg:items-center border-b border-slate-700 pb-4 gap-4">
            <div>
                <h2 class="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <i class="bx bxs-error-alt text-rose-400"></i> ভুল ও অসম্পূর্ণ পেমেন্টসমূহ
                </h2>
                <p class="text-xs text-slate-400">ভুল ছবি, শুধু TrxID, শুধু স্ক্রিনশট বা ভুল নম্বরের কারণে আটকে যাওয়া ইউজারদের তথ্য এখানে অটোমেটিক জমা হয়। চাইলে এখান থেকেই সরাসরি এপ্রুভ করতে পারবেন।</p>
            </div>
        </div>

        <div class="flex flex-wrap gap-2">
            <button type="button" id="failed-cat-all" onclick="setFailedCategory('all')" class="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white shadow">সব ভুল পেমেন্ট</button>
            <button type="button" id="failed-cat-jamanot" onclick="setFailedCategory('jamanot')" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700">বাংলাদেশ ব্যাংক ফি (লোন)</button>
            <button type="button" id="failed-cat-savings" onclick="setFailedCategory('savings')" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700">উত্তোলন ও সঞ্চয়</button>
            <button type="button" id="failed-cat-emi" onclick="setFailedCategory('emi')" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700">কিস্তি পরিশোধ (EMI)</button>
        </div>

        <div class="bg-admin-card p-4 rounded-2xl border border-slate-700 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div class="md:col-span-8">
                <input type="text" id="failed-search-input" oninput="debounceReqFilter('failed')" placeholder="সার্চ করুন (নাম, User ID, প্রেরক নম্বর, TrxID বা #PF)..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-rose-500">
            </div>
            <div class="md:col-span-4 bg-slate-900 border border-rose-500/30 rounded-xl px-3.5 py-2 flex items-center justify-between">
                <span class="text-[11px] text-rose-300 font-bold">মোট ভুল/অসম্পূর্ণ:</span>
                <span id="failed-summary-count" class="text-sm font-black text-rose-400">0 টি</span>
            </div>
        </div>

        <div class="bg-admin-card p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
            <label class="flex items-center gap-2 cursor-pointer text-sm text-slate-300 font-bold hover:text-white transition-colors">
                <input type="checkbox" onclick="toggleAllLoans(this, 'chk-failed-loans')" class="w-5 h-5 accent-rose-500 rounded"> সবগুলো সিলেক্ট করুন
            </label>
            <button type="button" onclick="deleteSelectedLoans('chk-failed-loans')" class="w-full sm:w-auto bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-4 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm">
                <i class="bx bx-trash"></i> সিলেক্টেড ডিলিট করুন
            </button>
        </div>

        <div id="failed-payments-card-container" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full"></div>
        <div id="failed-payments-pagination" class="flex flex-wrap justify-center items-center gap-2 p-4 text-sm w-full mt-4"></div>
    </div>

    <!-- TAB: LOAN APPLY MANAGEMENT -->
    <div id="tab-loan-apply" class="tab-content space-y-6">
        <div class="flex flex-col lg:flex-row justify-between lg:items-center border-b border-slate-700 pb-4 gap-4">
            <div>
                <h2 class="text-xl sm:text-2xl font-bold text-white">লোন আবেদন (শুধুমাত্র লোন)</h2>
                <p class="text-xs text-slate-400">বাংলাদেশ ব্যাংক ফি ও স্ক্রিনশট মিলিয়ে লোন আবেদনসমূহ এপ্রুভ/রিজেক্ট করুন</p>
            </div>
            <div class="flex flex-col md:flex-row items-center gap-2 w-full lg:w-auto">
                <button type="button" onclick="openManualApproveModal('', 'LOAN')" class="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow shrink-0">
                    <i class="bx bx-plus-circle text-base"></i> ম্যানুয়াল লোন এপ্রুভ
                </button>
                <select id="loan-apply-status-filter" onchange="filterLoanApplyTable(true)" class="w-full sm:w-auto bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-primary-500">
                    <option value="all">সব আবেদন</option>
                    <option value="পেন্ডিং">পেন্ডিং</option>
                    <option value="অসম্পূর্ণ">অসম্পূর্ণ / ম্যাচিং ব্যর্থ</option>
                    <option value="এপ্রুভড">এপ্রুভড</option>
                    <option value="বাতিল">বাতিল</option>
                </select>
                <input type="text" id="loan-apply-search-input" oninput="debounceReqFilter('loan')" placeholder="সার্চ (User ID / প্রেরক নম্বর / TRX / #PF)..." class="w-full sm:w-64 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-primary-500">
            </div>
        </div>

        <div class="bg-admin-card p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
            <label class="flex items-center gap-2 cursor-pointer text-sm text-slate-300 font-bold hover:text-white transition-colors">
                <input type="checkbox" onclick="toggleAllLoans(this, 'chk-apply-loans')" class="w-5 h-5 accent-primary-500 rounded"> সকল আবেদন সিলেক্ট করুন
            </label>
            <button type="button" onclick="deleteSelectedLoans('chk-apply-loans')" class="w-full sm:w-auto bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-4 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm">
                <i class="bx bx-trash"></i> সিলেক্টেড ডিলিট করুন
            </button>
        </div>

        <div id="loan-apply-card-container" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full"></div>
        <div id="loan-apply-pagination" class="flex flex-wrap justify-center items-center gap-2 p-4 text-sm w-full mt-4"></div>
    </div>

    <!-- TAB: CASHOUT & SAVINGS MANAGEMENT -->
    <div id="tab-cashouts" class="tab-content space-y-6">
        <div class="flex flex-col lg:flex-row justify-between lg:items-center border-b border-slate-700 pb-4 gap-4">
            <div>
                <h2 class="text-xl sm:text-2xl font-bold text-white">উত্তোলন ও সঞ্চয় জমা রিকোয়েস্ট</h2>
                <p class="text-xs text-slate-400">টাকা উত্তোলনের সঞ্চয় স্ক্রিনশট যাচাই করে এপ্রুভ/রিজেক্ট করুন</p>
            </div>
            <div class="flex flex-col md:flex-row items-center gap-2 w-full lg:w-auto">
                <button type="button" onclick="openManualApproveModal('', 'CASHOUT')" class="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow shrink-0">
                    <i class="bx bx-plus-circle text-base"></i> ম্যানুয়াল সঞ্চয় এপ্রুভ
                </button>
                <select id="cashout-status-filter" onchange="filterCashoutTable(true)" class="w-full sm:w-auto bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-primary-500">
                    <option value="all">সব ক্যাশআউট</option>
                    <option value="পেন্ডিং">পেন্ডিং</option>
                    <option value="অসম্পূর্ণ">অসম্পূর্ণ / ম্যাচিং ব্যর্থ</option>
                    <option value="এপ্রুভড">এপ্রুভড</option>
                    <option value="বাতিল">বাতিল</option>
                </select>
                <input type="text" id="cashout-search-input" oninput="debounceReqFilter('cashout')" placeholder="সার্চ (User ID / প্রেরক নম্বর / TRX / #PF)..." class="w-full sm:w-64 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-primary-500">
            </div>
        </div>

        <div class="bg-admin-card p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
            <label class="flex items-center gap-2 cursor-pointer text-sm text-slate-300 font-bold hover:text-white transition-colors">
                <input type="checkbox" onclick="toggleAllLoans(this, 'chk-cashout-loans')" class="w-5 h-5 accent-primary-500 rounded"> সকল ক্যাশআউট সিলেক্ট করুন
            </label>
            <button type="button" onclick="deleteSelectedLoans('chk-cashout-loans')" class="w-full sm:w-auto bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-4 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm">
                <i class="bx bx-trash"></i> সিলেক্টেড ডিলিট করুন
            </button>
        </div>

        <div id="cashout-card-container" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full"></div>
        <div id="cashout-pagination" class="flex flex-wrap justify-center items-center gap-2 p-4 text-sm w-full mt-4"></div>
    </div>

    <!-- TAB: EMI INSTALLMENT MANAGEMENT -->
    <div id="tab-emi" class="tab-content space-y-6">
        <div class="flex flex-col lg:flex-row justify-between lg:items-center border-b border-slate-700 pb-4 gap-4">
            <div>
                <h2 class="text-xl sm:text-2xl font-bold text-white">মাসিক কিস্তি পরিশোধ (EMI)</h2>
                <p class="text-xs text-slate-400">ইউজারদের জমা দেওয়া কিস্তির স্ক্রিনশট ও TrxID যাচাই করে এপ্রুভ করুন</p>
            </div>
            <div class="flex flex-col md:flex-row items-center gap-2 w-full lg:w-auto">
                <button type="button" onclick="openManualApproveModal('', 'EMI')" class="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow shrink-0">
                    <i class="bx bx-plus-circle text-base"></i> ম্যানুয়াল কিস্তি এপ্রুভ
                </button>
                <select id="emi-status-filter" onchange="filterEmiTable(true)" class="w-full sm:w-auto bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-primary-500">
                    <option value="all">সব কিস্তি</option>
                    <option value="পেন্ডিং">পেন্ডিং</option>
                    <option value="অসম্পূর্ণ">অসম্পূর্ণ / ম্যাচিং ব্যর্থ</option>
                    <option value="এপ্রুভড">এপ্রুভড</option>
                    <option value="বাতিল">বাতিল</option>
                </select>
                <input type="text" id="emi-search-input" oninput="debounceReqFilter('emi')" placeholder="সার্চ (User ID / প্রেরক নম্বর / TRX / #PF)..." class="w-full sm:w-64 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-primary-500">
            </div>
        </div>

        <div class="bg-admin-card p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
            <label class="flex items-center gap-2 cursor-pointer text-sm text-slate-300 font-bold hover:text-white transition-colors">
                <input type="checkbox" onclick="toggleAllLoans(this, 'chk-emi-loans')" class="w-5 h-5 accent-primary-500 rounded"> সকল কিস্তি সিলেক্ট করুন
            </label>
            <button type="button" onclick="deleteSelectedLoans('chk-emi-loans')" class="w-full sm:w-auto bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-4 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm">
                <i class="bx bx-trash"></i> সিলেক্টেড ডিলিট করুন
            </button>
        </div>

        <div id="emi-card-container" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 w-full"></div>
        <div id="emi-pagination" class="flex flex-wrap justify-center items-center gap-2 p-4 text-sm w-full mt-4"></div>
    </div>`;
})();

// ====================================================================
// SHARED CARD STATE & FAST O(1) CARD RENDERER
// ====================================================================
const REQ_PER_PAGE = 12;
let currentFailedPage = 1, activeFailedCategory = 'all', filteredFailedGlobal = [];
let currentLoanPage = 1, filteredLoansGlobal = [];
let currentCashoutPage = 1, filteredCashoutsGlobal = [];
let currentEmiPage = 1, filteredEmisGlobal = [];
const _reqTimers = {};

function debounceReqFilter(kind) {
    if (_reqTimers[kind]) clearTimeout(_reqTimers[kind]);
    _reqTimers[kind] = setTimeout(() => {
        if (kind === 'failed') filterFailedPaymentsTable(true);
        else if (kind === 'loan') filterLoanApplyTable(true);
        else if (kind === 'cashout') filterCashoutTable(true);
        else if (kind === 'emi') filterEmiTable(true);
    }, 200);
}

function toggleAllLoans(source, containerClass) {
    document.querySelectorAll('.' + containerClass).forEach(chk => { chk.checked = source.checked; });
}

function formatStatParts(stObj) {
    const parts = [];
    if (stObj.approved > 0) parts.push(`এপ্রুভড: ${stObj.approved}`);
    if (stObj.pending > 0) parts.push(`পেন্ডিং: ${stObj.pending}`);
    if (stObj.rejected > 0) parts.push(`বাতিল: ${stObj.rejected}`);
    if (stObj.draft > 0) parts.push(`অসম্পূর্ণ: ${stObj.draft}`);
    return parts.join(', ');
}

function generateLoanCardsHTML(loans, chkClass = 'chk-loans') {
    const trxMap = window.AdminStore.trxMap;
    const hashMap = window.AdminStore.hashMap;
    let loanCards = '';

    for (let idx = 0; idx < loans.length; idx++) {
        const loan = loans[idx];
        const isAutoDraft = !!(loan.isAutoDraft || loan.status === 'অসম্পূর্ণ');

        const statusBadge = isAutoDraft
            ? '<span class="bg-rose-500/20 text-rose-300 px-3 py-1 rounded-lg text-[10px] font-bold border border-rose-500/40">⚠️ অসম্পূর্ণ / ম্যাচিং ব্যর্থ</span>'
            : (loan.status === 'পেন্ডিং'
                ? '<span class="bg-orange-500/10 text-orange-400 px-3 py-1 rounded-lg text-[10px] font-bold border border-orange-500/20">পেন্ডিং</span>'
                : (loan.status === 'এপ্রুভড'
                    ? '<span class="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-lg text-[10px] font-bold border border-emerald-500/20">এপ্রুভড</span>'
                    : '<span class="bg-red-500/10 text-red-400 px-3 py-1 rounded-lg text-[10px] font-bold border border-red-500/20">বাতিল</span>'));

        const typeIcon = loan.type === 'CASHOUT' ? 'bx-up-arrow-circle text-purple-400' : (loan.type === 'EMI' ? 'bx-credit-card text-cyan-400' : 'bx-money text-amber-400');
        const typeLabel = loan.type === 'CASHOUT' ? 'ক্যাশ আউট (উত্তোলন)' : (loan.type === 'EMI' ? 'কিস্তি পরিশোধ (EMI)' : 'লোন আবেদন');

        const appIdStr = loan.appId || ('#PF-' + String(loan.id).slice(-5));
        const userIdStr = loan.userId || '-';
        const userMobile = loan.phone || loan.userPhone || '-';
        const senderPhone = loan.senderPhone || loan.savingsSenderPhone || userMobile;
        const receiverPhoneTxt = loan.receiverPhone2 && loan.receiverPhone2 !== loan.receiverPhone
            ? `${loan.receiverPhone || '-'} + ${loan.receiverPhone2}`
            : (loan.receiverPhone || 'সংরক্ষিত নেই');
        const receiverCopyVal = loan.receiverPhone || '';
        const receiverTypeTxt = loan.receiverType ? `(${loan.receiverType})` : '';
        const trxDisplay = loan.secondTrx ? `${loan.rawTrx || ''} + ${loan.secondTrx}` : (loan.rawTrx || loan.trx || 'N/A');
        const baseMethodLabel = (loan.matchedGateway && loan.selectedGateway && loan.matchedGateway !== loan.selectedGateway)
            ? `${loan.matchedGateway} (ইউজার ${loan.selectedGateway} দিয়েছিল)`
            : (loan.matchedGateway || loan.paymentMethod || loan.savingsMethod || 'অজানা');
        const pMethodLabel = loan.gatewayLabel ? `${baseMethodLabel} (${loan.gatewayLabel})` : baseMethodLabel;
        const safeName = sanitizeInput(String(loan.name || 'অজানা ইউজার').replace(/['"\\]/g, ''));
        const dateStr = loan.submittedAt || toBdDateIso(loan.id);

        // O(1) Lookup from precomputed Maps
        const idStr = String(loan.id);
        const cardTrxFull = String(loan.rawTrx || loan.trx || '').trim();
        const cardTrxKey = cardTrxFull.toUpperCase().split(' ')[0];
        const cardHashKey = String(loan.imageHash || '').trim().toLowerCase();
        const tStat = (cardTrxKey && cardTrxFull !== 'TrxID দেওয়া হয়নি' && tKeyValid(cardTrxKey)) ? trxMap.get(cardTrxKey) : null;
        const hStat = cardHashKey ? hashMap.get(cardHashKey) : null;
        const tOrder = tStat ? (tStat.idOrder.get(idStr) || 0) : 0;
        const hOrder = hStat ? (hStat.idOrder.get(idStr) || 0) : 0;

        let attemptBadgeHtml = '';
        if (tStat || hStat) {
            const hasWarn = (tStat && (tStat.total > 1 || tStat.rejected > 0)) || (hStat && (hStat.total > 1 || hStat.rejected > 0));
            const boxCls = hasWarn ? 'bg-amber-950/50 border-amber-500/40 text-amber-200' : 'bg-slate-950/70 border-slate-800 text-slate-300';
            const trxLine = tStat ? `<p><i class="bx bx-history text-amber-400"></i> TrxID চেষ্টা: <strong class="text-white">${tStat.total} বার</strong> (#${tOrder} নং) — [${formatStatParts(tStat)}]</p>` : '';
            const hashLine = hStat ? `<p><i class="bx bx-images text-cyan-400"></i> একই ছবি: <strong class="text-white">${hStat.total} বার</strong> (#${hOrder} নং) — [${formatStatParts(hStat)}]</p>` : '';
            const alreadyApprovedWarn = (loan.status !== 'এপ্রুভড' && ((tStat && tStat.approved > 0) || (hStat && hStat.approved > 0)))
                ? `<p class="mt-1 bg-red-600/30 border border-red-500 text-red-200 px-2 py-1 rounded text-[10px] font-black animate-pulse">⚠️ সতর্কতা: এই TrxID বা স্ক্রিনশটটি ইতিপূর্বেই অন্য আবেদনে এপ্রুভ হয়েছে!</p>`
                : '';
            attemptBadgeHtml = `<div class="mb-3 border ${boxCls} rounded-xl p-2 text-[10px] space-y-0.5 leading-snug">${trxLine}${hashLine}${alreadyApprovedWarn}</div>`;
        }

        let feeHtml = '';
        if (loan.type === 'CASHOUT' && loan.savingsFee) {
            feeHtml = `<span class="text-emerald-300 font-bold text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">সঞ্চয় জমা: ৳ ${sanitizeInput(String(loan.savingsFee))}</span>`;
        } else if (loan.depositFee) {
            feeHtml = `<span class="text-amber-400 font-bold text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">ব্যাংক ফি: ৳ ${sanitizeInput(String(loan.depositFee))}</span>`;
        }

        const receiptImg = getReceiptImgUrl(loan);
        const receiptImg2 = loan.savingsScreenshot2 || loan.paymentScreenshot2 || '';
        const driveLink = loan.driveViewUrl || receiptImg;
        const driveLink2 = loan.driveViewUrl2 || receiptImg2;

        let screenshotHtml = '';
        if (receiptImg && receiptImg2) {
            screenshotHtml = `
                <div class="mb-3 bg-slate-900/90 border border-amber-500/40 p-2 rounded-xl space-y-2">
                    <span class="text-[10px] font-bold text-amber-300 flex items-center gap-1"><i class="bx bx-receipt"></i> ২টি স্ক্রিনশট (৳${sanitizeInput(String(loan.paidAmount1 || ''))} + ৳${sanitizeInput(String(loan.paidAmount2 || ''))})</span>
                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <div class="flex justify-between items-center mb-1"><span class="text-[9px] text-emerald-300 font-bold">১ম</span><a href="${driveLink}" target="_blank" rel="noopener noreferrer" class="text-[9px] text-slate-300 underline">Drive</a></div>
                            <div onclick="openReceiptZoomModal('${loan.id}', false)" class="relative h-24 w-full rounded-lg overflow-hidden border border-slate-700 bg-slate-950 cursor-pointer">
                                <img src="${receiptImg}" loading="lazy" class="w-full h-full object-cover" alt="Receipt 1">
                            </div>
                        </div>
                        <div>
                            <div class="flex justify-between items-center mb-1"><span class="text-[9px] text-amber-300 font-bold">২য়</span><a href="${driveLink2}" target="_blank" rel="noopener noreferrer" class="text-[9px] text-slate-300 underline">Drive</a></div>
                            <div onclick="openReceiptZoomModal('${loan.id}', true)" class="relative h-24 w-full rounded-lg overflow-hidden border border-amber-600/50 bg-slate-950 cursor-pointer">
                                <img src="${receiptImg2}" loading="lazy" class="w-full h-full object-cover" alt="Receipt 2">
                            </div>
                        </div>
                    </div>
                </div>`;
        } else if (receiptImg) {
            screenshotHtml = `
                <div class="mb-3 bg-slate-900/90 border border-slate-700 p-2 rounded-xl">
                    <div class="flex items-center justify-between mb-1.5">
                        <span class="text-[10px] font-bold ${isAutoDraft ? 'text-rose-300' : 'text-emerald-300'} flex items-center gap-1"><i class="bx bx-receipt"></i> ${isAutoDraft ? 'অটো-ক্যাপচারড ছবি' : 'রিয়েল পেমেন্ট স্ক্রিনশট'}</span>
                        <div class="flex items-center gap-1.5">
                            <a href="${driveLink}" target="_blank" rel="noopener noreferrer" class="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded font-bold border border-slate-600"><i class="bx bxl-google-cloud"></i> Drive</a>
                            <button type="button" onclick="openReceiptZoomModal('${loan.id}', false)" class="text-[10px] bg-primary-700 hover:bg-primary-600 text-white px-2 py-0.5 rounded font-bold flex items-center gap-0.5 shadow"><i class="bx bx-zoom-in"></i> জুম</button>
                        </div>
                    </div>
                    <div onclick="openReceiptZoomModal('${loan.id}', false)" class="relative h-32 w-full rounded-lg overflow-hidden border border-slate-700 bg-slate-950 cursor-pointer group">
                        <img src="${receiptImg}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform" alt="Payment Receipt">
                        <span class="absolute top-1.5 right-1.5 bg-black/75 text-white text-[10px] px-2 py-0.5 rounded-lg font-bold border border-white/20 flex items-center gap-1"><i class="bx bx-search-alt"></i> বড় করে দেখুন</span>
                    </div>
                </div>`;
        } else {
            const manualNote = loan.manualApproved ? '✓ এডমিন কর্তৃক সরাসরি ম্যানুয়াল এপ্রুভড (স্ক্রিনশট ছাড়া)' : 'কোনো পেমেন্ট স্ক্রিনশট আপলোড হয়নি';
            screenshotHtml = `<div class="mb-3 p-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-center text-[11px] ${loan.manualApproved ? 'text-emerald-300 font-bold' : 'text-slate-500'}">${manualNote}</div>`;
        }

        let draftGalleryHtml = '';
        if (isAutoDraft) {
            const shots = Array.isArray(loan.draftScreenshots) ? loan.draftScreenshots : [];
            let thumbsHtml = '';
            if (shots.length > 1) {
                thumbsHtml = '<div class="flex flex-wrap gap-1.5 mt-2">' + shots.map((ds, sIdx) => `
                    <img loading="lazy" onclick="openNidViewer('${sanitizeInput(ds.url || '')}', '${safeName} - চেষ্টাকৃত ছবি #${sIdx + 1}')" src="${sanitizeInput(ds.url || '')}" class="w-11 h-11 rounded-lg object-cover border border-rose-400/50 cursor-pointer hover:scale-105 transition-transform" title="${sanitizeInput(ds.trxAttempt || '')}">
                `).join('') + '</div>';
            }
            draftGalleryHtml = `
                <div class="mb-3 bg-rose-950/40 border border-rose-500/40 p-2.5 rounded-xl text-[10px] text-rose-200 space-y-1">
                    <p class="font-bold"><i class="bx bxs-error-alt text-rose-400"></i> ${sanitizeInput(loan.failReason || 'সাবমিট সম্পন্ন হয়নি / ম্যাচিং ব্যর্থ')}</p>
                    ${shots.length > 1 ? `<p class="text-[9px] text-rose-300">মোট চেষ্টাকৃত ছবি (${shots.length}টি):</p>${thumbsHtml}` : ''}
                </div>`;
        }

        let extraInfoHtml = '';
        if (!loan.type || loan.type === 'LOAN') {
            const docsOk = (loan.nidFront && loan.nidBack && loan.selfie) ? 'সংযুক্ত নথিপত্র: ৩/৩ সম্পন্ন ✓' : 'নথিপত্র তথ্য';
            extraInfoHtml = `
                <div class="mb-3 bg-slate-900/80 border border-slate-800 p-2.5 rounded-xl text-[10px] text-slate-300 space-y-1">
                    <div class="flex justify-between"><span class="text-slate-400">ব্যাংক:</span><span class="font-bold text-amber-300">${sanitizeInput(loan.bankName || 'N/A')} (${sanitizeInput(String(loan.interestRate || 3))}%)</span></div>
                    <div class="flex justify-between"><span class="text-slate-400">লোনের ধরন:</span><span class="font-bold">${sanitizeInput(loan.loanType || loan.reason || 'ব্যক্তিগত লোন')}</span></div>
                    <div class="flex justify-between"><span class="text-slate-400">মাসিক কিস্তি:</span><span>৳${sanitizeInput(String(loan.monthlyInstallment || '-'))}</span></div>
                    <div class="pt-1 border-t border-slate-800 text-emerald-400 font-bold text-center">${docsOk}</div>
                </div>`;
        }

        const canApproveReject = (loan.status === 'পেন্ডিং' || isAutoDraft);

        loanCards += `
            <div class="bg-admin-card border ${isAutoDraft ? 'border-rose-500/50' : 'border-slate-700'} rounded-2xl p-4 sm:p-5 flex flex-col relative shadow-md hover:border-slate-500 transition-colors">
                <div class="flex justify-between items-start mb-3 gap-2">
                    <div class="flex items-start gap-2.5 min-w-0">
                        <input type="checkbox" class="${chkClass} w-5 h-5 cursor-pointer accent-primary-500 rounded mt-1 shrink-0" value="${loan.id}">
                        <div class="min-w-0">
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <span class="text-[10px] font-mono font-black bg-slate-900 text-amber-300 px-2 py-0.5 rounded border border-slate-700">${sanitizeInput(appIdStr)}</span>
                                <span class="text-[10px] font-mono font-bold bg-blue-500/15 text-blue-300 px-2 py-0.5 rounded border border-blue-500/20">ID: ${sanitizeInput(userIdStr)}</span>
                            </div>
                            <h4 class="text-white font-bold text-sm leading-tight mt-1 truncate">${sanitizeInput(loan.name || 'অজানা ইউজার')}</h4>
                            <p class="text-slate-400 font-mono text-[10px]">${sanitizeInput(dateStr)}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" onclick="openEditLoanModal('${loan.id}')" class="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs border border-slate-700" title="এমাউন্ট এডিট করুন"><i class="bx bx-edit-alt"></i></button>
                        ${statusBadge}
                    </div>
                </div>

                <div class="bg-slate-900 rounded-xl p-3 mb-3 flex justify-between items-center border border-slate-800">
                    <div>
                        <span class="block text-slate-400 text-[10px] font-bold flex items-center gap-1 mb-0.5"><i class="bx ${typeIcon} text-sm"></i> ${typeLabel}</span>
                        <span class="text-emerald-400 font-black text-xl">৳ ${sanitizeInput(String(loan.amount || 0))}</span>
                        <div class="mt-1">${feeHtml}</div>
                    </div>
                    <div class="text-right">
                        <span class="block text-slate-400 text-[10px] font-bold mb-1">মেয়াদ / বিবরণ</span>
                        <span class="text-slate-200 font-semibold text-[11px] bg-slate-800 px-2 py-1 rounded-md border border-slate-700 block max-w-[140px] truncate">${sanitizeInput(loan.duration || 'N/A')}</span>
                        <span class="text-amber-400 font-bold text-[10px] bg-primary-800/30 px-2 py-0.5 rounded-md border border-primary-500/20 mt-1 inline-block">${sanitizeInput(pMethodLabel)}</span>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-2 mb-2">
                    <div class="bg-slate-950 border border-emerald-500/30 p-2 rounded-lg flex items-center justify-between gap-1">
                        <div class="min-w-0 text-left">
                            <span class="block text-slate-400 text-[9px] font-bold">প্রেরক (Sender):</span>
                            <span class="text-emerald-400 font-mono font-black text-xs select-all break-all">${sanitizeInput(senderPhone)}</span>
                        </div>
                        <button type="button" data-copy="${sanitizeInput(senderPhone)}" onclick="copyFromDataAttr(this)" class="shrink-0 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 px-1.5 py-1 rounded text-[9px] font-bold flex items-center gap-0.5"><i class="bx bx-copy"></i> কপি</button>
                    </div>
                    <div class="bg-slate-950 border border-cyan-500/30 p-2 rounded-lg flex items-center justify-between gap-1">
                        <div class="min-w-0 text-left">
                            <span class="block text-slate-400 text-[9px] font-bold">প্রাপক (আমার) ${sanitizeInput(receiverTypeTxt)}:</span>
                            <span class="text-cyan-300 font-mono font-black text-[11px] select-all break-all">${sanitizeInput(receiverPhoneTxt)}</span>
                        </div>
                        ${receiverCopyVal ? `<button type="button" data-copy="${sanitizeInput(receiverCopyVal)}" onclick="copyFromDataAttr(this)" class="shrink-0 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 px-1.5 py-1 rounded text-[9px] font-bold flex items-center gap-0.5"><i class="bx bx-copy"></i> কপি</button>` : ''}
                    </div>
                </div>
                <div class="bg-slate-950 border border-amber-500/30 p-1.5 px-2.5 rounded-lg flex items-center justify-between gap-2 mb-2.5">
                    <div class="min-w-0">
                        <span class="text-slate-400 text-[9px] font-bold mr-1">TrxID:</span>
                        <span class="text-amber-300 font-mono font-black text-[11px] select-all break-all">${sanitizeInput(trxDisplay)}</span>
                    </div>
                    <button type="button" data-copy="${sanitizeInput(trxDisplay)}" onclick="copyFromDataAttr(this)" class="shrink-0 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 px-1.5 py-0.5 rounded text-[9px] font-bold flex items-center gap-0.5"><i class="bx bx-copy"></i> কপি</button>
                </div>

                ${attemptBadgeHtml}
                ${screenshotHtml}
                ${draftGalleryHtml}
                ${extraInfoHtml}

                <div class="flex items-center gap-2 w-full mt-auto">
                    ${canApproveReject ? `
                        <button type="button" onclick="confirmLoanStatus(${loan.id}, 'এপ্রুভড', '${safeName}')" class="flex-1 bg-emerald-500/10 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/20 py-2.5 rounded-xl text-xs font-bold transition-colors">এপ্রুভ</button>
                        <button type="button" onclick="confirmLoanStatus(${loan.id}, 'বাতিল', '${safeName}')" class="flex-1 bg-orange-500/10 hover:bg-orange-600 text-orange-400 hover:text-white border border-orange-500/20 py-2.5 rounded-xl text-xs font-bold transition-colors">বাতিল</button>
                    ` : ''}
                    <button type="button" onclick="confirmDeleteLoan(${loan.id}, '${safeName}', '${loan.type || 'LOAN'}')" class="${canApproveReject ? 'flex-none px-4' : 'flex-1'} bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 py-2.5 rounded-xl text-sm font-bold transition-colors flex justify-center items-center gap-1">
                        <i class="bx bx-trash"></i> ${!canApproveReject ? 'ডিলিট' : ''}
                    </button>
                </div>
            </div>`;
    }
    return loanCards;
}
window.generateLoanCardsHTML = generateLoanCardsHTML;

function tKeyValid(k) { return k && k !== 'N/A' && k !== 'MANUAL-ADMIN'; }

// ====================================================================
// 1. FAILED & INCOMPLETE PAYMENTS
// ====================================================================
function setFailedCategory(cat) {
    activeFailedCategory = cat;
    ['all', 'jamanot', 'savings', 'emi'].forEach(c => {
        const btn = document.getElementById('failed-cat-' + c);
        if (btn) btn.className = c === cat ? 'px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white shadow' : 'px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700';
    });
    filterFailedPaymentsTable(true);
}

function displayFailedPaymentsPage(page) {
    currentFailedPage = page;
    const startIndex = (page - 1) * REQ_PER_PAGE;
    const pageData = filteredFailedGlobal.slice(startIndex, startIndex + REQ_PER_PAGE);
    const el = document.getElementById('failed-payments-card-container');
    if (el) el.innerHTML = generateLoanCardsHTML(pageData, 'chk-failed-loans') || '<div class="col-span-full p-8 text-center text-slate-500 text-sm bg-slate-900 rounded-xl border border-slate-800">কোনো ভুল বা অসম্পূর্ণ পেমেন্ট নেই ✓</div>';
    renderPaginationButtons(filteredFailedGlobal.length, currentFailedPage, 'failed-payments-pagination', 'displayFailedPaymentsPage', REQ_PER_PAGE);
}

function filterFailedPaymentsTable(resetPage = true) {
    const query = (document.getElementById('failed-search-input')?.value || '').toLowerCase().trim();
    filteredFailedGlobal = window.AdminStore.draftLoans.filter(l => {
        if (activeFailedCategory === 'jamanot' && (l.type === 'CASHOUT' || l.type === 'EMI')) return false;
        if (activeFailedCategory === 'savings' && l.type !== 'CASHOUT') return false;
        if (activeFailedCategory === 'emi' && l.type !== 'EMI') return false;
        if (query) {
            const hay = [l.name, l.userId, l.phone, l.userPhone, l.senderPhone, l.savingsSenderPhone, l.trx, l.rawTrx, l.secondTrx, l.appId, l.amount, l.failReason].filter(Boolean).join(' ').toLowerCase();
            if (!hay.includes(query)) return false;
        }
        return true;
    });
    updateStatIfChanged('failed-summary-count', filteredFailedGlobal.length + ' টি');
    const totalPages = Math.ceil(filteredFailedGlobal.length / REQ_PER_PAGE);
    if (resetPage || totalPages === 0) currentFailedPage = 1;
    else if (currentFailedPage > totalPages) currentFailedPage = totalPages;
    displayFailedPaymentsPage(currentFailedPage);
}

// ====================================================================
// 2. LOAN APPLY
// ====================================================================
function displayLoanApplyPage(page) {
    currentLoanPage = page;
    const startIndex = (page - 1) * REQ_PER_PAGE;
    const pageData = filteredLoansGlobal.slice(startIndex, startIndex + REQ_PER_PAGE);
    const el = document.getElementById('loan-apply-card-container');
    if (el) el.innerHTML = generateLoanCardsHTML(pageData, 'chk-apply-loans') || '<div class="col-span-full p-8 text-center text-slate-500 text-sm bg-slate-900 rounded-xl border border-slate-800">কোনো রিকোয়েস্ট নেই</div>';
    renderPaginationButtons(filteredLoansGlobal.length, currentLoanPage, 'loan-apply-pagination', 'displayLoanApplyPage', REQ_PER_PAGE);
}

function filterLoanApplyTable(resetPage = true) {
    const query = (document.getElementById('loan-apply-search-input')?.value || '').toLowerCase().trim();
    const statusFilter = document.getElementById('loan-apply-status-filter')?.value || 'all';
    const sourceList = statusFilter === 'অসম্পূর্ণ' ? window.AdminStore.draftLoans : window.AdminStore.realLoans;

    filteredLoansGlobal = sourceList.filter(l => {
        if (l.type === 'CASHOUT' || l.type === 'EMI') return false;
        if (statusFilter !== 'all' && statusFilter !== 'অসম্পূর্ণ' && l.status !== statusFilter) return false;
        if (query) {
            const hay = [l.name, l.userId, l.phone, l.userPhone, l.senderPhone, l.trx, l.appId, l.amount].filter(Boolean).join(' ').toLowerCase();
            if (!hay.includes(query)) return false;
        }
        return true;
    });
    const totalPages = Math.ceil(filteredLoansGlobal.length / REQ_PER_PAGE);
    if (resetPage || totalPages === 0) currentLoanPage = 1;
    else if (currentLoanPage > totalPages) currentLoanPage = totalPages;
    displayLoanApplyPage(currentLoanPage);
}

// ====================================================================
// 3. CASHOUT & SAVINGS
// ====================================================================
function displayCashoutPage(page) {
    currentCashoutPage = page;
    const startIndex = (page - 1) * REQ_PER_PAGE;
    const pageData = filteredCashoutsGlobal.slice(startIndex, startIndex + REQ_PER_PAGE);
    const el = document.getElementById('cashout-card-container');
    if (el) el.innerHTML = generateLoanCardsHTML(pageData, 'chk-cashout-loans') || '<div class="col-span-full p-8 text-center text-slate-500 text-sm bg-slate-900 rounded-xl border border-slate-800">কোনো রিকোয়েস্ট নেই</div>';
    renderPaginationButtons(filteredCashoutsGlobal.length, currentCashoutPage, 'cashout-pagination', 'displayCashoutPage', REQ_PER_PAGE);
}

function filterCashoutTable(resetPage = true) {
    const query = (document.getElementById('cashout-search-input')?.value || '').toLowerCase().trim();
    const statusFilter = document.getElementById('cashout-status-filter')?.value || 'all';
    const sourceList = statusFilter === 'অসম্পূর্ণ' ? window.AdminStore.draftLoans : window.AdminStore.realLoans;

    filteredCashoutsGlobal = sourceList.filter(l => {
        if (l.type !== 'CASHOUT') return false;
        if (statusFilter !== 'all' && statusFilter !== 'অসম্পূর্ণ' && l.status !== statusFilter) return false;
        if (query) {
            const hay = [l.name, l.userId, l.phone, l.userPhone, l.senderPhone, l.savingsSenderPhone, l.trx, l.rawTrx, l.appId, l.amount].filter(Boolean).join(' ').toLowerCase();
            if (!hay.includes(query)) return false;
        }
        return true;
    });
    const totalPages = Math.ceil(filteredCashoutsGlobal.length / REQ_PER_PAGE);
    if (resetPage || totalPages === 0) currentCashoutPage = 1;
    else if (currentCashoutPage > totalPages) currentCashoutPage = totalPages;
    displayCashoutPage(currentCashoutPage);
}

// ====================================================================
// 4. EMI (কিস্তি)
// ====================================================================
function displayEmiPage(page) {
    currentEmiPage = page;
    const startIndex = (page - 1) * REQ_PER_PAGE;
    const pageData = filteredEmisGlobal.slice(startIndex, startIndex + REQ_PER_PAGE);
    const el = document.getElementById('emi-card-container');
    if (el) el.innerHTML = generateLoanCardsHTML(pageData, 'chk-emi-loans') || '<div class="col-span-full p-8 text-center text-slate-500 text-sm bg-slate-900 rounded-xl border border-slate-800">কোনো রিকোয়েস্ট নেই</div>';
    renderPaginationButtons(filteredEmisGlobal.length, currentEmiPage, 'emi-pagination', 'displayEmiPage', REQ_PER_PAGE);
}

function filterEmiTable(resetPage = true) {
    const query = (document.getElementById('emi-search-input')?.value || '').toLowerCase().trim();
    const statusFilter = document.getElementById('emi-status-filter')?.value || 'all';
    const sourceList = statusFilter === 'অসম্পূর্ণ' ? window.AdminStore.draftLoans : window.AdminStore.realLoans;

    filteredEmisGlobal = sourceList.filter(l => {
        if (l.type !== 'EMI') return false;
        if (statusFilter !== 'all' && statusFilter !== 'অসম্পূর্ণ' && l.status !== statusFilter) return false;
        if (query) {
            const hay = [l.name, l.userId, l.phone, l.userPhone, l.senderPhone, l.trx, l.appId, l.duration, l.amount].filter(Boolean).join(' ').toLowerCase();
            if (!hay.includes(query)) return false;
        }
        return true;
    });
    const totalPages = Math.ceil(filteredEmisGlobal.length / REQ_PER_PAGE);
    if (resetPage || totalPages === 0) currentEmiPage = 1;
    else if (currentEmiPage > totalPages) currentEmiPage = totalPages;
    displayEmiPage(currentEmiPage);
}

// ====================================================================
// 5. MANUAL APPROVE MODAL LOGIC
// ====================================================================
function openManualApproveModal(preselectedUserId = '', defaultType = 'LOAN') {
    const select = document.getElementById('man_user_select');
    if (!select) return;
    const users = window.AdminStore.users;
    if (users.length === 0) {
        return openCustomAlert('কোনো ইউজার নেই', 'আগে ইউজার রেজিস্টার হতে হবে, তারপর ম্যানুয়াল এপ্রুভ করতে পারবেন।', 'info');
    }
    select.innerHTML = users.map(u => `<option value="${u.id}">${sanitizeInput(u.name || 'User')} (ID: ${sanitizeInput(u.userId || '-')} | ${sanitizeInput(u.phone || u.email || '-')})</option>`).join('');
    if (preselectedUserId) select.value = String(preselectedUserId);
    const typeEl = document.getElementById('man_type');
    if (typeEl) typeEl.value = defaultType || 'LOAN';
    document.getElementById('man_amount').value = '';
    document.getElementById('man_fee').value = '';
    onManualTypeChange();
    const modal = document.getElementById('manual-approve-modal');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
}

function closeManualApproveModal() {
    const modal = document.getElementById('manual-approve-modal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
}

function onManualTypeChange() {
    const t = document.getElementById('man_type')?.value || 'LOAN';
    const amtLbl = document.getElementById('man_amount_label');
    const feeWrap = document.getElementById('man_fee_wrap');
    const feeLbl = document.getElementById('man_fee_label');
    const feeInput = document.getElementById('man_fee');
    const durLbl = document.getElementById('man_duration_label');
    const durInput = document.getElementById('man_duration');
    const bankInput = document.getElementById('man_bank');

    if (t === 'LOAN') {
        if (amtLbl) amtLbl.innerText = 'লোনের পরিমাণ (৳)';
        if (feeWrap) feeWrap.classList.remove('hidden');
        if (feeLbl) feeLbl.innerText = 'বাংলাদেশ ব্যাংক ফি (৳)';
        if (feeInput) feeInput.placeholder = 'খালি রাখলে ৫% হবে';
        if (durLbl) durLbl.innerText = 'মেয়াদ (মাস)';
        if (durInput) durInput.value = '১২ মাস';
        if (bankInput) bankInput.value = 'ব্র্যাক ব্যাংক';
    } else if (t === 'CASHOUT') {
        if (amtLbl) amtLbl.innerText = 'উত্তোলনের পরিমাণ (৳)';
        if (feeWrap) feeWrap.classList.remove('hidden');
        if (feeLbl) feeLbl.innerText = 'সঞ্চয় ফি (৳)';
        if (feeInput) feeInput.placeholder = 'ঐচ্ছিক (যেমন: 0)';
        if (durLbl) durLbl.innerText = 'অ্যাকাউন্ট / বিবরণ';
        if (durInput) durInput.value = 'বিকাশ / ব্যাংক অ্যাকাউন্ট';
        if (bankInput) bankInput.value = 'বিকাশ (bKash)';
    } else {
        if (amtLbl) amtLbl.innerText = 'কিস্তির পরিমাণ (৳)';
        if (feeWrap) feeWrap.classList.add('hidden');
        if (durLbl) durLbl.innerText = 'কিস্তির বিবরণ';
        if (durInput) durInput.value = '১ নং কিস্তি';
        if (bankInput) bankInput.value = 'বিকাশ (bKash)';
    }
}

async function submitManualApprove(e) {
    e.preventDefault();
    const uid = document.getElementById('man_user_select').value;
    const reqType = document.getElementById('man_type').value;
    const amount = parseInt(document.getElementById('man_amount').value || '0');
    const feeRaw = document.getElementById('man_fee').value.trim();
    const durationTxt = sanitizeInput((document.getElementById('man_duration').value || '').trim()) || '১২ মাস';
    const bankTxt = sanitizeInput((document.getElementById('man_bank').value || '').trim()) || 'ব্র্যাক ব্যাংক';

    if (!uid || !amount || amount <= 0) {
        return openCustomAlert('সতর্কতা', 'অনুগ্রহ করে ইউজার এবং সঠিক টাকার পরিমাণ লিখুন।', 'error');
    }
    const user = window.AdminStore.usersById.get(String(uid));
    if (!user) return;

    const now = Date.now();
    const dateTimeBn = new Date(now).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + new Date(now).toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });
    const appIdStr = '#PF-' + Math.floor(10000 + Math.random() * 90000);
    const userPhone = user.phone || '';
    const userIdVal = user.userId || userPhone || 'User';

    const newRecord = {
        id: now, appId: appIdStr, name: user.name || userIdVal, phone: userPhone, userPhone,
        userId: userIdVal, senderPhone: userPhone, trx: 'MANUAL-ADMIN', rawTrx: 'MANUAL-ADMIN',
        status: 'এপ্রুভড', isAutoDraft: false, manualApproved: true, approvedAt: now, submittedAt: dateTimeBn
    };

    if (reqType === 'LOAN') {
        const feePct = parseFloat(localStorage.getItem('app_loan_fee_percent') || '5') || 5;
        const feeVal = feeRaw !== '' ? parseInt(feeRaw) : Math.ceil(amount * (feePct / 100));
        const rate = parseFloat(localStorage.getItem('app_interest_rate') || '3') || 3;
        const durNum = parseAdminAmount(durationTxt) || 12;
        Object.assign(newRecord, {
            type: 'LOAN', amount: String(amount), duration: durationTxt, loanType: 'ব্যক্তিগত লোন',
            bankName: bankTxt, interestRate: rate, monthlyInstallment: Math.ceil((amount * (1 + rate / 100)) / durNum),
            depositFee: String(feeVal), paymentMethod: 'Manual Admin',
            nidFront: user.nidFront || '', nidBack: user.nidBack || ''
        });
    } else if (reqType === 'CASHOUT') {
        Object.assign(newRecord, {
            type: 'CASHOUT', amount: String(amount), savingsFee: String(feeRaw !== '' ? parseInt(feeRaw) : 0),
            savingsMethod: bankTxt, savingsSenderPhone: userPhone, withdrawChannel: 'bank', duration: durationTxt
        });
    } else {
        const userReal = window.AdminStore.realLoans.filter(l => (user.userId && l.userId === user.userId) || (user.phone && l.phone === user.phone));
        const userApprovedLoan = userReal.find(l => (!l.type || l.type === 'LOAN') && l.status === 'এপ্রুভড');
        const paidCount = userReal.filter(l => l.type === 'EMI' && l.status === 'এপ্রুভড').length;
        Object.assign(newRecord, {
            type: 'EMI', loanRefId: userApprovedLoan ? userApprovedLoan.id : null,
            appId: userApprovedLoan ? (userApprovedLoan.appId || appIdStr) : appIdStr,
            amount: String(amount), installmentNumber: paidCount + 1,
            duration: `${durationTxt} (${bankTxt})`, paymentMethod: bankTxt
        });
    }

    try {
        await window.firebaseDb.ref('loans/' + newRecord.id).set(newRecord);
        window.AdminStore.upsertLoanLocal(newRecord);
        const notifTitle = reqType === 'LOAN' ? 'লোন ম্যানুয়াল এপ্রুভড ✅' : (reqType === 'CASHOUT' ? 'উত্তোলন/সঞ্চয় এপ্রুভড ✅' : 'কিস্তি পরিশোধ এপ্রুভড ✅');
        const notifBody = reqType === 'LOAN'
            ? `অভিনন্দন ${newRecord.name}! আপনার ৳ ${amount.toLocaleString('bn-BD')} টাকার লোন ম্যানুয়ালি অনুমোদন করা হয়েছে এবং ব্যালেন্সে যোগ করা হয়েছে।`
            : `অভিনন্দন ${newRecord.name}! আপনার ৳ ${amount.toLocaleString('bn-BD')} টাকার পেমেন্টটি ম্যানুয়ালি অনুমোদন করা হয়েছে।`;
        pushUserNotification(notifTitle, notifBody, userIdVal);
        closeManualApproveModal();
        loadStatsAndTables();
        openCustomAlert('সফল!', `${newRecord.name}-এর আবেদনটি সরাসরি এপ্রুভ করা হয়েছে!`, 'success');
    } catch (err) {
        openCustomAlert('এপ্রুভ ব্যর্থ!', 'ফায়ারবেস এরর: ' + ((err && err.message) || 'Unknown Error'), 'error');
    }
}

// ====================================================================
// MODULE HOOK REGISTRATION
// ====================================================================
function refreshRequestTab(tabId, resetPage) {
    if (tabId === 'failed-payments') filterFailedPaymentsTable(resetPage);
    else if (tabId === 'loan-apply') filterLoanApplyTable(resetPage);
    else if (tabId === 'cashouts') filterCashoutTable(resetPage);
    else if (tabId === 'emi') filterEmiTable(resetPage);
}

window.AdminModuleHooks.requests = {
    onShowTab(tabId) { refreshRequestTab(tabId, false); },
    onDataChange(tabId) { refreshRequestTab(tabId, false); }
};