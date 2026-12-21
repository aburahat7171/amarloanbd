// ====================================================================
// MODULE: modules/admin-settings.js
// Brand/Banks/Fees/Certs/Gallery/Drive, WhatsApp/Headline/About,
// Inbox Notifications & Security Settings (Smart Diff Updates)
// ====================================================================

(function injectSettingsTemplates() {
    const mount = document.getElementById('mount-settings');
    if (!mount || document.getElementById('tab-brand')) return;

    const driveFolder = sanitizeInput(localStorage.getItem('app_drive_folder_url') || DEFAULT_DRIVE_FOLDER_URL);

    mount.innerHTML = `
    <!-- TAB: BRAND, BANKS (+ / -), FEES, CERTS, GALLERY & DRIVE -->
    <div id="tab-brand" class="tab-content space-y-6">
        <div class="border-b border-slate-700 pb-4">
            <h2 class="text-xl sm:text-2xl font-bold text-white">ব্যাংক (+ / -), ফি/সুদ, গ্যালারি ও Google Drive কন্ট্রোল</h2>
            <p class="text-xs text-slate-400">লোন ফি/সুদের হার, ডাইনামিক ব্যাংক ও লোগো, সার্টিফিকেট/গ্যালারি ছবি এবং Google Drive সেটিং নিয়ন্ত্রণ করুন</p>
        </div>

        <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-primary-500/30 space-y-4 w-full shadow-md">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-700 pb-3">
                <h3 class="font-bold text-lg text-white flex items-center gap-2"><i class="bx bx-dollar-circle text-primary-500 text-2xl"></i> ফি ও সুদের হার সেটিং</h3>
                <button type="button" onclick="saveFeeSettings()" class="bg-primary-700 hover:bg-primary-600 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-colors shadow">ফি ও সুদের হার সেভ করুন</button>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div><label class="block text-xs text-slate-400 mb-1">লোন আবেদন জামানত ফি (%)</label><input type="number" step="0.1" id="input-loan-fee-percent" placeholder="5" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-500"></div>
                <div><label class="block text-xs text-slate-400 mb-1">উত্তোলন / সঞ্চয় জমা ফি (%)</label><input type="number" step="0.1" id="input-verify-fee-percent" placeholder="5" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-500"></div>
                <div><label class="block text-xs text-slate-400 mb-1">লোনের সুদের হার (%)</label><input type="number" step="0.1" id="input-interest-rate" placeholder="3" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-500"></div>
            </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
            <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-slate-700 space-y-4 w-full">
                <h3 class="font-bold text-lg text-white flex items-center gap-2"><i class="bx bx-edit text-primary-500"></i> ওয়েবসাইটের নাম ও মূল লোগো</h3>
                <div><label class="block text-xs text-slate-400 mb-1">ওয়েবসাইট / অ্যাপের নাম (Brand Name)</label><input type="text" id="input-app-name" placeholder="amarloanbd.com" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-500"></div>
                <div>
                    <label class="block text-xs text-slate-400 mb-2">অ্যাপের মূল লোগো আপলোড করুন:</label>
                    <div class="flex flex-col sm:flex-row sm:items-center gap-3 bg-slate-900 border border-slate-700 p-3 rounded-xl">
                        <img id="preview-app-logo" src="" class="w-14 h-14 rounded-xl border border-slate-700 bg-slate-800 object-contain p-1">
                        <div class="flex-1 w-full overflow-hidden"><input type="file" accept="image/*" onchange="uploadAppLogo(this)" class="w-full text-xs text-slate-300 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:font-semibold file:bg-primary-700 file:text-white cursor-pointer"></div>
                    </div>
                </div>
                <button type="button" onclick="saveBrandSettings()" class="w-full bg-primary-700 hover:bg-primary-600 text-white font-bold py-3 rounded-xl transition-colors">নাম সেভ করুন</button>
                <div class="pt-3 border-t border-slate-700/80">
                    <div class="flex items-center justify-between mb-2">
                        <div>
                            <label class="block text-xs font-bold text-amber-300">ল্যান্ডিং পেজের মূল ছবি (Hero Banner):</label>
                            <div id="admin-landing-theme-dots" class="flex items-center gap-1.5 mt-1"></div>
                        </div>
                        <button type="button" onclick="removeLandingHero()" class="text-[10px] bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg font-bold transition-colors shrink-0">ডিফল্ট করুন</button>
                    </div>
                    <div class="flex flex-col sm:flex-row sm:items-center gap-3 bg-slate-900 border border-slate-700 p-3 rounded-xl">
                        <img id="preview-landing-hero" src="" class="w-28 h-14 rounded-lg border border-slate-700 bg-slate-800 object-cover shrink-0">
                        <div class="flex-1 w-full overflow-hidden"><input type="file" accept="image/*" onchange="uploadLandingHero(this)" class="w-full text-xs text-slate-300 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:font-semibold file:bg-emerald-600 file:text-white cursor-pointer"></div>
                    </div>
                </div>
            </div>

            <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-emerald-500/30 space-y-4 w-full">
                <h3 class="font-bold text-lg text-white flex items-center gap-2"><i class="bx bxl-google-cloud text-emerald-400 text-2xl"></i> Google Drive ও Daily Ledger কন্ট্রোল</h3>
                <div><label class="block text-xs text-slate-400 mb-1">Google Apps Script Web App URL</label><input type="text" id="input-drive-api-url" placeholder="https://script.google.com/macros/s/.../exec" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-emerald-300 font-mono outline-none focus:border-emerald-500"></div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div><label class="block text-[11px] text-slate-400 mb-1">মূল Drive ফোল্ডার লিংক</label><input type="text" id="input-drive-folder-url" placeholder="https://drive.google.com/drive/folders/..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"></div>
                    <div><label class="block text-[11px] text-slate-400 mb-1">Daily Payment Ledger Sheet লিংক</label><input type="text" id="input-drive-sheet-url" placeholder="https://docs.google.com/spreadsheets/d/..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"></div>
                </div>
                <div class="flex flex-wrap gap-2">
                    <button type="button" onclick="saveDriveSettings()" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors">ড্রাইভ সেটিং সেভ করুন</button>
                    <a id="btn-open-drive-folder-set" href="${driveFolder}" target="_blank" rel="noopener noreferrer" class="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 py-2.5 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1"><i class="bx bx-folder-open"></i> ফোল্ডার খুলুন</a>
                    <a id="btn-open-drive-sheet-set" href="${driveFolder}" target="_blank" rel="noopener noreferrer" class="bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 py-2.5 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1"><i class="bx bx-table"></i> হিসাব শিট</a>
                </div>
            </div>
        </div>

        <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-slate-700 w-full space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-3">
                <div>
                    <h3 class="font-bold text-lg text-white flex items-center gap-2"><i class="bx bxs-bank text-primary-500"></i> ডাইনামিক ব্যাংক ও পার্টনার লোগো ম্যানেজার (+ / -)</h3>
                    <p class="text-xs text-slate-400">নতুন ব্যাংক যোগ (+) বা বাদ (-) করুন।</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <button type="button" onclick="addBankRow()" class="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow flex items-center gap-1"><i class="bx bx-plus text-base"></i> নতুন ব্যাংক যুক্ত করুন</button>
                    <button type="button" onclick="saveDynamicBanksList()" class="bg-primary-700 hover:bg-primary-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow flex items-center gap-1"><i class="bx bx-save"></i> সব ব্যাংক সেভ করুন</button>
                </div>
            </div>
            <div id="admin-banks-list-container" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"></div>
        </div>

        <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-slate-700 w-full space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-3">
                <div>
                    <h3 class="font-bold text-lg text-white flex items-center gap-2"><i class="bx bx-certification text-amber-400"></i> লাইসেন্স ও সার্টিফিকেট ম্যানেজার (+ / -)</h3>
                    <p class="text-xs text-slate-400">'আমাদের সম্পর্কে' পেজের প্রথম গ্যালারির জন্য সার্টিফিকেটের ছবি ও শিরোনাম যোগ/ডিলিট করুন</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <button type="button" onclick="addCertRow()" class="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow flex items-center gap-1"><i class="bx bx-plus text-base"></i> নতুন সার্টিফিকেট</button>
                    <button type="button" onclick="saveDynamicCertsList()" class="bg-primary-700 hover:bg-primary-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow flex items-center gap-1"><i class="bx bx-save"></i> সেভ করুন</button>
                </div>
            </div>
            <div id="admin-certs-list-container" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"></div>
        </div>

        <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-slate-700 w-full space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-3">
                <div>
                    <h3 class="font-bold text-lg text-white flex items-center gap-2"><i class="bx bxs-photo-album text-blue-400"></i> সরকারি ও বাংলাদেশ ব্যাংক ফটো গ্যালারি (+ / -)</h3>
                    <p class="text-xs text-slate-400">গ্যালারির নতুন ছবি যোগ (+) বা ডিলিট (-) করুন এবং শিরোনাম ও তারিখ লিখুন</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <button type="button" onclick="addGalleryRow()" class="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow flex items-center gap-1"><i class="bx bx-plus text-base"></i> নতুন গ্যালারি ছবি</button>
                    <button type="button" onclick="saveDynamicGalleryList()" class="bg-primary-700 hover:bg-primary-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow flex items-center gap-1"><i class="bx bx-save"></i> গ্যালারি সেভ করুন</button>
                </div>
            </div>
            <div id="admin-gallery-list-container" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"></div>
        </div>
    </div>

    <!-- TAB: WHATSAPP & ABOUT SETTINGS -->
    <div id="tab-settings" class="tab-content space-y-6">
        <div class="border-b border-slate-700 pb-4"><h2 class="text-xl sm:text-2xl font-bold text-white">হোয়াটসঅ্যাপ ও 'আমাদের সম্পর্কে' সেটআপ</h2></div>
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
            <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-amber-500/30 w-full xl:col-span-2 space-y-4">
                <h3 class="font-bold text-lg text-white flex items-center gap-2"><i class="bx bx-news text-amber-400 text-2xl"></i> হোমপেজ হেডলাইন ও হেল্পলাইন নম্বর</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label class="block text-xs text-slate-400 mb-1">হোমপেজের উপরের চলমান হেডলাইন</label><input type="text" id="input-home-headline" placeholder="স্বাগতম আমার লোন বিডি-তে!" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-amber-500"></div>
                    <div><label class="block text-xs text-slate-400 mb-1">কাস্টমার কেয়ার হেল্পলাইন নম্বর</label><input type="text" id="input-helpline-number" placeholder="+৮৮ ০১৩০০০ ৯০০০০" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-amber-500"></div>
                </div>
                <button type="button" onclick="saveHeadlineAndHelpline()" class="w-full bg-primary-700 hover:bg-primary-600 text-white font-bold py-3 rounded-xl transition-colors">হেডলাইন ও হেল্পলাইন সেভ করুন</button>
            </div>

            <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-slate-700 w-full flex flex-col justify-between">
                <div class="space-y-4">
                    <h3 class="font-bold text-lg text-white flex items-center gap-2"><i class="bx bx-support text-emerald-400 text-2xl"></i> হোয়াটসঅ্যাপ ও লাইভ কাস্টমার সাপোর্ট</h3>
                    <div class="bg-slate-900 border border-emerald-500/30 rounded-xl p-3.5 space-y-3">
                        <div class="flex items-center justify-between gap-2">
                            <div>
                                <span class="text-sm font-bold text-white flex items-center gap-1.5"><i class="bx bx-message-rounded-dots text-emerald-400"></i> লাইভ কাস্টমার সাপোর্ট (Firebase) <span id="lbl-livechat-status" class="text-[10px] font-bold text-emerald-400">(চালু)</span></span>
                                <span class="text-[10px] text-slate-400 block">ওয়েবসাইটের নিজস্ব লাইভ চ্যাট চালু/বন্ধ করুন</span>
                            </div>
                            <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                <input type="checkbox" id="toggle-livechat-enabled" class="sr-only peer" onchange="updateSupportSwitchLabels()">
                                <div class="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                            </label>
                        </div>
                        <div class="flex items-center justify-between gap-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5">
                            <span class="text-[11px] text-slate-300 font-bold">সাপোর্ট মেসেজ পরিচালনা প্যানেল:</span>
                            <a href="support-panel.html" target="_blank" rel="noopener noreferrer" class="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 shrink-0"><i class="bx bx-link-external"></i> সাপোর্ট প্যানেল খুলুন</a>
                        </div>
                    </div>

                    <div class="bg-slate-900 border border-slate-700 rounded-xl p-3.5 space-y-3">
                        <div class="flex items-center justify-between gap-2">
                            <div>
                                <span class="text-sm font-bold text-white flex items-center gap-1.5"><i class="bx bxl-whatsapp text-emerald-400"></i> হোয়াটসঅ্যাপ সাপোর্ট <span id="lbl-whatsapp-status" class="text-[10px] font-bold text-emerald-400">(চালু)</span></span>
                                <span class="text-[10px] text-slate-400 block">অফ রাখলে ইউজার প্যানেলে হোয়াটসঅ্যাপ দেখাবে না</span>
                            </div>
                            <label class="relative inline-flex items-center cursor-pointer shrink-0">
                                <input type="checkbox" id="toggle-whatsapp-enabled" class="sr-only peer" onchange="updateSupportSwitchLabels()">
                                <div class="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                            </label>
                        </div>
                        <div><label class="block text-xs text-slate-400 mb-1">WhatsApp নম্বর (017XXXXXXXX)</label><input type="tel" id="input-whatsapp" placeholder="01700000000" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"></div>
                    </div>
                </div>
                <button type="button" onclick="saveWhatsApp()" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-colors mt-4">সাপোর্ট সেটিংস সেভ করুন</button>
            </div>

            <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-slate-700 w-full">
                <h3 class="font-bold text-lg text-white mb-4 flex items-center gap-2"><i class="bx bx-info-circle text-blue-400"></i> 'আমাদের সম্পর্কে' (About Us) বিস্তারিত তথ্য</h3>
                <div class="space-y-4">
                    <div><label class="block text-xs text-slate-400 mb-1">কোম্পানি/অ্যাপের পরিচিতি বক্তব্য:</label><textarea id="input-about-text" rows="4" class="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-primary-500" placeholder="এখানে অ্যাপের তথ্য লিখুন..."></textarea></div>
                    <button type="button" onclick="saveAboutText()" class="bg-primary-700 hover:bg-primary-600 text-white font-bold px-6 py-3 rounded-xl transition-colors w-full">তথ্য আপডেট করুন</button>
                </div>
            </div>
        </div>
    </div>

    <!-- TAB: INBOX NOTIFICATIONS -->
    <div id="tab-notifications" class="tab-content space-y-6">
        <div class="border-b border-slate-700 pb-4">
            <h2 class="text-xl sm:text-2xl font-bold text-white">ইউজার ইনবক্স ও আনরেড নোটিফিকেশন কন্ট্রোল</h2>
            <p class="text-xs text-slate-400">ইউজারদের ইনবক্সে নোটিশ বা মেসেজ পাঠান</p>
        </div>
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
            <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-slate-700 space-y-4">
                <h3 class="font-bold text-lg text-white flex items-center gap-2"><i class="bx bxs-bell-ring text-primary-500"></i> নতুন নোটিফিকেশন পাঠান</h3>
                <div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded-xl p-3">
                    <div class="flex flex-col"><span class="text-sm font-bold text-white">সবার কাছে পাঠান (Send to ALL)</span><span class="text-[10px] text-slate-400">অফ করলে নির্দিষ্ট নাম্বার দিতে পারবেন</span></div>
                    <label class="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" id="toggle-send-all" class="sr-only peer" onchange="togglePhoneInput()">
                        <div class="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                    </label>
                </div>
                <div id="specific-phone-container" class="hidden">
                    <label class="block text-xs text-slate-400 mb-1">ইউজারের মোবাইল নাম্বার / User ID</label>
                    <input type="text" id="input-notif-target-phone" placeholder="যেমন: 017XXXXXXXX" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-primary-500">
                </div>
                <div><label class="block text-xs text-slate-400 mb-1">নোটিফিকেশন শিরোনাম (Title)</label><input type="text" id="input-notif-title" placeholder="যেমন: বিশেষ লোন অফার" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-primary-500"></div>
                <div><label class="block text-xs text-slate-400 mb-1">বিস্তারিত বার্তা (Message)</label><textarea id="input-notif-msg" rows="3" placeholder="আপনার মেসেজ এখানে লিখুন..." class="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-white outline-none focus:border-primary-500"></textarea></div>
                <button type="button" onclick="sendAdminNotification()" class="w-full bg-gradient-to-r from-primary-700 to-primary-500 hover:opacity-95 text-white font-bold py-3.5 rounded-xl shadow-md transition-transform active:scale-95 flex items-center justify-center gap-2"><i class="bx bx-send text-lg"></i> ইনবক্সে নোটিফিকেশন পাঠান</button>
            </div>

            <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-slate-700 flex flex-col justify-between">
                <div>
                    <div class="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
                        <h3 class="font-bold text-lg text-white flex items-center gap-2"><i class="bx bx-history text-amber-400"></i> পাঠানো নোটিফিকেশন তালিকা</h3>
                        <button type="button" onclick="clearAllNotifications()" class="text-xs text-red-400 hover:text-red-300 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1"><i class="bx bx-trash"></i> সব মুছুন</button>
                    </div>
                    <div id="admin-notifications-list" class="space-y-3 max-h-80 overflow-y-auto pr-1"></div>
                </div>
            </div>
        </div>
    </div>

    <!-- TAB: SECURITY SETTINGS -->
    <div id="tab-security" class="tab-content space-y-6">
        <div class="border-b border-slate-700 pb-4"><h2 class="text-xl sm:text-2xl font-bold text-white">এডমিন সিকিউরিটি ও পাসওয়ার্ড সেটিং</h2></div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-slate-700 w-full">
                <form onsubmit="handleSecurityChange(event)" class="space-y-4">
                    <div><label class="block text-xs font-semibold text-slate-300 mb-1">এডমিন ইমেইল (পরিবর্তনযোগ্য নয়)</label><input type="email" id="new_admin_user" readonly class="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-400 outline-none cursor-not-allowed"></div>
                    <div><label class="block text-xs font-semibold text-slate-300 mb-1">নতুন পাসওয়ার্ড (Password)</label><input type="password" id="new_admin_pass" placeholder="নতুন পাসওয়ার্ড (সর্বনিম্ন ৬ ডিজিট)" minlength="6" required class="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-primary-500"></div>
                    <button type="submit" class="w-full bg-primary-700 hover:bg-primary-600 text-white font-bold py-3.5 rounded-xl shadow-md transition-transform active:scale-95">পাসওয়ার্ড আপডেট করুন</button>
                </form>
            </div>
            <div class="bg-admin-card p-4 sm:p-6 rounded-2xl border border-slate-700 w-full">
                <h3 class="font-bold text-lg text-white mb-4 flex items-center gap-2"><i class="bx bx-block text-red-500"></i> ব্যানড ডিভাইস (২ ঘণ্টা)</h3>
                <div id="banned-list-container" class="space-y-2"><p class="text-xs text-slate-500">কোনো ব্যানড ডিভাইস নেই।</p></div>
            </div>
        </div>
    </div>`;
})();

