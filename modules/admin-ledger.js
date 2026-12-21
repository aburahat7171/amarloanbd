// ====================================================================
// MODULE: modules/admin-ledger.js
// Number-Wise Daily Ledger, Multi-Gateway Pool Control,
// Permanent Archive History, Smart Timer (Active Tab Only) & Lazy PDF/CSV
// ====================================================================

(function injectLedgerTemplate() {
    const mount = document.getElementById('mount-ledger');
    if (!mount || document.getElementById('tab-number-ledger')) return;

    mount.innerHTML = `
    <div id="tab-number-ledger" class="tab-content space-y-5">
        <div class="flex flex-col lg:flex-row justify-between lg:items-center border-b border-slate-700 pb-4 gap-4">
            <div>
                <h2 class="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <i class="bx bx-bar-chart-alt-2 text-cyan-400"></i> নাম্বারভিত্তিক দৈনিক হিসাব ও রিপোর্ট
                </h2>
                <p class="text-xs text-slate-400">লাইভ পেমেন্ট নম্বর কন্ট্রোল করুন এবং প্রতিটি নাম্বারে স্ক্রিনশট অনুযায়ী প্রাপ্ত টাকার পূর্ণাঙ্গ হিসাব দেখুন</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="syncOldSheetAndCleanDb()" class="bg-blue-600 hover:bg-primary-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow">
                    <i class="bx bx-refresh text-base"></i> পুরোনো শিট ও ডাটাবেজ ঠিক করুন
                </button>
                <button type="button" onclick="downloadFullLedgerPdf()" class="bg-rose-600 hover:bg-rose-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow">
                    <i class="bx bxs-file-pdf text-base"></i> পুরো দিনের PDF রিপোর্ট
                </button>
                <button type="button" onclick="downloadFullLedgerCsv()" class="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow">
                    <i class="bx bx-spreadsheet text-base"></i> পুরো দিনের Excel (CSV)
                </button>
            </div>
        </div>

        <!-- COLLAPSIBLE GATEWAY POOL CONTROL -->
        <div id="ledger-gateway-panel-wrapper" class="bg-admin-card rounded-2xl border border-orange-500/30 shadow-lg overflow-hidden">
            <div onclick="toggleLedgerGatewayPanel()" class="p-4 bg-slate-900/70 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-slate-800/70 transition-colors border-b border-slate-700/80">
                <div class="flex items-center gap-2.5 flex-wrap">
                    <h3 class="font-bold text-sm sm:text-base text-white flex items-center gap-2">
                        <i class="bx bx-wallet text-orange-400 text-xl"></i> বিকাশ, নগদ ও রকেট নম্বর কন্ট্রোল
                    </h3>
                    <span class="text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full">মাল্টি-গেটওয়ে ও লিমিট কন্ট্রোল</span>
                </div>
                <button type="button" class="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-600 text-xs font-bold text-slate-200 flex items-center gap-1">
                    <span id="ledger-gw-toggle-text">ভাঁজ করুন</span>
                    <i id="ledger-gw-toggle-icon" class="bx bx-chevron-up text-base"></i>
                </button>
            </div>

            <div id="ledger-gateway-panel-body" class="p-4 space-y-4">
                <div class="agw-timer-bar">
                    <div class="agw-timer-field">
                        <label for="input-sendmoney-timer-min">
                            সেন্ড মানি টাইমার (মিনিট)
                            <small>Personal — সর্বনিম্ন ৫ থেকে ৬০ মিনিট</small>
                        </label>
                        <input type="number" id="input-sendmoney-timer-min" min="5" max="60" value="20" oninput="markGatewayPoolsDirty()" class="agw-timer-input">
                    </div>
                    <div class="agw-timer-field">
                        <label for="input-cashout-timer-min">
                            ক্যাশ আউট টাইমার (মিনিট)
                            <small>Agent — সর্বনিম্ন ৫ থেকে ৯০ মিনিট</small>
                        </label>
                        <input type="number" id="input-cashout-timer-min" min="5" max="90" value="30" oninput="markGatewayPoolsDirty()" class="agw-timer-input">
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div id="card-gw-bkash" class="space-y-2.5 p-3.5 rounded-xl bg-slate-900/60 border border-pink-500/20 transition-all">
                        <div class="agw-pool-head">
                            <div class="flex items-center gap-2 flex-wrap">
                                <label class="text-xs font-bold text-pink-400">bKash (বিকাশ) পুল</label>
                                <span id="count-badge-bkash" class="agw-count-badge">সক্রিয়: 0 / মোট 0 টি</span>
                            </div>
                            <button type="button" onclick="addGatewaySlot('bkash')" class="agw-add-btn"><i class="bx bx-plus text-sm"></i> গেটওয়ে যোগ</button>
                        </div>
                        <div id="warning-box-bkash" class="hidden bg-red-600/20 border border-red-500 text-red-200 px-3 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5"></div>
                        <div id="slots-container-bkash" class="agw-slots-list"></div>
                        <div class="flex items-center gap-3 pt-1 border-t border-slate-800">
                            <img id="preview-bkash-logo" src="" class="w-10 h-10 rounded-full border border-slate-700 bg-slate-800 object-cover flex-shrink-0">
                            <div class="flex-1 overflow-hidden">
                                <label class="block text-[10px] text-slate-400 mb-1">বিকাশ লোগো আপলোড:</label>
                                <input type="file" accept="image/*" onchange="uploadGatewayLogo(this, 'app_bkash_logo', 'preview-bkash-logo')" class="w-full text-[10px] text-slate-300 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:font-semibold file:bg-pink-600 file:text-white cursor-pointer">
                            </div>
                        </div>
                    </div>

                    <div id="card-gw-nagad" class="space-y-2.5 p-3.5 rounded-xl bg-slate-900/60 border border-orange-500/20 transition-all">
                        <div class="agw-pool-head">
                            <div class="flex items-center gap-2 flex-wrap">
                                <label class="text-xs font-bold text-orange-400">Nagad (নগদ) পুল</label>
                                <span id="count-badge-nagad" class="agw-count-badge">সক্রিয়: 0 / মোট 0 টি</span>
                            </div>
                            <button type="button" onclick="addGatewaySlot('nagad')" class="agw-add-btn"><i class="bx bx-plus text-sm"></i> গেটওয়ে যোগ</button>
                        </div>
                        <div id="warning-box-nagad" class="hidden bg-red-600/20 border border-red-500 text-red-200 px-3 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5"></div>
                        <div id="slots-container-nagad" class="agw-slots-list"></div>
                        <div class="flex items-center gap-3 pt-1 border-t border-slate-800">
                            <img id="preview-nagad-logo" src="" class="w-10 h-10 rounded-full border border-slate-700 bg-slate-800 object-cover flex-shrink-0">
                            <div class="flex-1 overflow-hidden">
                                <label class="block text-[10px] text-slate-400 mb-1">নগদ লোগো আপলোড:</label>
                                <input type="file" accept="image/*" onchange="uploadGatewayLogo(this, 'app_nagad_logo', 'preview-nagad-logo')" class="w-full text-[10px] text-slate-300 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:font-semibold file:bg-orange-600 file:text-white cursor-pointer">
                            </div>
                        </div>
                    </div>

                    <div id="card-gw-rocket" class="space-y-2.5 p-3.5 rounded-xl bg-slate-900/60 border border-purple-500/20 transition-all">
                        <div class="agw-pool-head">
                            <div class="flex items-center gap-2 flex-wrap">
                                <label class="text-xs font-bold text-purple-400">Rocket (রকেট) পুল</label>
                                <span id="count-badge-rocket" class="agw-count-badge">সক্রিয়: 0 / মোট 0 টি</span>
                            </div>
                            <button type="button" onclick="addGatewaySlot('rocket')" class="agw-add-btn"><i class="bx bx-plus text-sm"></i> গেটওয়ে যোগ</button>
                        </div>
                        <div id="warning-box-rocket" class="hidden bg-red-600/20 border border-red-500 text-red-200 px-3 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5"></div>
                        <div id="slots-container-rocket" class="agw-slots-list"></div>
                        <div class="flex items-center gap-3 pt-1 border-t border-slate-800">
                            <img id="preview-rocket-logo" src="" class="w-10 h-10 rounded-full border border-slate-700 bg-slate-800 object-cover flex-shrink-0">
                            <div class="flex-1 overflow-hidden">
                                <label class="block text-[10px] text-slate-400 mb-1">রকেট লোগো আপলোড:</label>
                                <input type="file" accept="image/*" onchange="uploadGatewayLogo(this, 'app_rocket_logo', 'preview-rocket-logo')" class="w-full text-[10px] text-slate-300 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:font-semibold file:bg-purple-600 file:text-white cursor-pointer">
                            </div>
                        </div>
                    </div>
                </div>

                <p class="text-[11px] text-emerald-300 font-bold bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
                    ✓ অ্যান্টি-অটো-অফ সুরক্ষা চালু: লিমিট পূর্ণ হোক বা ইউজার রিপোর্ট আসুক, কোনো নাম্বার কখনোই নিজে থেকে বন্ধ হবে না—শুধু সতর্কবার্তা দেখাবে।
                </p>

                <button type="button" id="btn-save-gateway-pools" onclick="savePaymentGateway()" class="w-full bg-primary-700 hover:bg-primary-600 text-white font-bold py-3 rounded-xl transition-colors shadow-md">
                    সব গেটওয়ে, টাইমার ও লিমিট সেভ করুন
                </button>
            </div>
        </div>

        <!-- SERVER NUMBER ARCHIVE HISTORY -->
        <div class="bg-admin-card rounded-2xl border border-cyan-500/30 p-4 sm:p-5 space-y-4 shadow-lg">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 pb-3">
                <div class="flex items-center gap-2 flex-wrap">
                    <h3 class="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <i class="bx bx-history text-cyan-400 text-xl"></i> সার্ভার নম্বর হিস্ট্রি ও স্থায়ী আর্কাইভ
                    </h3>
                    <span class="text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-full">৬ ঘণ্টা গ্রেস • ১২ ঘণ্টার সাইকেল</span>
                </div>
                <span id="history-total-badge" class="text-xs font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 px-2.5 py-1 rounded-full">মোট ০ টি নম্বর</span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div class="md:col-span-5">
                    <input type="text" id="gateway-history-search" oninput="debounceArchiveSearch()" placeholder="স্ক্রিনশটের নম্বর লিখে সার্চ করুন (যেমন: 01351... বা 017***1234)..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none focus:border-cyan-500">
                </div>
                <div class="md:col-span-3">
                    <select id="gateway-history-gw-filter" onchange="onGatewayHistoryFilterChange()" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-cyan-500">
                        <option value="all">সব মাধ্যম (bKash/Nagad/Rocket)</option>
                        <option value="bKash">শুধু bKash (বিকাশ)</option>
                        <option value="Nagad">শুধু Nagad (নগদ)</option>
                        <option value="Rocket">শুধু Rocket (রকেট)</option>
                    </select>
                </div>
                <div class="md:col-span-4">
                    <select id="gateway-history-cycle-filter" onchange="onGatewayHistoryFilterChange()" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-bold text-amber-300 outline-none focus:border-cyan-500">
                        <option value="all" selected>সব ইতিহাস (প্রথম দিন থেকে • ১২ ঘণ্টা সবার উপরে)</option>
                        <option value="cycle12h">শুধু গত ১২ ঘণ্টার ব্যবহৃত নম্বর</option>
                        <option value="grace6h">শুধু ৬ ঘণ্টার গ্রেস চালু নম্বর</option>
                        <option value="active">শুধু বর্তমানে চালু নম্বর</option>
                    </select>
                </div>
            </div>

            <div id="gateway-history-search-banner" class="hidden rounded-xl p-3 text-xs font-bold"></div>
            <div id="admin-gateway-history-list" class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div class="col-span-full text-xs text-slate-500 text-center py-6 bg-slate-900 rounded-xl border border-slate-800">তথ্য লোড হচ্ছে...</div>
            </div>
            <div id="admin-gateway-history-pagination" class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-700/80"></div>
        </div>

        <!-- LEDGER FILTER BAR -->
        <div class="bg-admin-card p-4 rounded-2xl border border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            <div class="lg:col-span-3">
                <label class="block text-[10px] text-slate-400 font-bold mb-1">তারিখ নির্বাচন (Day-by-Day)</label>
                <select id="ledger-date-mode" onchange="onLedgerDateModeChange()" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold outline-none focus:border-cyan-500">
                    <option value="today" selected>আজকের তারিখ (Today)</option>
                    <option value="yesterday">গতকাল (Yesterday)</option>
                    <option value="custom">নির্দিষ্ট তারিখ বাছুন</option>
                    <option value="range">তারিখ থেকে তারিখ (Range)</option>
                    <option value="all">সব তারিখ (All Time)</option>
                </select>
            </div>
            <div id="ledger-single-date-wrap" class="lg:col-span-2 hidden">
                <label class="block text-[10px] text-slate-400 font-bold mb-1">তারিখ</label>
                <input type="date" id="ledger-single-date" onchange="renderNumberLedger()" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-500">
            </div>
            <div id="ledger-range-wrap" class="lg:col-span-4 hidden grid grid-cols-2 gap-2">
                <div><label class="block text-[10px] text-slate-400 font-bold mb-1">শুরু</label><input type="date" id="ledger-start-date" onchange="renderNumberLedger()" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-white outline-none focus:border-cyan-500"></div>
                <div><label class="block text-[10px] text-slate-400 font-bold mb-1">শেষ</label><input type="date" id="ledger-end-date" onchange="renderNumberLedger()" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-white outline-none focus:border-cyan-500"></div>
            </div>
            <div class="lg:col-span-2">
                <label class="block text-[10px] text-slate-400 font-bold mb-1">মাধ্যম</label>
                <select id="ledger-gateway-filter" onchange="renderNumberLedger()" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold outline-none focus:border-cyan-500">
                    <option value="all">সব মাধ্যম</option><option value="bKash">bKash (বিকাশ)</option><option value="Nagad">Nagad (নগদ)</option><option value="Rocket">Rocket (রকেট)</option>
                </select>
            </div>
            <div class="lg:col-span-2">
                <label class="block text-[10px] text-slate-400 font-bold mb-1">স্ট্যাটাস হিসাব</label>
                <select id="ledger-status-filter" onchange="renderNumberLedger()" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold outline-none focus:border-cyan-500">
                    <option value="valid" selected>এপ্রুভড + পেন্ডিং</option><option value="approved">শুধু এপ্রুভড (Approved)</option><option value="pending">শুধু পেন্ডিং</option>
                </select>
            </div>
            <div class="lg:col-span-3">
                <label class="block text-[10px] text-slate-400 font-bold mb-1">সার্চ (প্রাপক / প্রেরক / TrxID)</label>
                <input type="text" id="ledger-search-input" oninput="debounceLedgerSearch()" placeholder="নম্বর, User ID বা TrxID লিখুন..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-500">
            </div>
        </div>

        <!-- 4 CLICKABLE SUMMARY CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div onclick="openLedgerDetailModal('numbers')" class="bg-admin-card border border-slate-700 hover:border-cyan-400 rounded-2xl p-4 cursor-pointer transition-all active:scale-[0.98] shadow-sm">
                <div class="flex items-center justify-between mb-1"><span class="text-[11px] font-bold text-slate-400">মোট ব্যবহৃত নাম্বার</span><i class="bx bx-show text-cyan-400 text-base"></i></div>
                <h3 id="ledger-sum-numbers" class="text-2xl font-black text-cyan-400">0</h3>
                <span class="text-[10px] text-cyan-300/80 font-bold mt-1 block">ক্লিক করে তালিকা দেখুন →</span>
            </div>
            <div onclick="openLedgerDetailModal('money')" class="bg-admin-card border border-emerald-500/30 hover:border-emerald-400 rounded-2xl p-4 cursor-pointer transition-all active:scale-[0.98] shadow-sm">
                <div class="flex items-center justify-between mb-1"><span class="text-[11px] font-bold text-emerald-300">মোট প্রাপ্ত টাকা (নির্ধারিত)</span><i class="bx bx-receipt text-emerald-400 text-base"></i></div>
                <h3 id="ledger-sum-amount" class="text-2xl font-black text-emerald-400">৳ 0</h3>
                <span class="text-[10px] text-emerald-300/80 font-bold mt-1 block">সব লেনদেন দেখুন →</span>
            </div>
            <div onclick="openLedgerDetailModal('gateways')" class="bg-admin-card border border-slate-700 hover:border-primary-400 rounded-2xl p-4 cursor-pointer transition-all active:scale-[0.98] shadow-sm">
                <div class="flex items-center justify-between mb-1"><span class="text-[11px] font-bold text-slate-400">মোট লেনদেন / মাধ্যম</span><i class="bx bx-pie-chart-alt-2 text-primary-400 text-base"></i></div>
                <h3 id="ledger-sum-tx" class="text-lg font-black text-white">0 টি</h3>
                <p id="ledger-sum-breakdown" class="text-[10px] text-slate-400 mt-1 font-bold">bKash: ৳0 | Nagad: ৳0 | Rocket: ৳0</p>
            </div>
            <div onclick="openLedgerDetailModal('categories', 'all')" class="bg-admin-card border border-slate-700 hover:border-amber-400 rounded-2xl p-4 cursor-pointer transition-all active:scale-[0.98] shadow-sm">
                <div class="flex items-center justify-between mb-1"><span class="text-[11px] font-bold text-slate-400">খাত অনুযায়ী ভাগ</span><i class="bx bx-category text-amber-400 text-base"></i></div>
                <div id="ledger-cat-breakdown" class="text-xs font-bold text-amber-300 leading-relaxed mt-1 space-y-1">
                    <span onclick="event.stopPropagation(); openLedgerDetailModal('categories', 'jamanot')" class="inline-block bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/30 px-2 py-0.5 rounded cursor-pointer">জামানত: <span id="ledger-cat-jamanot">৳0</span></span><br>
                    <span onclick="event.stopPropagation(); openLedgerDetailModal('categories', 'savings')" class="inline-block bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded cursor-pointer mr-1">সঞ্চয়: <span id="ledger-cat-savings">৳0</span></span>
                    <span onclick="event.stopPropagation(); openLedgerDetailModal('categories', 'emi')" class="inline-block bg-cyan-500/10 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 px-2 py-0.5 rounded cursor-pointer">কিস্তি: <span id="ledger-cat-emi">৳0</span></span>
                </div>
            </div>
        </div>

        <div id="number-ledger-container" class="space-y-4">
            <div class="bg-admin-card border border-slate-700 rounded-2xl p-8 text-center text-slate-400 text-xs">তথ্য লোড হচ্ছে...</div>
        </div>
    </div>`;

    if (localStorage.getItem('admin_ledger_gw_open') === 'false') {
        toggleLedgerGatewayPanel(false);
    }
})();

