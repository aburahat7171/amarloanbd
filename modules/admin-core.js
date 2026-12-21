// ====================================================================
// MODULE: modules/admin-core.js
// Fast Core Engine, In-Memory Store, Single IndexedDB, Lazy Module Loader,
// Smart Firebase Sync, Reliable Approve/Delete, Alerts & Shared Modals
// ====================================================================

const firebaseConfig = {
    apiKey: "AIzaSyDy33IztWl_Rh-geilz0aTnaO6jKb8P-Uk",
    authDomain: "amarloanbdnew.firebaseapp.com",
    databaseURL: "https://amarloanbdnew-default-rtdb.firebaseio.com",
    projectId: "amarloanbdnew",
    storageBucket: "amarloanbdnew.firebasestorage.app",
    messagingSenderId: "984750777285",
    appId: "1:984750777285:web:e042985b6ebbeb2a7761ac"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
window.firebaseDb = firebase.database();
window.db = window.firebaseDb;
window.firebaseAuth = firebase.auth();

const DEFAULT_DRIVE_API_URL = 'https://script.google.com/macros/s/AKfycby9yrjgdxzGElL67OZCqWTSkg9DHLACHXY-RDihoBMd1RBYTzVANt-sCFC77AFZ6osn/exec';
const DEFAULT_DRIVE_FOLDER_URL = 'https://drive.google.com/drive/folders/18rOKkij4SZ-0NbgxfD1fobxWZaPFmnu8';

// ====================================================================
// 1. GLOBAL HELPER UTILITIES
// ====================================================================
function sanitizeInput(str) {
    if (typeof str !== 'string') return str || '';
    return str.replace(/[&<>"']/g, function (m) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });
}

function parseAdminAmount(amountStr) {
    if (amountStr === null || amountStr === undefined || amountStr === '') return 0;
    if (typeof amountStr === 'number') return Math.round(amountStr * 100) / 100;
    const banglaToEng = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
    const cleaned = amountStr.toString().replace(/[০-৯]/g, m => banglaToEng[m]).replace(/[^0-9.]/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : Math.round(num * 100) / 100;
}

function toBnNum(val) {
    const map = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };
    return String(val).replace(/[0-9]/g, d => map[d]);
}

function toBdDateIso(ts) {
    const d = new Date((Number(ts) || Date.now()) + (6 * 60 * 60 * 1000));
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
}

function formatElapsedDhms(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${toBnNum(days)} দিন ${toBnNum(hours)} ঘণ্টা ${toBnNum(String(mins).padStart(2, '0'))} মি. ${toBnNum(String(secs).padStart(2, '0'))} সে.`;
}

function normalizeGatewayPhoneDigits(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.startsWith('8801')) d = d.slice(2);
    return d;
}

function isMatchingPhoneDigits(a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    if (a.length >= 11 && b.length >= 11 && a.slice(0, 11) === b.slice(0, 11)) return true;
    return false;
}

function normalizeLedgerGateway(rawMethod) {
    const m = String(rawMethod || '').toLowerCase();
    if (m.includes('nagad') || m.includes('নগদ')) return 'Nagad';
    if (m.includes('rocket') || m.includes('রকেট')) return 'Rocket';
    if (m.includes('bkash') || m.includes('বিকাশ')) return 'bKash';
    return rawMethod || 'অজানা';
}

function getReceiptImgUrl(loan) {
    if (!loan) return '';
    if (loan.type === 'CASHOUT') return loan.savingsScreenshot || loan.paymentScreenshot || '';
    return loan.paymentScreenshot || '';
}

function getPaidAmountForReceipt(loan) {
    if (!loan) return 0;
    if (loan.type === 'CASHOUT') return parseAdminAmount(loan.savingsFee || loan.depositFee || 0);
    if (loan.type === 'EMI') return parseAdminAmount(loan.amount || 0);
    return parseAdminAmount(loan.depositFee || 0);
}

function svgPlaceholder(text, bg = '#1d4ed8', fg = '#ffffff') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="160" viewBox="0 0 300 160"><rect width="100%" height="100%" fill="${bg}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="sans-serif" font-weight="bold" font-size="20">${text}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function updateStatIfChanged(id, val) {
    const el = document.getElementById(id);
    if (el && el.innerText != val) el.innerText = val;
}

function getAdminDriveApiUrl() {
    let url = DEFAULT_DRIVE_API_URL;
    try {
        const custom = localStorage.getItem('app_drive_api_url');
        if (custom && custom.startsWith('https://script.google.com/')) url = custom.trim();
    } catch (e) {}
    return url;
}

function fileToBase64Admin(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUrl = e.target.result || '';
            resolve(dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl);
        };
        reader.onerror = () => reject(new Error('ফাইল পড়তে সমস্যা হয়েছে'));
        reader.readAsDataURL(file);
    });
}

// ====================================================================
// 2. FAST IN-MEMORY STORE + SINGLE-PASS O(N) INDEXES
//    (No JSON.parse/JSON.stringify thrashing on every action!)
// ====================================================================
window.AdminStore = {
    allLoans: [],          // All non-GW_REPORT records (sorted newest first)
    realLoans: [],         // Only LOAN, CASHOUT, EMI (excluding drafts)
    draftLoans: [],        // Only isAutoDraft / অসম্পূর্ণ
    gwReports: [],         // Only GW_REPORT
    users: [],             // Loaded users (sorted newest first)
    loansById: new Map(),
    usersById: new Map(),
    trxMap: new Map(),     // trxKey -> { total, approved, pending, rejected, draft, idOrder: Map }
    hashMap: new Map(),    // hashKey -> { total, approved, pending, rejected, draft, idOrder: Map }
    userLoansByUid: new Map(),
    userLoansByPhone: new Map(),
    stats: {
        failedCount: 0,
        pendingLoansCount: 0,
        pendingCashoutsCount: 0,
        pendingEmisCount: 0,
        approvedLoansCount: 0,
        cashoutTotalCount: 0,
        totalLoanFee: 0,
        totalCashoutAmount: 0,
        totalEmiCollected: 0,
        todayReceivedMoney: 0,
        todayReceiptCount: 0,
        fullVerifiedCount: 0
    },
    exactTotalUsersCount: Number(localStorage.getItem('admin_exact_total_users') || 0),
    settingsMap: {},       // Cached raw strings for diff checking
    settingsSynced: false,
    version: 0,

    setLoansRaw(rawList) {
        const allLoans = [];
        const gwReports = [];
        for (let i = 0; i < rawList.length; i++) {
            const row = rawList[i];
            if (!row || row.id === undefined || row.id === null) continue;
            if (row.type === 'GW_REPORT') gwReports.push(row);
            else allLoans.push(row);
        }
        allLoans.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
        this.allLoans = allLoans;
        this.gwReports = gwReports;
        this.rebuildLoanIndexes();
        this.version++;
        idbScheduleSave('admin_loans', allLoans);
    },

    patchLoanLocal(id, patchObj) {
        const key = String(id);
        const existing = this.loansById.get(key);
        if (!existing) return false;
        Object.assign(existing, patchObj);
        this.rebuildLoanIndexes();
        this.version++;
        idbScheduleSave('admin_loans', this.allLoans);
        return true;
    },

    upsertLoanLocal(loanObj) {
        if (!loanObj || loanObj.id === undefined) return;
        const key = String(loanObj.id);
        const idx = this.allLoans.findIndex(x => String(x.id) === key);
        if (idx !== -1) this.allLoans[idx] = loanObj;
        else this.allLoans.unshift(loanObj);
        this.allLoans.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
        this.rebuildLoanIndexes();
        this.version++;
        idbScheduleSave('admin_loans', this.allLoans);
    },

    removeLoansLocal(idList) {
        if (!Array.isArray(idList) || idList.length === 0) return;
        const rmSet = new Set(idList.map(x => String(x)));
        this.allLoans = this.allLoans.filter(l => !rmSet.has(String(l.id)));
        this.rebuildLoanIndexes();
        this.version++;
        idbScheduleSave('admin_loans', this.allLoans);
    },

    setUsersRaw(userList) {
        const cleaned = (Array.isArray(userList) ? userList : [])
            .filter(u => u && u.id !== undefined && u.id !== null)
            .sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
        this.users = cleaned;
        this.usersById = new Map();
        for (let i = 0; i < cleaned.length; i++) {
            this.usersById.set(String(cleaned[i].id), cleaned[i]);
        }
        this.version++;
        idbScheduleSave('admin_users', cleaned);
    },

    mergeUsersLocal(foundList) {
        if (!Array.isArray(foundList) || foundList.length === 0) return;
        for (let i = 0; i < foundList.length; i++) {
            const u = foundList[i];
            if (u && u.id !== undefined) this.usersById.set(String(u.id), u);
        }
        this.users = Array.from(this.usersById.values()).sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
        this.version++;
    },

    patchUserLocal(id, patchObj) {
        const u = this.usersById.get(String(id));
        if (!u) return;
        Object.assign(u, patchObj);
        this.version++;
        idbScheduleSave('admin_users', this.users);
    },

    removeUsersLocal(idList) {
        const rmSet = new Set(idList.map(x => String(x)));
        this.users = this.users.filter(u => !rmSet.has(String(u.id)));
        rmSet.forEach(k => this.usersById.delete(k));
        this.version++;
        idbScheduleSave('admin_users', this.users);
    },

    rebuildLoanIndexes() {
        const all = this.allLoans;
        const realLoans = [];
        const draftLoans = [];
        const loansById = new Map();
        const trxMap = new Map();
        const hashMap = new Map();
        const userLoansByUid = new Map();
        const userLoansByPhone = new Map();
        const verifiedFlags = new Map(); // custKey -> { loan: bool, cashout: bool }

        const todayIso = toBdDateIso(Date.now());
        const st = {
            failedCount: 0,
            pendingLoansCount: 0,
            pendingCashoutsCount: 0,
            pendingEmisCount: 0,
            approvedLoansCount: 0,
            cashoutTotalCount: 0,
            totalLoanFee: 0,
            totalCashoutAmount: 0,
            totalEmiCollected: 0,
            todayReceivedMoney: 0,
            todayReceiptCount: 0,
            fullVerifiedCount: 0
        };

        // Iterate chronologically (oldest -> newest) so idOrder matches attempt #1, #2, #3
        for (let i = all.length - 1; i >= 0; i--) {
            const l = all[i];
            if (!l) continue;
            const idKey = String(l.id);
            loansById.set(idKey, l);

            const isDraft = !!(l.isAutoDraft || l.status === 'অসম্পূর্ণ');
            const stKey = isDraft ? 'draft' : (l.status === 'এপ্রুভড' ? 'approved' : (l.status === 'বাতিল' ? 'rejected' : 'pending'));

            const rawTrxFull = String(l.rawTrx || l.trx || '').trim();
            const tKey = rawTrxFull.toUpperCase().split(' ')[0];
            if (tKey && rawTrxFull !== 'TrxID দেওয়া হয়নি' && tKey !== 'N/A' && tKey !== 'MANUAL-ADMIN') {
                let g = trxMap.get(tKey);
                if (!g) {
                    g = { total: 0, approved: 0, pending: 0, rejected: 0, draft: 0, idOrder: new Map() };
                    trxMap.set(tKey, g);
                }
                g.total++;
                g[stKey]++;
                g.idOrder.set(idKey, g.total);
            }

            const hKey = String(l.imageHash || '').trim().toLowerCase();
            if (hKey) {
                let g = hashMap.get(hKey);
                if (!g) {
                    g = { total: 0, approved: 0, pending: 0, rejected: 0, draft: 0, idOrder: new Map() };
                    hashMap.set(hKey, g);
                }
                g.total++;
                g[stKey]++;
                g.idOrder.set(idKey, g.total);
            }

            if (isDraft) {
                draftLoans.push(l);
                st.failedCount++;
                continue;
            }

            realLoans.push(l);

            // User balance lookup
            if (l.userId) {
                const uk = String(l.userId).trim();
                let arr = userLoansByUid.get(uk);
                if (!arr) { arr = []; userLoansByUid.set(uk, arr); }
                arr.push(l);
            }
            const p1 = l.phone ? String(l.phone).trim() : '';
            const p2 = l.userPhone ? String(l.userPhone).trim() : '';
            if (p1) {
                let arr = userLoansByPhone.get(p1);
                if (!arr) { arr = []; userLoansByPhone.set(p1, arr); }
                arr.push(l);
            }
            if (p2 && p2 !== p1) {
                let arr = userLoansByPhone.get(p2);
                if (!arr) { arr = []; userLoansByPhone.set(p2, arr); }
                arr.push(l);
            }

            // Stats & Full Verified tracker
            if (l.type === 'CASHOUT') {
                st.cashoutTotalCount++;
                if (l.status === 'পেন্ডিং') st.pendingCashoutsCount++;
                if (l.amount) st.totalCashoutAmount += parseAdminAmount(l.amount);
                if (l.status === 'এপ্রুভড') {
                    const ck = (l.userId || l.phone || l.userPhone || ('ID_' + l.id)).toString().trim().toLowerCase();
                    let fl = verifiedFlags.get(ck);
                    if (!fl) { fl = { loan: false, cashout: false }; verifiedFlags.set(ck, fl); }
                    fl.cashout = true;
                }
            } else if (l.type === 'EMI') {
                if (l.status === 'পেন্ডিং') st.pendingEmisCount++;
                else if (l.status === 'এপ্রুভড') st.totalEmiCollected += parseAdminAmount(l.amount);
            } else {
                if (l.status === 'পেন্ডিং') st.pendingLoansCount++;
                else if (l.status === 'এপ্রুভড') {
                    st.approvedLoansCount++;
                    const ck = (l.userId || l.phone || l.userPhone || ('ID_' + l.id)).toString().trim().toLowerCase();
                    let fl = verifiedFlags.get(ck);
                    if (!fl) { fl = { loan: false, cashout: false }; verifiedFlags.set(ck, fl); }
                    fl.loan = true;
                }
                if (l.depositFee) st.totalLoanFee += parseAdminAmount(l.depositFee);
            }

            const recAmt = getPaidAmountForReceipt(l);
            if (recAmt > 0 && toBdDateIso(l.id) === todayIso) {
                st.todayReceiptCount++;
                st.todayReceivedMoney += recAmt;
            }
        }

        // Reverse back to newest-first order
        realLoans.reverse();
        draftLoans.reverse();

        verifiedFlags.forEach(fl => { if (fl.loan && fl.cashout) st.fullVerifiedCount++; });

        this.realLoans = realLoans;
        this.draftLoans = draftLoans;
        this.loansById = loansById;
        this.trxMap = trxMap;
        this.hashMap = hashMap;
        this.userLoansByUid = userLoansByUid;
        this.userLoansByPhone = userLoansByPhone;
        this.stats = st;

        // Clear module caches dependent on loans
        window._fullVerifiedCache = null;
        window._slotStatsCache = null;
    }
};

// Backward-compatible fast accessors (zero JSON.parse!)
function getCachedAdminLoans() {
    return window.AdminStore.allLoans;
}

function getCachedAdminUsers() {
    return window.AdminStore.users;
}

function getAdminUserBalance(user) {
    if (!user || (!user.phone && !user.userId)) return 0;
    const seenIds = new Set();
    let totalApproved = 0;
    let totalCashout = 0;
    const defaultFee = parseAdminAmount(localStorage.getItem('app_loan_fee') || '500');

    const processArr = (arr) => {
        if (!arr) return;
        for (let i = 0; i < arr.length; i++) {
            const l = arr[i];
            if (!l || l.status !== 'এপ্রুভড' || seenIds.has(l.id)) continue;
            seenIds.add(l.id);
            if (!l.type || l.type === 'LOAN') {
                const mainAmt = parseAdminAmount(l.amount);
                const depAmt = l.depositFee ? parseAdminAmount(l.depositFee) : defaultFee;
                totalApproved += (mainAmt + depAmt);
            } else if (l.type === 'CASHOUT') {
                totalCashout += parseAdminAmount(l.amount);
            }
        }
    };

    if (user.userId) processArr(window.AdminStore.userLoansByUid.get(String(user.userId).trim()));
    if (user.phone) processArr(window.AdminStore.userLoansByPhone.get(String(user.phone).trim()));
    const manualBal = user.manualBalance ? Number(user.manualBalance) : 0;
    return Math.max(0, totalApproved - totalCashout + manualBal);
}

// ====================================================================
// 3. SINGLE REUSED INDEXEDDB CONNECTION (Debounced Writes)
// ====================================================================
let _idbHandle = null;
let _idbOpeningPromise = null;
const _idbSaveTimers = {};

function getAdminIDB() {
    if (_idbHandle) return Promise.resolve(_idbHandle);
    if (_idbOpeningPromise) return _idbOpeningPromise;
    _idbOpeningPromise = new Promise((resolve) => {
        try {
            const req = indexedDB.open('BdbankAdminDB_v1', 1);
            req.onupgradeneeded = (e) => {
                if (!e.target.result.objectStoreNames.contains('offlineData')) {
                    e.target.result.createObjectStore('offlineData');
                }
            };
            req.onsuccess = (e) => {
                _idbHandle = e.target.result;
                _idbHandle.onclose = () => { _idbHandle = null; _idbOpeningPromise = null; };
                resolve(_idbHandle);
            };
            req.onerror = () => { _idbOpeningPromise = null; resolve(null); };
        } catch (err) {
            _idbOpeningPromise = null;
            resolve(null);
        }
    });
    return _idbOpeningPromise;
}

function idbScheduleSave(key, arrayData) {
    if (_idbSaveTimers[key]) clearTimeout(_idbSaveTimers[key]);
    _idbSaveTimers[key] = setTimeout(async () => {
        delete _idbSaveTimers[key];
        const db = await getAdminIDB();
        if (!db) return;
        try {
            const tx = db.transaction('offlineData', 'readwrite');
            tx.objectStore('offlineData').put(arrayData, key);
        } catch (e) {}
    }, 4000);
}

async function idbLoadInitialCache() {
    const db = await getAdminIDB();
    if (!db) return;
    await new Promise((resolve) => {
        try {
            const tx = db.transaction('offlineData', 'readonly');
            const store = tx.objectStore('offlineData');
            let done = 0;
            const finish = () => { if (++done === 2) resolve(); };

            const parseSafe = (val) => {
                if (Array.isArray(val)) return val;
                if (typeof val === 'string' && val.startsWith('[')) {
                    try { return JSON.parse(val); } catch (e) { return []; }
                }
                return [];
            };

            const r1 = store.get('admin_loans');
            r1.onsuccess = () => {
                if (window.AdminStore.allLoans.length === 0 && r1.result) {
                    const arr = parseSafe(r1.result);
                    if (arr.length > 0) {
                        window.AdminStore.allLoans = arr;
                        window.AdminStore.rebuildLoanIndexes();
                    }
                }
                finish();
            };
            r1.onerror = finish;

            const r2 = store.get('admin_users');
            r2.onsuccess = () => {
                if (window.AdminStore.users.length === 0 && r2.result) {
                    const arr = parseSafe(r2.result);
                    if (arr.length > 0) {
                        window.AdminStore.users = arr;
                        window.AdminStore.usersById = new Map(arr.filter(u => u && u.id !== undefined).map(u => [String(u.id), u]));
                    }
                }
                finish();
            };
            r2.onerror = finish;
        } catch (e) {
            resolve();
        }
    });
    updateSidebarBadges();
    refreshActiveTabOnly();
}

// ====================================================================
// 4. FIREBASE COMPAT HELPERS & BATCH OPERATIONS
// ====================================================================
window.ref = function (db, path) {
    const parts = path.split('/');
    return { path: path, table: parts[0], id: parts[1] || null };
};
window.fbRef = window.ref;
window.set = async function (refObj, data) { await window.firebaseDb.ref(refObj.path).set(data); };
window.fbSet = window.set;
window.update = async function (refObj, data) { await window.firebaseDb.ref(refObj.path).update(data); };
window.fbUpdate = window.update;
window.remove = async function (refObj) { await window.firebaseDb.ref(refObj.path).remove(); };
window.fbRemove = window.remove;

function saveSettingToFirebase(key, value) {
    const strVal = typeof value === 'object' ? JSON.stringify(value) : String(value);
    try { localStorage.setItem(key, strVal); } catch (e) {}
    window.AdminStore.settingsMap[key] = strVal;
    if (window.firebaseDb) {
        return window.firebaseDb.ref('settings/' + key).set(value).catch(err => {
            console.warn('Setting save failed:', key, err);
        });
    }
    return Promise.resolve();
}

async function batchRemoveFromFirebase(nodeName, ids) {
    if (!window.firebaseDb || !Array.isArray(ids) || ids.length === 0) return;
    const chunkSize = 150;
    for (let i = 0; i < ids.length; i += chunkSize) {
        const updates = {};
        const chunk = ids.slice(i, i + chunkSize);
        for (let j = 0; j < chunk.length; j++) {
            updates[String(chunk[j])] = null;
        }
        await window.firebaseDb.ref(nodeName).update(updates);
    }
}

// ====================================================================
// 5. LAZY SCRIPT, MODULE & PDF LOADER (On-Demand per Sidebar Click!)
// ====================================================================
const _loadedScripts = new Map();
const _loadedModules = new Map();
let _pdfLibsPromise = null;

function loadAdminScript(src) {
    if (_loadedScripts.has(src)) return _loadedScripts.get(src);
    const p = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src + '?v=2';
        s.async = true;
        s.onload = () => resolve();
        s.onerror = () => {
            _loadedScripts.delete(src);
            reject(new Error('মডিউল লোড করা যায়নি: ' + src));
        };
        document.body.appendChild(s);
    });
    _loadedScripts.set(src, p);
    return p;
}

function ensureAdminPdfLibsLoaded() {
    if (typeof html2canvas !== 'undefined' && typeof window.jspdf !== 'undefined') {
        return Promise.resolve();
    }
    if (_pdfLibsPromise) return _pdfLibsPromise;
    _pdfLibsPromise = Promise.all([
        loadAdminScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),
        loadAdminScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')
    ]).catch(err => {
        _pdfLibsPromise = null;
        throw err;
    });
    return _pdfLibsPromise;
}

// Tab -> Module Registry
window.AdminTabRegistry = {
    'dashboard':        { module: 'dashboard', file: 'modules/admin-dashboard.js', mount: 'mount-dashboard' },
    'failed-payments':  { module: 'requests',  file: 'modules/admin-requests.js',  mount: 'mount-requests' },
    'loan-apply':       { module: 'requests',  file: 'modules/admin-requests.js',  mount: 'mount-requests' },
    'cashouts':         { module: 'requests',  file: 'modules/admin-requests.js',  mount: 'mount-requests' },
    'emi':              { module: 'requests',  file: 'modules/admin-requests.js',  mount: 'mount-requests' },
    'receipts':         { module: 'vault',     file: 'modules/admin-vault.js',     mount: 'mount-vault' },
    'drive-storage':    { module: 'vault',     file: 'modules/admin-vault.js',     mount: 'mount-vault' },
    'number-ledger':    { module: 'ledger',    file: 'modules/admin-ledger.js',    mount: 'mount-ledger' },
    'full-verified':    { module: 'customers', file: 'modules/admin-customers.js', mount: 'mount-customers' },
    'users':            { module: 'customers', file: 'modules/admin-customers.js', mount: 'mount-customers' },
    'brand':            { module: 'settings',  file: 'modules/admin-settings.js',  mount: 'mount-settings' },
    'settings':         { module: 'settings',  file: 'modules/admin-settings.js',  mount: 'mount-settings' },
    'notifications':    { module: 'settings',  file: 'modules/admin-settings.js',  mount: 'mount-settings' },
    'security':         { module: 'settings',  file: 'modules/admin-settings.js',  mount: 'mount-settings' }
};

window.AdminModuleHooks = {}; // Each module registers { onShowTab(tabId), onDataChange(tabId), onSettingsChange(changedKeys) }
window.activeAdminTab = 'dashboard';

async function ensureAdminModuleLoaded(moduleKey, fileUrl, mountId) {
    if (_loadedModules.get(moduleKey) === 'ready') return;
    if (_loadedModules.get(moduleKey) instanceof Promise) return _loadedModules.get(moduleKey);

    const mountEl = document.getElementById(mountId);
    const loaderBox = document.getElementById('module-loading-indicator');
    if (loaderBox) loaderBox.classList.remove('hidden');

    const loadPromise = loadAdminScript(fileUrl)
        .then(() => {
            _loadedModules.set(moduleKey, 'ready');
            if (loaderBox) loaderBox.classList.add('hidden');
        })
        .catch((err) => {
            _loadedModules.delete(moduleKey);
            if (loaderBox) loaderBox.classList.add('hidden');
            if (mountEl) {
                openCustomAlert('লোড ব্যর্থ!', (err && err.message) || 'ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন।', 'error');
            }
            throw err;
        });

    _loadedModules.set(moduleKey, loadPromise);
    return loadPromise;
}

function isModuleReady(moduleKey) {
    return _loadedModules.get(moduleKey) === 'ready';
}

function updateSidebarBadges() {
    const st = window.AdminStore.stats;
    const totalUsersToShow = Math.max(window.AdminStore.exactTotalUsersCount || 0, window.AdminStore.users.length);

    updateStatIfChanged('badge-failed-payments', st.failedCount);
    updateStatIfChanged('badge-pending-loans', st.pendingLoansCount);
    updateStatIfChanged('badge-pending-cashouts', st.pendingCashoutsCount);
    updateStatIfChanged('badge-pending-emi', st.pendingEmisCount);
    updateStatIfChanged('badge-receipts-today', st.todayReceiptCount);
    updateStatIfChanged('badge-full-verified', st.fullVerifiedCount);

    // Also update dashboard stats instantly if dashboard tab is currently active
    if (window.activeAdminTab === 'dashboard') {
        updateStatIfChanged('stat-total-users', totalUsersToShow.toLocaleString('bn-BD'));
        updateStatIfChanged('stat-failed-payments', st.failedCount);
        updateStatIfChanged('dash-btn-failed-count', st.failedCount);
        updateStatIfChanged('stat-pending-loans', st.pendingLoansCount);
        updateStatIfChanged('stat-pending-cashouts', st.pendingCashoutsCount);
        updateStatIfChanged('stat-pending-emi', st.pendingEmisCount);
        updateStatIfChanged('stat-approved-loans', st.approvedLoansCount);
        updateStatIfChanged('stat-today-received', '৳ ' + st.todayReceivedMoney.toLocaleString('bn-BD'));
        updateStatIfChanged('stat-total-emi-collected', '৳ ' + st.totalEmiCollected.toLocaleString('bn-BD'));
        updateStatIfChanged('stat-total-loan-fee', '৳ ' + st.totalLoanFee.toLocaleString('bn-BD'));
        updateStatIfChanged('stat-total-cashout-count', st.cashoutTotalCount.toLocaleString('bn-BD'));
        updateStatIfChanged('stat-total-cashout-fee', '৳ ' + st.totalCashoutAmount.toLocaleString('bn-BD'));
    }
}

function refreshActiveTabOnly() {
    const tabId = window.activeAdminTab || 'dashboard';
    const meta = window.AdminTabRegistry[tabId];
    if (!meta || !isModuleReady(meta.module)) return;

    const hook = window.AdminModuleHooks[meta.module];
    if (hook && typeof hook.onDataChange === 'function') {
        hook.onDataChange(tabId);
    }
}

// Legacy alias kept so any module call stays 100% compatible
function loadStatsAndTables() {
    updateSidebarBadges();
    refreshActiveTabOnly();
}

async function switchTab(tabId) {
    if (tabId === 'fees') tabId = 'number-ledger';
    const meta = window.AdminTabRegistry[tabId] || window.AdminTabRegistry['dashboard'];
    const finalTabId = window.AdminTabRegistry[tabId] ? tabId : 'dashboard';

    window.activeAdminTab = finalTabId;
    try { localStorage.setItem('admin_active_tab', finalTabId); } catch (e) {}

    // Highlight sidebar button immediately
    document.querySelectorAll('.nav-btn').forEach(el => {
        el.classList.remove('bg-primary-700', 'text-white');
        if (!['btn-receipts', 'btn-number-ledger', 'btn-failed-payments', 'btn-full-verified', 'btn-drive-storage'].includes(el.id)) {
            el.classList.add('text-slate-300');
        }
    });
    const activeBtn = document.getElementById('btn-' + finalTabId);
    if (activeBtn) {
        activeBtn.classList.add('bg-primary-700', 'text-white');
        activeBtn.classList.remove('text-slate-300');
    }

    if (window.innerWidth < 768) toggleSidebar(true);

    // Pause heavy ledger timer when leaving ledger tab
    if (finalTabId !== 'number-ledger' && typeof window.pauseLedgerTimer === 'function') {
        window.pauseLedgerTimer();
    }

    // Hide all existing tab contents immediately
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));

    // Lazy-load ONLY the needed module on demand
    if (!isModuleReady(meta.module)) {
        try {
            await ensureAdminModuleLoaded(meta.module, meta.file, meta.mount);
        } catch (e) {
            return;
        }
    }

    // Guard against fast user tab switching while script was loading
    if (window.activeAdminTab !== finalTabId) return;

    const tabEl = document.getElementById('tab-' + finalTabId);
    if (tabEl) tabEl.classList.add('active');

    updateSidebarBadges();
    const hook = window.AdminModuleHooks[meta.module];
    if (hook && typeof hook.onShowTab === 'function') {
        hook.onShowTab(finalTabId);
    }
}

async function switchTabWithFilter(tabId, filterValue = 'all') {
    await switchTab(tabId);
    if (tabId === 'loan-apply') {
        const s = document.getElementById('loan-apply-status-filter');
        if (s) { s.value = filterValue; if (typeof filterLoanApplyTable === 'function') filterLoanApplyTable(true); }
    } else if (tabId === 'cashouts') {
        const s = document.getElementById('cashout-status-filter');
        if (s) { s.value = filterValue; if (typeof filterCashoutTable === 'function') filterCashoutTable(true); }
    } else if (tabId === 'emi') {
        const s = document.getElementById('emi-status-filter');
        if (s) { s.value = filterValue; if (typeof filterEmiTable === 'function') filterEmiTable(true); }
    } else if (tabId === 'users') {
        const s = document.getElementById('user-status-filter');
        if (s) { s.value = filterValue; if (typeof filterUserTable === 'function') filterUserTable(true); }
    }
}

function toggleSidebar(forceClose = false) {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (!sidebar || !overlay) return;
    if (forceClose || !sidebar.classList.contains('-translate-x-full')) {
        sidebar.classList.add('-translate-x-full');
        overlay.classList.add('hidden');
    } else {
        sidebar.classList.remove('-translate-x-full');
        overlay.classList.remove('hidden');
    }
}

// ====================================================================
// 6. AUTH, SECURITY, HEARTBEAT & DEVICE LOGS
// ====================================================================
let myDeviceId = null;
try {
    myDeviceId = localStorage.getItem('bdbank24_device_id');
    if (!myDeviceId) {
        myDeviceId = 'DEV_' + Math.floor(Math.random() * 1000000000) + '_' + Date.now();
        localStorage.setItem('bdbank24_device_id', myDeviceId);
    }
} catch (e) { myDeviceId = 'DEV_' + Date.now(); }

let myClientInfo = null;
let currentRequestIp = null;
let heartbeatInterval = null;
const alertSound = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');

async function fetchClientInfo() {
    try {
        const res = await fetch('https://api.ipify.org?format=json');
        const data = await res.json();
        myClientInfo = { ip: data.ip, device: navigator.userAgent };
    } catch (e) {
        myClientInfo = { ip: 'Unknown IP', device: navigator.userAgent };
    }
}
fetchClientInfo();

function hideAdminLoaderFast() {
    const loader = document.getElementById('initial-page-loader');
    if (loader && loader.style.visibility !== 'hidden') {
        loader.style.opacity = '0';
        setTimeout(() => { loader.style.visibility = 'hidden'; }, 180);
    }
}

function updateBrandNameUI() {
    const appName = localStorage.getItem('app_name') || 'amarloanbd.com';
    document.querySelectorAll('.app-brand-name').forEach(el => { el.innerText = appName; });
    const titleTag = document.getElementById('admin-page-title');
    if (titleTag) titleTag.innerText = appName + ' - এডমিন কন্ট্রোল প্যানেল';
    const inp = document.getElementById('input-app-name');
    if (inp && document.activeElement !== inp) inp.value = appName;
}

function initAdminSecurity() {
    try {
        if (!localStorage.getItem('app_name')) localStorage.setItem('app_name', 'amarloanbd.com');
        if (!localStorage.getItem('app_loan_fee_percent')) localStorage.setItem('app_loan_fee_percent', '5');
        if (!localStorage.getItem('app_verify_fee_percent')) localStorage.setItem('app_verify_fee_percent', '5');
        if (!localStorage.getItem('app_interest_rate')) localStorage.setItem('app_interest_rate', '3');
        localStorage.removeItem('admin_user');
        localStorage.removeItem('admin_pass');
    } catch (e) {}

    updateBrandNameUI();

    firebase.auth().onAuthStateChanged(async (user) => {
        if (user) {
            sessionStorage.setItem('admin_logged', 'true');
            document.getElementById('login-overlay')?.classList.add('hidden');
            const mailEl = document.getElementById('new_admin_user');
            if (mailEl) mailEl.value = user.email || '';
            startHeartbeat();
            attachAdminCoreListeners(true);
            window.firebaseDb.ref('banned_ips').on('value', (snap) => {
                if (typeof window.renderBannedList === 'function') window.renderBannedList(snap.val() || {});
            });

            // Open saved tab (or dashboard) using Lazy Module Loader
            const savedTab = localStorage.getItem('admin_active_tab') || 'dashboard';
            switchTab(savedTab);
        } else {
            sessionStorage.removeItem('admin_logged');
            clearInterval(heartbeatInterval);
            document.getElementById('login-overlay')?.classList.remove('hidden');
        }
        hideAdminLoaderFast();
    });
}

async function handleAdminLogin(e) {
    e.preventDefault();
    const emailInput = document.getElementById('admin_user_input').value.trim();
    const passInput = document.getElementById('admin_pass_input').value;
    const btn = document.getElementById('login-btn');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="bx bx-loader-alt bx-spin text-xl"></i> যাচাই হচ্ছে...';
    }
    try {
        await firebase.auth().signInWithEmailAndPassword(emailInput, passInput);
        sessionStorage.setItem('admin_logged', 'true');
        document.getElementById('login-overlay')?.classList.add('hidden');
        logDeviceLogin('Success');
        openCustomAlert('লগইন সফল!', 'স্বাগতম, এডমিন কন্ট্রোল প্যানেলে আপনাকে স্বাগতম।', 'success');
    } catch (err) {
        logDeviceLogin('Failed');
        openCustomAlert('লগইন ব্যর্থ!', 'ভুল ইমেইল বা পাসওয়ার্ড দেওয়া হয়েছে।', 'error');
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="bx bx-log-in-circle text-xl"></i> প্রবেশ করুন';
        }
    }
}

function startHeartbeat() {
    if (heartbeatInterval) clearInterval(heartbeatInterval);
    const sendBeat = () => {
        if (!firebase.auth().currentUser || !window.firebaseDb) return;
        window.firebaseDb.ref('active_session').set({
            device_id: myDeviceId,
            device: myClientInfo ? myClientInfo.device : 'Active Device',
            _server_time: Math.floor(Date.now() / 1000)
        }).catch(() => {});
    };
    sendBeat();
    heartbeatInterval = setInterval(sendBeat, 60000);
}

async function handleAdminLogout() {
    sessionStorage.removeItem('admin_logged');
    clearInterval(heartbeatInterval);
    try { await firebase.auth().signOut(); } catch (e) {}
    window.location.reload();
}

function showApprovalPopup(deviceId, req) {
    currentRequestIp = deviceId;
    alertSound.play().catch(() => {});
    const infoEl = document.getElementById('req-device-info');
    if (infoEl) infoEl.innerText = req.device || 'Unknown Device';
    document.getElementById('approval-modal')?.classList.remove('hidden');
}

async function respondLoginRequest(status) {
    document.getElementById('approval-modal')?.classList.add('hidden');
    try {
        const reqSnap = await window.firebaseDb.ref('login_requests/' + currentRequestIp).once('value');
        const req = reqSnap.val();
        if (!req) return;
        if (status === 'rejected') {
            const rc = (req.reject_count || 0) + 1;
            if (rc >= 5) {
                await window.firebaseDb.ref('banned_ips/' + currentRequestIp).set({ expires_at: Math.floor(Date.now() / 1000) + 7200, device: req.device });
                await window.firebaseDb.ref('login_requests/' + currentRequestIp).remove();
                openCustomAlert('ব্যানড', 'ডিভাইসটি ২ ঘণ্টার জন্য ব্যান করা হয়েছে।', 'error');
            } else {
                await window.firebaseDb.ref('login_requests/' + currentRequestIp).update({ status: 'rejected', reject_count: rc });
            }
        } else {
            await window.firebaseDb.ref('login_requests/' + currentRequestIp).update({ status: 'approved' });
            setTimeout(() => handleAdminLogout(), 2000);
        }
        currentRequestIp = null;
    } catch (e) {}
}

function logDeviceLogin(status) {
    let logs = [];
    try { logs = JSON.parse(localStorage.getItem('device_login_logs') || '[]'); } catch (e) {}
    const time = new Date().toLocaleString('bn-BD');
    const ua = navigator.userAgent;
    let device = 'Unknown Device';
    if (ua.includes('Windows')) device = 'Windows PC';
    else if (ua.includes('Android')) device = 'Android Mobile';
    else if (ua.includes('iPhone')) device = 'iPhone (iOS)';
    else if (ua.includes('Mac')) device = 'Mac OS';
    else device = ua.substring(0, 30) + '...';
    const ip = myClientInfo ? myClientInfo.ip : 'Unknown IP';
    logs.unshift({ time, ip, device, status });
    if (logs.length > 8) logs.pop();
    try { localStorage.setItem('device_login_logs', JSON.stringify(logs)); } catch (e) {}
    if (typeof window.renderDeviceLogs === 'function') window.renderDeviceLogs();
}

// ====================================================================
// 7. SMART FIREBASE LISTENERS (Diff-based Settings + Debounced Refresh)
// ====================================================================
let _coreListenersBound = false;
let _statsRefreshTimer = null;
let _exactCountFetchTimer = null;

function scheduleActiveTabRefresh(delayMs = 150) {
    if (_statsRefreshTimer) clearTimeout(_statsRefreshTimer);
    _statsRefreshTimer = setTimeout(() => {
        updateSidebarBadges();
        refreshActiveTabOnly();
    }, delayMs);
}

async function fetchExactTotalUserCount() {
    try {
        let url = firebaseConfig.databaseURL.replace(/\/$/, '') + '/users.json?shallow=true';
        const user = firebase.auth().currentUser;
        if (user) {
            try {
                const tok = await user.getIdToken();
                if (tok) url += '&auth=' + encodeURIComponent(tok);
            } catch (e) {}
        }
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        const count = (data && typeof data === 'object') ? Object.keys(data).length : 0;
        window.AdminStore.exactTotalUsersCount = count;
        window.exactTotalUsersCount = count;
        try { localStorage.setItem('admin_exact_total_users', String(count)); } catch (e) {}
        if (window.activeAdminTab === 'dashboard') {
            updateStatIfChanged('stat-total-users', count.toLocaleString('bn-BD'));
        }
    } catch (e) {}
}

function scheduleExactUserCountRefresh() {
    if (_exactCountFetchTimer) clearTimeout(_exactCountFetchTimer);
    _exactCountFetchTimer = setTimeout(fetchExactTotalUserCount, 6000);
}

function attachAdminCoreListeners(forceReattach = false) {
    if (!window.firebaseDb) return;
    if (_coreListenersBound && !forceReattach) return;

    const settingsRef = window.firebaseDb.ref('settings');
    const loansRef = window.firebaseDb.ref('loans');
    const usersRef = window.firebaseDb.ref('users').limitToLast(120);

    if (forceReattach) {
        try { settingsRef.off('value'); } catch (e) {}
        try { loansRef.off('value'); } catch (e) {}
        try { window.firebaseDb.ref('users').off('value'); } catch (e) {}
    }
    _coreListenersBound = true;

    fetchExactTotalUserCount();

    // Smart diff-based settings listener (NEVER rebuilds unrelated modules!)
    settingsRef.on('value', (snapshot) => {
        const data = snapshot.val();
        const changedKeys = [];
        const editingOrSavingPools = !!(window._poolsDirty || window._isAutoSavingPools);
        const protectedPoolKeys = ['app_gateway_pools', 'app_sendmoney_timer_min', 'app_cashout_timer_min'];

        if (data && typeof data === 'object') {
            Object.keys(data).forEach(key => {
                if (editingOrSavingPools && protectedPoolKeys.includes(key)) return;
                const val = typeof data[key] === 'object' ? JSON.stringify(data[key]) : String(data[key]);
                if (window.AdminStore.settingsMap[key] !== val) {
                    window.AdminStore.settingsMap[key] = val;
                    changedKeys.push(key);
                    try { localStorage.setItem(key, val); } catch (e) {}
                }
            });
        }

        const isFirstSync = !window.AdminStore.settingsSynced;
        window.AdminStore.settingsSynced = true;
        window._adminSettingsSynced = true;

        if (!isFirstSync && changedKeys.length === 0) return;

        if (isFirstSync || changedKeys.includes('app_name')) updateBrandNameUI();

        // Dispatch settings changes ONLY to loaded modules that actually care
        const sHook = window.AdminModuleHooks.settings;
        if (isModuleReady('settings') && sHook && typeof sHook.onSettingsChange === 'function') {
            sHook.onSettingsChange(changedKeys, isFirstSync);
        }

        const lHook = window.AdminModuleHooks.ledger;
        if (isModuleReady('ledger') && lHook && typeof lHook.onSettingsChange === 'function') {
            lHook.onSettingsChange(changedKeys, isFirstSync);
        }
    }, (err) => console.warn('Settings sync error:', err && err.message));

    // Fast single-pass loans listener
    let isFirstLoansSnapshot = !window._pendingAlertSeeded;
    loansRef.on('value', (snapshot) => {
        const data = snapshot.val();
        const rawList = data ? Object.values(data) : [];
        window.AdminStore.setLoansRaw(rawList);

        // Lightweight Pending Alert check
        try {
            const pendingList = window.AdminStore.realLoans.filter(l => l.status === 'পেন্ডিং');
            if (isFirstLoansSnapshot) {
                isFirstLoansSnapshot = false;
                window._pendingAlertSeeded = true;
                pendingList.forEach(l => window._knownPendingAlertIds.add(String(l.id)));
            } else {
                const newlyArrived = [];
                for (let i = 0; i < pendingList.length; i++) {
                    const idKey = String(pendingList[i].id);
                    if (!window._knownPendingAlertIds.has(idKey)) {
                        window._knownPendingAlertIds.add(idKey);
                        newlyArrived.push(pendingList[i]);
                    }
                }
                if (newlyArrived.length > 0) {
                    newlyArrived.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
                    triggerNewPendingPaymentAlert(newlyArrived[0], newlyArrived.length);
                }
            }
            if (window._activeAlertLoanId && !pendingList.some(l => String(l.id) === String(window._activeAlertLoanId))) {
                dismissLivePendingAlert();
            }
        } catch (e) {}

        scheduleActiveTabRefresh(120);
    }, (err) => {
        console.warn('Loans sync error:', err && err.message);
        openCustomAlert('ফায়ারবেস সিঙ্ক এরর', 'লোন ডেটা আনতে সমস্যা হচ্ছে: ' + ((err && err.message) || 'Unknown Error'), 'error');
    });

    // Users listener (limited to last 120)
    let isFirstUsersLoad = true;
    usersRef.on('value', (snapshot) => {
        const data = snapshot.val();
        window.AdminStore.setUsersRaw(data ? Object.values(data) : []);
        if (isFirstUsersLoad) isFirstUsersLoad = false;
        else scheduleExactUserCountRefresh();
        scheduleActiveTabRefresh(160);
    }, (err) => console.warn('Users sync error:', err && err.message));
}

// ====================================================================
// 8. LIVE PENDING PAYMENT ALERT ENGINE (Sound, Vibration, Pocket Mode)
// ====================================================================
window._knownPendingAlertIds = window._knownPendingAlertIds || new Set();
window._pendingAlertSeeded = false;
window._activeAlertLoanId = null;
window._activeAlertLoanType = 'LOAN';
window._pocketWakeLockSentinel = null;
window._pocketModeRequested = false;

function isPendingAlertSoundEnabled() {
    try { return localStorage.getItem('admin_pending_sound_on') !== 'false'; } catch (e) { return true; }
}

function getOrCreateAdminAudioCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!window._adminPendingAudioCtx) window._adminPendingAudioCtx = new Ctx();
    if (window._adminPendingAudioCtx.state === 'suspended') window._adminPendingAudioCtx.resume().catch(() => {});
    return window._adminPendingAudioCtx;
}

function unlockAdminPendingAudio() {
    try {
        const ctx = getOrCreateAdminAudioCtx();
        if (!ctx) return;
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        gain.gain.value = 0.0001;
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.02);
    } catch (e) {}
}
document.addEventListener('pointerdown', unlockAdminPendingAudio, { once: true });

function playPendingPaymentChime() {
    try {
        const ctx = getOrCreateAdminAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const playTone = (freq, startOffset, duration, peakGain) => {
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + startOffset);
            gain.gain.setValueAtTime(0.001, now + startOffset);
            gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now + startOffset); osc.stop(now + startOffset + duration + 0.02);
        };
        playTone(587.33, 0, 0.12, 0.22);
        playTone(880.00, 0.11, 0.28, 0.26);
    } catch (e) {}
}

function requestAdminNotificationPerm() {
    try {
        if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
    } catch (e) {}
}

function updatePendingAlertButtonsUI() {
    const soundOn = isPendingAlertSoundEnabled();
    const btnSound = document.getElementById('btn-toggle-pending-sound');
    const pill = document.getElementById('pending-alert-status-pill');
    const btnPocket = document.getElementById('btn-toggle-pocket-mode');

    if (btnSound) {
        btnSound.innerHTML = soundOn ? '<i class="bx bx-volume-full text-sm"></i> সাউন্ড চালু' : '<i class="bx bx-volume-mute text-sm"></i> সাউন্ড বন্ধ';
        btnSound.className = soundOn
            ? 'px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 text-[11px] font-bold flex items-center gap-1 transition-colors'
            : 'px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-600 text-[11px] font-bold flex items-center gap-1 transition-colors';
    }
    if (pill) {
        pill.innerText = soundOn ? 'সাউন্ড চালু' : 'সাউন্ড বন্ধ';
        pill.className = soundOn
            ? 'text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full'
            : 'text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700 px-2.5 py-0.5 rounded-full';
    }
    if (btnPocket) {
        const pocketOn = !!window._pocketModeRequested;
        btnPocket.innerHTML = pocketOn ? '<i class="bx bx-mobile-vibration text-sm"></i> পকেট মোড: চালু' : '<i class="bx bx-mobile-vibration text-sm"></i> পকেট মোড: বন্ধ';
        btnPocket.className = pocketOn
            ? 'px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-bold flex items-center gap-1 transition-colors'
            : 'px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-500/30 text-[11px] font-bold flex items-center gap-1 transition-colors';
    }
}

function togglePendingAlertSound() {
    const nextState = !isPendingAlertSoundEnabled();
    try { localStorage.setItem('admin_pending_sound_on', nextState ? 'true' : 'false'); } catch (e) {}
    unlockAdminPendingAudio();
    if (nextState) {
        requestAdminNotificationPerm();
        playPendingPaymentChime();
        if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
    }
    updatePendingAlertButtonsUI();
}

async function acquirePocketWakeLock() {
    try {
        if ('wakeLock' in navigator) {
            window._pocketWakeLockSentinel = await navigator.wakeLock.request('screen');
            window._pocketWakeLockSentinel.addEventListener('release', () => { window._pocketWakeLockSentinel = null; });
        }
    } catch (e) {}
}

async function togglePocketWakeMode() {
    unlockAdminPendingAudio();
    requestAdminNotificationPerm();
    window._pocketModeRequested = !window._pocketModeRequested;
    if (window._pocketModeRequested) {
        await acquirePocketWakeLock();
        playPendingPaymentChime();
        if (navigator.vibrate) navigator.vibrate([150, 70, 150]);
    } else if (window._pocketWakeLockSentinel) {
        try { await window._pocketWakeLockSentinel.release(); } catch (e) {}
        window._pocketWakeLockSentinel = null;
    }
    updatePendingAlertButtonsUI();
}

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && window._pocketModeRequested && !window._pocketWakeLockSentinel) acquirePocketWakeLock();
});

function testPendingAlertSound() {
    unlockAdminPendingAudio();
    requestAdminNotificationPerm();
    playPendingPaymentChime();
    if (navigator.vibrate) navigator.vibrate([160, 80, 160]);
    const pill = document.getElementById('pending-alert-status-pill');
    if (pill) { pill.innerText = '✓ টেস্ট সাউন্ড বেজেছে'; setTimeout(updatePendingAlertButtonsUI, 2000); }
}

function showLivePendingAlertBanner(loan, totalNewCount = 1) {
    const box = document.getElementById('live-pending-alert-box');
    if (!box || !loan) return;
    window._activeAlertLoanId = loan.id;
    window._activeAlertLoanType = loan.type || 'LOAN';

    const isCashout = loan.type === 'CASHOUT';
    const isEmi = loan.type === 'EMI';
    const mainAmt = parseAdminAmount(loan.amount || 0);
    const paidAmt = getPaidAmountForReceipt(loan);
    const methodTxt = loan.matchedGateway || loan.paymentMethod || loan.savingsMethod || 'MFS';
    const appIdStr = loan.appId || ('#PF-' + String(loan.id).slice(-5));

    const typeBadge = document.getElementById('lpa-type-badge');
    const extraEl = document.getElementById('lpa-extra-count');
    const userEl = document.getElementById('lpa-user');
    const amtEl = document.getElementById('lpa-amount');
    const recTrxEl = document.getElementById('lpa-receiver-trx');

    if (typeBadge) typeBadge.innerText = isCashout ? 'নতুন পেন্ডিং সঞ্চয় জমা / উত্তোলন!' : (isEmi ? 'নতুন পেন্ডিং কিস্তি (EMI)!' : 'নতুন পেন্ডিং লোন আবেদন!');
    if (extraEl) {
        if (totalNewCount > 1) { extraEl.innerText = `+ মোট ${totalNewCount} টি নতুন`; extraEl.classList.remove('hidden'); }
        else extraEl.classList.add('hidden');
    }
    if (userEl) userEl.innerText = `${loan.name || 'গ্রাহক'} (ID: ${loan.userId || '-'}) • ${appIdStr}`;
    if (amtEl) amtEl.innerText = `৳ ${paidAmt.toLocaleString('bn-BD')} (${methodTxt}) | মূল: ৳ ${mainAmt.toLocaleString('bn-BD')}`;
    if (recTrxEl) recTrxEl.innerText = `প্রাপক: ${loan.receiverPhone || 'সংরক্ষিত নেই'} | প্রেরক: ${loan.senderPhone || loan.savingsSenderPhone || loan.phone || '-'} | Trx: ${loan.rawTrx || loan.trx || 'N/A'}`;
    box.classList.remove('hidden');
}

function dismissLivePendingAlert() {
    document.getElementById('live-pending-alert-box')?.classList.add('hidden');
    window._activeAlertLoanId = null;
}

function goToLiveAlertTab() {
    const t = window._activeAlertLoanType === 'CASHOUT' ? 'cashouts' : (window._activeAlertLoanType === 'EMI' ? 'emi' : 'loan-apply');
    switchTabWithFilter(t, 'পেন্ডিং');
}

function openLiveAlertQuickCheck() {
    if (!window._activeAlertLoanId) return goToLiveAlertTab();
    const loan = window.AdminStore.loansById.get(String(window._activeAlertLoanId));
    if (loan && getReceiptImgUrl(loan)) openReceiptZoomModal(loan.id, false);
    else goToLiveAlertTab();
}

function triggerNewPendingPaymentAlert(loan, totalNewCount = 1) {
    if (!loan) return;
    if (isPendingAlertSoundEnabled()) {
        playPendingPaymentChime();
        if (navigator.vibrate) { try { navigator.vibrate([180, 90, 180]); } catch (e) {} }
    }
    showLivePendingAlertBanner(loan, totalNewCount);
    try {
        if ('Notification' in window && Notification.permission === 'granted') {
            const title = loan.type === 'CASHOUT' ? 'নতুন পেন্ডিং সঞ্চয় জমা!' : (loan.type === 'EMI' ? 'নতুন পেন্ডিং কিস্তি!' : 'নতুন পেন্ডিং লোন আবেদন!');
            const body = `${loan.name || 'গ্রাহক'} (${loan.userId || '-'}) • ৳ ${getPaidAmountForReceipt(loan).toLocaleString('bn-BD')}`;
            const notif = new Notification(title, { body, tag: 'pending_' + loan.id });
            notif.onclick = () => { try { window.focus(); } catch (e) {} openLiveAlertQuickCheck(); notif.close(); };
        }
    } catch (e) {}
}

// ====================================================================
// 9. SHARED MODALS, CLIPBOARD, IMAGE VIEWER & EDIT LOAN
// ====================================================================
let activeActionModal = null;

function openCustomAlert(title, message, type = 'info') {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-message').innerText = message;
    document.getElementById('modal-cancel-btn').classList.add('hidden');
    const confirmBtn = document.getElementById('modal-confirm-btn');
    confirmBtn.className = 'w-full py-3 bg-primary-700 hover:bg-primary-600 text-white rounded-xl font-bold text-xs shadow-md transition-transform active:scale-95';
    confirmBtn.innerText = 'ঠিক আছে';
    const iconBg = document.getElementById('modal-icon-bg');
    const icon = document.getElementById('modal-icon');
    if (type === 'success') {
        iconBg.className = 'w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-emerald-500/20 text-emerald-400';
        icon.className = 'bx bx-check-circle text-4xl';
    } else if (type === 'error') {
        iconBg.className = 'w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-red-500/20 text-red-400';
        icon.className = 'bx bx-x-circle text-4xl';
    } else {
        iconBg.className = 'w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-blue-500/20 text-blue-400';
        icon.className = 'bx bx-info-circle text-4xl';
    }
    activeActionModal = null;
    showModalDOM();
}

function promptSecurityPin(title, message, callback) {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-message').innerText = message;
    document.getElementById('modal-cancel-btn').classList.remove('hidden');
    const confirmBtn = document.getElementById('modal-confirm-btn');
    confirmBtn.className = 'w-1/2 py-3 bg-primary-700 hover:bg-primary-600 text-white rounded-xl font-bold text-xs shadow-md transition-transform active:scale-95';
    confirmBtn.innerText = 'কনফার্ম করুন';
    document.getElementById('modal-icon-bg').className = 'w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-orange-500/20 text-orange-400';
    document.getElementById('modal-icon').className = 'bx bx-shield-quarter text-4xl';
    activeActionModal = callback;
    showModalDOM();
}

function showModalDOM() {
    const modal = document.getElementById('custom-modal');
    const card = document.getElementById('modal-card');
    modal.classList.remove('hidden');
    setTimeout(() => { modal.classList.remove('opacity-0'); card.classList.remove('scale-90'); }, 10);
}

function closeCustomModal() {
    const modal = document.getElementById('custom-modal');
    const card = document.getElementById('modal-card');
    modal.classList.add('opacity-0');
    card.classList.add('scale-90');
    setTimeout(() => { modal.classList.add('hidden'); activeActionModal = null; }, 220);
}

function executeModalAction() {
    if (activeActionModal) {
        const fn = activeActionModal;
        closeCustomModal();
        setTimeout(() => fn(), 240);
    } else {
        closeCustomModal();
    }
}

window._modalCopyValues = { user: '', sender: '', receiver: '', amount: '', trx: '', appid: '' };

function copyTextInstant(btnEl, rawText) {
    const txt = String(rawText || '').trim();
    if (!txt || txt === '-' || txt === 'N/A') return;
    const showCopied = () => {
        if (!btnEl) return;
        if (!btnEl.dataset.origHtml) btnEl.dataset.origHtml = btnEl.innerHTML;
        if (!btnEl.dataset.origCls) btnEl.dataset.origCls = btnEl.className;
        btnEl.innerHTML = '<i class="bx bx-check"></i> কপি';
        btnEl.className = btnEl.dataset.origCls.replace(/bg-slate-\d+/g, 'bg-emerald-600').replace(/text-slate-\d+/g, 'text-white').replace(/border-slate-\d+/g, 'border-emerald-400');
        clearTimeout(btnEl._copyTimer);
        btnEl._copyTimer = setTimeout(() => { btnEl.innerHTML = btnEl.dataset.origHtml; btnEl.className = btnEl.dataset.origCls; }, 1400);
    };
    const fallback = () => {
        try {
            const ta = document.createElement('textarea');
            ta.value = txt; ta.style.position = 'fixed'; ta.style.left = '-9999px';
            document.body.appendChild(ta); ta.focus(); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
            showCopied();
        } catch (e) {}
    };
    if (!window.isSecureContext || !navigator.clipboard || !navigator.clipboard.writeText) return fallback();
    navigator.clipboard.writeText(txt).then(showCopied).catch(fallback);
}

function copyAdminField(btnEl, fieldKey) { copyTextInstant(btnEl, (window._modalCopyValues && window._modalCopyValues[fieldKey]) || ''); }
function copyFromDataAttr(btnEl) { if (btnEl) copyTextInstant(btnEl, btnEl.getAttribute('data-copy') || ''); }

function setReceiptZoom(scale) {
    const img = document.getElementById('nid-viewer-img');
    if (img) {
        img.style.transform = `scale(${scale})`;
        img.style.marginBottom = scale > 1 ? ((scale - 1) * 260) + 'px' : '0px';
    }
    const btns = { 'zoom-btn-1': 1, 'zoom-btn-15': 1.5, 'zoom-btn-2': 2.2 };
    Object.keys(btns).forEach(id => {
        const b = document.getElementById(id);
        if (b) b.className = btns[id] === scale ? 'px-2.5 py-1 rounded-lg bg-primary-600 text-white text-[11px] font-bold' : 'px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold';
    });
}

function openNidViewer(imgUrl, titleText = 'ডকুমেন্ট প্রিভিউ') {
    if (!imgUrl || imgUrl.startsWith('blob:')) return openCustomAlert('ছবি নেই', 'এই ডকুমেন্টের কোনো সার্ভার ছবি নেই।', 'info');
    document.getElementById('viewer-match-top')?.classList.add('hidden');
    document.getElementById('vm-btn-approve')?.classList.add('hidden');
    document.getElementById('vm-btn-reject')?.classList.add('hidden');
    const img = document.getElementById('nid-viewer-img');
    if (img) img.src = imgUrl;
    setReceiptZoom(1);
    const title = document.getElementById('nid-viewer-title');
    if (title) title.innerHTML = `<i class="bx bx-image text-primary-500 text-xl"></i> ${sanitizeInput(titleText)}`;
    const link = document.getElementById('nid-viewer-open-link');
    if (link) link.href = imgUrl;
    const modal = document.getElementById('nid-viewer-modal');
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
}

function openReceiptZoomModal(loanId, isSecond = false) {
    const loan = window.AdminStore.loansById.get(String(loanId));
    if (!loan) return;
    const imgUrl = isSecond ? (loan.savingsScreenshot2 || loan.paymentScreenshot2 || '') : getReceiptImgUrl(loan);
    if (!imgUrl) return openCustomAlert('স্ক্রিনশট নেই', 'এই আবেদনের কোনো স্ক্রিনশট ছবি পাওয়া যায়নি।', 'info');

    const driveUrl = isSecond ? (loan.driveViewUrl2 || imgUrl) : (loan.driveViewUrl || imgUrl);
    const catTitle = loan.type === 'CASHOUT' ? `সঞ্চয় জমা ${isSecond ? '(২য়)' : ''} ভেরিফিকেশন` : (loan.type === 'EMI' ? `কিস্তি-${loan.installmentNumber || ''} ভেরিফিকেশন` : `বাংলাদেশ ব্যাংক ফি ভেরিফিকেশন`);
    const senderNum = loan.senderPhone || loan.savingsSenderPhone || loan.phone || 'N/A';
    const receiverNum = isSecond ? (loan.receiverPhone2 || loan.receiverPhone || '') : (loan.receiverPhone || '');
    const receiverType = isSecond ? (loan.receiverType2 || loan.receiverType || '') : (loan.receiverType || '');
    const trxVal = isSecond ? (loan.secondTrx || 'N/A') : (loan.rawTrx || loan.trx || 'N/A');
    const paidAmt = isSecond ? parseAdminAmount(loan.paidAmount2 || 0) : getPaidAmountForReceipt(loan);
    const baseMethodTxt = loan.matchedGateway || loan.paymentMethod || loan.savingsMethod || 'MFS';
    const methodTxt = loan.gatewayLabel ? `${baseMethodTxt} (${loan.gatewayLabel})` : baseMethodTxt;
    const appIdStr = loan.appId || ('#PF-' + String(loan.id).slice(-5));
    const safeName = sanitizeInput(loan.name || 'User').replace(/'/g, '');

    window._modalCopyValues = { user: loan.userId || loan.name || '', sender: senderNum, receiver: receiverNum || '', amount: String(paidAmt), trx: trxVal, appid: appIdStr };

    document.getElementById('nid-viewer-title').innerHTML = `<i class="bx bx-receipt text-amber-400 text-xl"></i> ${catTitle}`;
    document.getElementById('vm-top-user').innerText = `${loan.userId || '-'} (${loan.name || 'User'})`;
    document.getElementById('vm-top-sender').innerText = senderNum;
    document.getElementById('vm-top-receiver').innerText = receiverNum ? `${receiverNum} (${methodTxt}${receiverType ? ' • ' + receiverType : ''})` : `সংরক্ষিত নেই (${methodTxt})`;
    document.getElementById('vm-top-amount').innerText = `নির্ধারিত টাকা: ৳ ${paidAmt.toLocaleString('bn-BD')} | ${methodTxt}`;
    document.getElementById('vm-top-trx').innerText = trxVal;
    document.getElementById('vm-top-appid-status').innerText = `${appIdStr} • ${loan.status || 'পেন্ডিং'}`;
    document.getElementById('viewer-match-top').classList.remove('hidden');

    const btnApp = document.getElementById('vm-btn-approve');
    const btnRej = document.getElementById('vm-btn-reject');
    if (loan.status === 'পেন্ডিং' || loan.status === 'অসম্পূর্ণ' || loan.isAutoDraft) {
        btnApp.classList.remove('hidden'); btnRej.classList.remove('hidden');
        btnApp.onclick = () => { closeNidViewer(); confirmLoanStatus(loan.id, 'এপ্রুভড', safeName); };
        btnRej.onclick = () => { closeNidViewer(); confirmLoanStatus(loan.id, 'বাতিল', safeName); };
    } else {
        btnApp.classList.add('hidden'); btnRej.classList.add('hidden');
    }

    document.getElementById('nid-viewer-img').src = imgUrl;
    document.getElementById('nid-viewer-open-link').href = driveUrl;
    setReceiptZoom(1);
    const modal = document.getElementById('nid-viewer-modal');
    modal.classList.remove('hidden'); modal.classList.add('flex');
}

function closeNidViewer() {
    const modal = document.getElementById('nid-viewer-modal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
    setReceiptZoom(1);
}

function openEditLoanModal(loanId) {
    const target = window.AdminStore.loansById.get(String(loanId));
    if (!target) return;
    document.getElementById('edit_loan_id').value = target.id;
    document.getElementById('edit_loan_amount').value = target.amount || '0';
    document.getElementById('edit_loan_deposit_fee').value = target.depositFee || '0';
    document.getElementById('edit_loan_duration').value = target.duration || '';
    const modal = document.getElementById('edit-loan-modal');
    modal.classList.remove('hidden'); modal.classList.add('flex');
}

function closeEditLoanModal() {
    const modal = document.getElementById('edit-loan-modal');
    modal.classList.add('hidden'); modal.classList.remove('flex');
}

async function saveEditedLoan(e) {
    e.preventDefault();
    const loanId = document.getElementById('edit_loan_id').value;
    const newAmount = document.getElementById('edit_loan_amount').value.trim();
    const newFee = document.getElementById('edit_loan_deposit_fee').value.trim();
    const newDuration = document.getElementById('edit_loan_duration').value.trim();
    if (!loanId || !newAmount) return;

    const updates = { amount: newAmount, depositFee: newFee, duration: newDuration };
    try {
        await window.firebaseDb.ref('loans/' + loanId).update(updates);
        window.AdminStore.patchLoanLocal(loanId, updates);
        closeEditLoanModal();
        loadStatsAndTables();
        openCustomAlert('আপডেট সফল!', 'আবেদনের এমাউন্ট ও তথ্য সফলভাবে আপডেট করা হয়েছে।', 'success');
    } catch (err) {
        openCustomAlert('আপডেট ব্যর্থ!', 'ফায়ারবেস এরর: ' + ((err && err.message) || 'Unknown Error'), 'error');
    }
}

// ====================================================================
// 10. RELIABLE ACTIONS: APPROVE / REJECT / DELETE / VERIFY / NOTIFY
// ====================================================================
function pushUserNotification(title, message, targetPhone = 'ALL') {
    let notifs = [];
    try {
        notifs = JSON.parse(localStorage.getItem('user_notifications') || '[]');
        if (!Array.isArray(notifs)) notifs = [];
    } catch (e) { notifs = []; }

    notifs.unshift({
        id: Date.now(),
        title,
        message,
        target: targetPhone || 'ALL',
        time: new Date().toLocaleString('bn-BD')
    });
    if (notifs.length > 30) notifs = notifs.slice(0, 30);
    return saveSettingToFirebase('user_notifications', JSON.stringify(notifs));
}

async function syncStatusToGoogleLedger(loanOrId, newStatus) {
    try {
        const isObj = (loanOrId && typeof loanOrId === 'object');
        await fetch(getAdminDriveApiUrl(), {
            method: 'POST',
            redirect: 'follow',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
                action: 'updateStatus',
                recordId: isObj ? String(loanOrId.id || '') : String(loanOrId || ''),
                trxId: isObj ? String(loanOrId.rawTrx || loanOrId.trx || '') : '',
                imageHash: isObj ? String(loanOrId.imageHash || '') : '',
                status: String(newStatus || '')
            })
        });
    } catch (err) {
        console.warn('Google Ledger status sync skipped:', err);
    }
}

function confirmLoanStatus(id, status, name) {
    promptSecurityPin(
        `আবেদন ${status} কনফার্ম করুন`,
        `আপনি কি নিশ্চিত যে "${name}" এর আবেদনটি ${status} করতে চান?`,
        async () => {
            const existingLoan = window.AdminStore.loansById.get(String(id)) || null;
            const targetId = existingLoan ? (existingLoan.userId || existingLoan.phone || existingLoan.userPhone || 'ALL') : 'ALL';
            const isMainLoan = existingLoan ? (!existingLoan.type || existingLoan.type === 'LOAN') : false;

            const updateObj = { status: status, isAutoDraft: false, failReason: '' };
            const existingRealTrx = existingLoan ? String(existingLoan.rawTrx || existingLoan.trx || '').trim() : '';
            const isMissingTrx = !existingRealTrx || existingRealTrx === 'TrxID দেওয়া হয়নি' || existingRealTrx === 'N/A';

            if (status === 'এপ্রুভড') {
                updateObj.approvedAt = Date.now();
                if (existingLoan) {
                    if (isMissingTrx) { updateObj.trx = 'MANUAL-ADMIN'; updateObj.rawTrx = 'MANUAL-ADMIN'; }
                    else if (!existingLoan.rawTrx) { updateObj.rawTrx = existingRealTrx.split(' ')[0]; }
                    if (!getReceiptImgUrl(existingLoan)) updateObj.manualApproved = true;
                }
            }

            try {
                // Step A: Await real Firebase update so errors are NEVER hidden!
                await window.firebaseDb.ref('loans/' + id).update(updateObj);

                // Step B: Update memory & active UI immediately
                window.AdminStore.patchLoanLocal(id, updateObj);
                loadStatsAndTables();

                // Step C: Background non-blocking ledger sync & notification
                syncStatusToGoogleLedger(existingLoan || id, status);
                const notifMsg = status === 'এপ্রুভড'
                    ? (isMainLoan
                        ? `অভিনন্দন ${name}! আপনার লোন অনুমোদিত হয়েছে এবং বাংলাদেশ ব্যাংক কর্তৃক ফি-সহ মেইন ব্যালেন্সে যোগ করা হয়েছে।`
                        : `অভিনন্দন ${name}! আপনার আবেদনটি সফলভাবে অনুমোদিত (Approved) হয়েছে।`)
                    : `দুঃখিত ${name}, আপনার আবেদনটি যাচাই শেষে বাতিল করা হয়েছে। বিস্তারিত জানতে সাপোর্টে যোগাযোগ করুন।`;
                pushUserNotification(`আবেদন ${status} হয়েছে`, notifMsg, targetId);

                openCustomAlert('সফল!', `আবেদনটি সফলভাবে ${status} করা হয়েছে এবং ইউজারের ইনবক্সে নোটিফিকেশন পাঠানো হয়েছে!`, 'success');
            } catch (err) {
                openCustomAlert('এপ্রুভ/আপডেট ব্যর্থ!', 'ফায়ারবেসে আপডেট করতে সমস্যা হয়েছে: ' + ((err && (err.code || err.message)) || 'Unknown Error'), 'error');
            }
        }
    );
}

function confirmDeleteLoan(id, name, type) {
    const label = type === 'CASHOUT' ? 'ক্যাশ আউট রিকোয়েস্ট' : (type === 'EMI' ? 'কিস্তি পেমেন্ট' : 'লোন আবেদন');
    promptSecurityPin(
        `${label} ডিলেট কনফার্ম করুন`,
        `আপনি কি নিশ্চিত যে "${name}" এর ${label} রেকর্ডটি স্থায়ীভাবে মুছে ফেলতে চান?`,
        async () => {
            const targetLoan = window.AdminStore.loansById.get(String(id)) || id;
            try {
                await window.firebaseDb.ref('loans/' + id).remove();
                window.AdminStore.removeLoansLocal([id]);
                syncStatusToGoogleLedger(targetLoan, 'ডিলিটেড');
                loadStatsAndTables();
                openCustomAlert('ডিলেট সফল!', `${label} সফলভাবে মুছে ফেলা হয়েছে!`, 'success');
            } catch (err) {
                openCustomAlert('ডিলিট ব্যর্থ!', 'এরর: ' + ((err && err.message) || 'Unknown Error'), 'error');
            }
        }
    );
}

function deleteSelectedLoans(containerClass) {
    const selected = Array.from(document.querySelectorAll('.' + containerClass + ':checked')).map(c => c.value);
    if (selected.length === 0) return openCustomAlert('সতর্কতা', 'কোনো রিকোয়েস্ট সিলেক্ট করা হয়নি!', 'info');
    promptSecurityPin('ডিলিট কনফার্ম', `আপনি কি সিলেক্ট করা ${selected.length} টি রিকোয়েস্ট একসাথে ডিলিট করতে চান?`, async () => {
        try {
            await batchRemoveFromFirebase('loans', selected);
            window.AdminStore.removeLoansLocal(selected);
            loadStatsAndTables();
            openCustomAlert('সফল', `${selected.length} টি ডেটা দ্রুত মুছে ফেলা হয়েছে।`, 'success');
        } catch (err) {
            openCustomAlert('ডিলিট ব্যর্থ!', 'এরর: ' + ((err && err.message) || 'Unknown Error'), 'error');
        }
    });
}

function deleteSelectedUsers() {
    const selected = Array.from(document.querySelectorAll('.chk-users:checked')).map(c => c.value);
    if (selected.length === 0) return openCustomAlert('সতর্কতা', 'কোনো ইউজার সিলেক্ট করা হয়নি!', 'info');
    promptSecurityPin('ডিলিট কনফার্ম', `আপনি কি সিলেক্ট করা ${selected.length} জন ইউজারকে ডিলিট করতে চান?`, async () => {
        try {
            await batchRemoveFromFirebase('users', selected);
            window.AdminStore.removeUsersLocal(selected);
            const chkAll = document.getElementById('checkAllUsers');
            if (chkAll) chkAll.checked = false;
            loadStatsAndTables();
            openCustomAlert('সফল', `${selected.length} জন ইউজার মুছে ফেলা হয়েছে।`, 'success');
        } catch (err) {
            openCustomAlert('ডিলিট ব্যর্থ!', 'এরর: ' + ((err && err.message) || 'Unknown Error'), 'error');
        }
    });
}

function confirmVerifyUser(id, name) {
    promptSecurityPin('প্রোফাইল ভেরিফাই কনফার্ম করুন', `আপনি কি নিশ্চিত যে ইউজার "${name}" এর একাউন্টটি ভেরিফাইড (Verified) করতে চান?`, async () => {
        const u = window.AdminStore.usersById.get(String(id));
        const targetId = u ? (u.userId || u.phone || 'ALL') : 'ALL';
        try {
            await window.firebaseDb.ref('users/' + id).update({ verified: true });
            window.AdminStore.patchUserLocal(id, { verified: true });
            pushUserNotification('প্রোফাইল ভেরিফাইড ✅', `অভিনন্দন ${name}! আপনার প্রোফাইল সফলভাবে ভেরিফাইড হয়েছে।`, targetId);
            loadStatsAndTables();
            openCustomAlert('ভেরিফাইড সফল!', 'ইউজার প্রোফাইল সফলভাবে ভেরিফাইড করা হয়েছে!', 'success');
        } catch (err) {
            openCustomAlert('ব্যর্থ!', (err && err.message) || 'Unknown Error', 'error');
        }
    });
}

function confirmUnverifyUser(id, name) {
    promptSecurityPin('আন-ভেরিফাই কনফার্ম করুন', `আপনি কি নিশ্চিত যে ইউজার "${name}" এর ভেরিফাইড স্ট্যাটাস বাতিল করতে চান?`, async () => {
        try {
            await window.firebaseDb.ref('users/' + id).update({ verified: false });
            window.AdminStore.patchUserLocal(id, { verified: false });
            loadStatsAndTables();
            openCustomAlert('সম্পন্ন!', 'ইউজার প্রোফাইল আনভেরিফাইড করা হয়েছে।', 'info');
        } catch (err) {
            openCustomAlert('ব্যর্থ!', (err && err.message) || 'Unknown Error', 'error');
        }
    });
}

function confirmDeleteUser(id, name) {
    promptSecurityPin('ইউজার ডিলিট কনফার্ম করুন', `আপনি কি নিশ্চিত যে ইউজার "${name}" এর একাউন্টটি স্থায়ীভাবে মুছে ফেলতে চান?`, async () => {
        try {
            await window.firebaseDb.ref('users/' + id).remove();
            window.AdminStore.removeUsersLocal([id]);
            loadStatsAndTables();
            openCustomAlert('ডিলিট সফল!', `ইউজার "${name}" সফলভাবে মুছে ফেলা হয়েছে!`, 'success');
        } catch (err) {
            openCustomAlert('ডিলিট ব্যর্থ!', (err && err.message) || 'Unknown Error', 'error');
        }
    });
}

async function uploadFileToHostinger(fileInput, successCallback) {
    const file = fileInput.files ? fileInput.files[0] : fileInput;
    if (!file) return;
    openCustomAlert('অপেক্ষা করুন...', 'ছবি সরাসরি আপনার Google Drive-এ আপলোড হচ্ছে।', 'info');
    try {
        const base64Str = await fileToBase64Admin(file);
        const driveRes = await fetch(getAdminDriveApiUrl(), {
            method: 'POST',
            redirect: 'follow',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
                imageBase64: base64Str,
                mimeType: file.type || 'image/jpeg',
                category: 'brand',
                userId: 'ADMIN',
                userName: 'Admin Panel'
            })
        });
        const driveData = JSON.parse(await driveRes.text());
        if (driveData && driveData.success && driveData.url) {
            successCallback(driveData.url);
        } else {
            openCustomAlert('আপলোড ব্যর্থ!', (driveData && driveData.error) || 'Google Drive-এ ছবি আপলোড করা যায়নি।', 'error');
        }
    } catch (error) {
        openCustomAlert('সার্ভার এরর!', 'Google Drive-এ কানেক্ট করতে সমস্যা হচ্ছে।', 'error');
    }
}

// ====================================================================
// 11. SHARED PAGINATION & LEDGER DETAIL MODAL HELPERS
// ====================================================================
function renderPaginationButtons(totalItems, currentPage, containerId, actionFunctionName, perPage = 12) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const totalPages = Math.ceil(totalItems / perPage);
    if (totalPages <= 1) { container.innerHTML = ''; return; }
    let html = `<button onclick="${actionFunctionName}(${currentPage - 1})" ${currentPage === 1 ? 'disabled class="px-3 py-1.5 bg-slate-800 text-slate-500 rounded cursor-not-allowed text-xs"' : 'class="px-3 py-1.5 bg-slate-700 hover:bg-primary-600 text-white rounded transition-colors text-xs"'}>&laquo; Prev</button>`;
    const startPage = Math.max(1, currentPage - 1), endPage = Math.min(totalPages, currentPage + 1);
    for (let i = startPage; i <= endPage; i++) {
        html += i === currentPage
            ? `<button class="px-3 py-1.5 bg-primary-700 text-white font-bold rounded shadow-md text-xs">${i}</button>`
            : `<button onclick="${actionFunctionName}(${i})" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded transition-colors text-xs">${i}</button>`;
    }
    html += `<button onclick="${actionFunctionName}(${currentPage + 1})" ${currentPage === totalPages ? 'disabled class="px-3 py-1.5 bg-slate-800 text-slate-500 rounded cursor-not-allowed text-xs"' : 'class="px-3 py-1.5 bg-slate-700 hover:bg-primary-600 text-white rounded transition-colors text-xs"'}>Next &raquo;</button>`;
    container.innerHTML = html;
}

function closeLedgerDetailModal() {
    const modal = document.getElementById('ledger-detail-modal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
}

// ====================================================================
// 12. CORE STARTUP
// ====================================================================
window.addEventListener('DOMContentLoaded', () => {
    updatePendingAlertButtonsUI();
    idbLoadInitialCache();
    initAdminSecurity();
    setTimeout(() => {
        if (!firebase.auth().currentUser && sessionStorage.getItem('admin_logged') !== 'true') {
            document.getElementById('login-overlay')?.classList.remove('hidden');
        }
        hideAdminLoaderFast();
    }, 4500);
});