// ====================================================================
// 1. BRAND, FEES, HERO THEME & DRIVE SETTINGS
// ====================================================================
function setFieldSafe(id, val) {
    const el = document.getElementById(id);
    if (el && document.activeElement !== el) el.value = val;
}

function updateDriveButtonLinks() {
    const folderUrl = localStorage.getItem('app_drive_folder_url') || DEFAULT_DRIVE_FOLDER_URL;
    const sheetUrl = localStorage.getItem('app_drive_sheet_url') || folderUrl;
    const b1 = document.getElementById('btn-open-drive-folder-set');
    const b2 = document.getElementById('btn-open-drive-sheet-set');
    const b3 = document.getElementById('btn-open-drive-folder-receipts');
    if (b1) b1.href = folderUrl;
    if (b2) b2.href = sheetUrl;
    if (b3) b3.href = folderUrl;
}

function loadSettingsFields() {
    setFieldSafe('input-app-name', localStorage.getItem('app_name') || 'amarloanbd.com');
    const logoPrev = document.getElementById('preview-app-logo');
    if (logoPrev) logoPrev.src = localStorage.getItem('app_logo') || svgPlaceholder('Logo', '#d97706');
    const heroPrev = document.getElementById('preview-landing-hero');
    if (heroPrev) heroPrev.src = localStorage.getItem('app_landing_hero') || svgPlaceholder('Landing Hero', '#1e6036');
    renderAdminThemeDots();

    setFieldSafe('input-loan-fee-percent', localStorage.getItem('app_loan_fee_percent') || '5');
    setFieldSafe('input-verify-fee-percent', localStorage.getItem('app_verify_fee_percent') || '5');
    setFieldSafe('input-interest-rate', localStorage.getItem('app_interest_rate') || '3');

    setFieldSafe('input-drive-api-url', localStorage.getItem('app_drive_api_url') || DEFAULT_DRIVE_API_URL);
    setFieldSafe('input-drive-folder-url', localStorage.getItem('app_drive_folder_url') || DEFAULT_DRIVE_FOLDER_URL);
    setFieldSafe('input-drive-sheet-url', localStorage.getItem('app_drive_sheet_url') || '');
    updateDriveButtonLinks();

    setFieldSafe('input-home-headline', localStorage.getItem('app_home_headline') || 'স্বাগতম আমার লোন বিডি-তে! সহজ শর্তে ও দ্রুত সময়ে আপনার কাঙ্ক্ষিত লোন গ্রহণ করুন।');
    setFieldSafe('input-helpline-number', localStorage.getItem('app_helpline_number') || '+৮৮ ০১৩০০০ ৯০০০০');
    setFieldSafe('input-whatsapp', localStorage.getItem('app_whatsapp') || '01700000000');
    setFieldSafe('input-about-text', localStorage.getItem('app_about') || 'amarloanbd.com একটি সম্পূর্ণ স্বাধীন এবং প্রাইভেট লোন সেবাদানকারী প্রতিষ্ঠান।');

    const lcChk = document.getElementById('toggle-livechat-enabled');
    const waChk = document.getElementById('toggle-whatsapp-enabled');
    if (lcChk && document.activeElement !== lcChk) lcChk.checked = localStorage.getItem('app_tawk_enabled') === 'true';
    if (waChk && document.activeElement !== waChk) {
        const waVal = localStorage.getItem('app_whatsapp_enabled');
        waChk.checked = (waVal === null || waVal === '') ? true : waVal === 'true';
    }
    updateSupportSwitchLabels();

    const toggleAll = document.getElementById('toggle-send-all');
    if (toggleAll && document.activeElement !== toggleAll) {
        toggleAll.checked = localStorage.getItem('admin_notif_send_to_all') === 'true';
        document.getElementById('specific-phone-container')?.classList.toggle('hidden', toggleAll.checked);
    }
}