// ====================================================================
// CONSTANTS & STATE
// ====================================================================
const GATEWAY_HISTORY_PER_PAGE = 10;
const GATEWAY_GRACE_MS = 6 * 60 * 60 * 1000;
const GATEWAY_CYCLE_12H_MS = 12 * 60 * 60 * 1000;
const GW_DEFS = [
    { key: 'bkash', proper: 'bKash', label: 'bKash (বিকাশ)', baseBorder: 'border-pink-500/20', defNum: '01351365314' },
    { key: 'nagad', proper: 'Nagad', label: 'Nagad (নগদ)', baseBorder: 'border-orange-500/20', defNum: '01356032642' },
    { key: 'rocket', proper: 'Rocket', label: 'Rocket (রকেট)', baseBorder: 'border-purple-500/20', defNum: '018103462879' }
];

window.adminGatewayPools = window.adminGatewayPools || { bkash: [], nagad: [], rocket: [] };
window._gatewayHistoryPage = 1;
window._poolsDirty = false;
window._isAutoSavingPools = false;
window._expandedLedgerKeys = new Set();
window._lastLedgerGroups = [];
window._lastLedgerPeriodLabel = 'আজকের তারিখ';
let _ledgerTimerInterval = null;
let _archiveSearchTimer = null;
let _ledgerSearchTimer = null;
let _cachedRegistryArr = null;

function getParsedRegistry() {
    if (Array.isArray(_cachedRegistryArr)) return _cachedRegistryArr;
    try {
        const raw = localStorage.getItem('app_number_registry');
        const p = raw ? JSON.parse(raw) : [];
        _cachedRegistryArr = Array.isArray(p) ? p : [];
    } catch (e) { _cachedRegistryArr = []; }
    return _cachedRegistryArr;
}

function debounceArchiveSearch() {
    if (_archiveSearchTimer) clearTimeout(_archiveSearchTimer);
    _archiveSearchTimer = setTimeout(onGatewayHistoryFilterChange, 200);
}

function debounceLedgerSearch() {
    if (_ledgerSearchTimer) clearTimeout(_ledgerSearchTimer);
    _ledgerSearchTimer = setTimeout(renderNumberLedger, 200);
}

function toggleLedgerGatewayPanel(forceOpen = null) {
    const body = document.getElementById('ledger-gateway-panel-body');
    const icon = document.getElementById('ledger-gw-toggle-icon');
    const txt = document.getElementById('ledger-gw-toggle-text');
    if (!body) return;
    const shouldOpen = forceOpen !== null ? !!forceOpen : body.classList.contains('hidden');
    body.classList.toggle('hidden', !shouldOpen);
    if (icon) icon.className = shouldOpen ? 'bx bx-chevron-up text-base' : 'bx bx-chevron-down text-base';
    if (txt) txt.innerText = shouldOpen ? 'ভাঁজ করুন' : 'খুলুন';
    try { localStorage.setItem('admin_ledger_gw_open', shouldOpen ? 'true' : 'false'); } catch (e) {}
}