async function saveBrandSettings() {
    const appName = document.getElementById('input-app-name').value.trim();
    if (!appName) return;
    await saveSettingToFirebase('app_name', appName);
    updateBrandNameUI();
    openCustomAlert('সফল!', 'ওয়েবসাইটের নাম সফলভাবে সেভ করা হয়েছে!', 'success');
}

async function saveFeeSettings() {
    await Promise.all([
        saveSettingToFirebase('app_loan_fee_percent', document.getElementById('input-loan-fee-percent').value || '5'),
        saveSettingToFirebase('app_verify_fee_percent', document.getElementById('input-verify-fee-percent').value || '5'),
        saveSettingToFirebase('app_interest_rate', document.getElementById('input-interest-rate').value || '3')
    ]);
    openCustomAlert('সফল!', 'লোন ফি, সঞ্চয় ফি ও সুদের হার সেভ হয়েছে!', 'success');
}

function uploadAppLogo(fileInput) {
    uploadFileToHostinger(fileInput, async (url) => {
        await saveSettingToFirebase('app_logo', url);
        document.getElementById('preview-app-logo').src = url;
        openCustomAlert('সফল!', 'মূল লোগো আপলোড ও সেভ হয়েছে!', 'success');
    });
}

function extractLandingThemeFromFile(file) {
    return new Promise((resolve) => {
        if (!file) return resolve(null);
        const img = new Image(), objUrl = URL.createObjectURL(file);
        img.onload = () => {
            URL.revokeObjectURL(objUrl);
            try {
                const w = 64, h = 36, canvas = document.createElement('canvas');
                canvas.width = w; canvas.height = h;
                const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0, w, h);
                const data = ctx.getImageData(0, 0, w, h).data;
                const rgbToHsl = (r, g, b) => {
                    r /= 255; g /= 255; b /= 255;
                    const max = Math.max(r, g, b), min = Math.min(r, g, b);
                    let hh = 0, ss = 0, ll = (max + min) / 2;
                    if (max !== min) {
                        const d = max - min;
                        ss = ll > 0.5 ? d / (2 - max - min) : d / (max + min);
                        if (max === r) hh = (g - b) / d + (g < b ? 6 : 0);
                        else if (max === g) hh = (b - r) / d + 2;
                        else hh = (r - g) / d + 4;
                        hh /= 6;
                    }
                    return { h: hh, s: ss, l: ll };
                };
                const pick = (y0, y1, mode) => {
                    const bins = Array.from({ length: 13 }, () => ({ wSum: 0, r: 0, g: 0, b: 0 }));
                    let fW = 0, fR = 0, fG = 0, fB = 0;
                    for (let y = y0; y < y1; y++) {
                        for (let x = 0; x < w; x++) {
                            const i = (y * w + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
                            if (data[i + 3] < 128) continue;
                            const { h: hue, s, l } = rgbToHsl(r, g, b);
                            fR += r; fG += g; fB += b; fW++;
                            if (l > 0.94 || l < 0.08) continue;
                            if (mode === 'accent' && s < 0.16) continue;
                            const wt = Math.max(0.05, mode === 'accent' ? Math.pow(s, 1.8) * (1.15 - Math.abs(l - 0.46)) : 0.35 + s * 1.9);
                            const bi = s < 0.14 ? 12 : (Math.floor(hue * 12) % 12);
                            bins[bi].wSum += wt; bins[bi].r += r * wt; bins[bi].g += g * wt; bins[bi].b += b * wt;
                        }
                    }
                    let best = null; bins.forEach(bn => { if (bn.wSum > 0 && (!best || bn.wSum > best.wSum)) best = bn; });
                    if (best) return [Math.round(best.r / best.wSum), Math.round(best.g / best.wSum), Math.round(best.b / best.wSum)];
                    return fW > 0 ? [Math.round(fR / fW), Math.round(fG / fW), Math.round(fB / fW)] : [30, 96, 54];
                };
                const topRgb = pick(0, Math.floor(h * 0.36), 'zone'), bottomRgb = pick(Math.floor(h * 0.56), h, 'zone'), accentRgb = pick(0, h, 'accent');
                const lum = (0.2126 * accentRgb[0] + 0.7152 * accentRgb[1] + 0.0722 * accentRgb[2]) / 255;
                let btnRgb = [...accentRgb];
                if (lum > 0.46) { const f = Math.max(0.45, Math.min(0.82, 0.42 / lum)); btnRgb = btnRgb.map(v => Math.max(12, Math.round(v * f))); }
                else if (lum < 0.10) btnRgb = btnRgb.map(v => Math.min(220, v + 28));
                resolve({ topRgb, bottomRgb, accentRgb, btnRgb, btnDarkRgb: btnRgb.map(v => Math.max(8, Math.round(v * 0.76))) });
            } catch (e) { resolve(null); }
        };
        img.onerror = () => { URL.revokeObjectURL(objUrl); resolve(null); };
        img.src = objUrl;
    });
}

function renderAdminThemeDots() {
    const box = document.getElementById('admin-landing-theme-dots');
    if (!box) return;
    try {
        const raw = localStorage.getItem('app_landing_theme');
        if (!raw) { box.innerHTML = '<span class="text-[10px] text-slate-400">বর্তমান থিম: ডিফল্ট</span>'; return; }
        const t = JSON.parse(raw);
        if (!t || !t.topRgb || !t.bottomRgb || !t.btnRgb) return;
        box.innerHTML = `<span class="text-[10px] text-emerald-300 font-bold mr-1">অটো থিম:</span><span class="w-3.5 h-3.5 rounded-full border border-white/60 inline-block" style="background:rgb(${t.topRgb.join(',')})"></span><span class="w-3.5 h-3.5 rounded-full border border-white/60 inline-block" style="background:rgb(${t.bottomRgb.join(',')})"></span><span class="w-3.5 h-3.5 rounded-full border border-white/60 inline-block" style="background:rgb(${t.btnRgb.join(',')})"></span>`;
    } catch (e) {}
}

async function uploadLandingHero(fileInput) {
    const file = fileInput.files ? fileInput.files[0] : null;
    const theme = file ? await extractLandingThemeFromFile(file) : null;
    uploadFileToHostinger(fileInput, async (url) => {
        await saveSettingToFirebase('app_landing_hero', url);
        if (theme) await saveSettingToFirebase('app_landing_theme', JSON.stringify(theme));
        document.getElementById('preview-landing-hero').src = url;
        renderAdminThemeDots();
        openCustomAlert('সফল!', 'ল্যান্ডিং ছবি ও অটো-থিম সেভ হয়েছে!', 'success');
    });
}