async function openNumberControlInLedger() {
    await switchTab('number-ledger');
    toggleLedgerGatewayPanel(true);
    document.getElementById('ledger-gateway-panel-wrapper')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function uploadGatewayLogo(fileInput, storageKey, previewId) {
    uploadFileToHostinger(fileInput, (url) => {
        saveSettingToFirebase(storageKey, url);
        const img = document.getElementById(previewId);
        if (img) img.src = url;
        openCustomAlert('সফল!', 'পেমেন্ট লোগো সফলভাবে আপলোড হয়েছে!', 'success');
    });
}

function refreshGatewayLogoPreviews() {
    const bk = document.getElementById('preview-bkash-logo');
    const ng = document.getElementById('preview-nagad-logo');
    const rk = document.getElementById('preview-rocket-logo');
    if (bk) bk.src = localStorage.getItem('app_bkash_logo') || svgPlaceholder('bKash', '#e2136e');
    if (ng) ng.src = localStorage.getItem('app_nagad_logo') || svgPlaceholder('Nagad', '#ed1c24');
    if (rk) rk.src = localStorage.getItem('app_rocket_logo') || svgPlaceholder('Rocket', '#8c159e');
}

// ====================================================================
// GATEWAY POOL CONTROL & LIGHTWEIGHT TIMER (Active Tab Only!)
// ====================================================================
function markGatewayPoolsDirty() {
    window._poolsDirty = true;
    const btn = document.getElementById('btn-save-gateway-pools');
    if (btn && !btn.dataset.dirtyShown) {
        btn.dataset.dirtyShown = '1';
        btn.innerHTML = '⚠️ পরিবর্তন সেভ করতে এখানে ক্লিক করুন';
    }
}

function resetSaveGatewayBtnUI() {
    const btn = document.getElementById('btn-save-gateway-pools');
    if (btn) { delete btn.dataset.dirtyShown; btn.disabled = false; btn.innerHTML = 'সব গেটওয়ে, টাইমার ও লিমিট সেভ করুন'; }
}

function createSlotObj(gwKey, partial = {}) {
    const now = Date.now();
    return {
        id: partial.id || (gwKey + '_' + now + '_' + Math.floor(Math.random() * 1000)),
        number: String(partial.number || '').trim(),
        type: partial.type === 'cash_out' ? 'cash_out' : 'send_money',
        limit: partial.limit !== undefined && partial.limit !== null && String(partial.limit).trim() !== '' ? String(partial.limit).trim() : '',
        active: partial.active === undefined ? true : !!partial.active,
        autoPaused: false, pauseReason: '',
        activatedAt: Number(partial.activatedAt) || now,
        pausedAt: Number(partial.pausedAt) || 0,
        reportResetAt: Number(partial.reportResetAt) || 0
    };
}

function normalizePoolArray(gwKey, rawArr, fallbackDefNum) {
    const out = (Array.isArray(rawArr) ? rawArr : []).filter(x => x && typeof x === 'object').map((item, idx) => {
        const isActive = item.autoPaused === true ? true : item.active !== false;
        return {
            id: String(item.id || (gwKey + '_slot_' + (idx + 1) + '_' + Date.now())),
            number: String(item.number || '').trim(),
            type: item.type === 'cash_out' ? 'cash_out' : 'send_money',
            limit: item.limit !== undefined && item.limit !== null && String(item.limit).trim() !== '' ? String(item.limit).trim() : '',
            active: isActive, autoPaused: false, pauseReason: '',
            activatedAt: Number(item.activatedAt) || Date.now(),
            pausedAt: isActive ? 0 : (Number(item.pausedAt) || Date.now()),
            reportResetAt: Number(item.reportResetAt) || 0
        };
    });
    if (out.length === 0) {
        out.push(createSlotObj(gwKey, {
            id: gwKey + '_slot_1',
            number: (localStorage.getItem('app_' + gwKey) || fallbackDefNum || '').trim(),
            type: localStorage.getItem('app_' + gwKey + '_type') || 'send_money',
            limit: (localStorage.getItem('app_' + gwKey + '_limit') || '').trim(),
            active: true,
            activatedAt: Number(localStorage.getItem('app_' + gwKey + '_activated_at') || 0) || Date.now()
        }));
    }
    return out;
}

function loadGatewayPoolsFromStorage(forceRender = false) {
    if (!forceRender && (window._poolsDirty || window._isAutoSavingPools)) return;
    const panelBody = document.getElementById('ledger-gateway-panel-body');
    if (!forceRender && panelBody && document.activeElement && panelBody.contains(document.activeElement)) return;

    const smEl = document.getElementById('input-sendmoney-timer-min');
    const coEl = document.getElementById('input-cashout-timer-min');
    if (smEl && document.activeElement !== smEl) smEl.value = Math.min(60, Math.max(5, parseInt(localStorage.getItem('app_sendmoney_timer_min') || '20') || 20));
    if (coEl && document.activeElement !== coEl) coEl.value = Math.min(90, Math.max(5, parseInt(localStorage.getItem('app_cashout_timer_min') || '30') || 30));

    let parsed = null;
    try { const raw = localStorage.getItem('app_gateway_pools'); if (raw) parsed = JSON.parse(raw); } catch (e) {}

    const nextPools = {};
    GW_DEFS.forEach(gw => {
        const rawArr = parsed && typeof parsed === 'object' && Array.isArray(parsed[gw.key]) ? parsed[gw.key] : [];
        nextPools[gw.key] = normalizePoolArray(gw.key, rawArr, gw.defNum);
    });
    window.adminGatewayPools = nextPools;
    refreshGatewayLogoPreviews();
    renderAllGatewaySlotCards();
}

function ensureSlotStatsCache() {
    const ver = window.AdminStore.version;
    const todayIso = toBdDateIso(Date.now());
    if (window._slotStatsCache && window._slotStatsCache._ver === ver && window._slotStatsCache._date === todayIso) {
        return window._slotStatsCache;
    }

    const statsByKey = {};
    const reportsByKey = {};
    const loans = window.AdminStore.realLoans;
    const reports = window.AdminStore.gwReports;

    for (let i = 0; i < loans.length; i++) {
        const l = loans[i];
        if (!l || l.status === 'বাতিল' || toBdDateIso(l.id) !== todayIso) continue;
        const itemGw = normalizeLedgerGateway(l.matchedGateway || l.paymentMethod || l.savingsMethod || 'bKash');
        const r1 = normalizeGatewayPhoneDigits(l.receiverPhone || '').slice(0, 11);
        const r2 = normalizeGatewayPhoneDigits(l.receiverPhone2 || '').slice(0, 11);
        const hasDual = !!(l.secondTrx || (l.paidAmount2 && parseAdminAmount(l.paidAmount2) > 0));
        const amt1 = hasDual ? (parseAdminAmount(l.paidAmount1) || getPaidAmountForReceipt(l)) : getPaidAmountForReceipt(l);
        const amt2 = hasDual ? parseAdminAmount(l.paidAmount2 || 0) : 0;
        const isApproved = l.status === 'এপ্রুভড';

        if (r1.length >= 11 && amt1 > 0) {
            const k1 = itemGw + '__' + r1;
            if (!statsByKey[k1]) statsByKey[k1] = { approved: 0, pending: 0, total: 0, txCount: 0 };
            statsByKey[k1].txCount++;
            if (isApproved) statsByKey[k1].approved += amt1; else statsByKey[k1].pending += amt1;
            statsByKey[k1].total += amt1;
        }
        if (amt2 > 0 && r2.length >= 11) {
            const k2 = itemGw + '__' + r2;
            if (!statsByKey[k2]) statsByKey[k2] = { approved: 0, pending: 0, total: 0, txCount: 0 };
            statsByKey[k2].txCount++;
            if (isApproved) statsByKey[k2].approved += amt2; else statsByKey[k2].pending += amt2;
            statsByKey[k2].total += amt2;
        }
    }

    for (let i = 0; i < reports.length; i++) {
        const r = reports[i];
        if (!r) continue;
        const rGw = normalizeLedgerGateway(r.matchedGateway || r.paymentMethod || '') || 'ALL';
        const rNum = normalizeGatewayPhoneDigits(r.receiverPhone || '').slice(0, 11);
        if (rNum.length < 11) continue;
        const k = rGw + '__' + rNum;
        if (!reportsByKey[k]) reportsByKey[k] = [];
        reportsByKey[k].push(Number(r.serverTimestamp || r.id || 0));
    }

    window._slotStatsCache = { _ver: ver, _date: todayIso, statsByKey, reportsByKey };
    return window._slotStatsCache;
}

function countReportsForSlot(gwProper, slotObj) {
    if (!slotObj) return 0;
    const normNum = normalizeGatewayPhoneDigits(slotObj.number).slice(0, 11);
    if (normNum.length < 11) return 0;
    const cache = ensureSlotStatsCache();
    const list1 = cache.reportsByKey[(gwProper || 'ALL') + '__' + normNum] || [];
    const list2 = gwProper ? (cache.reportsByKey['ALL__' + normNum] || []) : [];
    const resetAt = Number(slotObj.reportResetAt) || 0;
    let count = 0;
    for (let i = 0; i < list1.length; i++) if (list1[i] > resetAt) count++;
    for (let i = 0; i < list2.length; i++) if (list2[i] > resetAt) count++;
    return count;
}

function computeSlotTodayBreakdown(gwProper, slotNumber) {
    const normNum = normalizeGatewayPhoneDigits(slotNumber).slice(0, 11);
    if (normNum.length < 11) return { approved: 0, pending: 0, total: 0, txCount: 0 };
    const entry = ensureSlotStatsCache().statsByKey[(gwProper || 'bKash') + '__' + normNum];
    if (!entry) return { approved: 0, pending: 0, total: 0, txCount: 0 };
    return { approved: Math.round(entry.approved * 100) / 100, pending: Math.round(entry.pending * 100) / 100, total: Math.round(entry.total * 100) / 100, txCount: entry.txCount };
}

function renderAllGatewaySlotCards() {
    GW_DEFS.forEach(gw => renderGatewaySlotCards(gw.key));
    updateGatewayStatsAndWarnings();
}

function renderGatewaySlotCards(gwKey) {
    const container = document.getElementById('slots-container-' + gwKey);
    if (!container) return;
    const gwDef = GW_DEFS.find(g => g.key === gwKey);
    const slots = (window.adminGatewayPools && window.adminGatewayPools[gwKey]) || [];
    let html = '';

    slots.forEach((slot, idx) => {
        const isOn = !!slot.active;
        const stats = computeSlotTodayBreakdown(gwDef ? gwDef.proper : '', slot.number);
        const limVal = parseAdminAmount(slot.limit || 0);
        const isLimitFull = isOn && limVal > 0 && stats.total >= limVal;
        const repCount = countReportsForSlot(gwDef ? gwDef.proper : '', slot);
        const elapsedMs = isOn ? Math.max(0, Date.now() - (Number(slot.activatedAt) || Date.now())) : 0;
        const limDisplay = limVal > 0 ? ` / ৳ ${limVal.toLocaleString('bn-BD')}` : '';

        html += `
            <div id="agw-card-${gwKey}-${idx}" class="agw-slot-card ${isOn ? '' : 'is-off'} ${isLimitFull ? 'is-limit-full' : ''}">
                <div class="agw-slot-top">
                    <div class="agw-slot-title-wrap">
                        <span class="agw-slot-label">গেটওয়ে #${toBnNum(idx + 1)}</span>
                        <span class="agw-status-pill ${isOn ? 'on' : 'off'}">${isOn ? '● চালু' : 'বন্ধ'}</span>
                        <span id="agw-limit-badge-${gwKey}-${idx}" class="agw-limit-pill ${isLimitFull ? '' : 'hidden'}">লিমিট পূর্ণ</span>
                    </div>
                    <div class="agw-slot-actions">
                        <label class="agw-toggle"><input type="checkbox" ${isOn ? 'checked' : ''} onchange="toggleGatewaySlotActive('${gwKey}', ${idx}, this)"><span class="agw-toggle-slider"></span></label>
                        ${slots.length > 1 ? `<button type="button" onclick="removeGatewaySlot('${gwKey}', ${idx})" class="agw-del-btn" title="বাদ দিন"><i class="bx bx-trash"></i></button>` : ''}
                    </div>
                </div>
                <input type="tel" value="${sanitizeInput(slot.number || '')}" oninput="updateGatewaySlotField('${gwKey}', ${idx}, 'number', this.value)" placeholder="মোবাইল নম্বর (017XXXXXXXX)" class="agw-input font-mono">
                <div class="grid grid-cols-2 gap-2">
                    <select onchange="updateGatewaySlotField('${gwKey}', ${idx}, 'type', this.value)" class="agw-input text-amber-300">
                        <option value="send_money" ${slot.type === 'send_money' ? 'selected' : ''}>Personal — সেন্ড মানি</option>
                        <option value="cash_out" ${slot.type === 'cash_out' ? 'selected' : ''}>Agent — ক্যাশ আউট</option>
                    </select>
                    <input type="number" value="${sanitizeInput(String(slot.limit || ''))}" oninput="updateGatewaySlotField('${gwKey}', ${idx}, 'limit', this.value)" placeholder="লিমিট ৳ (ঐচ্ছিক)" class="agw-input text-cyan-300">
                </div>
                <div id="agw-stats-${gwKey}-${idx}" class="agw-stats-line ${isLimitFull ? 'is-limit-full' : ''}">
                    <span id="agw-stats-txt-${gwKey}-${idx}">আজ: ৳ ${stats.total.toLocaleString('bn-BD')}${limDisplay} (এপ্রুভ: ৳ ${stats.approved.toLocaleString('bn-BD')} | পেন্ডিং: ৳ ${stats.pending.toLocaleString('bn-BD')})</span>
                    <span id="agw-timer-${gwKey}-${idx}" class="agw-slot-timer">${isOn ? ('চালু সময়: ' + formatElapsedDhms(elapsedMs)) : 'বর্তমানে বন্ধ আছে'}</span>
                </div>
                <div id="agw-report-${gwKey}-${idx}" class="agw-report-notice ${repCount > 0 ? '' : 'hidden'}">
                    <span>⚠️ ${toBnNum(repCount)} জন ইউজার রিপোর্ট করেছে — নাম্বার চালু আছে</span>
                    <button type="button" onclick="clearSlotReports('${gwKey}', ${idx})" class="agw-clear-rep-btn">ক্লিয়ার</button>
                </div>
            </div>`;
    });
    container.innerHTML = html;
}

// Lightweight 1-second tick: ONLY updates timer text! Zero DB/stats recomputation!
function tickGatewayClocksOnly() {
    if (window.activeAdminTab !== 'number-ledger') return;
    const now = Date.now();
    GW_DEFS.forEach(gw => {
        const slots = (window.adminGatewayPools && window.adminGatewayPools[gw.key]) || [];
        for (let idx = 0; idx < slots.length; idx++) {
            const slot = slots[idx];
            if (!slot || !slot.active) continue;
            const el = document.getElementById(`agw-timer-${gw.key}-${idx}`);
            if (el) el.innerText = 'চালু সময়: ' + formatElapsedDhms(Math.max(0, now - (Number(slot.activatedAt) || now)));
        }
    });
}

function updateGatewayStatsAndWarnings() {
    const globalWarnings = [];
    GW_DEFS.forEach(gw => {
        const slots = (window.adminGatewayPools && window.adminGatewayPools[gw.key]) || [];
        let activeCount = 0;
        const gwWarnLines = [];

        slots.forEach((slot, idx) => {
            const isOn = !!slot.active;
            if (isOn) activeCount++;
            const stats = computeSlotTodayBreakdown(gw.proper, slot.number);
            const limVal = parseAdminAmount(slot.limit || 0);
            const isLimitFull = isOn && limVal > 0 && stats.total >= limVal;
            const repCount = countReportsForSlot(gw.proper, slot);

            document.getElementById(`agw-card-${gw.key}-${idx}`)?.classList.toggle('is-limit-full', isLimitFull);
            document.getElementById(`agw-limit-badge-${gw.key}-${idx}`)?.classList.toggle('hidden', !isLimitFull);
            document.getElementById(`agw-stats-${gw.key}-${idx}`)?.classList.toggle('is-limit-full', isLimitFull);

            const statsTxt = document.getElementById(`agw-stats-txt-${gw.key}-${idx}`);
            if (statsTxt) {
                const limDisplay = limVal > 0 ? ` / ৳ ${limVal.toLocaleString('bn-BD')}` : '';
                statsTxt.innerText = `আজ: ৳ ${stats.total.toLocaleString('bn-BD')}${limDisplay} (এপ্রুভ: ৳ ${stats.approved.toLocaleString('bn-BD')} | পেন্ডিং: ৳ ${stats.pending.toLocaleString('bn-BD')})`;
            }
            const repBox = document.getElementById(`agw-report-${gw.key}-${idx}`);
            if (repBox) {
                repBox.classList.toggle('hidden', repCount <= 0);
                if (repCount > 0) {
                    const sp = repBox.querySelector('span');
                    if (sp) sp.innerText = `⚠️ ${toBnNum(repCount)} জন ইউজার রিপোর্ট করেছে — নাম্বার চালু আছে`;
                }
            }
            if (isLimitFull) { gwWarnLines.push(`গেটওয়ে #${toBnNum(idx + 1)} (${slot.number}) — লিমিট পূর্ণ`); globalWarnings.push(`${gw.label} #${toBnNum(idx + 1)} লিমিট পূর্ণ`); }
            if (repCount > 0) { gwWarnLines.push(`গেটওয়ে #${toBnNum(idx + 1)} — ${toBnNum(repCount)} রিপোর্ট`); globalWarnings.push(`${gw.label} #${toBnNum(idx + 1)} (${toBnNum(repCount)} রিপোর্ট)`); }
        });

        const badge = document.getElementById('count-badge-' + gw.key);
        if (badge) badge.innerText = `সক্রিয়: ${toBnNum(activeCount)} / মোট ${toBnNum(slots.length)} টি`;
        if (slots.length > 0 && activeCount === 0) { gwWarnLines.push('সব নাম্বার বন্ধ!'); globalWarnings.push(`${gw.label} সব বন্ধ`); }

        const warnBox = document.getElementById('warning-box-' + gw.key);
        const gwCard = document.getElementById('card-gw-' + gw.key);
        if (warnBox) {
            if (gwWarnLines.length > 0) {
                warnBox.innerHTML = `<i class="bx bxs-error-circle text-base text-red-400 shrink-0"></i><span>${gwWarnLines.join(' | ')}</span>`;
                warnBox.classList.remove('hidden');
                if (gwCard) gwCard.className = 'space-y-2.5 p-3.5 rounded-xl bg-red-950/20 border-2 border-red-500/80 transition-all';
            } else {
                warnBox.classList.add('hidden');
                if (gwCard) gwCard.className = `space-y-2.5 p-3.5 rounded-xl bg-slate-900/60 border ${gw.baseBorder} transition-all`;
            }
        }
    });

    const gBanner = document.getElementById('global-number-warning-banner');
    const gText = document.getElementById('global-warning-text');
    if (gBanner && gText) {
        if (globalWarnings.length > 0) { gText.innerText = globalWarnings.join('  |  '); gBanner.classList.remove('hidden'); updateSoundToggleBtnUI(); }
        else gBanner.classList.add('hidden');
    }
}

function startLedgerTimerIfActive() {
    window.pauseLedgerTimer();
    if (window.activeAdminTab === 'number-ledger') {
        _ledgerTimerInterval = setInterval(tickGatewayClocksOnly, 1000);
    }
}

window.pauseLedgerTimer = function () {
    if (_ledgerTimerInterval) { clearInterval(_ledgerTimerInterval); _ledgerTimerInterval = null; }
};

function isTimerAlertSoundOn() { try { return localStorage.getItem('admin_timer_sound_on') !== 'false'; } catch (e) { return true; } }
function toggleTimerAlertSound() { try { localStorage.setItem('admin_timer_sound_on', isTimerAlertSoundOn() ? 'false' : 'true'); } catch (e) {} updateSoundToggleBtnUI(); }
function updateSoundToggleBtnUI() {
    const btn = document.getElementById('btn-toggle-timer-sound');
    if (!btn) return;
    const on = isTimerAlertSoundOn();
    btn.innerHTML = on ? '<i class="bx bx-volume-full text-sm"></i> সাউন্ড চালু' : '<i class="bx bx-volume-mute text-sm"></i> সাউন্ড বন্ধ';
}

function updateGatewaySlotField(gwKey, idx, field, value) {
    if (window.adminGatewayPools[gwKey] && window.adminGatewayPools[gwKey][idx]) {
        window.adminGatewayPools[gwKey][idx][field] = value;
        markGatewayPoolsDirty();
    }
}

function addGatewaySlot(gwKey) {
    if (!window.adminGatewayPools[gwKey]) window.adminGatewayPools[gwKey] = [];
    window.adminGatewayPools[gwKey].push(createSlotObj(gwKey, { number: '', type: 'send_money', limit: '', active: true, activatedAt: Date.now() }));
    markGatewayPoolsDirty();
    renderGatewaySlotCards(gwKey);
    updateGatewayStatsAndWarnings();
}

function removeGatewaySlot(gwKey, idx) {
    const slots = window.adminGatewayPools[gwKey];
    if (!slots || slots.length <= 1) return openCustomAlert('সতর্কতা', 'প্রতিটি মাধ্যমে অন্তত ১টি স্লট থাকতে হবে।', 'info');
    const target = slots[idx];
    if (!target) return;
    const doRemove = async () => {
        const realIdx = slots.findIndex(s => s && s.id === target.id);
        if (realIdx === -1 || slots.length <= 1) return;
        slots.splice(realIdx, 1);
        markGatewayPoolsDirty();
        renderGatewaySlotCards(gwKey);
        updateGatewayStatsAndWarnings();
        const hasBad = GW_DEFS.some(g => (window.adminGatewayPools[g.key] || []).some(s => normalizeGatewayPhoneDigits(s.number).length < 11));
        if (!hasBad) await savePaymentGateway(true);
    };
    if (normalizeGatewayPhoneDigits(target.number).length < 11) doRemove();
    else promptSecurityPin('গেটওয়ে বাদ দিন', `গেটওয়ে #${toBnNum(idx + 1)} (${target.number}) বাদ দিতে চান?`, doRemove);
}

async function toggleGatewaySlotActive(gwKey, idx, chkEl) {
    const slot = window.adminGatewayPools[gwKey]?.[idx];
    if (!slot) return;
    const nextState = !!chkEl.checked;
    if (nextState && normalizeGatewayPhoneDigits(slot.number).length < 11) {
        chkEl.checked = false;
        return openCustomAlert('অসম্পূর্ণ নাম্বার!', 'চালু করার আগে ১১ ডিজিটের সঠিক নাম্বার লিখুন।', 'error');
    }
    slot.active = nextState;
    slot.autoPaused = false;
    slot.pauseReason = '';
    if (nextState) { slot.activatedAt = Date.now(); slot.pausedAt = 0; }
    else slot.pausedAt = Date.now();
    renderGatewaySlotCards(gwKey);
    updateGatewayStatsAndWarnings();
    await savePaymentGateway(true);
}

async function clearSlotReports(gwKey, idx) {
    const slot = window.adminGatewayPools[gwKey]?.[idx];
    if (!slot) return;
    slot.reportResetAt = Date.now();
    renderGatewaySlotCards(gwKey);
    updateGatewayStatsAndWarnings();
    await savePaymentGateway(true);
}

async function savePaymentGateway(isSilentAutoSave = false) {
    if (window._isAutoSavingPools) return;
    const smEl = document.getElementById('input-sendmoney-timer-min');
    const coEl = document.getElementById('input-cashout-timer-min');
    const sendMoneyMin = Math.min(60, Math.max(5, parseInt(smEl?.value || '20') || 20));
    const cashOutMin = Math.min(90, Math.max(5, parseInt(coEl?.value || '30') || 30));

    for (let g = 0; g < GW_DEFS.length; g++) {
        const gw = GW_DEFS[g];
        const slots = window.adminGatewayPools[gw.key] || [];
        for (let i = 0; i < slots.length; i++) {
            const cleanDigits = normalizeGatewayPhoneDigits(slots[i].number);
            if (cleanDigits.length < 11) {
                return openCustomAlert('অসম্পূর্ণ নাম্বার!', `${gw.label}-এর গেটওয়ে #${toBnNum(i + 1)}-এ সঠিক ১১ ডিজিটের নাম্বার দিন।`, 'error');
            }
            slots[i].number = cleanDigits;
            slots[i].autoPaused = false;
            slots[i].pauseReason = '';
            slots[i].limit = String(slots[i].limit || '').trim() !== '' ? String(parseAdminAmount(slots[i].limit) || '') : '';
        }
    }

    const now = Date.now();
    const TWELVE_HRS_MS = 12 * 60 * 60 * 1000;
    const registry = [...getParsedRegistry()];
    const updates = {
        app_gateway_pools: JSON.stringify(window.adminGatewayPools),
        app_sendmoney_timer_min: String(sendMoneyMin),
        app_cashout_timer_min: String(cashOutMin)
    };

    GW_DEFS.forEach(gw => {
        const slots = window.adminGatewayPools[gw.key] || [];
        const activeSlots = slots.filter(s => s && s.active && normalizeGatewayPhoneDigits(s.number).length >= 11);
        const primary = activeSlots[0] || slots[0] || null;
        const oldPrimary = (localStorage.getItem('app_' + gw.key) || '').trim();

        updates['app_' + gw.key] = primary ? primary.number : '';
        updates['app_' + gw.key + '_type'] = primary ? primary.type : 'send_money';
        updates['app_' + gw.key + '_limit'] = primary ? String(primary.limit || '') : '';
        updates['app_' + gw.key + '_activated_at'] = primary ? String(Number(primary.activatedAt) || now) : String(now);

        let hist = [];
        try { hist = JSON.parse(localStorage.getItem('app_' + gw.key + '_history') || '[]'); if (!Array.isArray(hist)) hist = []; } catch (e) {}
        const activeNormSet = new Set(activeSlots.map(s => normalizeGatewayPhoneDigits(s.number)));
        hist = hist.filter(h => h && !activeNormSet.has(normalizeGatewayPhoneDigits(h.number)));

        slots.forEach(s => {
            const norm = normalizeGatewayPhoneDigits(s.number);
            if (s.active) {
                const ex = registry.find(r => r && r.gateway === gw.proper && !r.removedAt && isMatchingPhoneDigits(normalizeGatewayPhoneDigits(r.number), norm));
                if (ex) ex.type = s.type;
                else registry.unshift({ number: s.number, gateway: gw.proper, type: s.type, activatedAt: Number(s.activatedAt) || now, removedAt: null, graceDisabled: false });
            } else {
                hist.unshift({ number: s.number, type: s.type, activatedAt: Number(s.activatedAt) || now, replacedAt: Number(s.pausedAt) || now, graceDisabled: false });
            }
        });
        registry.forEach(r => {
            if (r && r.gateway === gw.proper && !r.removedAt && !activeNormSet.has(normalizeGatewayPhoneDigits(r.number))) {
                r.removedAt = now;
                hist.unshift({ number: r.number, type: r.type || 'send_money', activatedAt: Number(r.activatedAt) || now, replacedAt: now, graceDisabled: false });
            }
        });
        if (oldPrimary && !activeNormSet.has(normalizeGatewayPhoneDigits(oldPrimary))) {
            hist.unshift({ number: oldPrimary, type: localStorage.getItem('app_' + gw.key + '_type') || 'send_money', activatedAt: now, replacedAt: now, graceDisabled: false });
        }
        const seenH = new Set();
        hist = hist.filter(h => {
            if (!h || h.graceDisabled || !h.replacedAt || (now - Number(h.replacedAt) > TWELVE_HRS_MS)) return false;
            const dn = normalizeGatewayPhoneDigits(h.number);
            if (!dn || seenH.has(dn)) return false;
            seenH.add(dn); return true;
        });
        updates['app_' + gw.key + '_history'] = JSON.stringify(hist);
    });
    updates['app_number_registry'] = JSON.stringify(registry);

    window._isAutoSavingPools = true;
    const saveBtn = document.getElementById('btn-save-gateway-pools');
    if (saveBtn && !isSilentAutoSave) { saveBtn.disabled = true; saveBtn.innerHTML = '<i class="bx bx-loader-alt bx-spin"></i> সেভ হচ্ছে...'; }

    try {
        await window.firebaseDb.ref('settings').update(updates);
        Object.keys(updates).forEach(k => {
            localStorage.setItem(k, updates[k]);
            window.AdminStore.settingsMap[k] = updates[k];
        });
        _cachedRegistryArr = registry;
        window._poolsDirty = false;
        resetSaveGatewayBtnUI();
        renderAllGatewaySlotCards();
        renderGatewayHistoryList();
        renderNumberLedger();
        if (!isSilentAutoSave) openCustomAlert('সফল!', 'সব গেটওয়ে নাম্বার, টাইমার ও লিমিট সেভ হয়েছে!', 'success');
    } catch (err) {
        openCustomAlert('সেভ ব্যর্থ!', 'ফায়ারবেস এরর: ' + ((err && err.message) || 'Unknown Error'), 'error');
    } finally {
        window._isAutoSavingPools = false;
        if (saveBtn && !window._poolsDirty) resetSaveGatewayBtnUI();
        else if (saveBtn) saveBtn.disabled = false;
    }
}

// ====================================================================
// SERVER NUMBER ARCHIVE HISTORY
// ====================================================================
function onGatewayHistoryFilterChange() { window._gatewayHistoryPage = 1; renderGatewayHistoryList(); }
function goGatewayHistoryPage(p) { window._gatewayHistoryPage = Math.max(1, Number(p) || 1); renderGatewayHistoryList(); }

function buildUnifiedGatewayArchiveItems() {
    const now = Date.now();
    const gwMeta = {
        bkash: { proper: 'bKash', label: 'bKash (বিকাশ)', color: 'text-pink-400 border-pink-500/30 bg-pink-500/10' },
        nagad: { proper: 'Nagad', label: 'Nagad (নগদ)', color: 'text-orange-400 border-orange-500/30 bg-orange-500/10' },
        rocket: { proper: 'Rocket', label: 'Rocket (রকেট)', color: 'text-purple-400 border-purple-500/20 bg-purple-500/10' }
    };
    const grouped = new Map();
    const ensureEntry = (rawNum, gwProper, accType) => {
        const display = String(rawNum || '').trim();
        const norm = normalizeGatewayPhoneDigits(display);
        if (!norm || norm.length < 11) return null;
        const mapKey = norm + '__' + gwProper;
        if (!grouped.has(mapKey)) {
            const meta = gwMeta[gwProper.toLowerCase()] || gwMeta.bkash;
            grouped.set(mapKey, { mapKey, gwKey: gwProper.toLowerCase(), gateway: gwProper, gwLabel: meta.label, gwColor: meta.color, displayNumber: display, normNumber: norm, accType: accType || 'send_money', isActiveNow: false, latestRemovedAt: 0, latestUsedAt: 0, graceActiveUntil: 0, graceDisabled: false, sessions: [], txCount: 0, txTotal: 0 });
        }
        return grouped.get(mapKey);
    };
    const addSes = (entry, actAt, remAt, accType, graceDis) => {
        if (!entry) return;
        const act = Number(actAt) || 0, rem = remAt ? Number(remAt) : 0;
        const dup = entry.sessions.some(s => Math.abs((s.activatedAt || 0) - act) < 5000 && Math.abs((s.removedAt || 0) - rem) < 5000);
        if (!dup && (act > 0 || rem > 0)) entry.sessions.push({ activatedAt: act, removedAt: rem, type: accType || entry.accType, graceDisabled: !!graceDis });
        if (Math.max(act, rem) > entry.latestUsedAt) entry.latestUsedAt = Math.max(act, rem);
        if (rem > entry.latestRemovedAt) { entry.latestRemovedAt = rem; entry.graceDisabled = !!graceDis; }
        if (rem && !graceDis && (now - rem <= GATEWAY_GRACE_MS)) entry.graceActiveUntil = Math.max(entry.graceActiveUntil, rem + GATEWAY_GRACE_MS);
    };

    getParsedRegistry().forEach(r => { if (r && r.number) addSes(ensureEntry(r.number, normalizeLedgerGateway(r.gateway || 'bKash'), r.type), r.activatedAt, r.removedAt, r.type, r.graceDisabled); });

    Object.keys(gwMeta).forEach(gwKey => {
        const meta = gwMeta[gwKey];
        ((window.adminGatewayPools && window.adminGatewayPools[gwKey]) || []).forEach(slot => {
            if (!slot || !slot.number) return;
            const entry = ensureEntry(slot.number, meta.proper, slot.type);
            if (!entry) return;
            if (slot.active) { entry.isActiveNow = true; entry.displayNumber = slot.number; entry.latestUsedAt = Math.max(entry.latestUsedAt, Number(slot.activatedAt) || now); }
            else addSes(entry, slot.activatedAt, slot.pausedAt || now, slot.type, false);
        });
        try {
            const hist = JSON.parse(localStorage.getItem('app_' + gwKey + '_history') || '[]');
            if (Array.isArray(hist)) hist.forEach(h => { if (h && h.number) addSes(ensureEntry(h.number, meta.proper, h.type), h.activatedAt || h.replacedAt, h.replacedAt, h.type, h.graceDisabled); });
        } catch (e) {}
    });

    const loans = window.AdminStore.realLoans;
    for (let i = 0; i < loans.length; i++) {
        const l = loans[i];
        const gwProper = normalizeLedgerGateway(l.matchedGateway || l.paymentMethod || l.savingsMethod || 'bKash');
        const hasDual = !!(l.secondTrx || (l.paidAmount2 && parseAdminAmount(l.paidAmount2) > 0));
        const amt1 = hasDual ? (parseAdminAmount(l.paidAmount1) || getPaidAmountForReceipt(l)) : getPaidAmountForReceipt(l);
        if (l.receiverPhone && normalizeGatewayPhoneDigits(l.receiverPhone).length >= 11) {
            const e1 = ensureEntry(l.receiverPhone, gwProper, 'send_money');
            if (e1) { if (l.status !== 'বাতিল') { e1.txCount++; e1.txTotal += amt1; } e1.latestUsedAt = Math.max(e1.latestUsedAt, Number(l.id) || 0); }
        }
        if (l.receiverPhone2 && normalizeGatewayPhoneDigits(l.receiverPhone2).length >= 11) {
            const e2 = ensureEntry(l.receiverPhone2, gwProper, 'send_money');
            if (e2) { if (l.status !== 'বাতিল') { e2.txCount++; e2.txTotal += parseAdminAmount(l.paidAmount2 || 0); } e2.latestUsedAt = Math.max(e2.latestUsedAt, Number(l.id) || 0); }
        }
    }

    return Array.from(grouped.values()).map(it => {
        it.isGraceActive = !it.isActiveNow && !it.graceDisabled && it.graceActiveUntil > now;
        it.inCycle12h = it.isActiveNow || (it.latestUsedAt > 0 && (now - it.latestUsedAt <= GATEWAY_CYCLE_12H_MS));
        return it;
    }).sort((a, b) => (a.inCycle12h !== b.inCycle12h ? (a.inCycle12h ? -1 : 1) : (a.isActiveNow !== b.isActiveNow ? (a.isActiveNow ? -1 : 1) : (b.latestUsedAt || 0) - (a.latestUsedAt || 0))));
}

function matchesGatewayArchiveSearch(item, rawQuery) {
    const q = String(rawQuery || '').trim();
    if (!q) return true;
    const masked = q.match(/^(?:\+?88)?(01\d{1,3})[\*•●?#xX\.\-\s]+(\d{2,5})$/);
    if (masked) return item.normNumber.startsWith(masked[1]) && item.normNumber.endsWith(masked[2]);
    const qDigits = normalizeGatewayPhoneDigits(q);
    if (qDigits.length >= 2 && item.normNumber.includes(qDigits)) return true;
    return `${item.displayNumber} ${item.gateway} ${item.gwLabel}`.toLowerCase().includes(q.toLowerCase());
}

function renderGatewayHistoryList() {
    const container = document.getElementById('admin-gateway-history-list');
    if (!container) return;
    const query = (document.getElementById('gateway-history-search')?.value || '').trim();
    const gwFilter = document.getElementById('gateway-history-gw-filter')?.value || 'all';
    const cycleFilter = document.getElementById('gateway-history-cycle-filter')?.value || 'all';
    const bannerEl = document.getElementById('gateway-history-search-banner');
    const now = Date.now();

    const allItems = buildUnifiedGatewayArchiveItems();
    updateStatIfChanged('history-total-badge', `মোট ${toBnNum(allItems.length)} টি নম্বর`);

    const filtered = allItems.filter(it => {
        if (gwFilter !== 'all' && it.gateway !== gwFilter) return false;
        if (cycleFilter === 'cycle12h' && !it.inCycle12h) return false;
        if (cycleFilter === 'grace6h' && !it.isGraceActive) return false;
        if (cycleFilter === 'active' && !it.isActiveNow) return false;
        return matchesGatewayArchiveSearch(it, query);
    });

    if (bannerEl) {
        if (query.length >= 3) {
            bannerEl.classList.remove('hidden');
            bannerEl.className = filtered.length > 0
                ? 'rounded-xl p-3 text-xs font-bold bg-emerald-500/10 border border-emerald-500/40 text-emerald-200 flex items-center gap-2'
                : 'rounded-xl p-3 text-xs font-bold bg-red-600/20 border border-red-500 text-red-200 flex items-center gap-2';
            bannerEl.innerHTML = filtered.length > 0
                ? `<i class="bx bxs-check-circle text-lg text-emerald-400"></i><span>✓ পাওয়া গেছে! "${sanitizeInput(query)}" মিল রেখে ${toBnNum(filtered.length)}টি নম্বর রয়েছে।</span>`
                : `<i class="bx bxs-x-circle text-lg text-red-400"></i><span>✕ পাওয়া যায়নি! "${sanitizeInput(query)}" নম্বরটি সার্ভারে কখনো ব্যবহার হয়নি।</span>`;
        } else bannerEl.classList.add('hidden');
    }

    const totalPages = Math.max(1, Math.ceil(filtered.length / GATEWAY_HISTORY_PER_PAGE));
    if (window._gatewayHistoryPage > totalPages) window._gatewayHistoryPage = totalPages;
    const startIdx = (window._gatewayHistoryPage - 1) * GATEWAY_HISTORY_PER_PAGE;
    const pageItems = filtered.slice(startIdx, startIdx + GATEWAY_HISTORY_PER_PAGE);

    if (pageItems.length === 0) {
        container.innerHTML = '<div class="col-span-full text-xs text-slate-400 text-center py-6 bg-slate-900 rounded-xl border border-slate-800">কোনো নম্বর পাওয়া যায়নি।</div>';
        document.getElementById('admin-gateway-history-pagination').innerHTML = '';
        return;
    }

    container.innerHTML = pageItems.map((it, idx) => {
        const badge = it.isActiveNow ? '<span class="text-[10px] font-black bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 px-2.5 py-0.5 rounded-full">● বর্তমানে চালু</span>'
            : (it.isGraceActive ? `<span class="text-[10px] font-black bg-amber-500/15 text-amber-300 border border-amber-500/40 px-2.5 py-0.5 rounded-full">⏳ ৬ ঘ. গ্রেস</span>`
            : '<span class="text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-600 px-2.5 py-0.5 rounded-full">আর্কাইভ</span>');
        const safeNumArg = sanitizeInput(it.displayNumber.replace(/['"\\]/g, ''));
        const stopGrace = it.isGraceActive ? `<button type="button" onclick="deleteGatewayHistoryItem('${it.gwKey}', '${safeNumArg}')" class="bg-red-500/15 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 px-2.5 py-1.5 rounded-lg text-[10px] font-bold">গ্রেস বন্ধ</button>` : '';
        return `
            <div class="bg-slate-950 border ${it.isActiveNow ? 'border-emerald-500/40' : 'border-slate-700'} rounded-2xl p-4 flex flex-col gap-2.5 shadow-sm">
                <div class="flex items-start justify-between gap-2">
                    <div class="space-y-1.5 min-w-0">
                        <div class="flex items-center gap-2 flex-wrap"><span class="text-[11px] font-mono text-slate-400">#${toBnNum(startIdx + idx + 1)}</span><span class="text-[10px] font-bold px-2 py-0.5 rounded border ${it.gwColor}">${it.gwLabel}</span>${badge}</div>
                        <div class="flex items-center gap-2"><span class="text-lg font-mono font-black text-white select-all">${sanitizeInput(it.displayNumber)}</span><button type="button" data-copy="${sanitizeInput(it.displayNumber)}" onclick="copyFromDataAttr(this)" class="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 px-2 py-0.5 rounded text-[10px] font-bold"><i class="bx bx-copy"></i></button></div>
                    </div>${stopGrace}
                </div>
                <div class="bg-slate-900 border border-slate-800 rounded-xl p-2 text-[10px] font-bold text-emerald-300">মোট রিসিভড: ${toBnNum(it.txCount)} টি (৳ ${Math.round(it.txTotal).toLocaleString('bn-BD')})</div>
            </div>`;
    }).join('');

    const pagEl = document.getElementById('admin-gateway-history-pagination');
    if (pagEl) {
        pagEl.innerHTML = totalPages <= 1 ? `<span class="text-xs font-bold text-slate-400">মোট ${toBnNum(filtered.length)}টি নম্বর</span>`
            : `<span class="text-xs font-bold text-slate-300">পেজ ${toBnNum(window._gatewayHistoryPage)} / ${toBnNum(totalPages)}</span>
               <div class="flex gap-1.5">
                   <button type="button" onclick="goGatewayHistoryPage(${window._gatewayHistoryPage - 1})" ${window._gatewayHistoryPage === 1 ? 'disabled class="px-3 py-1 bg-slate-800 text-slate-500 rounded text-xs"' : 'class="px-3 py-1 bg-slate-800 hover:bg-primary-600 text-white rounded text-xs"'}>&laquo; আগের</button>
                   <button type="button" onclick="goGatewayHistoryPage(${window._gatewayHistoryPage + 1})" ${window._gatewayHistoryPage === totalPages ? 'disabled class="px-3 py-1 bg-slate-800 text-slate-500 rounded text-xs"' : 'class="px-3 py-1 bg-slate-800 hover:bg-primary-600 text-white rounded text-xs"'}>নেক্সট &raquo;</button>
               </div>`;
    }
}

async function deleteGatewayHistoryItem(gwKey, numberToRemove) {
    const targetNorm = normalizeGatewayPhoneDigits(numberToRemove);
    let list = [];
    try { list = JSON.parse(localStorage.getItem('app_' + gwKey + '_history') || '[]'); if (!Array.isArray(list)) list = []; } catch (e) {}
    list = list.filter(x => !(x && isMatchingPhoneDigits(normalizeGatewayPhoneDigits(x.number), targetNorm)));
    const reg = getParsedRegistry();
    const gwProper = gwKey === 'nagad' ? 'Nagad' : (gwKey === 'rocket' ? 'Rocket' : 'bKash');
    reg.forEach(r => { if (r && r.gateway === gwProper && isMatchingPhoneDigits(normalizeGatewayPhoneDigits(r.number), targetNorm) && r.removedAt) r.graceDisabled = true; });

    const upd = {}; upd['app_' + gwKey + '_history'] = JSON.stringify(list); upd['app_number_registry'] = JSON.stringify(reg);
    try {
        await window.firebaseDb.ref('settings').update(upd);
        Object.keys(upd).forEach(k => { localStorage.setItem(k, upd[k]); window.AdminStore.settingsMap[k] = upd[k]; });
        _cachedRegistryArr = reg;
        renderGatewayHistoryList();
        openCustomAlert('গ্রেস বন্ধ হয়েছে', '৬ ঘণ্টার অটো-ম্যাচিং বন্ধ করা হয়েছে।', 'info');
    } catch (e) { openCustomAlert('ব্যর্থ!', 'আপডেট করা যায়নি।', 'error'); }
}

// ====================================================================
// NUMBER-WISE DAILY LEDGER ENGINE
// ====================================================================
function onLedgerDateModeChange() {
    const mode = document.getElementById('ledger-date-mode')?.value || 'today';
    const todayIso = toBdDateIso(Date.now());
    document.getElementById('ledger-single-date-wrap')?.classList.toggle('hidden', mode !== 'custom');
    document.getElementById('ledger-range-wrap')?.classList.toggle('hidden', mode !== 'range');
    if (mode === 'custom' && !document.getElementById('ledger-single-date').value) document.getElementById('ledger-single-date').value = todayIso;
    if (mode === 'range') {
        if (!document.getElementById('ledger-start-date').value) document.getElementById('ledger-start-date').value = todayIso;
        if (!document.getElementById('ledger-end-date').value) document.getElementById('ledger-end-date').value = todayIso;
    }
    renderNumberLedger();
}

function buildNumberLedgerData() {
    const dateMode = document.getElementById('ledger-date-mode')?.value || 'today';
    const singleDate = document.getElementById('ledger-single-date')?.value || '';
    const startDate = document.getElementById('ledger-start-date')?.value || '';
    const endDate = document.getElementById('ledger-end-date')?.value || '';
    const gwFilter = document.getElementById('ledger-gateway-filter')?.value || 'all';
    const statusFilter = document.getElementById('ledger-status-filter')?.value || 'valid';
    const query = (document.getElementById('ledger-search-input')?.value || '').toLowerCase().trim();

    const todayIso = toBdDateIso(Date.now()), yesterdayIso = toBdDateIso(Date.now() - 86400000);
    let periodLabel = dateMode === 'today' ? `আজ (${todayIso})` : (dateMode === 'yesterday' ? `গতকাল (${yesterdayIso})` : (dateMode === 'custom' ? (singleDate || todayIso) : (dateMode === 'range' ? `${startDate || todayIso} থেকে ${endDate || todayIso}` : 'সব তারিখ')));

    const loans = window.AdminStore.realLoans;
    const activePoolSlots = { bKash: [], Nagad: [], Rocket: [] };
    GW_DEFS.forEach(gw => ((window.adminGatewayPools && window.adminGatewayPools[gw.key]) || []).forEach((s, idx) => {
        if (s && s.active && normalizeGatewayPhoneDigits(s.number).length >= 11) activePoolSlots[gw.proper].push({ norm: normalizeGatewayPhoneDigits(s.number), label: 'গেটওয়ে ' + toBnNum(idx + 1) });
    }));

    const legs = [];
    for (let i = 0; i < loans.length; i++) {
        const l = loans[i];
        if (statusFilter === 'valid' && l.status === 'বাতিল') continue;
        if (statusFilter === 'approved' && l.status !== 'এপ্রুভড') continue;
        if (statusFilter === 'pending' && l.status !== 'পেন্ডিং') continue;

        const itemIso = toBdDateIso(l.id);
        if (dateMode === 'today' && itemIso !== todayIso) continue;
        if (dateMode === 'yesterday' && itemIso !== yesterdayIso) continue;
        if (dateMode === 'custom' && singleDate && itemIso !== singleDate) continue;
        if (dateMode === 'range' && ((startDate && itemIso < startDate) || (endDate && itemIso > endDate))) continue;

        const gwProper = normalizeLedgerGateway(l.matchedGateway || l.paymentMethod || l.savingsMethod || 'bKash');
        const catLabel = l.type === 'CASHOUT' ? 'সঞ্চয় জমা' : (l.type === 'EMI' ? 'কিস্তি (EMI)' : 'ব্যাংক ফি');
        const catKey = l.type === 'CASHOUT' ? 'savings' : (l.type === 'EMI' ? 'emi' : 'jamanot');
        const expectedTotal = getPaidAmountForReceipt(l);
        const appIdStr = l.appId || ('#PF-' + String(l.id).slice(-5));
        const senderNum = l.senderPhone || l.savingsSenderPhone || l.phone || '-';
        const timeDisplay = l.submittedAt || new Date(Number(l.id) || Date.now()).toLocaleString('bn-BD');
        const hasDual = !!(l.secondTrx || (l.paidAmount2 && parseAdminAmount(l.paidAmount2) > 0));
        const amt1 = hasDual ? (parseAdminAmount(l.paidAmount1) || expectedTotal) : expectedTotal;
        const rec1 = (l.receiverPhone || '').trim() || 'অনির্ধারিত (পুরোনো)';

        if (amt1 > 0 || getReceiptImgUrl(l)) {
            legs.push({ loanId: l.id, isSecond: false, timestamp: Number(l.id) || 0, dateIso: itemIso, timeDisplay, receiverPhone: rec1, receiverNorm: normalizeGatewayPhoneDigits(rec1), receiverType: l.receiverType || '', gateway: gwProper, gatewayLabel: l.gatewayLabel || '', senderPhone: senderNum, userName: l.name || 'অজানা', userId: l.userId || '-', appId: appIdStr, category: catLabel, catKey, trx: l.rawTrx || l.trx || 'N/A', receivedAmount: amt1, isDualPart: hasDual ? '১ম অংশ' : '', status: l.status || 'পেন্ডিং' });
        }
        if (hasDual && parseAdminAmount(l.paidAmount2 || 0) > 0) {
            const rec2 = (l.receiverPhone2 || l.receiverPhone || '').trim() || 'অনির্ধারিত (পুরোনো)';
            legs.push({ loanId: l.id, isSecond: true, timestamp: (Number(l.id) || 0) + 1, dateIso: itemIso, timeDisplay, receiverPhone: rec2, receiverNorm: normalizeGatewayPhoneDigits(rec2), receiverType: l.receiverType2 || l.receiverType || '', gateway: gwProper, gatewayLabel: l.gatewayLabel || '', senderPhone: senderNum, userName: l.name || 'অজানা', userId: l.userId || '-', appId: appIdStr, category: catLabel, catKey, trx: l.secondTrx || 'N/A', receivedAmount: parseAdminAmount(l.paidAmount2 || 0), isDualPart: '২য় অংশ', status: l.status || 'পেন্ডিং' });
        }
    }

    const filteredLegs = legs.filter(leg => {
        if (gwFilter !== 'all' && leg.gateway !== gwFilter) return false;
        if (query && !`${leg.receiverPhone} ${leg.senderPhone} ${leg.userName} ${leg.userId} ${leg.appId} ${leg.trx} ${leg.gateway} ${leg.receivedAmount}`.toLowerCase().includes(query)) return false;
        return true;
    });

    const groupMap = new Map();
    let grandTotal = 0;
    const gwTotals = { bKash: 0, Nagad: 0, Rocket: 0 }, gwCounts = { bKash: 0, Nagad: 0, Rocket: 0 };
    const catTotals = { jamanot: 0, savings: 0, emi: 0 }, catCounts = { jamanot: 0, savings: 0, emi: 0 };

    filteredLegs.forEach(leg => {
        const key = (leg.receiverNorm || leg.receiverPhone) + '__' + leg.gateway;
        if (!groupMap.has(key)) {
            const activeMatch = activePoolSlots[leg.gateway]?.find(s => isMatchingPhoneDigits(s.norm, leg.receiverNorm));
            groupMap.set(key, { key, receiverPhone: leg.receiverPhone, receiverNorm: leg.receiverNorm, gateway: leg.gateway, gatewayLabel: activeMatch ? activeMatch.label : leg.gatewayLabel, receiverType: leg.receiverType, isActiveNow: !!activeMatch, totalReceived: 0, catBreakdown: { jamanot: 0, savings: 0, emi: 0 }, latestTs: 0, transactions: [] });
        }
        const grp = groupMap.get(key);
        grp.transactions.push(leg);
        grp.totalReceived = Math.round((grp.totalReceived + leg.receivedAmount) * 100) / 100;
        grp.catBreakdown[leg.catKey] += leg.receivedAmount;
        if (leg.timestamp > grp.latestTs) grp.latestTs = leg.timestamp;
        grandTotal = Math.round((grandTotal + leg.receivedAmount) * 100) / 100;
        if (gwTotals[leg.gateway] !== undefined) { gwTotals[leg.gateway] += leg.receivedAmount; gwCounts[leg.gateway]++; }
        catTotals[leg.catKey] += leg.receivedAmount; catCounts[leg.catKey]++;
    });

    const groups = Array.from(groupMap.values()).sort((a, b) => b.totalReceived - a.totalReceived || b.latestTs - a.latestTs);
    return { periodLabel, groups, filteredLegs, totalTxCount: filteredLegs.length, grandTotal, gwTotals, gwCounts, catTotals, catCounts };
}

function renderNumberLedger() {
    const container = document.getElementById('number-ledger-container');
    if (!container) return;
    const data = buildNumberLedgerData();
    window._lastLedgerData = data;
    window._lastLedgerGroups = data.groups;
    window._lastLedgerPeriodLabel = data.periodLabel;

    updateStatIfChanged('badge-ledger-numbers', data.groups.length);
    updateStatIfChanged('ledger-sum-numbers', data.groups.length + ' টি');
    updateStatIfChanged('ledger-sum-amount', '৳ ' + data.grandTotal.toLocaleString('bn-BD'));
    updateStatIfChanged('ledger-sum-tx', data.totalTxCount + ' টি');
    updateStatIfChanged('ledger-sum-breakdown', `bKash: ৳${Math.round(data.gwTotals.bKash).toLocaleString('bn-BD')} | Nagad: ৳${Math.round(data.gwTotals.Nagad).toLocaleString('bn-BD')} | Rocket: ৳${Math.round(data.gwTotals.Rocket).toLocaleString('bn-BD')}`);
    updateStatIfChanged('ledger-cat-jamanot', '৳' + Math.round(data.catTotals.jamanot).toLocaleString('bn-BD'));
    updateStatIfChanged('ledger-cat-savings', '৳' + Math.round(data.catTotals.savings).toLocaleString('bn-BD'));
    updateStatIfChanged('ledger-cat-emi', '৳' + Math.round(data.catTotals.emi).toLocaleString('bn-BD'));

    if (data.groups.length === 0) {
        container.innerHTML = '<div class="bg-admin-card border border-slate-700 rounded-2xl p-8 text-center text-slate-400 text-sm">নির্বাচিত ফিল্টারে কোনো লেনদেন পাওয়া যায়নি।</div>';
        return;
    }

    container.innerHTML = data.groups.map((grp, idx) => {
        const isExpanded = window._expandedLedgerKeys.has(grp.key);
        const gwColor = grp.gateway === 'bKash' ? 'text-pink-400 bg-pink-500/10 border-pink-500/30' : (grp.gateway === 'Nagad' ? 'text-orange-400 bg-orange-500/10 border-orange-500/30' : 'text-purple-400 bg-purple-500/10 border-purple-500/30');
        const stPill = grp.isActiveNow ? '<span class="text-[10px] font-black bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">সক্রিয়</span>' : '<span class="text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-600 px-2 py-0.5 rounded-full">রিমুভকৃত</span>';
        const rowsHtml = isExpanded ? grp.transactions.map((tx, tIdx) => `
            <tr class="border-b border-slate-800 hover:bg-slate-800/40 text-xs">
                <td class="p-2.5 text-slate-400 font-mono">${tIdx + 1}</td>
                <td class="p-2.5 text-[11px] text-slate-300">${sanitizeInput(tx.timeDisplay)}</td>
                <td class="p-2.5 font-mono font-bold text-emerald-400">${sanitizeInput(tx.senderPhone)}</td>
                <td class="p-2.5"><span class="font-bold text-white block text-[11px]">${sanitizeInput(tx.userName)}</span><span class="text-[10px] text-blue-300 font-mono">${sanitizeInput(tx.userId)} | ${sanitizeInput(tx.appId)}</span></td>
                <td class="p-2.5 text-[11px] text-slate-300">${sanitizeInput(tx.category)}</td>
                <td class="p-2.5 font-mono font-bold text-amber-300">${sanitizeInput(tx.trx)}</td>
                <td class="p-2.5 font-black text-emerald-300">৳ ${tx.receivedAmount.toLocaleString('bn-BD')}</td>
                <td class="p-2.5">${tx.status === 'এপ্রুভড' ? '<span class="bg-emerald-500/15 text-emerald-300 px-2 py-0.5 rounded text-[10px] font-bold">এপ্রুভড</span>' : '<span class="bg-amber-500/15 text-amber-300 px-2 py-0.5 rounded text-[10px] font-bold">পেন্ডিং</span>'}</td>
                <td class="p-2.5"><button type="button" onclick="openReceiptZoomModal('${tx.loanId}', ${tx.isSecond})" class="bg-primary-700 hover:bg-primary-600 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold">ছবি</button></td>
            </tr>`).join('') : '';

        return `
            <div class="bg-admin-card border border-slate-700 rounded-2xl overflow-hidden shadow-md">
                <div class="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/60">
                    <div class="flex items-start gap-3 min-w-0">
                        <div class="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-black text-cyan-300 text-sm shrink-0">#${idx + 1}</div>
                        <div class="min-w-0">
                            <div class="flex items-center gap-2 flex-wrap">
                                <span class="text-base sm:text-lg font-mono font-black text-white select-all">${sanitizeInput(grp.receiverPhone)}</span>
                                <button type="button" data-copy="${sanitizeInput(grp.receiverPhone)}" onclick="copyFromDataAttr(this)" class="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 px-2 py-0.5 rounded text-[10px] font-bold"><i class="bx bx-copy"></i> কপি</button>
                                <span class="text-[10px] font-bold px-2 py-0.5 rounded border ${gwColor}">${sanitizeInput(grp.gateway)}</span>${stPill}
                            </div>
                            <p class="text-[11px] text-slate-300 mt-1 font-bold">লেনদেন: ${grp.transactions.length}টি • জামানত: ৳${Math.round(grp.catBreakdown.jamanot).toLocaleString('bn-BD')} | সঞ্চয়: ৳${Math.round(grp.catBreakdown.savings).toLocaleString('bn-BD')} | কিস্তি: ৳${Math.round(grp.catBreakdown.emi).toLocaleString('bn-BD')}</p>
                        </div>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 justify-between md:justify-end shrink-0">
                        <div class="text-left md:text-right mr-2"><span class="text-[10px] text-slate-400 block font-bold">মোট প্রাপ্ত</span><span class="text-xl font-black text-emerald-400">৳ ${grp.totalReceived.toLocaleString('bn-BD')}</span></div>
                        <button type="button" onclick="downloadSingleNumberLedgerPdf(${idx})" class="bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 px-2.5 py-2 rounded-xl text-[11px] font-bold">PDF</button>
                        <button type="button" onclick="downloadSingleNumberLedgerCsv(${idx})" class="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 px-2.5 py-2 rounded-xl text-[11px] font-bold">Excel</button>
                        <button type="button" onclick="toggleLedgerNumberDetails(${idx})" class="bg-primary-700 hover:bg-primary-600 text-white px-3 py-2 rounded-xl text-[11px] font-bold">${isExpanded ? 'বন্ধ করুন' : 'বিস্তারিত'}</button>
                    </div>
                </div>
                ${isExpanded ? `<div class="border-t border-slate-700 overflow-x-auto bg-slate-950/60"><table class="w-full text-left min-w-[760px]"><thead class="bg-slate-900 text-[10px] uppercase text-slate-400 border-b border-slate-800"><tr><th class="p-2.5">#</th><th class="p-2.5">সময়</th><th class="p-2.5">প্রেরক</th><th class="p-2.5">গ্রাহক</th><th class="p-2.5">খাত</th><th class="p-2.5">TrxID</th><th class="p-2.5">টাকা</th><th class="p-2.5">স্ট্যাটাস</th><th class="p-2.5">ছবি</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>` : ''}
            </div>`;
    }).join('');
}

function toggleLedgerNumberDetails(idx) {
    const grp = window._lastLedgerGroups[idx];
    if (!grp) return;
    if (window._expandedLedgerKeys.has(grp.key)) window._expandedLedgerKeys.delete(grp.key);
    else window._expandedLedgerKeys.add(grp.key);
    renderNumberLedger();
}

// ====================================================================
// LEDGER DETAIL POPUP MODAL
// ====================================================================
window._ledgerDetailState = { mode: 'numbers', subFilter: 'all' };
function openLedgerDetailModal(mode, subFilter = 'all') {
    window._ledgerDetailState = { mode, subFilter };
    renderLedgerDetailModalContent();
    const modal = document.getElementById('ledger-detail-modal');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
}
function setLedgerDetailTab(subFilter) { window._ledgerDetailState.subFilter = subFilter; renderLedgerDetailModalContent(); }

function renderLedgerModalTxRowsHtml(txList) {
    if (!txList || txList.length === 0) return '<div class="p-6 text-center text-xs text-slate-400 bg-slate-900 rounded-xl border border-slate-800">কোনো লেনদেন পাওয়া যায়নি।</div>';
    return txList.slice(0, 100).map((tx, idx) => `
        <div class="bg-slate-900 border border-slate-700 rounded-2xl p-3 space-y-2 text-xs">
            <div class="flex flex-wrap justify-between gap-2 border-b border-slate-800 pb-2">
                <span class="font-bold text-white">#${idx + 1} ${sanitizeInput(tx.userName)} (ID: ${sanitizeInput(tx.userId)}) • ${sanitizeInput(tx.category)}</span>
                <span class="text-emerald-400 font-black">৳ ${tx.receivedAmount.toLocaleString('bn-BD')}</span>
            </div>
            <div class="flex flex-wrap justify-between gap-2 text-[11px] text-slate-300">
                <span>প্রেরক: <strong class="font-mono text-emerald-400">${sanitizeInput(tx.senderPhone)}</strong> | প্রাপক: <strong class="font-mono text-cyan-300">${sanitizeInput(tx.receiverPhone)}</strong></span>
                <span>Trx: <strong class="font-mono text-amber-300">${sanitizeInput(tx.trx)}</strong></span>
                <button type="button" onclick="openReceiptZoomModal('${tx.loanId}', ${tx.isSecond})" class="bg-primary-700 text-white px-2.5 py-1 rounded text-[10px] font-bold">স্ক্রিনশট</button>
            </div>
        </div>`).join('');
}

function renderLedgerDetailModalContent() {
    const data = window._lastLedgerData || buildNumberLedgerData();
    const { mode, subFilter } = window._ledgerDetailState;
    const titleEl = document.getElementById('ledger-detail-title');
    const subEl = document.getElementById('ledger-detail-subtitle');
    const tabsEl = document.getElementById('ledger-detail-tabs');
    const bodyEl = document.getElementById('ledger-detail-body');
    if (!titleEl || !subEl || !tabsEl || !bodyEl) return;

    const tabBtn = (k, lbl) => `<button type="button" onclick="setLedgerDetailTab('${k}')" class="px-3 py-1.5 rounded-xl text-xs font-bold ${k === subFilter ? 'bg-primary-700 text-white shadow' : 'bg-slate-800 text-slate-300 border border-slate-700'}">${lbl}</button>`;
    subEl.innerText = `সময়কাল: ${data.periodLabel} • লেনদেন: ${data.totalTxCount}টি • সর্বমোট: ৳ ${data.grandTotal.toLocaleString('bn-BD')}`;

    if (mode === 'numbers') {
        titleEl.innerHTML = `<i class="bx bx-phone-incoming text-cyan-400 text-xl"></i> ব্যবহৃত নাম্বারসমূহ`;
        tabsEl.classList.remove('hidden'); tabsEl.innerHTML = [tabBtn('all', 'সব'), tabBtn('bKash', 'bKash'), tabBtn('Nagad', 'Nagad'), tabBtn('Rocket', 'Rocket')].join('');
        const list = subFilter === 'all' ? data.groups : data.groups.filter(g => g.gateway === subFilter);
        bodyEl.innerHTML = list.map((g, i) => `<div class="bg-slate-900 border border-slate-700 rounded-xl p-3 flex justify-between items-center text-xs"><span class="font-mono font-black text-white">#${i + 1} ${sanitizeInput(g.receiverPhone)} (${sanitizeInput(g.gateway)})</span><span class="font-black text-emerald-400">${g.transactions.length}টি • ৳ ${g.totalReceived.toLocaleString('bn-BD')}</span></div>`).join('') || '<p class="text-xs text-slate-400 p-4 text-center">কোনো নাম্বার নেই।</p>';
    } else if (mode === 'money') {
        titleEl.innerHTML = `<i class="bx bx-receipt text-emerald-400 text-xl"></i> সব লেনদেন`;
        tabsEl.classList.add('hidden'); bodyEl.innerHTML = renderLedgerModalTxRowsHtml(data.filteredLegs);
    } else if (mode === 'gateways') {
        titleEl.innerHTML = `<i class="bx bx-pie-chart-alt-2 text-primary-400 text-xl"></i> মাধ্যমভিত্তিক লেনদেন`;
        tabsEl.classList.remove('hidden'); tabsEl.innerHTML = [tabBtn('all', 'সব'), tabBtn('bKash', 'bKash'), tabBtn('Nagad', 'Nagad'), tabBtn('Rocket', 'Rocket')].join('');
        bodyEl.innerHTML = renderLedgerModalTxRowsHtml(subFilter === 'all' ? data.filteredLegs : data.filteredLegs.filter(t => t.gateway === subFilter));
    } else {
        titleEl.innerHTML = `<i class="bx bx-category text-amber-400 text-xl"></i> খাত অনুযায়ী লেনদেন`;
        tabsEl.classList.remove('hidden'); tabsEl.innerHTML = [tabBtn('all', 'সব'), tabBtn('jamanot', 'জামানত'), tabBtn('savings', 'সঞ্চয়'), tabBtn('emi', 'কিস্তি')].join('');
        bodyEl.innerHTML = renderLedgerModalTxRowsHtml(subFilter === 'all' ? data.filteredLegs : data.filteredLegs.filter(t => t.catKey === subFilter));
    }
}

// ====================================================================
// CSV & LAZY PDF EXPORT (Downloads html2canvas + jspdf ONLY on click!)
// ====================================================================
function csvEscapeCell(val) { return `"${String(val ?? '').replace(/"/g, '""')}"`; }
function triggerCsvDownload(csvRows, fileName) {
    const blob = new Blob(['\uFEFF' + csvRows.map(r => r.map(csvEscapeCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
}

function downloadSingleNumberLedgerCsv(idx) {
    const grp = window._lastLedgerGroups[idx]; if (!grp) return;
    const rows = [['নাম্বারভিত্তিক লেনদেন', window._lastLedgerPeriodLabel], ['রিসিভিং নম্বর', grp.receiverPhone, 'মাধ্যম', grp.gateway, 'মোট', grp.totalReceived], [], ['ক্রমিক', 'সময়', 'প্রেরক', 'গ্রাহক', 'User ID', 'লোন আইডি', 'খাত', 'TrxID', 'টাকা', 'স্ট্যাটাস']];
    grp.transactions.forEach((tx, i) => rows.push([i + 1, tx.timeDisplay, tx.senderPhone, tx.userName, tx.userId, tx.appId, tx.category, tx.trx, tx.receivedAmount, tx.status]));
    triggerCsvDownload(rows, `Ledger_${grp.receiverPhone}_${toBdDateIso(Date.now())}.csv`);
}

function downloadFullLedgerCsv() {
    const groups = window._lastLedgerGroups || [];
    if (groups.length === 0) return openCustomAlert('কোনো তথ্য নেই', 'ডাউনলোড করার মতো হিসাব নেই।', 'info');
    const rows = [['দৈনিক নাম্বারভিত্তিক রিপোর্ট', window._lastLedgerPeriodLabel], [], ['রিসিভিং নম্বর', 'মাধ্যম', 'অবস্থা', 'মোট টাকা', 'প্রেরক', 'গ্রাহক', 'User ID', 'TrxID', 'টাকা', 'সময়', 'স্ট্যাটাস']];
    groups.forEach(g => g.transactions.forEach(tx => rows.push([g.receiverPhone, g.gateway, g.isActiveNow ? 'সক্রিয়' : 'রিমুভকৃত', g.totalReceived, tx.senderPhone, tx.userName, tx.userId, tx.trx, tx.receivedAmount, tx.timeDisplay, tx.status])));
    triggerCsvDownload(rows, `Full_Number_Ledger_${toBdDateIso(Date.now())}.csv`);
}

async function exportAdminBengaliPdf(innerHtml, fileName) {
    openCustomAlert('অপেক্ষা করুন...', 'বাংলা PDF লাইব্রেরি লোড ও রিপোর্ট তৈরি হচ্ছে...', 'info');
    try {
        await ensureAdminPdfLibsLoaded();
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        const wrapper = document.createElement('div');
        wrapper.style.cssText = "position:fixed;left:-99999px;top:0;width:860px;background:#fff;padding:28px;color:#111827;font-family:'Noto Serif Bengali',serif;";
        wrapper.innerHTML = `<div style="border:2px solid #b45309;border-radius:14px;padding:22px;background:#fff;"><h2 style="margin:0 0 6px;font-size:20px;color:#b45309;">${sanitizeInput(localStorage.getItem('app_name') || 'amarloanbd.com')} — অ্যাডমিন হিসাব রিপোর্ট</h2><p style="margin:0 0 12px;font-size:12px;color:#4b5563;">সময়কাল: ${sanitizeInput(window._lastLedgerPeriodLabel || '')}</p>${innerHtml}</div>`;
        document.body.appendChild(wrapper);
        const canvas = await html2canvas(wrapper, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
        document.body.removeChild(wrapper);
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgW = pdf.internal.pageSize.getWidth() - 14, imgH = (canvas.height * imgW) / canvas.width;
        const imgData = canvas.toDataURL('image/png');
        let hLeft = imgH;
        pdf.addImage(imgData, 'PNG', 7, 7, imgW, imgH);
        hLeft -= (pdf.internal.pageSize.getHeight() - 14);
        while (hLeft > 0) { pdf.addPage(); pdf.addImage(imgData, 'PNG', 7, hLeft - imgH + 7, imgW, imgH); hLeft -= (pdf.internal.pageSize.getHeight() - 14); }
        pdf.save(fileName);
        openCustomAlert('সফল!', 'PDF রিপোর্ট ডাউনলোড হয়েছে!', 'success');
    } catch (err) {
        openCustomAlert('ত্রুটি', 'PDF তৈরি করা যায়নি।', 'error');
    }
}

function buildLedgerGroupTableHtml(grp) {
    const rows = grp.transactions.map((tx, i) => `<tr><td style="border:1px solid #d1d5db;padding:6px;">${i + 1}</td><td style="border:1px solid #d1d5db;padding:6px;">${sanitizeInput(tx.timeDisplay)}</td><td style="border:1px solid #d1d5db;padding:6px;">${sanitizeInput(tx.senderPhone)}</td><td style="border:1px solid #d1d5db;padding:6px;">${sanitizeInput(tx.userName)}</td><td style="border:1px solid #d1d5db;padding:6px;">${sanitizeInput(tx.trx)}</td><td style="border:1px solid #d1d5db;padding:6px;">৳ ${tx.receivedAmount.toLocaleString('bn-BD')}</td></tr>`).join('');
    return `<div style="margin-bottom:16px;"><div style="background:#fef3c7;padding:8px;font-weight:800;font-size:13px;">${sanitizeInput(grp.receiverPhone)} (${sanitizeInput(grp.gateway)}) — মোট: ৳ ${grp.totalReceived.toLocaleString('bn-BD')}</div><table style="width:100%;border-collapse:collapse;font-size:11px;"><thead><tr style="background:#1e293b;color:#fff;"><th style="padding:6px;">#</th><th style="padding:6px;">সময়</th><th style="padding:6px;">প্রেরক</th><th style="padding:6px;">গ্রাহক</th><th style="padding:6px;">TrxID</th><th style="padding:6px;">টাকা</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function downloadSingleNumberLedgerPdf(idx) {
    const grp = window._lastLedgerGroups[idx]; if (!grp) return;
    exportAdminBengaliPdf(buildLedgerGroupTableHtml(grp), `Ledger_${grp.receiverPhone}_${toBdDateIso(Date.now())}.pdf`);
}

function downloadFullLedgerPdf() {
    const groups = window._lastLedgerGroups || [];
    if (groups.length === 0) return openCustomAlert('কোনো তথ্য নেই', 'ডাউনলোড করার মতো হিসাব নেই।', 'info');
    exportAdminBengaliPdf(groups.map(buildLedgerGroupTableHtml).join(''), `Full_Number_Ledger_${toBdDateIso(Date.now())}.pdf`);
}

async function syncOldSheetAndCleanDb() {
    promptSecurityPin('পুরোনো শিট ও ডাটাবেজ ঠিক করুন', 'এটি ভুল OCR ফিল্ড পরিষ্কার করে Google Sheet সিঙ্ক করবে। চালু করবেন?', async () => {
        openCustomAlert('অপেক্ষা করুন...', 'সিঙ্ক হচ্ছে...', 'info');
        try {
            const loans = window.AdminStore.realLoans;
            const syncItems = loans.map(l => ({ recordId: String(l.id), appId: String(l.appId || ''), userId: String(l.userId || ''), imageHash: String(l.imageHash || ''), realAmount: getPaidAmountForReceipt(l), status: String(l.status || 'পেন্ডিং'), trx: String(l.rawTrx || l.trx || '').trim() }));
            const res = await fetch(getAdminDriveApiUrl(), { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'syncLedgerRecords', items: syncItems }) });
            const json = JSON.parse(await res.text());
            openCustomAlert('সম্পন্ন!', `Google Sheet আপডেট হয়েছে: ${(json && json.updatedRows) || 0} টি সারি।`, 'success');
        } catch (err) {
            openCustomAlert('ত্রুটি!', (err && err.message) || 'সিঙ্ক ব্যর্থ', 'error');
        }
    });
}

// ====================================================================
// MODULE HOOK REGISTRATION
// ====================================================================
const LEDGER_SETTINGS_KEYS = ['app_gateway_pools', 'app_sendmoney_timer_min', 'app_cashout_timer_min', 'app_bkash_logo', 'app_nagad_logo', 'app_rocket_logo', 'app_number_registry'];

window.AdminModuleHooks.ledger = {
    onShowTab() {
        loadGatewayPoolsFromStorage(false);
        renderGatewayHistoryList();
        renderNumberLedger();
        startLedgerTimerIfActive();
    },
    onDataChange() {
        updateGatewayStatsAndWarnings();
        renderGatewayHistoryList();
        renderNumberLedger();
    },
    onSettingsChange(changedKeys, isFirstSync) {
        if (changedKeys.includes('app_number_registry')) _cachedRegistryArr = null;
        if (!isFirstSync && !changedKeys.some(k => LEDGER_SETTINGS_KEYS.includes(k))) return;
        loadGatewayPoolsFromStorage(false);
        if (window.activeAdminTab === 'number-ledger') {
            renderGatewayHistoryList();
            renderNumberLedger();
        }
    }
};