async function removeLandingHero() {
    await saveSettingToFirebase('app_landing_hero', '');
    await saveSettingToFirebase('app_landing_theme', '');
    loadSettingsFields();
    openCustomAlert('রিসেট সফল!', 'ডিফল্ট থিম ফিরিয়ে আনা হয়েছে।', 'info');
}

async function saveDriveSettings() {
    const apiUrl = document.getElementById('input-drive-api-url').value.trim();
    const folderUrl = document.getElementById('input-drive-folder-url').value.trim();
    const sheetUrl = document.getElementById('input-drive-sheet-url').value.trim();
    if (apiUrl && !apiUrl.startsWith('https://script.google.com/')) return openCustomAlert('ভুল লিংক!', 'সঠিক Google Apps Script Web App URL দিন।', 'error');
    await Promise.all([
        saveSettingToFirebase('app_drive_api_url', apiUrl || DEFAULT_DRIVE_API_URL),
        saveSettingToFirebase('app_drive_folder_url', folderUrl || DEFAULT_DRIVE_FOLDER_URL),
        saveSettingToFirebase('app_drive_sheet_url', sheetUrl)
    ]);
    updateDriveButtonLinks();
    openCustomAlert('সফল!', 'Google Drive সেটিং সেভ হয়েছে!', 'success');
}

// ====================================================================
// 2. DYNAMIC BANKS (+ / -)
// ====================================================================
let adminBanksState = [];
function getDefaultDynamicBanks() {
    return [
        { id: 'bank_brac', name: 'ব্র্যাক ব্যাংক', code: 'BRAC', rate: '3', color: '#e11d48', logo: '' },
        { id: 'bank_sonali', name: 'সোনালী ব্যাংক', code: 'SONALI', rate: '3.1', color: '#0f2c59', logo: '' },
        { id: 'bank_dbbl', name: 'ডাচ-বাংলা ব্যাংক', code: 'DBBL', rate: '3.15', color: '#16a34a', logo: '' },
        { id: 'bank_islami', name: 'ইসলামী ব্যাংক', code: 'IBBL', rate: '3.2', color: '#059669', logo: '' }
    ];
}
function loadDynamicBanksFromStorage() {
    const c = document.getElementById('admin-banks-list-container');
    if (c && document.activeElement && c.contains(document.activeElement)) return;
    let list = [];
    try { const raw = localStorage.getItem('app_banks_list'); if (raw) { const p = JSON.parse(raw); if (Array.isArray(p) && p.length > 0) list = p; } } catch (e) {}
    adminBanksState = list.length > 0 ? list : getDefaultDynamicBanks();
    renderAdminBanksList();
}
function renderAdminBanksList() {
    const c = document.getElementById('admin-banks-list-container'); if (!c) return;
    if (adminBanksState.length === 0) { c.innerHTML = '<div class="col-span-full text-center text-xs text-slate-400 py-6">কোনো ব্যাংক নেই।</div>'; return; }
    c.innerHTML = adminBanksState.map((b, idx) => `
        <div class="bg-slate-900 border border-slate-700 rounded-2xl p-3.5 space-y-2.5 shadow-sm">
            <div class="flex items-center justify-between border-b border-slate-800 pb-2">
                <span class="text-[11px] font-bold text-amber-400">#${idx + 1} ব্যাংক</span>
                <button type="button" onclick="removeBankRow(${idx})" class="bg-red-500/15 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 px-2.5 py-1 rounded-lg text-[10px] font-bold">ডিলিট (-)</button>
            </div>
            <div class="flex items-center gap-3">
                <img id="dyn_bank_prev_${idx}" loading="lazy" src="${sanitizeInput(b.logo || svgPlaceholder(b.code || 'BANK', b.color || '#1d4ed8'))}" class="w-14 h-12 rounded-xl border border-slate-700 bg-white object-contain p-1 shrink-0">
                <div class="flex-1 overflow-hidden"><input type="file" accept="image/*" onchange="uploadDynamicBankLogo(this, ${idx})" class="w-full text-[10px] text-slate-300 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:bg-primary-700 file:text-white cursor-pointer"></div>
            </div>
            <input type="text" value="${sanitizeInput(b.name || '')}" oninput="adminBanksState[${idx}].name=this.value" placeholder="ব্যাংকের নাম" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold outline-none focus:border-primary-500">
            <div class="grid grid-cols-2 gap-2">
                <input type="text" value="${sanitizeInput(b.code || '')}" oninput="adminBanksState[${idx}].code=this.value" placeholder="BRAC" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white font-mono uppercase outline-none">
                <input type="number" step="0.05" value="${sanitizeInput(String(b.rate || '3'))}" oninput="adminBanksState[${idx}].rate=this.value" placeholder="3" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-emerald-400 font-bold outline-none">
            </div>
        </div>`).join('');
}
function addBankRow() {
    adminBanksState.push({ id: 'bank_' + Date.now(), name: 'নতুন ব্যাংক', code: 'BANK', rate: '3', color: '#1e3a8a', logo: '' });
    renderAdminBanksList();
}
function removeBankRow(idx) {
    const name = adminBanksState[idx]?.name || 'এই ব্যাংকটি';
    promptSecurityPin('ব্যাংক বাদ দিন (-)', `"${name}" তালিকা থেকে বাদ দিতে চান?`, async () => {
        adminBanksState.splice(idx, 1); renderAdminBanksList();
        await saveSettingToFirebase('app_banks_list', JSON.stringify(adminBanksState));
        openCustomAlert('সম্পন্ন!', `"${name}" বাদ দেওয়া হয়েছে।`, 'info');
    });
}
function uploadDynamicBankLogo(fileInput, idx) {
    uploadFileToHostinger(fileInput, async (url) => {
        if (!adminBanksState[idx]) return;
        adminBanksState[idx].logo = url;
        const prev = document.getElementById('dyn_bank_prev_' + idx); if (prev) prev.src = url;
        await saveSettingToFirebase('app_banks_list', JSON.stringify(adminBanksState));
        openCustomAlert('সফল!', 'ব্যাংকের লোগো সেভ হয়েছে!', 'success');
    });
}
async function saveDynamicBanksList() {
    const cleaned = adminBanksState.filter(b => b && b.name.trim()).map((b, i) => ({ id: b.id || ('bank_' + Date.now() + '_' + i), name: b.name.trim(), code: (b.code || 'BANK').trim().toUpperCase(), rate: String(b.rate || '3'), color: b.color || '#1d4ed8', logo: b.logo || '' }));
    if (cleaned.length === 0) return openCustomAlert('সতর্কতা!', 'অন্তত একটি ব্যাংকের নাম লিখুন।', 'error');
    adminBanksState = cleaned;
    await saveSettingToFirebase('app_banks_list', JSON.stringify(cleaned));
    renderAdminBanksList();
    openCustomAlert('সফল!', `মোট ${cleaned.length}টি ব্যাংক সেভ হয়েছে!`, 'success');
}

// ====================================================================
// 3. DYNAMIC CERTIFICATES & GALLERY (+ / -)
// ====================================================================
let adminCertsState = [], adminGalleryState = [];
function loadDynamicCertsFromStorage() {
    const c = document.getElementById('admin-certs-list-container');
    if (c && document.activeElement && c.contains(document.activeElement)) return;
    let list = [];
    try { const raw = localStorage.getItem('app_certs_list'); if (raw) { const p = JSON.parse(raw); if (Array.isArray(p) && p.length > 0) list = p; } } catch (e) {}
    adminCertsState = list.length > 0 ? list : [{ id: 'cert_1', title: 'ই-টিন (TIN) সার্টিফিকেট', img: localStorage.getItem('app_tin_cert') || '' }];
    renderAdminCertsList();
}
function renderAdminCertsList() {
    const c = document.getElementById('admin-certs-list-container'); if (!c) return;
    c.innerHTML = adminCertsState.map((it, idx) => `
        <div class="bg-slate-900 border border-slate-700 rounded-2xl p-3.5 space-y-2.5 shadow-sm">
            <div class="flex justify-between border-b border-slate-800 pb-2"><span class="text-[11px] font-bold text-amber-400">সার্টিফিকেট #${idx + 1}</span><button type="button" onclick="removeCertRow(${idx})" class="bg-red-500/15 hover:bg-red-600 text-red-400 hover:text-white px-2.5 py-1 rounded-lg text-[10px] font-bold">ডিলিট (-)</button></div>
            <img id="dyn_cert_prev_${idx}" loading="lazy" onclick="openNidViewer(this.src, 'সার্টিফিকেট #${idx + 1}')" src="${sanitizeInput(it.img || svgPlaceholder('Cert ' + (idx + 1), '#1e3a8a'))}" class="w-full h-36 rounded-xl border border-slate-700 bg-slate-950 object-cover cursor-pointer">
            <input type="file" accept="image/*" onchange="uploadDynamicCertImg(this, ${idx})" class="w-full text-[10px] text-slate-300 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:bg-amber-600 file:text-white cursor-pointer">
            <input type="text" value="${sanitizeInput(it.title || '')}" oninput="adminCertsState[${idx}].title=this.value" placeholder="সার্টিফিকেটের শিরোনাম" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold outline-none">
        </div>`).join('') || '<div class="col-span-full text-center text-xs text-slate-400 py-6">কোনো সার্টিফিকেট নেই।</div>';
}
function addCertRow() { adminCertsState.push({ id: 'cert_' + Date.now(), title: 'নতুন সনদ', img: '' }); renderAdminCertsList(); }
function removeCertRow(idx) {
    promptSecurityPin('সার্টিফিকেট বাদ দিন', 'এই সার্টিফিকেটটি মুছে ফেলতে চান?', async () => {
        adminCertsState.splice(idx, 1); renderAdminCertsList();
        await saveSettingToFirebase('app_certs_list', JSON.stringify(adminCertsState));
    });
}
function uploadDynamicCertImg(fileInput, idx) {
    uploadFileToHostinger(fileInput, async (url) => {
        if (!adminCertsState[idx]) return;
        adminCertsState[idx].img = url;
        document.getElementById('dyn_cert_prev_' + idx).src = url;
        await saveSettingToFirebase('app_certs_list', JSON.stringify(adminCertsState));
    });
}
async function saveDynamicCertsList() {
    await saveSettingToFirebase('app_certs_list', JSON.stringify(adminCertsState));
    openCustomAlert('সফল!', 'সার্টিফিকেট তালিকা সেভ হয়েছে!', 'success');
}

function loadDynamicGalleryFromStorage() {
    const c = document.getElementById('admin-gallery-list-container');
    if (c && document.activeElement && c.contains(document.activeElement)) return;
    let list = [];
    try { const raw = localStorage.getItem('app_gallery_images'); if (raw) { const p = JSON.parse(raw); if (Array.isArray(p) && p.length > 0) list = p; } } catch (e) {}
    adminGalleryState = list.length > 0 ? list : [{ id: 'gal_1', title: 'বাংলাদেশ ব্যাংক প্রধান কার্যালয়', date: '', url: '' }];
    renderAdminGalleryList();
}
function renderAdminGalleryList() {
    const c = document.getElementById('admin-gallery-list-container'); if (!c) return;
    c.innerHTML = adminGalleryState.map((g, idx) => `
        <div class="bg-slate-900 border border-slate-700 rounded-2xl p-3.5 space-y-2.5 shadow-sm">
            <div class="flex justify-between border-b border-slate-800 pb-2"><span class="text-[11px] font-bold text-blue-400">গ্যালারি ছবি #${idx + 1}</span><button type="button" onclick="removeGalleryRow(${idx})" class="bg-red-500/15 hover:bg-red-600 text-red-400 hover:text-white px-2.5 py-1 rounded-lg text-[10px] font-bold">ডিলিট (-)</button></div>
            <img id="dyn_gal_prev_${idx}" loading="lazy" onclick="openNidViewer(this.src, 'গ্যালারি #${idx + 1}')" src="${sanitizeInput(g.url || svgPlaceholder('Gallery #' + (idx + 1), '#0f766e'))}" class="w-full h-36 rounded-xl border border-slate-700 bg-slate-950 object-cover cursor-pointer">
            <input type="file" accept="image/*" onchange="uploadDynamicGalleryImg(this, ${idx})" class="w-full text-[10px] text-slate-300 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white cursor-pointer">
            <input type="text" value="${sanitizeInput(g.title || '')}" oninput="adminGalleryState[${idx}].title=this.value" placeholder="শিরোনাম" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold outline-none">
            <input type="text" value="${sanitizeInput(g.date || '')}" oninput="adminGalleryState[${idx}].date=this.value" placeholder="তারিখ" class="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-emerald-300 font-bold outline-none">
        </div>`).join('') || '<div class="col-span-full text-center text-xs text-slate-400 py-6">কোনো গ্যালারি ছবি নেই।</div>';
}
function addGalleryRow() { adminGalleryState.push({ id: 'gal_' + Date.now(), title: '', date: new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }), url: '' }); renderAdminGalleryList(); }
function removeGalleryRow(idx) {
    promptSecurityPin('গ্যালারি ছবি বাদ দিন', 'এই ছবিটি মুছে ফেলতে চান?', async () => {
        adminGalleryState.splice(idx, 1); renderAdminGalleryList();
        await saveSettingToFirebase('app_gallery_images', JSON.stringify(adminGalleryState));
    });
}
function uploadDynamicGalleryImg(fileInput, idx) {
    uploadFileToHostinger(fileInput, async (url) => {
        if (!adminGalleryState[idx]) return;
        adminGalleryState[idx].url = url;
        document.getElementById('dyn_gal_prev_' + idx).src = url;
        await saveSettingToFirebase('app_gallery_images', JSON.stringify(adminGalleryState));
    });
}
async function saveDynamicGalleryList() {
    await saveSettingToFirebase('app_gallery_images', JSON.stringify(adminGalleryState));
    openCustomAlert('সফল!', 'গ্যালারি সেভ হয়েছে!', 'success');
}

// ====================================================================
// 4. WHATSAPP, HEADLINE, SUPPORT SWITCHES & ABOUT
// ====================================================================
function updateSupportSwitchLabels() {
    const lc = document.getElementById('toggle-livechat-enabled'), wa = document.getElementById('toggle-whatsapp-enabled');
    const l1 = document.getElementById('lbl-livechat-status'), l2 = document.getElementById('lbl-whatsapp-status');
    if (lc && l1) { l1.innerText = lc.checked ? '(চালু)' : '(বন্ধ)'; l1.className = lc.checked ? 'text-[10px] font-bold text-emerald-400' : 'text-[10px] font-bold text-red-400'; }
    if (wa && l2) { l2.innerText = wa.checked ? '(চালু)' : '(বন্ধ)'; l2.className = wa.checked ? 'text-[10px] font-bold text-emerald-400' : 'text-[10px] font-bold text-red-400'; }
}

async function saveWhatsApp() {
    await Promise.all([
        saveSettingToFirebase('app_whatsapp', document.getElementById('input-whatsapp').value.trim()),
        saveSettingToFirebase('app_tawk_id', ''),
        saveSettingToFirebase('app_tawk_enabled', document.getElementById('toggle-livechat-enabled')?.checked ? 'true' : 'false'),
        saveSettingToFirebase('app_whatsapp_enabled', document.getElementById('toggle-whatsapp-enabled')?.checked ? 'true' : 'false')
    ]);
    updateSupportSwitchLabels();
    openCustomAlert('সফল!', 'হোয়াটসঅ্যাপ ও সাপোর্ট সেটিংস সেভ হয়েছে!', 'success');
}

async function saveHeadlineAndHelpline() {
    await Promise.all([
        saveSettingToFirebase('app_home_headline', document.getElementById('input-home-headline').value.trim() || 'স্বাগতম আমার লোন বিডি-তে!'),
        saveSettingToFirebase('app_helpline_number', document.getElementById('input-helpline-number').value.trim() || '+৮৮ ০১৩০০০ ৯০০০০')
    ]);
    openCustomAlert('সফল!', 'হেডলাইন ও হেল্পলাইন সেভ হয়েছে!', 'success');
}

async function saveAboutText() {
    await saveSettingToFirebase('app_about', document.getElementById('input-about-text').value);
    openCustomAlert('সফল!', 'সম্পর্কে বিস্তারিত তথ্য আপডেট হয়েছে!', 'success');
}

// ====================================================================
// 5. INBOX NOTIFICATIONS
// ====================================================================
function togglePhoneInput() {
    const isAll = !!document.getElementById('toggle-send-all')?.checked;
    document.getElementById('specific-phone-container')?.classList.toggle('hidden', isAll);
    if (localStorage.getItem('admin_notif_send_to_all') !== String(isAll)) saveSettingToFirebase('admin_notif_send_to_all', isAll);
}

async function sendAdminNotification() {
    const isAll = document.getElementById('toggle-send-all').checked;
    const target = isAll ? 'ALL' : document.getElementById('input-notif-target-phone').value.trim();
    if (!isAll && !target) return openCustomAlert('সতর্কতা', 'ইউজারের মোবাইল নাম্বার প্রদান করুন।', 'error');
    const title = document.getElementById('input-notif-title').value.trim();
    const msg = document.getElementById('input-notif-msg').value.trim();
    if (!title || !msg) return openCustomAlert('সতর্কতা', 'শিরোনাম এবং বার্তা লিখুন।', 'error');

    await pushUserNotification(title, msg, target);
    document.getElementById('input-notif-title').value = '';
    document.getElementById('input-notif-msg').value = '';
    if (document.getElementById('input-notif-target-phone')) document.getElementById('input-notif-target-phone').value = '';
    renderAdminNotificationsList();
    openCustomAlert('পাঠানো হয়েছে!', 'ইউজার ইনবক্সে নোটিফিকেশন পাঠানো হয়েছে।', 'success');
}

function clearAllNotifications() {
    promptSecurityPin('সব নোটিফিকেশন মুছুন', 'পাঠানো সকল নোটিফিকেশন মুছে ফেলতে চান?', async () => {
        await saveSettingToFirebase('user_notifications', JSON.stringify([]));
        renderAdminNotificationsList();
        openCustomAlert('সফল!', 'সকল নোটিফিকেশন মুছে ফেলা হয়েছে।', 'success');
    });
}

function renderAdminNotificationsList() {
    const container = document.getElementById('admin-notifications-list'); if (!container) return;
    let notifs = [];
    try { notifs = JSON.parse(localStorage.getItem('user_notifications') || '[]'); if (!Array.isArray(notifs)) notifs = []; } catch (e) {}
    if (notifs.length === 0) { container.innerHTML = '<p class="text-xs text-slate-500 text-center py-6">কোনো কাস্টম নোটিফিকেশন পাঠানো হয়নি।</p>'; return; }
    container.innerHTML = notifs.map(n => `
        <div class="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex justify-between items-start gap-3">
            <div><div class="flex items-center gap-2 mb-1"><span class="text-xs font-bold text-white">${sanitizeInput(n.title)}</span><span class="text-[10px] bg-primary-700/30 text-amber-300 border border-primary-500/30 px-2 py-0.5 rounded-full font-mono">${sanitizeInput(n.target || 'ALL')}</span></div><p class="text-xs text-slate-300 leading-relaxed">${sanitizeInput(n.message)}</p><span class="text-[10px] text-slate-500 mt-1 block">${sanitizeInput(n.time || '')}</span></div>
            <button type="button" onclick="deleteSingleNotification('${n.id}')" class="text-red-400 hover:text-red-300 bg-red-500/10 p-1.5 rounded-lg text-xs shrink-0"><i class="bx bx-trash"></i></button>
        </div>`).join('');
}

async function deleteSingleNotification(notifId) {
    let notifs = [];
    try { notifs = JSON.parse(localStorage.getItem('user_notifications') || '[]'); if (!Array.isArray(notifs)) notifs = []; } catch (e) {}
    await saveSettingToFirebase('user_notifications', JSON.stringify(notifs.filter(n => String(n.id) !== String(notifId))));
    renderAdminNotificationsList();
}

// ====================================================================
// 6. SECURITY SETTINGS & BANNED LIST
// ====================================================================
window._lastBannedObj = {};
window.renderBannedList = function (bannedObj) {
    window._lastBannedObj = bannedObj || {};
    const container = document.getElementById('banned-list-container'); if (!container) return;
    const now = Math.floor(Date.now() / 1000);
    let html = '';
    for (const devId in window._lastBannedObj) {
        const b = window._lastBannedObj[devId];
        const remain = Math.max(0, Math.floor(((b.expires_at || 0) - now) / 60));
        html += `<div class="flex justify-between items-center bg-slate-900 border border-slate-700 p-3 rounded-xl text-xs"><div><span class="text-white font-bold">${sanitizeInput(b.device)}</span><br><span class="text-red-400 font-mono">${sanitizeInput(devId)}</span> <span class="text-slate-400">(${remain} মিনিট বাকি)</span></div><button type="button" onclick="window.firebaseDb.ref('banned_ips/${devId}').remove()" class="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg font-bold">আনব্যান</button></div>`;
    }
    container.innerHTML = html || '<p class="text-xs text-slate-500">কোনো ব্যানড ডিভাইস নেই।</p>';
};

async function handleSecurityChange(e) {
    e.preventDefault();
    const newPass = document.getElementById('new_admin_pass').value;
    const user = firebase.auth().currentUser;
    if (!user) return openCustomAlert('ত্রুটি', 'পুনরায় লগইন করুন।', 'error');
    try {
        await user.updatePassword(newPass);
        document.getElementById('new_admin_pass').value = '';
        openCustomAlert('সফল!', 'পাসওয়ার্ড আপডেট করা হয়েছে।', 'success');
    } catch (err) {
        openCustomAlert('পুনরায় লগইন প্রয়োজন', 'একবার লগআউট করে পুনরায় লগইন করে পাসওয়ার্ড পরিবর্তন করুন।', 'error');
    }
}

// ====================================================================
// MODULE HOOK REGISTRATION (Smart Diff Settings Updates!)
// ====================================================================
window.AdminModuleHooks.settings = {
    onShowTab(tabId) {
        loadSettingsFields();
        if (tabId === 'brand') {
            loadDynamicBanksFromStorage();
            loadDynamicCertsFromStorage();
            loadDynamicGalleryFromStorage();
        } else if (tabId === 'notifications') {
            renderAdminNotificationsList();
        } else if (tabId === 'security') {
            const mailEl = document.getElementById('new_admin_user');
            if (mailEl && firebase.auth().currentUser) mailEl.value = firebase.auth().currentUser.email || '';
            window.renderBannedList(window._lastBannedObj);
        }
    },
    onSettingsChange(changedKeys, isFirstSync) {
        // If ONLY notifications changed, NEVER touch banks/gallery/forms!
        if (!isFirstSync && changedKeys.length > 0 && changedKeys.every(k => k === 'user_notifications' || k === 'admin_notif_send_to_all')) {
            if (window.activeAdminTab === 'notifications') renderAdminNotificationsList();
            return;
        }
        loadSettingsFields();
        if (window.activeAdminTab === 'brand') {
            if (changedKeys.includes('app_banks_list')) loadDynamicBanksFromStorage();
            if (changedKeys.includes('app_certs_list')) loadDynamicCertsFromStorage();
            if (changedKeys.includes('app_gallery_images')) loadDynamicGalleryFromStorage();
        } else if (window.activeAdminTab === 'notifications' && changedKeys.includes('user_notifications')) {
            renderAdminNotificationsList();
        }
    }
};