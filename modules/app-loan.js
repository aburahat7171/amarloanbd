// ====================================================================
// MODULE: app-loan.js (Apply, NID, Summary, Deposit, Payment, Cashout/Savings, EMI)
// ====================================================================

(function injectLoanTemplates() {
    const root = document.getElementById('loan-module-root');
    if (!root || document.getElementById('apply-page')) return;

    root.innerHTML = `
    <!-- 1. APPLY LOAN PAGE (ধাপ ১) -->
    <div id="apply-page" class="page min-h-screen flex-col pb-24 bg-gradient-to-b from-[#e4f2f7] via-[#edf6fa] to-[#e2f0f6]">
        <header class="w-full bg-[#e9f4f9]/95 backdrop-blur-md sticky top-0 z-50 px-3 py-2.5 flex items-center justify-between gap-2 border-b border-[#d5e7f0]">
            <div class="flex items-center gap-1.5 min-w-0 flex-1">
                <button type="button" onclick="navigate('home-page')" class="text-gray-900 p-1 shrink-0 active:scale-95 transition-transform"><i class="bx bx-arrow-back text-2xl font-bold"></i></button>
                <span class="font-extrabold text-[14px] sm:text-base text-gray-900 tracking-tight truncate">নতুন লোন আবেদন</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <div class="flex items-center gap-1 cursor-pointer" onclick="navigate('home-page')">
                    <div class="text-right leading-none pr-1 border-r border-gray-300"><span class="block text-[10px] font-black text-gray-900">আমার</span><span class="block text-[10px] font-black text-gray-900">লোন</span></div>
                    <div class="flex items-center gap-1"><div class="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-[#1e6036]"><i class="bx bxs-donate-heart text-sm"></i></div><div class="leading-none"><span class="block text-[10px] font-black text-[#1e6036]">সুফল</span><span class="block text-[9px] font-bold text-[#2b7a78]">ফিন্যান্স</span></div></div>
                </div>
                <button type="button" onclick="toggleSidebar()" class="text-gray-900 p-0.5 active:scale-95 transition-transform"><i class="bx bx-menu text-2xl"></i></button>
            </div>
        </header>

        <main class="flex-1 w-full max-w-md mx-auto px-3.5 pt-4 space-y-4">
            <div class="flex items-center justify-between px-2 relative">
                <div class="absolute left-10 right-10 top-4 h-0.5 bg-gray-300 -z-0"></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-[#1e6036] text-white font-black text-sm flex items-center justify-center shadow">১</div><span class="text-[11px] font-extrabold text-gray-900 mt-1">ধাপ ১: তথ্য পূরণ</span></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-gray-300 text-gray-600 font-black text-sm flex items-center justify-center">২</div><span class="text-[11px] font-bold text-gray-600 mt-1">ধাপ ২: নথিপত্র</span></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-gray-300 text-gray-600 font-black text-sm flex items-center justify-center">৩</div><span class="text-[11px] font-bold text-gray-600 mt-1">ধাপ ৩: বাংলাদেশ ব্যাংক ফি</span></div>
            </div>

            <form onsubmit="handleApply(event)" class="space-y-4">
                <div class="bg-white rounded-2xl shadow-sm border border-[#b8c9d4] overflow-hidden">
                    <div class="bg-[#eef4f8] px-4 py-2.5 border-b border-[#d4e0e8]"><h3 class="font-extrabold text-gray-900 text-base">১. ঋণের বিবরণ</h3></div>
                    <div class="p-3.5 space-y-4">
                        <div>
                            <p class="text-xs font-extrabold text-gray-700 mb-2">লোনের ধরন ও কারণ নির্বাচন করুন (ডানে স্ক্রল করুন):</p>
                            <div id="apply_loan_types_container" class="flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 hide-scrollbar"></div>
                        </div>
                        <div>
                            <p class="text-xs font-extrabold text-gray-700 mb-2">কোন ব্যাংক / মাধ্যমে লোন নিবেন (সুদ/প্রফিট হারসহ):</p>
                            <div id="apply_banks_container" class="flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 hide-scrollbar"></div>
                        </div>
                        <div class="grid grid-cols-2 gap-3 pt-1">
                            <div>
                                <label class="block text-sm font-black text-gray-900 mb-1.5">লোনের পরিমাণ</label>
                                <select id="loan_amount" onchange="updateApplyLoanCalculation()" class="w-full min-h-[48px] bg-[#f0f4f7] border-2 border-[#748490] rounded-xl px-3 py-3 text-[15px] font-black text-gray-900 outline-none focus:bg-white focus:border-[#1e6036]" required>
                                    <option value="" disabled>নির্বাচন করুন</option>
                                    <option value="5000">৳ ৫,০০০</option><option value="10000" selected>৳ ১০,০০০</option><option value="15000">৳ ১৫,০০০</option>
                                    <option value="20000">৳ ২০,০০০</option><option value="25000">৳ ২৫,০০০</option><option value="30000">৳ ৩০,০০০</option>
                                    <option value="40000">৳ ৪০,০০০</option><option value="50000">৳ ৫০,০০০</option><option value="70000">৳ ৭০,০০০</option>
                                    <option value="80000">৳ ৮০,০০০</option><option value="100000">৳ ১,০০,০০০</option><option value="150000">৳ ১,৫০,০০০</option>
                                    <option value="200000">৳ ২,০০,০০০</option><option value="250000">৳ ২,৫০,০০০</option><option value="300000">৳ ৩,০০,০০০</option>
                                    <option value="400000">৳ ৪,০০,০০০</option><option value="500000">৳ ৫,০০,০০০</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-sm font-black text-gray-900 mb-1.5">মেয়াদ (মাস / দিন)</label>
                                <select id="loan_duration" onchange="updateApplyLoanCalculation()" class="w-full min-h-[48px] bg-[#f0f4f7] border-2 border-[#748490] rounded-xl px-3 py-3 text-[15px] font-black text-gray-900 outline-none focus:bg-white focus:border-[#1e6036]" required>
                                    <option value="" disabled>নির্বাচন করুন</option>
                                    <option value="3">৩ মাস (৯০ দিন)</option><option value="6" selected>৬ মাস (১৮০ দিন)</option><option value="9">৯ মাস (২৭০ দিন)</option>
                                    <option value="12">১২ মাস (১ বছর)</option><option value="18">১৮ মাস</option><option value="24">২৪ মাস (২ বছর)</option>
                                    <option value="36">৩৬ মাস (৩ বছর)</option>
                                </select>
                            </div>
                        </div>
                        <div id="apply_calc_box" class="bg-[#eef7f2] border border-[#a7d7bc] rounded-xl p-3 space-y-1.5 text-xs">
                            <div class="flex justify-between items-center"><span class="font-bold text-gray-700">নির্বাচিত ব্যাংক:</span><span id="apply_calc_bank" class="font-black text-[#123c69]">ব্র্যাক ব্যাংক</span></div>
                            <div class="flex justify-between items-center"><span class="font-bold text-gray-700">সুদ / লভ্যাংশ (<span id="apply_calc_rate">৩%</span>):</span><span id="apply_calc_profit" class="font-black text-gray-900">৳ ৩০০</span></div>
                            <div class="flex justify-between items-center"><span class="font-bold text-gray-700">আনুমানিক মাসিক কিস্তি:</span><span id="apply_calc_emi" class="font-black text-[#1e6036] text-sm">৳ ১,৭১৭</span></div>
                            <div class="flex justify-between items-center border-t border-[#bfe3cf] pt-1.5"><span class="font-extrabold text-gray-800">মোট পরিশোধযোগ্য:</span><span id="apply_calc_total" class="font-black text-gray-900">৳ ১০,৩০০</span></div>
                        </div>
                    </div>
                </div>

                <div class="space-y-3 pt-1">
                    <label class="custom-check-box">
                        <input type="checkbox" id="apply_confirm_check" required class="custom-check-input">
                        <span class="text-xs sm:text-sm font-extrabold text-gray-900 leading-relaxed">
                            আমি নিশ্চিত করছি যে উপরে দেওয়া তথ্যগুলো সঠিক ও সত্য।
                        </span>
                    </label>
                    <button type="submit" class="w-full bg-[#1e6036] hover:bg-[#164b29] text-white py-3.5 rounded-xl font-extrabold text-base shadow-md active:scale-95 transition-all flex items-center justify-center gap-2">পরবর্তী ধাপে যান <i class="bx bx-right-arrow-alt text-xl"></i></button>
                </div>
            </form>
        </main>
    </div>

    <!-- 2. NID VERIFY PAGE (ধাপ ২) -->
    <div id="nid-verify-page" class="page min-h-screen flex-col pb-24 bg-gradient-to-b from-[#e4f2f7] via-[#edf6fa] to-[#e2f0f6]">
        <header class="w-full bg-[#e9f4f9]/95 backdrop-blur-md sticky top-0 z-50 px-3 py-2.5 flex items-center justify-between gap-2 border-b border-[#d5e7f0]">
            <div class="flex items-center gap-1.5 min-w-0 flex-1">
                <button type="button" onclick="navigate('apply-page')" class="text-gray-900 p-1 shrink-0 active:scale-95 transition-transform"><i class="bx bx-arrow-back text-2xl font-bold"></i></button>
                <span class="font-extrabold text-[14px] sm:text-base text-gray-900 tracking-tight truncate">নতুন লোন আবেদন</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <div class="flex items-center gap-1 cursor-pointer" onclick="refreshHomePage()">
                    <div class="text-right leading-none pr-1 border-r border-gray-300"><span class="block text-[10px] font-black text-gray-900">আমার</span><span class="block text-[10px] font-black text-gray-900">লোন</span></div>
                    <div class="flex items-center gap-1"><div class="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-[#1e6036]"><i class="bx bxs-donate-heart text-sm"></i></div><div class="leading-none"><span class="block text-[10px] font-black text-[#1e6036]">সুফল</span><span class="block text-[9px] font-bold text-[#2b7a78]">ফিন্যান্স</span></div></div>
                </div>
                <button type="button" onclick="toggleSidebar()" class="text-gray-900 p-0.5 active:scale-95 transition-transform"><i class="bx bx-menu text-2xl"></i></button>
            </div>
        </header>

        <main class="flex-1 w-full max-w-md mx-auto px-3.5 pt-4 space-y-4">
            <div class="flex items-center justify-between px-2 relative">
                <div class="absolute left-10 right-10 top-4 h-0.5 bg-[#a7d7bc] -z-0"></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-[#1e6036] text-white font-black text-base flex items-center justify-center shadow"><i class="bx bx-check"></i></div><span class="text-[11px] font-bold text-gray-800 mt-1">ধাপ ১: তথ্য পূরণ</span></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-[#1e6036] text-white font-black text-sm flex items-center justify-center shadow">২</div><span class="text-[11px] font-extrabold text-gray-900 mt-1">ধাপ ২: নথিপত্র</span></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-gray-300 text-gray-600 font-black text-sm flex items-center justify-center">৩</div><span class="text-[11px] font-bold text-gray-600 mt-1">ধাপ ৩: বাংলাদেশ ব্যাংক ফি</span></div>
            </div>

            <div class="bg-white rounded-2xl shadow-sm border border-[#b8c9d4] overflow-hidden">
                <div class="bg-[#eef4f8] px-4 py-2.5 border-b border-[#d4e0e8]"><h3 class="font-extrabold text-gray-900 text-base">২. প্রয়োজনীয় নথিপত্র আপলোড করুন</h3></div>
                <div class="p-4 space-y-4">
                    <p class="text-[11px] font-bold text-gray-700">অনুগ্রহ করে স্পষ্ট ছবি বা PDF ফাইল আপলোড করুন (সর্বোচ্চ ৫ MB প্রতি ফাইল)।</p>
                    <div class="min-w-0 w-full">
                        <h4 class="font-extrabold text-gray-900 text-sm mb-2">১ ও ২. জাতীয় পরিচয়পত্র (NID)</h4>
                        <div class="grid grid-cols-2 gap-3 min-w-0">
                            <label class="w-full min-w-0 overflow-hidden border border-[#748490] bg-[#f4f7f9] rounded-xl p-3 text-center cursor-pointer hover:border-[#1e6036] transition-colors flex flex-col items-center justify-center min-h-[120px]">
                                <span class="text-xs font-extrabold text-gray-900 mb-1">সামনের অংশ (Front)</span>
                                <span id="front_text" class="text-[11px] text-gray-700 font-bold flex flex-col items-center"><i class="bx bxs-camera text-3xl text-[#123c69] my-1"></i>ছবি তুলুন বা ফাইল<br>আপলোড করুন</span>
                                <div id="front_progress" class="hidden text-[10px] font-bold mt-1"></div>
                                <img id="front_preview" src="" class="hidden mx-auto h-14 w-full object-cover rounded-lg mt-1 border border-gray-200">
                                <p id="front_file_info" class="hidden block text-[10px] font-extrabold text-[#1e6036] mt-1 truncate w-full max-w-full min-w-0" style="max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></p>
                                <input type="file" id="nid_front" class="hidden" accept="image/*" onchange="previewLoanDoc(this, 'front_preview', 'front_text', 'front_progress', 'front_file_info', 'nidFront')">
                            </label>
                            <label class="w-full min-w-0 overflow-hidden border border-[#748490] bg-[#f4f7f9] rounded-xl p-3 text-center cursor-pointer hover:border-[#1e6036] transition-colors flex flex-col items-center justify-center min-h-[120px]">
                                <span class="text-xs font-extrabold text-gray-900 mb-1">পেছনের অংশ (Back)</span>
                                <span id="back_text" class="text-[11px] text-gray-700 font-bold flex flex-col items-center"><i class="bx bxs-camera text-3xl text-[#123c69] my-1"></i>ছবি তুলুন বা ফাইল<br>আপলোড করুন</span>
                                <div id="back_progress" class="hidden text-[10px] font-bold mt-1"></div>
                                <img id="back_preview" src="" class="hidden mx-auto h-14 w-full object-cover rounded-lg mt-1 border border-gray-200">
                                <p id="back_file_info" class="hidden block text-[10px] font-extrabold text-[#1e6036] mt-1 truncate w-full max-w-full min-w-0" style="max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></p>
                                <input type="file" id="nid_back" class="hidden" accept="image/*" onchange="previewLoanDoc(this, 'back_preview', 'back_text', 'back_progress', 'back_file_info', 'nidBack')">
                            </label>
                        </div>
                    </div>
                    <div class="min-w-0 w-full">
                        <h4 class="font-extrabold text-gray-900 text-xs sm:text-sm mb-2">৩. আবেদনকারীর সদ্য তোলা ছবি (Selfie/Photo)</h4>
                        <label class="w-full min-w-0 overflow-hidden border border-[#748490] bg-[#f4f7f9] rounded-xl p-4 text-center cursor-pointer hover:border-[#1e6036] transition-colors flex flex-col items-center justify-center">
                            <span id="selfie_text" class="text-xs font-bold text-gray-800 flex flex-col items-center"><i class="bx bxs-user-rectangle text-3xl text-[#123c69] mb-1"></i>আপনার একটি স্পষ্ট ছবি আপলোড করুন</span>
                            <div id="selfie_progress" class="hidden text-[10px] font-bold mt-1"></div>
                            <img id="selfie_preview" src="" class="hidden mx-auto h-16 w-16 object-cover rounded-full mt-1 border border-gray-300">
                            <p id="selfie_file_info" class="hidden block text-xs font-extrabold text-[#1e6036] mt-1 truncate w-full max-w-full min-w-0" style="max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></p>
                            <input type="file" id="applicant_selfie" class="hidden" accept="image/*" onchange="previewLoanDoc(this, 'selfie_preview', 'selfie_text', 'selfie_progress', 'selfie_file_info', 'selfie')">
                        </label>
                    </div>
                </div>
				</div>

            <p class="text-[11px] font-bold text-gray-700 px-1">নিরাপত্তা নিশ্চিত করতে আপনার আপলোডকৃত সকল তথ্য এনক্রিপ্ট ও সুরক্ষিত রাখা হবে।</p>
            <div class="grid grid-cols-2 gap-3 pt-1">
                <button type="button" onclick="navigate('apply-page')" class="bg-[#e8eff3] hover:bg-[#dce6ec] text-gray-900 border border-[#748490] py-3 rounded-xl font-extrabold text-sm active:scale-95 transition-all"><i class="bx bx-arrow-back"></i> পূর্ববর্তী ধাপে যান</button>
                <button type="button" id="summary_next_btn" onclick="validateNID()" class="bg-[#1e6036] hover:bg-[#164b29] text-white py-3 rounded-xl font-extrabold text-sm shadow-md active:scale-95 transition-all">পরবর্তী ধাপে যান <i class="bx bx-right-arrow-alt"></i></button>
            </div>
        </main>
    </div>

    <!-- 3. DEPOSIT PAGE (ধাপ ৩: বাংলাদেশ ব্যাংক কর্তৃক জামানত) -->
    <div id="deposit-page" class="page min-h-screen flex-col pb-24 bg-gradient-to-b from-[#e4f2f7] via-[#edf6fa] to-[#e2f0f6]">
        <header class="w-full bg-[#e9f4f9]/95 backdrop-blur-md sticky top-0 z-50 px-3 py-2.5 flex items-center justify-between gap-2 border-b border-[#d5e7f0]">
            <div class="flex items-center gap-1.5 min-w-0 flex-1">
                <button type="button" onclick="navigate('nid-verify-page')" class="text-gray-900 p-1 shrink-0 active:scale-95 transition-transform"><i class="bx bx-arrow-back text-2xl font-bold"></i></button>
                <span class="font-extrabold text-[14px] sm:text-base text-gray-900 tracking-tight truncate">বাংলাদেশ ব্যাংক কর্তৃক জামানত</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <div class="flex items-center gap-1 cursor-pointer" onclick="refreshHomePage()">
                    <div class="text-right leading-none pr-1 border-r border-gray-300"><span class="block text-[10px] font-black text-gray-900">আমার</span><span class="block text-[10px] font-black text-gray-900">লোন</span></div>
                    <div class="flex items-center gap-1"><div class="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-[#1e6036]"><i class="bx bxs-donate-heart text-sm"></i></div><div class="leading-none"><span class="block text-[10px] font-black text-[#1e6036]">সুফল</span><span class="block text-[9px] font-bold text-[#2b7a78]">ফিন্যান্স</span></div></div>
                </div>
                <button type="button" onclick="toggleSidebar()" class="text-gray-900 p-0.5 active:scale-95 transition-transform"><i class="bx bx-menu text-2xl"></i></button>
            </div>
        </header>

        <main class="flex-1 w-full max-w-md mx-auto px-3.5 pt-4 space-y-4">
            <div class="flex items-center justify-between px-2 relative">
                <div class="absolute left-10 right-10 top-4 h-0.5 bg-[#1e6036] -z-0"></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-[#1e6036] text-white font-black text-base flex items-center justify-center shadow"><i class="bx bx-check"></i></div><span class="text-[11px] font-bold text-gray-800 mt-1">ধাপ ১: তথ্য পূরণ</span></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-[#1e6036] text-white font-black text-base flex items-center justify-center shadow"><i class="bx bx-check"></i></div><span class="text-[11px] font-bold text-gray-800 mt-1">ধাপ ২: নথিপত্র</span></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-[#1e6036] text-white font-black text-sm flex items-center justify-center shadow">৩</div><span class="text-[11px] font-extrabold text-gray-900 mt-1">ধাপ ৩: জামানত</span></div>
            </div>

            <div class="bg-white rounded-2xl shadow-sm border border-[#b8c9d4] overflow-hidden">
                <div class="bg-[#eef4f8] px-4 py-2.5 border-b border-[#d4e0e8]"><h3 class="font-extrabold text-gray-900 text-base">৩. বাংলাদেশ ব্যাংক কর্তৃক জামানত পরিশোধ করুন</h3></div>
                <div class="p-4 space-y-4">
                    <div class="border border-[#748490] bg-[#eef2f5] rounded-xl p-3.5 space-y-3">
                        <div class="grid grid-cols-2 gap-2 items-center text-center">
                            <div>
                                <span class="block text-[11px] font-bold text-gray-700">লোন আবেদন আইডি</span>
                                <span id="dep_app_id" class="block text-sm font-black text-gray-900 mt-0.5">#PF-12345</span>
                            </div>
                            <div class="border-l border-gray-300/80 pl-2">
                                <span class="block text-xs font-black text-gray-900 leading-snug">বাংলাদেশ ব্যাংক কর্তৃক ফেরতযোগ্য ফি</span>
                            </div>
                        </div>
                        <div class="border-t border-gray-300/70 pt-2.5">
                            <div class="flex items-center justify-between gap-2 bg-white/85 border border-[#b8c9d4] rounded-xl px-3.5 py-2.5 shadow-sm">
                                <span class="text-xs sm:text-sm font-black text-gray-900 text-left">পরিশোধযোগ্য মোট টাকা:</span>
                                <div class="text-right shrink-0">
                                    <span id="dep_fee_amount" class="block text-xl font-black text-[#1e6036] leading-tight">৳ ১,৫০০</span>
                                    <span id="dep_fee_words" class="block text-[10px] font-bold text-gray-700 mt-0.5">(এক হাজার পাঁচশত টাকা মাত্র)</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="fee-marquee-box">
                        <div class="fee-marquee-positioner">
                            <div class="fee-marquee-track">
                                <span class="fee-marquee-text text-[15px] sm:text-base font-black tracking-wide px-4">✓ লোন অনুমোদিত হলে বাংলাদেশ ব্যাংক কর্তৃক এই ফি-এর সম্পূর্ণ টাকা আপনার মেইন ব্যালেন্সে যোগ করে দেওয়া হবে।</span>
                                <span class="fee-marquee-text text-[15px] sm:text-base font-black tracking-wide px-4" aria-hidden="true">✓ লোন অনুমোদিত হলে বাংলাদেশ ব্যাংক কর্তৃক এই ফি-এর সম্পূর্ণ টাকা আপনার মেইন ব্যালেন্সে যোগ করে দেওয়া হবে।</span>
                            </div>
                        </div>
                    </div>
                    <div>
                        <h4 class="font-extrabold text-gray-900 text-sm mb-2.5">পেমেন্ট মাধ্যম নির্বাচন করুন (মোবাইল ব্যাংকিং)</h4>
                        <div class="grid grid-cols-3 gap-2.5">
                            <label class="cursor-pointer"><input type="radio" name="gateway" value="bKash" class="hidden gateway-radio" onclick="showPaymentForm('bKash')"><div class="border-2 border-[#b8c9d4] rounded-xl p-2.5 flex flex-col items-center justify-between bg-white h-28 relative transition-all"><span class="radio-dot w-4 h-4 rounded-full border-2 border-gray-400 self-end flex items-center justify-center"></span><img id="img_deposit_bkash" src="https://via.placeholder.com/120x60/e2136e/ffffff?text=bKash" class="h-10 w-auto object-contain rounded" alt="bKash"><div class="text-center leading-tight"><span class="block text-[11px] font-black text-gray-900">বিকাশ</span><span class="block text-[9px] font-bold text-gray-600">ইনস্ট্যান্ট পেমেন্ট</span></div></div></label>
                            <label class="cursor-pointer"><input type="radio" name="gateway" value="Nagad" class="hidden gateway-radio" onclick="showPaymentForm('Nagad')"><div class="border-2 border-[#b8c9d4] rounded-xl p-2.5 flex flex-col items-center justify-between bg-white h-28 relative transition-all"><span class="radio-dot w-4 h-4 rounded-full border-2 border-gray-400 self-end flex items-center justify-center"></span><img id="img_deposit_nagad" src="https://via.placeholder.com/120x60/ed1c24/ffffff?text=Nagad" class="h-10 w-auto object-contain rounded" alt="Nagad"><div class="text-center leading-tight"><span class="block text-[11px] font-black text-gray-900">নগদ</span><span class="block text-[9px] font-bold text-gray-600">ইনস্ট্যান্ট পেমেন্ট</span></div></div></label>
                            <label class="cursor-pointer"><input type="radio" name="gateway" value="Rocket" class="hidden gateway-radio" onclick="showPaymentForm('Rocket')"><div class="border-2 border-[#b8c9d4] rounded-xl p-2.5 flex flex-col items-center justify-between bg-white h-28 relative transition-all"><span class="radio-dot w-4 h-4 rounded-full border-2 border-gray-400 self-end flex items-center justify-center"></span><img id="img_deposit_rocket" src="https://via.placeholder.com/120x60/8c159e/ffffff?text=Rocket" class="h-10 w-auto object-contain rounded" alt="Rocket"><div class="text-center leading-tight"><span class="block text-[11px] font-black text-gray-900">রকেট</span><span class="block text-[9px] font-bold text-gray-600">ইনস্ট্যান্ট পেমেন্ট</span></div></div></label>
                        </div>
                    </div>
                </div>
            </div>

            <div class="flex items-center justify-between text-[11px] font-bold text-gray-800 px-1"><span>আপনার পেমেন্ট সম্পূর্ণ নিরাপদ<br>এবং এনক্রিপ্টেড।</span><div class="flex items-center gap-2"><span class="font-extrabold text-gray-900">এসএসএল<br>সুরক্ষিত</span><i class="bx bxs-check-shield text-2xl text-[#1e6036]"></i><span>১০০% নিরাপদ<br>পেমেন্ট</span></div></div>
            <div class="grid grid-cols-2 gap-3">
                <button type="button" onclick="navigate('nid-verify-page')" class="bg-[#e8eff3] hover:bg-[#dce6ec] text-gray-900 border border-[#748490] py-3 rounded-xl font-extrabold text-sm active:scale-95 transition-all">পরে দিন বা ফিরে যান</button>
                <button type="button" onclick="goToPaymentDetailsPage()" class="bg-[#1e6036] hover:bg-[#164b29] text-white py-3 rounded-xl font-extrabold text-sm shadow-md active:scale-95 transition-all">পেমেন্ট নিশ্চিত করুন <i class="bx bx-right-arrow-alt"></i></button>
            </div>
        </main>
    </div>

    <!-- 5. PAYMENT DETAILS PAGE -->
    <div id="payment-details-page" class="page min-h-screen flex-col pb-10 bg-gradient-to-b from-[#e4f2f7] via-[#edf6fa] to-[#e2f0f6]">
        <header class="w-full bg-[#e9f4f9]/95 backdrop-blur-md sticky top-0 z-50 px-3 py-2.5 flex items-center justify-between gap-2 border-b border-[#d5e7f0]">
            <div class="flex items-center gap-1.5 min-w-0 flex-1">
                <button type="button" onclick="navigate('deposit-page')" class="text-gray-900 p-1 shrink-0 active:scale-95 transition-transform"><i class="bx bx-arrow-back text-2xl font-bold"></i></button>
                <span class="font-extrabold text-[14px] sm:text-base text-gray-900 tracking-tight truncate">বাংলাদেশ ব্যাংক কর্তৃক জামানত</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <div class="flex items-center gap-1 cursor-pointer" onclick="navigate('home-page')">
                    <div class="text-right leading-none pr-1 border-r border-gray-300"><span class="block text-[10px] font-black text-gray-900">আমার</span><span class="block text-[10px] font-black text-gray-900">লোন</span></div>
                    <div class="flex items-center gap-1"><div class="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-[#1e6036]"><i class="bx bxs-donate-heart text-sm"></i></div><div class="leading-none"><span class="block text-[10px] font-black text-[#1e6036]">সুফল</span><span class="block text-[9px] font-bold text-[#2b7a78]">ফিন্যান্স</span></div></div>
                </div>
                <button type="button" onclick="toggleSidebar()" class="text-gray-900 p-0.5 active:scale-95 transition-transform"><i class="bx bx-menu text-2xl"></i></button>
            </div>
        </header>

        <main class="flex-1 w-full max-w-md mx-auto px-3.5 pt-4 space-y-4">
            <div class="flex items-center justify-between px-2 relative">
                <div class="absolute left-10 right-10 top-4 h-0.5 bg-[#1e6036] -z-0"></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-[#1e6036] text-white font-black text-base flex items-center justify-center shadow"><i class="bx bx-check"></i></div><span class="text-[11px] font-bold text-gray-800 mt-1">ধাপ ১: তথ্য পূরণ</span></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-[#1e6036] text-white font-black text-base flex items-center justify-center shadow"><i class="bx bx-check"></i></div><span class="text-[11px] font-bold text-gray-800 mt-1">ধাপ ২: নথিপত্র</span></div>
                <div class="flex flex-col items-center z-10"><div class="w-8 h-8 rounded-full bg-[#1e6036] text-white font-black text-base flex items-center justify-center shadow"><i class="bx bx-loader-alt bx-spin"></i></div><span class="text-[11px] font-extrabold text-gray-900 mt-1">ধাপ ৩: জামানত</span></div>
            </div>

            <form onsubmit="handleDeposit(event)" class="space-y-4">
                <div class="bg-white rounded-2xl shadow-sm border border-[#b8c9d4] overflow-hidden">
                    <div class="bg-[#eef4f8] px-4 py-2.5 border-b border-[#d4e0e8]"><h3 id="pay_det_title" class="font-extrabold text-gray-900 text-base">বিকাশ (bKash) পেমেন্ট বিস্তারিত</h3></div>
                    <div class="p-4 space-y-3.5">
                        <div class="flex items-center gap-3"><img id="pay_det_logo" src="https://via.placeholder.com/90x45/e2136e/ffffff?text=bKash" class="h-9 w-auto object-contain rounded" alt="Gateway"><p id="pay_det_instruction_title" class="text-xs font-extrabold text-gray-900 leading-snug">নিচের বিকাশ নাম্বারে জামানতের টাকা সেন্ড মানি করুন।</p></div>

                        <!-- মাল্টি-গেটওয়ে ও ধরন সিলেক্টর (JS দ্বারা নিয়ন্ত্রিত) -->
                        <div id="ugw-mount-pay"></div>

                        <div id="ugw-num-wrap-pay" class="ugw-num-wrap">
                            <div id="ugw-timer-pay" class="ugw-timer-bar hidden">
                                <span><i class="bx bx-time-five"></i> নাম্বারের মেয়াদ বাকি:</span>
                                <span id="ugw-timer-val-pay" class="ugw-timer-pill">20:00</span>
                            </div>
                            <div class="bg-gradient-to-br from-[#eef7f2] to-[#e4f2f7] border-2 border-[#86efac] rounded-xl p-3.5 space-y-2.5 shadow-sm">
                                <div class="flex items-center justify-between gap-2 pb-2 border-b border-[#a7d7bc]/50">
                                    <div class="min-w-0">
                                        <div class="flex items-center gap-1.5 flex-wrap">
                                            <span id="pay_det_number_label" class="text-xs font-extrabold text-gray-800">বিকাশ নম্বর</span>
                                            <span id="pay_det_account_type" class="inline-block bg-[#123c69] text-white px-2 py-0.5 rounded-lg text-[10px] font-black">Personal • সেন্ড মানি</span>
                                        </div>
                                        <span id="payment-number" class="block text-[20px] font-mono font-black tracking-wider text-[#1e6036] mt-0.5">01351365314</span>
                                    </div>
                                    <button type="button" onclick="copyToClipboard(this)" class="bg-white border border-[#1e6036]/40 text-[#1e6036] px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm active:scale-95 shrink-0 transition-all"><i class="bx bx-copy text-base"></i><span class="text-[11px] font-black">কপি করুন</span></button>
                                </div>
                                <div class="flex items-center justify-between gap-2 pb-2 border-b border-[#a7d7bc]/50">
                                    <div class="min-w-0">
                                        <span class="block text-xs font-extrabold text-gray-800">প্রাপ্য মোট টাকা</span>
                                        <span id="payment_fee_display" class="block text-[20px] font-black text-[#1e6036] mt-0.5">৳ ১,৫০০</span>
                                    </div>
                                    <button type="button" onclick="copyAmountWithFeedback('payment_fee_display', this)" class="bg-white border border-[#1e6036]/40 text-[#1e6036] px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm active:scale-95 shrink-0 transition-all"><i class="bx bx-copy text-base"></i><span class="text-[11px] font-black">কপি করুন</span></button>
                                </div>
                                <div class="bg-white/90 border border-[#a7d7bc] rounded-lg p-2.5 text-xs font-extrabold text-[#123c69]">
                                    <p id="pay_det_step1_text" class="leading-snug">আপনার বিকাশ অ্যাপ অথবা *247# ডায়াল করে উপরের নম্বরে সেন্ড মানি করুন।</p>
                                </div>
                            </div>
                            <div id="ugw-report-pay" class="ugw-report-box hidden">
                                <p class="ugw-report-hint">এই নাম্বারে টাকা না ঢুকলে বা লিমিট শেষ হলে নিচের বাটনে চাপ দিন:</p>
                                <button type="button" onclick="reportAndSwitchGatewaySlot('pay')" class="ugw-report-btn">
                                    <i class="bx bx-refresh text-base"></i> টাকা পাঠাতে অসুবিধা হলে নাম্বার পরিবর্তন করুন
                                </button>
                            </div>
                        </div>

                        <div>
                            <div class="grid grid-cols-12 items-center gap-2">
                                <div class="col-span-4"><label class="block text-xs font-extrabold text-gray-900 leading-tight">ট্রানজেকশন আইডি<br><span class="text-[10px] font-bold text-gray-600">(TrxID)</span></label></div>
                                <div class="col-span-8 flex items-center gap-1.5"><input type="text" id="trx_id" maxlength="25" oninput="validateTrxIdLive(this); recheckPaymentOcr('pay');" required placeholder="ইংরেজিতে লিখুন (সর্বোচ্চ ২৫ অক্ষর)" class="flex-1 min-w-0 bg-white border border-[#748490] rounded-lg px-2.5 py-2 text-sm font-black text-gray-900 tracking-wider outline-none focus:border-[#1e6036]"><button type="button" onclick="pasteFromClipboardToField('trx_id', 'trx', 'pay')" class="shrink-0 bg-[#eef7f2] hover:bg-[#1e6036] text-[#1e6036] hover:text-white border border-[#1e6036]/40 px-2.5 py-2 rounded-lg text-[11px] font-extrabold flex items-center gap-1 active:scale-95 transition-all" title="পেস্ট করুন"><i class="bx bx-paste text-sm"></i> পেস্ট</button></div>
                            </div>
                            <p id="trx_validation_msg" class="hidden text-[10px] font-bold text-gray-600 mt-1"></p>
                        </div>

                        <!-- ছোট ফিক্সড সাইজ বাম-ডান স্ক্রিনশট আপলোড রো (৩(চ)) -->
                        <div>
                            <div class="ugw-ss-row">
                                <div class="ugw-ss-left">
                                    <label class="ugw-ss-label">পেমেন্ট স্ক্রিনশট আপলোড করুন <span class="text-red-600">*</span></label>
                                    <p id="pay_ss_info" class="hidden text-[10px] font-extrabold text-[#1e6036] mt-0.5 truncate"></p>
                                </div>
                                <label class="ugw-ss-upload-box">
                                    <span id="pay_ss_placeholder" class="ugw-ss-placeholder"><i class="bx bxs-camera text-base"></i> ছবি দিন</span>
                                    <img id="pay_ss_preview" src="" class="hidden ugw-ss-thumb" alt="Screenshot">
                                    <input type="file" id="payment_screenshot" class="hidden" accept="image/*" onchange="previewPaymentScreenshot(this)">
                                </label>
                            </div>
                            <div id="pay_ocr_box" class="hidden mt-2 p-2.5 rounded-xl border text-[11px] font-bold space-y-1.5"></div>
                        </div>
                        <div id="pay_second_box" class="hidden"></div>
                    </div>
                </div>
                <div class="flex items-center justify-between text-[11px] font-bold text-gray-800 px-1"><span>আপনার পেমেন্ট সম্পূর্ণ নিরাপদ<br>এবং এনক্রিপ্টেড।</span><div class="flex items-center gap-2"><span class="font-extrabold text-gray-900">SSL<br>Secured</span><i class="bx bxs-check-shield text-2xl text-[#1e6036]"></i><span>১০০% নিরাপদ<br>পেমেন্ট</span></div></div>
                <div class="grid grid-cols-2 gap-3">
                    <button type="button" onclick="navigate('deposit-page')" class="bg-[#e8eff3] hover:bg-[#dce6ec] text-gray-900 border border-[#748490] py-3 rounded-xl font-extrabold text-sm active:scale-95 transition-all">ফিরে যান</button>
                    <button type="submit" id="pay_submit_btn" disabled class="bg-[#1e6036] hover:bg-[#164b29] disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-extrabold text-sm shadow-md active:scale-95 transition-all">পেমেন্ট নিশ্চিত করুন <i class="bx bx-right-arrow-alt"></i></button>
                </div>
            </form>
        </main>
    </div>

    <!-- 6. PAYMENT SUCCESS PAGE -->
    <div id="payment-success-page" class="page min-h-screen flex-col pb-24 bg-gradient-to-b from-[#e4f2f7] via-[#edf6fa] to-[#e2f0f6]">
        <header class="w-full bg-[#e9f4f9]/95 backdrop-blur-md sticky top-0 z-50 px-3 py-2.5 flex items-center justify-between gap-2 border-b border-[#d5e7f0]">
            <div class="flex items-center gap-1.5 min-w-0 flex-1">
                <button type="button" onclick="navigate('home-page')" class="text-gray-900 p-1 shrink-0 active:scale-95 transition-transform"><i class="bx bx-arrow-back text-2xl font-bold"></i></button>
                <span class="font-extrabold text-[14px] sm:text-base text-gray-900 tracking-tight truncate">পেমেন্ট নিশ্চিতকরণ</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <div class="flex items-center gap-1 cursor-pointer" onclick="navigate('home-page')">
                    <div class="text-right leading-none pr-1 border-r border-gray-300"><span class="block text-[10px] font-black text-gray-900">আমার</span><span class="block text-[10px] font-black text-gray-900">লোন</span></div>
                    <div class="flex items-center gap-1"><div class="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-[#1e6036]"><i class="bx bxs-donate-heart text-sm"></i></div><div class="leading-none"><span class="block text-[10px] font-black text-[#1e6036]">সুফল</span><span class="block text-[9px] font-bold text-[#2b7a78]">ফিন্যান্স</span></div></div>
                </div>
                <button type="button" onclick="toggleSidebar()" class="text-gray-900 p-0.5 active:scale-95 transition-transform"><i class="bx bx-menu text-2xl"></i></button>
            </div>
        </header>
        <main class="flex-1 w-full max-w-md mx-auto px-3.5 pt-4 space-y-4">
            <div class="text-center space-y-2 pt-1">
                <div class="w-16 h-16 rounded-full bg-gradient-to-br from-[#28b463] to-[#1e6036] text-white flex items-center justify-center mx-auto shadow-lg border-4 border-white/80"><i class="bx bx-check text-4xl font-black"></i></div>
                <h2 class="text-xl font-black text-gray-900">আবেদন সফলভাবে জমা হয়েছে!</h2>
                <p class="text-xs font-bold text-gray-800 leading-relaxed px-2">আপনার বাংলাদেশ ব্যাংক কর্তৃক জামানত পেমেন্ট এবং লোন আবেদনটি আমাদের সিস্টেমে সফলভাবে গ্রহণ করা হয়েছে।</p>
            </div>
            <div id="payment_receipt_card" class="bg-white rounded-2xl shadow-md border-2 border-[#c8dbe6] p-4 space-y-2.5 text-sm">
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">লোন আবেদন আইডি</span><span id="suc_app_id" class="font-black text-gray-900">#PF-12345</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">পেমেন্ট মাধ্যম</span><span id="suc_method" class="font-black text-gray-900">বিকাশ (bKash)</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">আবেদনকারীর নম্বর</span><span id="suc_number" class="font-black text-gray-900">01XXXXXXXXX</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">ট্রানজেকশন আইডি (TrxID)</span><span id="suc_trx" class="font-black text-gray-900 font-mono">BKA8H9JK2P</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">পরিশোধিত জামানত</span><span id="suc_amount" class="font-black text-gray-900">৳ ১,৫০০</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">তারিখ ও সময়</span><span id="suc_datetime" class="font-bold text-gray-900 text-xs text-right">...</span></div>
                <div class="flex justify-between items-center pt-1 border-t border-gray-100"><span class="font-bold text-gray-700">পেমেন্ট স্ট্যাটাস</span><span class="bg-[#fde68a] border border-[#d97706]/50 text-[#92400e] px-3 py-0.5 rounded-full text-xs font-extrabold">যাচাইাধীন</span></div>
            </div>
            <div class="px-1 space-y-1.5"><h3 class="font-black text-gray-900 text-sm">পরবর্তী করণীয় ও প্রক্রিয়া</h3><ol class="text-xs font-bold text-gray-800 space-y-1 list-decimal list-inside leading-relaxed"><li>আমাদের প্রতিনিধি ৫–৩০ মিনিটের মধ্যে আপনার পরিশোধিত বাংলাদেশ ব্যাংক জামানত ও নথিপত্র যাচাই করবেন।</li><li>যাচাই শেষে মোবাইল কল, এসএমএস (SMS) বা অ্যাপের নোটিফিকেশনে জানানো হবে।</li><li>যেকোনো প্রয়োজনে আমাদের কাস্টমার কেয়ারে যোগাযোগ করুন।</li></ol></div>
            <div class="flex items-center justify-between text-[11px] font-bold text-gray-800 px-1"><span>আপনার পেমেন্ট সম্পূর্ণ নিরাপদ<br>এবং এনক্রিপ্টেড।</span><div class="flex items-center gap-2"><span class="font-extrabold text-gray-900">SSL<br>Secured</span><i class="bx bxs-check-shield text-2xl text-[#1e6036]"></i><span>১০০% নিরাপদ<br>পেমেন্ট</span></div></div>
            <div class="grid grid-cols-2 gap-3"><button type="button" onclick="downloadPaymentReceipt()" class="bg-[#e8eff3] hover:bg-[#dce6ec] text-gray-900 border border-[#748490] py-3 rounded-xl font-extrabold text-sm active:scale-95 transition-all flex items-center justify-center gap-1.5"><i class="bx bx-download text-lg text-[#123c69]"></i> ডাউনলোড রসিদ</button><button type="button" onclick="navigate('home-page')" class="bg-[#1e6036] hover:bg-[#164b29] text-white py-3 rounded-xl font-extrabold text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5">হোম পেজে ফিরে যান <i class="bx bx-right-arrow-alt text-lg"></i></button></div>
        </main>
    </div>

<!-- 7. EMI PAYMENT PAGE -->
    <div id="emi-payment-page" class="page min-h-screen flex-col pb-10 bg-gradient-to-b from-[#e4f2f7] via-[#edf6fa] to-[#e2f0f6]">
        <header class="w-full bg-[#e9f4f9]/95 backdrop-blur-md sticky top-0 z-50 px-3 py-2.5 flex items-center justify-between gap-2 border-b border-[#d5e7f0]">
            <div class="flex items-center gap-1.5 min-w-0 flex-1">
                <button type="button" onclick="navigate('home-page')" class="text-gray-900 p-1 shrink-0 active:scale-95 transition-transform"><i class="bx bx-arrow-back text-2xl font-bold"></i></button>
                <span class="font-extrabold text-[14px] sm:text-base text-gray-900 tracking-tight truncate">কিস্তি পরিশোধ (Pay EMI)</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <div class="flex items-center gap-1 cursor-pointer" onclick="navigate('home-page')">
                    <div class="text-right leading-none pr-1 border-r border-gray-300"><span class="block text-[10px] font-black text-gray-900">আমার</span><span class="block text-[10px] font-black text-gray-900">লোন</span></div>
                    <div class="flex items-center gap-1"><div class="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-[#1e6036]"><i class="bx bxs-donate-heart text-sm"></i></div><div class="leading-none"><span class="block text-[10px] font-black text-[#1e6036]">সুফল</span><span class="block text-[9px] font-bold text-[#2b7a78]">ফিন্যান্স</span></div></div>
                </div>
                <button type="button" onclick="toggleSidebar()" class="text-gray-900 p-0.5 active:scale-95 transition-transform"><i class="bx bx-menu text-2xl"></i></button>
            </div>
        </header>
        <main class="flex-1 w-full max-w-md mx-auto px-3.5 pt-4 space-y-4">
            <div class="bg-white rounded-2xl shadow-sm border border-[#b8c9d4] overflow-hidden">
                <div class="bg-[#eef4f8] px-4 py-2.5 border-b border-[#d4e0e8] flex items-center justify-between"><h3 class="font-extrabold text-gray-900 text-base">মাসিক কিস্তির বিবরণ</h3><span id="emi_app_id" class="text-xs font-black text-[#123c69] bg-white px-2.5 py-0.5 rounded-full border border-[#b8c9d4]">#PF-12345</span></div>
                <div class="p-4"><div class="border border-[#748490] bg-[#eef7f2] rounded-xl p-3.5 text-center space-y-2"><div class="flex justify-between items-center text-xs"><span class="font-bold text-gray-700">লোনের ধরন: <strong id="emi_loan_type_lbl" class="text-gray-900">ব্যক্তিগত লোন</strong></span><span class="font-bold text-gray-700">কিস্তি নং: <strong id="emi_installment_no" class="text-[#1e6036]">১ / ২৪</strong></span></div><div class="border-t border-[#bfe3cf] pt-2"><span class="block text-xs font-extrabold text-gray-800">পরিশোধযোগ্য মাসিক কিস্তি</span><h2 id="emi_amount_display" class="text-3xl font-black text-[#1e6036] mt-0.5">৳ ০</h2><span id="emi_amount_words" class="block text-[10px] font-bold text-gray-700 mt-0.5">(শূন্য টাকা মাত্র)</span></div></div></div>
            </div>
            <form onsubmit="handleEmiSubmit(event)" class="space-y-4">
                <div class="bg-white rounded-2xl shadow-sm border border-[#b8c9d4] overflow-hidden">
                    <div class="bg-[#eef4f8] px-4 py-2.5 border-b border-[#d4e0e8]"><h3 class="font-extrabold text-gray-900 text-base">পেমেন্ট মাধ্যম ও তথ্য দিন</h3></div>
                    <div class="p-4 space-y-3.5">
                        <div class="grid grid-cols-3 gap-2">
                            <label class="cursor-pointer"><input type="radio" name="emi_gateway" value="bKash" class="hidden gateway-radio" checked onclick="selectEmiGateway('bKash')"><div class="border-2 border-[#b8c9d4] rounded-xl p-2 flex flex-col items-center justify-center bg-white h-20 relative transition-all"><span class="radio-dot w-4 h-4 rounded-full border-2 border-gray-400 absolute top-1.5 right-1.5 flex items-center justify-center"></span><img id="img_emi_bkash" src="https://via.placeholder.com/100x50/e2136e/ffffff?text=bKash" class="h-8 w-auto object-contain rounded mb-1" alt="bKash"><span class="text-[11px] font-black text-gray-900">বিকাশ (bKash)</span></div></label>
                            <label class="cursor-pointer"><input type="radio" name="emi_gateway" value="Nagad" class="hidden gateway-radio" onclick="selectEmiGateway('Nagad')"><div class="border-2 border-[#b8c9d4] rounded-xl p-2 flex flex-col items-center justify-center bg-white h-20 relative transition-all"><span class="radio-dot w-4 h-4 rounded-full border-2 border-gray-400 absolute top-1.5 right-1.5 flex items-center justify-center"></span><img id="img_emi_nagad" src="https://via.placeholder.com/100x50/ed1c24/ffffff?text=Nagad" class="h-8 w-auto object-contain rounded mb-1" alt="Nagad"><span class="text-[11px] font-black text-gray-900">নগদ (Nagad)</span></div></label>
                            <label class="cursor-pointer"><input type="radio" name="emi_gateway" value="Rocket" class="hidden gateway-radio" onclick="selectEmiGateway('Rocket')"><div class="border-2 border-[#b8c9d4] rounded-xl p-2 flex flex-col items-center justify-center bg-white h-20 relative transition-all"><span class="radio-dot w-4 h-4 rounded-full border-2 border-gray-400 absolute top-1.5 right-1.5 flex items-center justify-center"></span><img id="img_emi_rocket" src="https://via.placeholder.com/100x50/8c159e/ffffff?text=Rocket" class="h-8 w-auto object-contain rounded mb-1" alt="Rocket"><span class="text-[11px] font-black text-gray-900">রকেট (Rocket)</span></div></label>
                        </div>
                        <div class="flex items-center gap-3 pt-0.5"><img id="emi_det_logo" src="https://via.placeholder.com/90x45/e2136e/ffffff?text=bKash" class="h-8 w-auto object-contain rounded" alt="Gateway"><p id="emi_det_instruction_title" class="text-xs font-extrabold text-gray-900 leading-snug">নিচের বিকাশ নাম্বারে কিস্তির টাকা সেন্ড মানি করুন।</p></div>

                        <!-- মাল্টি-গেটওয়ে ও ধরন সিলেক্টর (JS দ্বারা নিয়ন্ত্রিত) -->
                        <div id="ugw-mount-emi"></div>

                        <div id="ugw-num-wrap-emi" class="ugw-num-wrap">
                            <div id="ugw-timer-emi" class="ugw-timer-bar hidden">
                                <span><i class="bx bx-time-five"></i> নাম্বারের মেয়াদ বাকি:</span>
                                <span id="ugw-timer-val-emi" class="ugw-timer-pill">20:00</span>
                            </div>
                            <div class="bg-gradient-to-br from-[#eef7f2] to-[#e4f2f7] border-2 border-[#86efac] rounded-xl p-3.5 space-y-2.5 shadow-sm">
                                <div class="flex items-center justify-between gap-2 pb-2 border-b border-[#a7d7bc]/50">
                                    <div class="min-w-0">
                                        <div class="flex items-center gap-1.5 flex-wrap">
                                            <span id="emi_method_name" class="text-xs font-extrabold text-gray-800">বিকাশ</span>
                                            <span class="text-xs font-extrabold text-gray-800">নম্বর</span>
                                            <span id="emi_account_type" class="inline-block bg-[#123c69] text-white px-2 py-0.5 rounded-lg text-[10px] font-black">Personal • সেন্ড মানি</span>
                                        </div>
                                        <p id="emi_payment_number" class="text-[20px] font-black text-[#1e6036] font-mono tracking-wider mt-0.5">01351365314</p>
                                    </div>
                                    <button type="button" onclick="copyEmiNumber(this)" class="bg-white border border-[#1e6036]/40 text-[#1e6036] px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm active:scale-95 shrink-0 transition-all"><i class="bx bx-copy text-base"></i><span class="text-[11px] font-black">কপি করুন</span></button>
                                </div>
                                <div class="flex items-center justify-between gap-2 pb-2 border-b border-[#a7d7bc]/50">
                                    <div class="min-w-0">
                                        <span class="block text-xs font-extrabold text-gray-800">প্রাপ্য কিস্তির টাকা (<span id="emi_action_label" class="font-black text-[#123c69]">সেন্ড মানি</span>)</span>
                                        <span id="emi_pay_fee_text" class="block text-[20px] font-black text-[#1e6036] mt-0.5">৳ ০</span>
                                    </div>
                                    <button type="button" onclick="copyAmountWithFeedback('emi_pay_fee_text', this)" class="bg-white border border-[#1e6036]/40 text-[#1e6036] px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm active:scale-95 shrink-0 transition-all"><i class="bx bx-copy text-base"></i><span class="text-[11px] font-black">কপি করুন</span></button>
                                </div>
                                <p id="emi_dial_hint" class="bg-white/90 border border-[#a7d7bc] rounded-lg px-2.5 py-2 text-xs font-extrabold text-[#123c69]">আপনার বিকাশ অ্যাপ অথবা *247# ডায়াল করে উপরের নম্বরে সেন্ড মানি করুন।</p>
                            </div>
                            <div id="ugw-report-emi" class="ugw-report-box hidden">
                                <p class="ugw-report-hint">এই নাম্বারে টাকা না ঢুকলে বা লিমিট শেষ হলে নিচের বাটনে চাপ দিন:</p>
                                <button type="button" onclick="reportAndSwitchGatewaySlot('emi')" class="ugw-report-btn">
                                    <i class="bx bx-refresh text-base"></i> টাকা পাঠাতে অসুবিধা হলে নাম্বার পরিবর্তন করুন
                                </button>
                            </div>
                        </div>

                        <div>
                            <div class="grid grid-cols-12 items-center gap-2"><label class="col-span-4 text-xs font-extrabold text-gray-900 leading-tight">ট্রানজেকশন আইডি<br><span class="text-[10px] font-bold text-gray-600">(TrxID)</span></label><div class="col-span-8 flex items-center gap-1.5"><input type="text" id="emi_trx_id" maxlength="25" oninput="validateEmiTrxLive(this); recheckPaymentOcr('emi');" required placeholder="ইংরেজিতে লিখুন (সর্বোচ্চ ২৫ অক্ষর)" class="flex-1 min-w-0 bg-white border border-[#748490] rounded-lg px-2.5 py-2 text-sm font-black text-gray-900 tracking-wider outline-none focus:border-[#1e6036]"><button type="button" onclick="pasteFromClipboardToField('emi_trx_id', 'trx', 'emi')" class="shrink-0 bg-[#eef7f2] hover:bg-[#1e6036] text-[#1e6036] hover:text-white border border-[#1e6036]/40 px-2.5 py-2 rounded-lg text-[11px] font-extrabold flex items-center gap-1 active:scale-95 transition-all" title="পেস্ট করুন"><i class="bx bx-paste text-sm"></i> পেস্ট</button></div></div>
                            <p id="emi_trx_msg" class="hidden text-[10px] font-bold text-gray-600 mt-1"></p>
                        </div>

                        <!-- ছোট ফিক্সড সাইজ বাম-ডান স্ক্রিনশট আপলোড রো (৩(চ)) -->
                        <div>
                            <div class="ugw-ss-row">
                                <div class="ugw-ss-left">
                                    <label class="ugw-ss-label">পেমেন্ট স্ক্রিনশট আপলোড করুন <span class="text-red-600">*</span></label>
                                    <p id="emi_ss_info" class="hidden text-[10px] font-extrabold text-[#1e6036] mt-0.5 truncate"></p>
                                </div>
                                <label class="ugw-ss-upload-box">
                                    <span id="emi_ss_placeholder" class="ugw-ss-placeholder"><i class="bx bxs-camera text-base"></i> ছবি দিন</span>
                                    <img id="emi_ss_preview" src="" class="hidden ugw-ss-thumb" alt="Screenshot">
                                    <input type="file" id="emi_screenshot" class="hidden" accept="image/*" onchange="previewEmiScreenshot(this)">
                                </label>
                            </div>
                            <div id="emi_ocr_box" class="hidden mt-2 p-2.5 rounded-xl border text-[11px] font-bold space-y-1.5"></div>
                        </div>
                        <div id="emi_second_box" class="hidden"></div>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-3"><button type="button" onclick="navigate('home-page')" class="bg-[#e8eff3] hover:bg-[#dce6ec] text-gray-900 border border-[#748490] py-3 rounded-xl font-extrabold text-sm active:scale-95 transition-all">ফিরে যান</button><button type="submit" id="emi_submit_btn" disabled class="bg-[#1e6036] hover:bg-[#164b29] disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-extrabold text-sm shadow-md active:scale-95 transition-all">কিস্তি জমা দিন <i class="bx bx-right-arrow-alt"></i></button></div>
            </form>
        </main>
    </div>

    <!-- 8. EMI SUCCESS PAGE -->
    <div id="emi-success-page" class="page min-h-screen flex-col pb-24 bg-gradient-to-b from-[#e4f2f7] via-[#edf6fa] to-[#e2f0f6]">
        <header class="w-full bg-[#e9f4f9]/95 backdrop-blur-md sticky top-0 z-50 px-3 py-2.5 flex items-center justify-between gap-2 border-b border-[#d5e7f0]">
            <div class="flex items-center gap-1.5 min-w-0 flex-1">
                <button type="button" onclick="navigate('home-page')" class="text-gray-900 p-1 shrink-0 active:scale-95 transition-transform"><i class="bx bx-arrow-back text-2xl font-bold"></i></button>
                <span class="font-extrabold text-[14px] sm:text-base text-gray-900 tracking-tight truncate">কিস্তি রসিদ</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <div class="flex items-center gap-1 cursor-pointer" onclick="navigate('home-page')">
                    <div class="text-right leading-none pr-1 border-r border-gray-300"><span class="block text-[10px] font-black text-gray-900">আমার</span><span class="block text-[10px] font-black text-gray-900">লোন</span></div>
                    <div class="flex items-center gap-1"><div class="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-[#1e6036]"><i class="bx bxs-donate-heart text-sm"></i></div><div class="leading-none"><span class="block text-[10px] font-black text-[#1e6036]">সুফল</span><span class="block text-[9px] font-bold text-[#2b7a78]">ফিন্যান্স</span></div></div>
                </div>
                <button type="button" onclick="toggleSidebar()" class="text-gray-900 p-0.5 active:scale-95 transition-transform"><i class="bx bx-menu text-2xl"></i></button>
            </div>
        </header>
        <main class="flex-1 w-full max-w-md mx-auto px-3.5 pt-4 space-y-4">
            <div class="text-center space-y-2 pt-1"><div class="w-16 h-16 rounded-full bg-gradient-to-br from-[#28b463] to-[#1e6036] text-white flex items-center justify-center mx-auto shadow-lg border-4 border-white/80"><i class="bx bx-check text-4xl font-black"></i></div><h2 class="text-xl font-black text-gray-900">কিস্তি পেমেন্ট জমা হয়েছে!</h2><p class="text-xs font-bold text-gray-800 leading-relaxed px-2">আপনার মাসিক কিস্তির তথ্য সিস্টেমে সফলভাবে গ্রহণ করা হয়েছে। যাচাই শেষে কিস্তি সমন্বয় করা হবে।</p></div>
            <div class="bg-white rounded-2xl shadow-md border-2 border-[#c8dbe6] p-4 space-y-2.5 text-sm">
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">লোন আবেদন আইডি</span><span id="emi_suc_app_id" class="font-black text-gray-900">#PF-12345</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">কিস্তি নম্বর</span><span id="emi_suc_inst" class="font-black text-[#1e6036]">১ম কিস্তি</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">পেমেন্ট মাধ্যম</span><span id="emi_suc_method" class="font-black text-gray-900">বিকাশ (bKash)</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">আবেদনকারীর নম্বর</span><span id="emi_suc_phone" class="font-black text-gray-900">01XXXXXXXXX</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">ট্রানজেকশন আইডি (TrxID)</span><span id="emi_suc_trx" class="font-black text-gray-900 font-mono">BKA8H9JK2P</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">পরিশোধিত কিস্তি</span><span id="emi_suc_amount" class="font-black text-gray-900">৳ ০</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">তারিখ ও সময়</span><span id="emi_suc_datetime" class="font-bold text-gray-900 text-xs text-right">...</span></div>
                <div class="flex justify-between items-center pt-1.5 border-t border-gray-100"><span class="font-bold text-gray-700">স্ট্যাটাস</span><span class="bg-[#fde68a] border border-[#d97706]/50 text-[#92400e] px-3 py-0.5 rounded-full text-xs font-extrabold">যাচাইাধীন (Pending)</span></div>
            </div>
            <div class="grid grid-cols-2 gap-3"><button type="button" onclick="downloadEmiReceipt()" class="bg-[#e8eff3] hover:bg-[#dce6ec] text-gray-900 border border-[#748490] py-3 rounded-xl font-extrabold text-sm active:scale-95 transition-all flex items-center justify-center gap-1.5"><i class="bx bx-download text-lg text-[#123c69]"></i> রসিদ ডাউনলোড</button><button type="button" onclick="navigate('home-page')" class="bg-[#1e6036] hover:bg-[#164b29] text-white py-3 rounded-xl font-extrabold text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5">হোম পেজে ফিরুন <i class="bx bx-home text-lg"></i></button></div>
        </main>
    </div>

    <!-- 9. CASHOUT / WITHDRAW & SAVINGS PAGE -->
    <div id="cashout-page" class="page min-h-screen flex-col pb-10 bg-gradient-to-b from-[#e4f2f7] via-[#edf6fa] to-[#e2f0f6]">
        <header class="w-full bg-[#e9f4f9]/95 backdrop-blur-md sticky top-0 z-50 px-3 py-2.5 flex items-center justify-between gap-2 border-b border-[#d5e7f0]">
            <div class="flex items-center gap-1.5 min-w-0 flex-1">
                <button type="button" onclick="handleCashoutBack()" class="text-gray-900 p-1 shrink-0 active:scale-95 transition-transform"><i class="bx bx-arrow-back text-2xl font-bold"></i></button>
                <span id="cashout_header_title" class="font-extrabold text-[14px] sm:text-base text-gray-900 tracking-tight truncate">টাকা উত্তোলন (Withdraw)</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <div class="flex items-center gap-1 cursor-pointer" onclick="navigate('home-page')">
                    <div class="text-right leading-none pr-1 border-r border-gray-300"><span class="block text-[10px] font-black text-gray-900">আমার</span><span class="block text-[10px] font-black text-gray-900">লোন</span></div>
                    <div class="flex items-center gap-1"><div class="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-[#1e6036]"><i class="bx bxs-donate-heart text-sm"></i></div><div class="leading-none"><span class="block text-[10px] font-black text-[#1e6036]">সুফল</span><span class="block text-[9px] font-bold text-[#2b7a78]">ফিন্যান্স</span></div></div>
                </div>
                <button type="button" onclick="toggleSidebar()" class="text-gray-900 p-0.5 active:scale-95 transition-transform"><i class="bx bx-menu text-2xl"></i></button>
            </div>
        </header>

        <div id="cashout_main_section" class="flex-1 w-full max-w-md mx-auto px-3.5 pt-4 space-y-3.5">
            <form onsubmit="processCashoutInit(event)" class="space-y-3.5">
                <div class="bg-white rounded-2xl shadow-sm border border-[#b8c9d4] p-4 space-y-3">
                    <div><p class="text-xs font-extrabold text-gray-700">উত্তোলনযোগ্য লোন ব্যালেন্স</p><h2 id="cashout_available_bal" class="text-3xl font-black text-[#123c69] mt-0.5">৳ ০</h2></div>
                    <div><label class="block text-xs font-extrabold text-gray-800 mb-1.5">উত্তোলনের পরিমাণ (টাকা)</label><div class="flex items-center gap-2"><input type="text" id="cashout_amount" required placeholder="যেমন: ৫০,০০০" class="flex-1 min-w-0 bg-white border border-[#748490] rounded-xl px-3 py-2 text-base font-black text-gray-900 outline-none focus:border-[#1e6036]"><button type="button" onclick="fillAllWithdrawBalance()" class="bg-[#1e6036] hover:bg-[#164b29] text-white px-3.5 py-2.5 rounded-xl font-extrabold text-xs shrink-0 shadow-sm active:scale-95 transition-transform">সব টাকা (All)</button></div></div>
                </div>
                <div class="bg-white rounded-2xl shadow-sm border border-[#b8c9d4] p-4 space-y-3">
                    <h3 class="font-extrabold text-gray-900 text-base">টাকা পাওয়ার মাধ্যম নির্বাচন করুন</h3>
                    <div class="grid grid-cols-2 gap-2.5">
                        <button type="button" id="tab_withdraw_mobile" onclick="switchWithdrawChannel('mobile')" class="py-2.5 px-2 rounded-xl border-2 border-[#1e6036] bg-[#eef7f2] text-[#123c69] font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"><i class="bx bx-mobile-alt text-lg text-[#e2136e]"></i> মোবাইল ব্যাংকিং</button>
                        <button type="button" id="tab_withdraw_bank" onclick="switchWithdrawChannel('bank')" class="py-2.5 px-2 rounded-xl border border-[#b8c9d4] bg-white text-gray-800 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all"><i class="bx bxs-bank text-lg"></i> ব্যাংক অ্যাকাউন্ট</button>
                    </div>
                    <div id="withdraw_mobile_fields" class="space-y-3 pt-1">
                        <div class="grid grid-cols-3 gap-2">
                            <label class="cursor-pointer"><input type="radio" name="withdraw_mfs" value="bKash" class="hidden gateway-radio" checked onclick="selectWithdrawMfs('bKash')"><div class="border-2 rounded-xl p-2 flex flex-col items-center justify-center bg-white h-20"><img id="img_wd_bkash" src="https://via.placeholder.com/100x50/e2136e/ffffff?text=bKash" class="h-8 w-auto object-contain rounded mb-1" alt="bKash"><span class="text-[11px] font-black text-gray-900">বিকাশ (bKash)</span></div></label>
                            <label class="cursor-pointer"><input type="radio" name="withdraw_mfs" value="Nagad" class="hidden gateway-radio" onclick="selectWithdrawMfs('Nagad')"><div class="border-2 rounded-xl p-2 flex flex-col items-center justify-center bg-white h-20"><img id="img_wd_nagad" src="https://via.placeholder.com/100x50/ed1c24/ffffff?text=Nagad" class="h-8 w-auto object-contain rounded mb-1" alt="Nagad"><span class="text-[11px] font-black text-gray-900">নগদ (Nagad)</span></div></label>
                            <label class="cursor-pointer"><input type="radio" name="withdraw_mfs" value="Rocket" class="hidden gateway-radio" onclick="selectWithdrawMfs('Rocket')"><div class="border-2 rounded-xl p-2 flex flex-col items-center justify-center bg-white h-20"><img id="img_wd_rocket" src="https://via.placeholder.com/100x50/8c159e/ffffff?text=Rocket" class="h-8 w-auto object-contain rounded mb-1" alt="Rocket"><span class="text-[11px] font-black text-gray-900">রকেট (Rocket)</span></div></label>
                        </div>
                        <div><label class="block text-xs font-extrabold text-gray-800 mb-1">আপনার <span id="wd_mfs_label">বিকাশ</span> নম্বর (যেখানে টাকা নিবেন)</label><div class="flex items-center gap-1.5"><input type="tel" id="cashout_number" placeholder="01XXXXXXXXX" class="flex-1 min-w-0 bg-[#f0f4f7] border border-[#748490] rounded-xl px-3 py-2 text-sm font-bold text-gray-900 outline-none focus:bg-white focus:border-[#1e6036]"><button type="button" onclick="pasteFromClipboardToField('cashout_number', 'phone')" class="shrink-0 bg-[#eef7f2] hover:bg-[#1e6036] text-[#1e6036] hover:text-white border border-[#1e6036]/40 px-2.5 py-2 rounded-xl text-[11px] font-extrabold flex items-center gap-1 active:scale-95 transition-all" title="পেস্ট করুন"><i class="bx bx-paste text-sm"></i> পেস্ট</button></div></div>
                    </div>
                    <div id="withdraw_bank_fields" class="hidden space-y-2.5 pt-1">
                        <div><label class="block text-xs font-extrabold text-gray-800 mb-1">ব্যাংকের নাম</label><select id="withdraw_bank_name" class="w-full bg-white border border-[#748490] rounded-xl px-3 py-2 text-xs font-extrabold text-gray-900 outline-none focus:border-[#1e6036]"><option value="সোনালী ব্যাংক লিমিটেড">সোনালী ব্যাংক লিমিটেড</option></select></div>
                        <div class="grid grid-cols-12 items-center gap-2"><label class="col-span-5 text-xs font-bold text-gray-800">শাখা (Branch)</label><input type="text" id="withdraw_bank_branch" placeholder="যেমন: ধানমন্ডি শাখা, ঢাকা" class="col-span-7 bg-[#f0f4f7] border border-[#748490] rounded-lg px-3 py-1.5 text-xs font-bold text-gray-900 outline-none focus:bg-white focus:border-[#1e6036]"></div>
                        <div class="grid grid-cols-12 items-center gap-2"><label class="col-span-5 text-xs font-bold text-gray-800">অ্যাকাউন্ট নম্বর</label><input type="text" id="withdraw_bank_acc" placeholder="ব্যাংক হিসাব নম্বর" class="col-span-7 bg-[#f0f4f7] border border-[#748490] rounded-lg px-3 py-1.5 text-xs font-bold text-gray-900 outline-none focus:bg-white focus:border-[#1e6036]"></div>
                        <div class="grid grid-cols-12 items-center gap-2"><label class="col-span-5 text-xs font-bold text-gray-800">অ্যাকাউন্টের নাম</label><input type="text" id="withdraw_bank_holder" placeholder="হিসাবধারীর নাম" class="col-span-7 bg-[#f0f4f7] border border-[#748490] rounded-lg px-3 py-1.5 text-xs font-bold text-gray-900 outline-none focus:bg-white focus:border-[#1e6036]"></div>
                    </div>
                </div>
                <p class="text-[11px] font-bold text-gray-800 px-1 leading-snug">নিরাপত্তা নিশ্চিত করতে আপনার ব্যাংক বা মোবাইল ব্যাংকিং তথ্যের সঠিকতা পুনরায় যাচাই করে নিন।</p>
                <div class="grid grid-cols-2 gap-3 pt-1"><button type="button" onclick="navigate('home-page')" class="bg-[#e8eff3] hover:bg-[#dce6ec] text-gray-900 border border-[#748490] py-3 rounded-xl font-extrabold text-sm active:scale-95 transition-all">ফিরে যান</button><button type="submit" class="bg-[#1e6036] hover:bg-[#164b29] text-white py-3 rounded-xl font-extrabold text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-1">উত্তোলন নিশ্চিত করুন <i class="bx bx-right-arrow-alt text-lg"></i></button></div>
            </form>
        </div>

        <div id="verify_step_1_section" class="hidden flex-1 w-full max-w-md mx-auto px-3.5 pt-4 space-y-3.5">
            <form onsubmit="submitSavingsVerification(event)" class="space-y-3.5">
                <div class="bg-white rounded-2xl shadow-sm border border-[#b8c9d4] overflow-hidden">
                    <div class="bg-[#eef4f8] px-4 py-2.5 border-b border-[#d4e0e8]"><h3 class="font-extrabold text-gray-900 text-base">চূড়ান্ত লোন অনুমোদনের জন্য সঞ্চয় জমা করুন</h3></div>
                    <div class="p-4 space-y-3.5">
                        <p id="vs_channel_instruction" class="text-xs font-bold text-gray-800 leading-relaxed text-center">সঞ্চয় অনুমোদনের পর আপনার অ্যাকাউন্টে টাকা পৌঁছে যাবে।</p>
                        <div class="bg-[#eef7f2] border border-[#a7d7bc] rounded-xl p-3 text-center space-y-1.5">
                            <p class="text-xs font-extrabold text-gray-900">প্রয়োজনীয় সঞ্চয়ের পরিমাণ:</p>
                            <h2 id="vs_savings_amount" class="text-2xl font-black text-[#1e6036]">৳ ২,০০০</h2>
                            <p class="text-[11px] font-bold text-gray-700 leading-snug">আপনার জমাকৃত টাকা আপনার সঞ্চয় হিসেবে জমা থাকবে এবং পরবর্তীতে আপনি এটি তুলতে পারবেন।</p>
                        </div>
                        <div>
                            <h4 class="font-extrabold text-gray-900 text-sm mb-2">সঞ্চয় জমার মাধ্যম নির্বাচন করুন</h4>
                            <div class="grid grid-cols-3 gap-2">
                                <label class="cursor-pointer"><input type="radio" name="savings_gateway" value="bKash" class="hidden gateway-radio" checked onclick="selectVerifyMethod('bKash')"><div class="border-2 border-[#b8c9d4] rounded-xl p-2 flex flex-col items-center justify-center bg-white h-20 relative transition-all"><span class="radio-dot w-4 h-4 rounded-full border-2 border-gray-400 absolute top-1.5 right-1.5 flex items-center justify-center"></span><img id="img_sav_bkash" src="https://via.placeholder.com/100x50/e2136e/ffffff?text=bKash" class="h-8 w-auto object-contain rounded mb-1" alt="bKash"><span class="text-[11px] font-black text-gray-900">বিকাশ (bKash)</span></div></label>
                                <label class="cursor-pointer"><input type="radio" name="savings_gateway" value="Nagad" class="hidden gateway-radio" onclick="selectVerifyMethod('Nagad')"><div class="border-2 border-[#b8c9d4] rounded-xl p-2 flex flex-col items-center justify-center bg-white h-20 relative transition-all"><span class="radio-dot w-4 h-4 rounded-full border-2 border-gray-400 absolute top-1.5 right-1.5 flex items-center justify-center"></span><img id="img_sav_nagad" src="https://via.placeholder.com/100x50/ed1c24/ffffff?text=Nagad" class="h-8 w-auto object-contain rounded mb-1" alt="Nagad"><span class="text-[11px] font-black text-gray-900">নগদ (Nagad)</span></div></label>
                                <label class="cursor-pointer"><input type="radio" name="savings_gateway" value="Rocket" class="hidden gateway-radio" onclick="selectVerifyMethod('Rocket')"><div class="border-2 border-[#b8c9d4] rounded-xl p-2 flex flex-col items-center justify-center bg-white h-20 relative transition-all"><span class="radio-dot w-4 h-4 rounded-full border-2 border-gray-400 absolute top-1.5 right-1.5 flex items-center justify-center"></span><img id="img_sav_rocket" src="https://via.placeholder.com/100x50/8c159e/ffffff?text=Rocket" class="h-8 w-auto object-contain rounded mb-1" alt="Rocket"><span class="text-[11px] font-black text-gray-900">রকেট (Rocket)</span></div></label>
                            </div>
                        </div>
                        <div class="flex items-center gap-3 pt-0.5"><img id="sav_det_logo" src="https://via.placeholder.com/90x45/e2136e/ffffff?text=bKash" class="h-8 w-auto object-contain rounded" alt="Gateway"><p id="sav_det_instruction_title" class="text-xs font-extrabold text-gray-900 leading-snug">নিচের বিকাশ নাম্বারে সঞ্চয়ের টাকা সেন্ড মানি করুন।</p></div>

                        <!-- মাল্টি-গেটওয়ে ও ধরন সিলেক্টর (JS দ্বারা নিয়ন্ত্রিত) -->
                        <div id="ugw-mount-sav"></div>

                        <div id="ugw-num-wrap-sav" class="ugw-num-wrap">
                            <div id="ugw-timer-sav" class="ugw-timer-bar hidden">
                                <span><i class="bx bx-time-five"></i> নাম্বারের মেয়াদ বাকি:</span>
                                <span id="ugw-timer-val-sav" class="ugw-timer-pill">20:00</span>
                            </div>
                            <div class="bg-gradient-to-br from-[#eef7f2] to-[#e4f2f7] border-2 border-[#86efac] rounded-xl p-3.5 space-y-2.5 shadow-sm">
                                <div class="flex items-center justify-between gap-2 pb-2 border-b border-[#a7d7bc]/50">
                                    <div class="min-w-0">
                                        <div class="flex items-center gap-1.5 flex-wrap">
                                            <span id="verify_method_name" class="text-xs font-extrabold text-gray-800">বিকাশ</span>
                                            <span class="text-xs font-extrabold text-gray-800">নম্বর</span>
                                            <span id="verify_account_type" class="inline-block bg-[#123c69] text-white px-2 py-0.5 rounded-lg text-[10px] font-black">Personal • সেন্ড মানি</span>
                                        </div>
                                        <p id="verify_payment_number" class="text-[20px] font-black text-[#1e6036] font-mono tracking-wider mt-0.5">01351365314</p>
                                    </div>
                                    <button type="button" onclick="copyVerifyNumber(this)" class="bg-white border border-[#1e6036]/40 text-[#1e6036] px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm active:scale-95 shrink-0 transition-all"><i class="bx bx-copy text-base"></i><span class="text-[11px] font-black">কপি করুন</span></button>
                                </div>
                                <div class="flex items-center justify-between gap-2 pb-2 border-b border-[#a7d7bc]/50">
                                    <div class="min-w-0">
                                        <span class="block text-xs font-extrabold text-gray-800">প্রাপ্য সঞ্চয়ের টাকা (<span id="verify_action_label" class="font-black text-[#123c69]">সেন্ড মানি</span>)</span>
                                        <span id="verify_fee_text" class="block text-[20px] font-black text-[#1e6036] mt-0.5">৳ ২,০০০</span>
                                    </div>
                                    <button type="button" onclick="copyAmountWithFeedback('verify_fee_text', this)" class="bg-white border border-[#1e6036]/40 text-[#1e6036] px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm active:scale-95 shrink-0 transition-all"><i class="bx bx-copy text-base"></i><span class="text-[11px] font-black">কপি করুন</span></button>
                                </div>
                                <p id="verify_dial_hint" class="bg-white/90 border border-[#a7d7bc] rounded-lg px-2.5 py-2 text-xs font-extrabold text-[#123c69]">আপনার বিকাশ অ্যাপ অথবা *247# ডায়াল করে উপরের নম্বরে সেন্ড মানি করুন।</p>
                            </div>
                            <div id="ugw-report-sav" class="ugw-report-box hidden">
                                <p class="ugw-report-hint">এই নাম্বারে টাকা না ঢুকলে বা লিমিট শেষ হলে নিচের বাটনে চাপ দিন:</p>
                                <button type="button" onclick="reportAndSwitchGatewaySlot('sav')" class="ugw-report-btn">
                                    <i class="bx bx-refresh text-base"></i> টাকা পাঠাতে অসুবিধা হলে নাম্বার পরিবর্তন করুন
                                </button>
                            </div>
                        </div>

                        <div>
                            <div class="grid grid-cols-12 items-center gap-2"><label class="col-span-4 text-xs font-extrabold text-gray-900 leading-tight">ট্রানজেকশন আইডি<br><span class="text-[10px] font-bold text-gray-600">(TrxID)</span></label><div class="col-span-8 flex items-center gap-1.5"><input type="text" id="verify_trx" maxlength="25" oninput="validateVerifyTrxLive(this); recheckPaymentOcr('sav');" required placeholder="ইংরেজিতে লিখুন (সর্বোচ্চ ২৫ অক্ষর)" class="flex-1 min-w-0 bg-white border border-[#748490] rounded-lg px-2.5 py-2 text-sm font-black text-gray-900 tracking-wider outline-none focus:border-[#1e6036]"><button type="button" onclick="pasteFromClipboardToField('verify_trx', 'trx', 'sav')" class="shrink-0 bg-[#eef7f2] hover:bg-[#1e6036] text-[#1e6036] hover:text-white border border-[#1e6036]/40 px-2.5 py-2 rounded-lg text-[11px] font-extrabold flex items-center gap-1 active:scale-95 transition-all" title="পেস্ট করুন"><i class="bx bx-paste text-sm"></i> পেস্ট</button></div></div>
                            <p id="verify_trx_msg" class="hidden text-[10px] font-bold text-gray-600 mt-1"></p>
                        </div>

                        <!-- ছোট ফিক্সড সাইজ বাম-ডান স্ক্রিনশট আপলোড রো (৩(চ)) -->
                        <div>
                            <div class="ugw-ss-row">
                                <div class="ugw-ss-left">
                                    <label class="ugw-ss-label">পেমেন্ট স্ক্রিনশট আপলোড করুন <span class="text-red-600">*</span></label>
                                    <p id="sav_ss_info" class="hidden text-[10px] font-extrabold text-[#1e6036] mt-0.5 truncate"></p>
                                </div>
                                <label class="ugw-ss-upload-box">
                                    <span id="sav_ss_placeholder" class="ugw-ss-placeholder"><i class="bx bxs-camera text-base"></i> ছবি দিন</span>
                                    <img id="sav_ss_preview" src="" class="hidden ugw-ss-thumb" alt="Screenshot">
                                    <input type="file" id="savings_screenshot" class="hidden" accept="image/*" onchange="previewSavingsScreenshot(this)">
                                </label>
                            </div>
                            <div id="sav_ocr_box" class="hidden mt-2 p-2.5 rounded-xl border text-[11px] font-bold space-y-1.5"></div>
                        </div>
                        <div id="sav_second_box" class="hidden"></div>
                    </div>
                </div>
                <button type="submit" id="sav_submit_btn" disabled class="w-full bg-[#1e6036] hover:bg-[#164b29] disabled:opacity-50 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-extrabold text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5">সঞ্চয় জমা করুন ও লোন চূড়ান্ত করুন <i class="bx bx-right-arrow-alt text-lg"></i></button>
                <p class="text-[11px] font-bold text-gray-800 text-center leading-relaxed px-1">সঞ্চয় জমার ৫–৩০ মিনিটের মধ্যে আমাদের প্রতিনিধি যাচাই করে <strong id="vs_loan_amt_note">লোনটি</strong> অনুমোদন করবেন এবং আপনার অ্যাকাউন্টে টাকা পাঠিয়ে দেবেন।</p>
            </form>
        </div>

        <div id="verify_step_2_section" class="hidden"></div>

        <div id="verify_step_3_section" class="hidden flex-1 w-full max-w-md mx-auto px-3.5 pt-4 space-y-4">
            <div class="text-center space-y-2 pt-1"><div class="w-16 h-16 rounded-full bg-gradient-to-br from-[#28b463] to-[#1e6036] text-white flex items-center justify-center mx-auto shadow-lg border-4 border-white/80"><i class="bx bx-check text-4xl font-black"></i></div><h2 class="text-xl font-black text-gray-900">সঞ্চয় সফলভাবে জমা হয়েছে!</h2><p class="text-xs font-bold text-gray-800 leading-relaxed px-2">আপনার সঞ্চয় আমানত এবং লোন চূড়ান্ত অনুমোদনের আবেদনটি আমাদের সিস্টেমে সফলভাবে গ্রহণ করা হয়েছে।</p></div>
            <div class="bg-white rounded-2xl shadow-md border-2 border-[#c8dbe6] p-4 space-y-2.5 text-sm">
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">লোন আবেদন আইডি</span><span id="vs3_app_id" class="font-black text-gray-900">#PF-12345</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">সঞ্চয় জমার মাধ্যম</span><span id="vs3_method" class="font-black text-gray-900">বিকাশ (bKash)</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">আবেদনকারীর নম্বর</span><span id="vs3_phone" class="font-black text-gray-900">01XXXXXXXXX</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">ট্রানজেকশন আইডি (TrxID)</span><span id="vs3_trx" class="font-black text-gray-900 font-mono">BKA8H9JK2P</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">জমা হওয়া সঞ্চয়</span><span id="vs3_savings" class="font-black text-gray-900">৳ ২,০০০</span></div>
                <div class="flex justify-between items-center"><span class="font-bold text-gray-700">তারিখ ও সময়</span><span id="vs3_datetime" class="font-bold text-gray-900 text-xs text-right">...</span></div>
                <div class="flex justify-between items-center pt-1.5 border-t border-gray-100"><span class="font-bold text-gray-700">লোন স্ট্যাটাস</span><span class="bg-[#fde68a] border border-[#d97706]/50 text-[#92400e] px-3 py-0.5 rounded-full text-xs font-extrabold flex items-center gap-1"><i class="bx bx-time-five"></i> যাচাইাধীন (Pending)</span></div>
            </div>
            <div class="bg-white/80 rounded-2xl p-3.5 border border-[#c8dbe6] space-y-1.5"><h3 class="font-black text-gray-900 text-sm">পরবর্তী করণীয় ও প্রক্রিয়া</h3><ul class="text-xs font-bold text-gray-800 space-y-1 leading-relaxed list-disc list-inside"><li>আমাদের প্রতিনিধি ৫–৩০ মিনিটের মধ্যে আপনার সঞ্চয় যাচাই করে লোন অনুমোদন করবেন।</li><li id="vs3_channel_msg">অনুমোদনের পর কল, এসএমএস বা নোটিফিকেশনে জানিয়ে আপনার সচল অ্যাকাউন্টে টাকা পাঠানো হবে।</li><li>হোমপেজের ব্যানারের নিচে <strong class="text-[#1e6036]">Approved</strong> স্ট্যাটাস দেখতে পাবেন।</li></ul><div class="flex items-center justify-center gap-3 text-[11px] font-bold text-gray-700 pt-1 border-t border-gray-200/70"><span class="flex items-center gap-1"><i class="bx bxs-lock-alt text-[#123c69]"></i> SSL Secured</span><span class="flex items-center gap-1"><i class="bx bxs-check-shield text-[#1e6036]"></i> ১০০% নিরাপদ পেমেন্ট</span></div></div>
            <div class="grid grid-cols-2 gap-3"><button type="button" onclick="downloadSavingsReceipt()" class="bg-[#e8eff3] hover:bg-[#dce6ec] text-gray-900 border border-[#748490] py-3 rounded-xl font-extrabold text-sm active:scale-95 transition-all flex items-center justify-center gap-1.5">রসিদ ডাউনলোড করুন <i class="bx bx-download text-lg text-[#123c69]"></i></button><button type="button" onclick="resetCashoutToHome()" class="bg-[#1e6036] hover:bg-[#164b29] text-white py-3 rounded-xl font-extrabold text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5">ড্যাশবোর্ডে ফিরে যান <i class="bx bx-home text-lg"></i></button></div>
        </div>
    </div>`;
})();

// ====================================================================
// PART 2: Loan Apply, NID, Summary, Deposit, Withdraw/Savings & EMI Logic
// ====================================================================

function hexToRgbTuple(hex) {
    if (!hex || typeof hex !== 'string') return null;
    let h = hex.trim().replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function resolveGatewayOrBankTheme(nameOrKey) {
    const raw = String(nameOrKey || '').trim();
    const lower = raw.toLowerCase();

    if (lower === 'bkash' || lower.includes('বিকাশ')) {
        return { isMfs: true, mfsKey: 'bKash', hex: '#c4457b', darkHex: '#962e5b', rgb: '196, 69, 123' };
    }
    if (lower === 'nagad' || lower.includes('নগদ')) {
        return { isMfs: true, mfsKey: 'Nagad', hex: '#cf5348', darkHex: '#a1382f', rgb: '207, 83, 72' };
    }
    if (lower === 'rocket' || lower.includes('রকেট')) {
        return { isMfs: true, mfsKey: 'Rocket', hex: '#8c159e', darkHex: '#6a0d78', rgb: '140, 21, 158' };
    }

    const banks = getApplyBanksCombinedList();
    const matchedBank = banks.find(b => b && b.name && (b.name === raw || b.name.toLowerCase() === lower));
    let hex = (matchedBank && matchedBank.color) ? matchedBank.color : '#1e6036';
    let rgbArr = hexToRgbTuple(hex) || [30, 96, 54];
    const toHex = (n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
    const darkArr = rgbArr.map(v => Math.max(8, Math.round(v * 0.76)));
    const darkHex = '#' + toHex(darkArr[0]) + toHex(darkArr[1]) + toHex(darkArr[2]);
    return { isMfs: false, mfsKey: '', hex: hex, darkHex: darkHex, rgb: rgbArr.join(', ') };
}

function applyGatewayLoanTheme(nameOrKey) {
    const theme = resolveGatewayOrBankTheme(nameOrKey || (currentLoan && currentLoan.bankName) || 'bKash');
    window._activeGatewayTheme = theme;
    const body = document.body;
    if (!body) return;
    body.style.setProperty('--gw-rgb', theme.rgb);
    body.style.setProperty('--gw-theme', theme.hex);
    body.style.setProperty('--gw-dark', theme.darkHex);
    body.classList.add('gw-themed');
}

const loanTypeOptions = [
    { id: 'ব্যক্তিগত লোন', icon: 'bx-user-check', desc: '৫ মিনিটে অনুমোদন, দ্রুত কিস্তি সুবিধা' },
    { id: 'হোম লোন', icon: 'bx-home-heart', desc: 'স্বতন্ত্র বাড়ি বা ফ্ল্যাট, দীর্ঘমেয়াদী কিস্তি' },
    { id: 'গাড়ি লোন', icon: 'bx-car', desc: 'নতুন বা ব্যবহৃত গাড়ি, সহজ প্রক্রিয়া' },
    { id: 'বিজনেস লোন', icon: 'bx-store', desc: 'ক্ষুদ্র ও মাঝারি ব্যবসা, দ্রুত মূলধন' },
    { id: 'কৃষি লোন', icon: 'bx-leaf', desc: 'ফসল, খামার ও মৎস্য চাষ, বিশেষ ছাড়' },
    { id: 'শিক্ষা লোন', icon: 'bx-book-open', desc: 'উচ্চশিক্ষা ও ভর্তি ফি, সহজ শর্ত' },
    { id: 'চিকিৎসা লোন', icon: 'bx-plus-medical', desc: 'জরুরি হাসপাতাল ও চিকিৎসা খরচ' },
    { id: 'প্রবাসী লোন', icon: 'bx-world', desc: 'বিদেশ গমন ও ভিসা প্রসেসিং' }
];

function getApplyBanksCombinedList() {
    const dynamicBanks = (typeof getDynamicBanksForUser === 'function') ? getDynamicBanksForUser() : [];
    const defaultRate = parseFloat(localStorage.getItem('app_interest_rate') || '3') || 3;
    const list = [
        { name: 'বিকাশ (bKash)', code: 'bKash', color: '#e2136e', logo: localStorage.getItem('app_bkash_logo') || '', rate: defaultRate },
        { name: 'নগদ (Nagad)', code: 'Nagad', color: '#ed1c24', logo: localStorage.getItem('app_nagad_logo') || '', rate: defaultRate },
        { name: 'রকেট (Rocket)', code: 'Rocket', color: '#8c159e', logo: localStorage.getItem('app_rocket_logo') || '', rate: defaultRate }
    ];
    dynamicBanks.forEach(b => {
        const bName = b.name || 'ব্যাংক';
        if (!list.some(x => x.name === bName)) {
            list.push({
                name: bName, code: b.code || 'BANK', color: b.color || '#1e3a8a', logo: b.logo || '',
                rate: (b.rate !== undefined && !isNaN(parseFloat(b.rate))) ? parseFloat(b.rate) : defaultRate
            });
        }
    });
    return list;
}

function resetLoanDocumentFieldsDOM() {
    window._sessionUploadedDocs = { nidFront: false, nidBack: false, selfie: false };
    if (typeof currentLoan === 'object' && currentLoan) {
        currentLoan.nidFront = '';
        currentLoan.nidBack = '';
        currentLoan.selfie = '';
    }
    ['nid_front', 'nid_back', 'applicant_selfie'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    ['front_preview', 'back_preview', 'selfie_preview'].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.src = ''; el.classList.add('hidden'); }
    });
    ['front_file_info', 'back_file_info', 'selfie_file_info'].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.innerText = ''; el.classList.add('hidden'); }
    });
    ['front_progress', 'back_progress', 'selfie_progress'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });
    ['front_text', 'back_text', 'selfie_text'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('hidden');
    });
    const chk1 = document.getElementById('apply_confirm_check');
    if (chk1) chk1.checked = false;
    const chk2 = document.getElementById('summary_confirm_check');
    if (chk2) chk2.checked = false;
}

function initApplyPage() {
    const combinedBanks = getApplyBanksCombinedList();
    window.sessionBankRates = {};
    combinedBanks.forEach(b => { window.sessionBankRates[b.name] = b.rate; });

    const isFreshApplication = !currentLoan || !currentLoan.amount || parseInt(currentLoan.amount) === 0;
    if (isFreshApplication) {
        currentLoan.loanType = loanTypeOptions[0].id;
        if (!window._bankPreselectedFromHome || !currentLoan.bankName || !combinedBanks.some(b => b.name === currentLoan.bankName)) {
            currentLoan.bankName = combinedBanks.length > 0 ? combinedBanks[0].name : 'বিকাশ (bKash)';
        }
        window._bankPreselectedFromHome = false;
        currentLoan.appId = '';
        if (!window._sessionUploadedDocs || (!window._sessionUploadedDocs.nidFront && !window._sessionUploadedDocs.nidBack && !window._sessionUploadedDocs.selfie)) {
            resetLoanDocumentFieldsDOM();
        }
    } else {
        if (!currentLoan.loanType) currentLoan.loanType = loanTypeOptions[0].id;
        if (!currentLoan.bankName || !combinedBanks.some(b => b.name === currentLoan.bankName)) {
            currentLoan.bankName = combinedBanks.length > 0 ? combinedBanks[0].name : 'বিকাশ (bKash)';
        }
    }
    currentLoan.interestRate = window.sessionBankRates[currentLoan.bankName] || 3;

    const amtSelect = document.getElementById('loan_amount');
    const durSelect = document.getElementById('loan_duration');
    if (amtSelect && !currentLoan.amount) amtSelect.value = '10000';
    if (durSelect && !currentLoan.duration) durSelect.value = '6';

    renderApplyLoanTypes();
    renderApplyBanks();
    updateApplyLoanCalculation();
    applyGatewayLoanTheme(currentLoan.bankName);
}

function renderApplyLoanTypes() {
    const container = document.getElementById('apply_loan_types_container');
    if (!container) return;
    let html = '';
    loanTypeOptions.forEach(opt => {
        const isSelected = currentLoan.loanType === opt.id;
        html += `<div onclick="selectApplyLoanType('${opt.id}')" class="shrink-0 snap-start w-[142px] rounded-xl p-2.5 border-2 cursor-pointer transition-all flex flex-col justify-between relative ${isSelected ? 'border-[#1e6036] bg-[#f1faf4] shadow-sm' : 'border-gray-200 bg-white'}" style="${isSelected ? 'border-color: var(--gw-theme, #1e6036); background-color: rgba(var(--gw-rgb, 30, 96, 54), 0.08);' : ''}">${isSelected ? '<span class="absolute top-1.5 right-1.5 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full" style="background: var(--gw-theme, #1e6036);">নির্বাচিত</span>' : ''}<div class="text-center pt-2"><i class="bx ${opt.icon} text-3xl text-[#123c69] mb-1"></i><h4 class="font-black text-gray-900 text-xs">${opt.id}</h4><p class="text-[10px] text-gray-600 font-medium mt-1 leading-tight">${opt.desc}</p></div><button type="button" class="mt-2.5 w-full py-1.5 rounded-lg text-[10px] font-extrabold text-white" style="background: ${isSelected ? 'var(--gw-theme, #123c69)' : '#1b4b7a'};">${isSelected ? 'নির্বাচিত' : 'সিলেক্ট করুন'}</button></div>`;
    });
    container.innerHTML = html;
}

function selectApplyLoanType(typeName) {
    currentLoan.loanType = typeName;
    renderApplyLoanTypes();
}

function renderApplyBanks() {
    const container = document.getElementById('apply_banks_container');
    if (!container) return;
    const combinedBanks = getApplyBanksCombinedList();
    window.sessionBankRates = {};
    combinedBanks.forEach(b => { window.sessionBankRates[b.name] = b.rate; });

    if (combinedBanks.length > 0 && !combinedBanks.some(b => b.name === currentLoan.bankName)) {
        currentLoan.bankName = combinedBanks[0].name;
        currentLoan.interestRate = combinedBanks[0].rate;
    }

    let html = '';
    combinedBanks.forEach((b, idx) => {
        const rate = b.rate || 3, isSelected = currentLoan.bankName === b.name, safeName = sanitizeInput(b.name);
        const fallbackSvg = (typeof makeCleanBankFallbackSvg === 'function')
            ? makeCleanBankFallbackSvg(b.code, b.color)
            : '';
        const imgSrc = (b.logo && b.logo.trim()) ? b.logo.trim() : fallbackSvg;
        const logoHtml = imgSrc
            ? `<div class="w-full h-11 overflow-hidden mb-1.5 bg-white rounded-lg p-0 border border-gray-100"><img src="${sanitizeInput(imgSrc)}" class="w-full h-full object-cover" alt="${safeName}"></div>`
            : `<span class="px-2 py-0.5 rounded text-[10px] font-black text-white mb-1.5" style="background:${b.color || '#1e3a8a'}">${sanitizeInput(b.code || 'BANK')}</span>`;
        const bTheme = resolveGatewayOrBankTheme(b.name);
        const selStyle = isSelected ? `border-color: ${bTheme.hex}; background-color: rgba(${bTheme.rgb}, 0.10);` : '';
        html += `<div onclick="selectApplyBankByIndex(${idx})" class="shrink-0 snap-start w-[124px] rounded-xl p-2.5 border-2 cursor-pointer transition-all text-center flex flex-col items-center justify-between ${isSelected ? 'shadow-sm' : 'border-gray-200 bg-white'}" style="${selStyle}">${logoHtml}<h4 class="font-black text-gray-900 text-[11px] leading-tight">${safeName}</h4><span class="mt-1.5 text-[10px] font-extrabold" style="color: ${isSelected ? bTheme.darkHex : '#4b5563'};">প্রফিট: ${toBanglaDigits(rate)}%</span></div>`;
    });
    container.innerHTML = html;
}

function selectApplyBankByIndex(idx) {
    const chosen = getApplyBanksCombinedList()[idx];
    if (chosen) selectApplyBank(chosen.name, chosen.rate);
}

function selectApplyBank(bankName, customRate) {
    currentLoan.bankName = bankName;
    currentLoan.interestRate = (customRate !== undefined) ? customRate : ((window.sessionBankRates && window.sessionBankRates[bankName]) || 3);
    applyGatewayLoanTheme(bankName);
    renderApplyLoanTypes();
    renderApplyBanks();
    updateApplyLoanCalculation();
}

function updateApplyLoanCalculation() {
    const amountEl = document.getElementById('loan_amount'), durEl = document.getElementById('loan_duration');
    if (!amountEl || !durEl) return;
    const amount = parseInt(amountEl.value) || 0, duration = parseInt(durEl.value) || 1, rate = currentLoan.interestRate || 3;
    const profit = Math.round(amount * (rate / 100)), total = amount + profit, emi = Math.ceil(total / duration);
    currentLoan.calculatedEMI = emi; currentLoan.calculatedProfit = profit; currentLoan.calculatedTotal = total;

    if (document.getElementById('apply_calc_bank')) document.getElementById('apply_calc_bank').innerText = currentLoan.bankName || 'ব্র্যাক ব্যাংক';
    if (document.getElementById('apply_calc_rate')) document.getElementById('apply_calc_rate').innerText = toBanglaDigits(rate) + '%';
    if (document.getElementById('apply_calc_profit')) document.getElementById('apply_calc_profit').innerText = '৳ ' + profit.toLocaleString('bn-BD');
    if (document.getElementById('apply_calc_emi')) document.getElementById('apply_calc_emi').innerText = '৳ ' + emi.toLocaleString('bn-BD');
    if (document.getElementById('apply_calc_total')) document.getElementById('apply_calc_total').innerText = '৳ ' + total.toLocaleString('bn-BD');
}
window._sessionUploadedDocs = window._sessionUploadedDocs || { nidFront: false, nidBack: false, selfie: false };

function handleApply(e) {
    e.preventDefault();
    const amount = parseInt(document.getElementById('loan_amount').value), duration = parseInt(document.getElementById('loan_duration').value);
    const isChecked = document.getElementById('apply_confirm_check').checked;
    if (!amount || !duration) return showPopup('ত্রুটি', 'অনুগ্রহ করে লোনের পরিমাণ এবং মেয়াদ নির্বাচন করুন।', 'error');
    if (!isChecked) return showPopup('সতর্কতা', 'অনুগ্রহ করে নিশ্চয়তা বক্সে টিক দিন।', 'error');

    currentLoan.amount = amount; currentLoan.duration = duration;
    currentLoan.reason = currentLoan.loanType || 'ব্যক্তিগত লোন'; currentLoan.loanType = currentLoan.loanType || 'ব্যক্তিগত লোন';
    currentLoan.bankName = currentLoan.bankName || 'বিকাশ (bKash)'; currentLoan.interestRate = currentLoan.interestRate || 3;

    if (!window._sessionUploadedDocs.nidFront && !window._sessionUploadedDocs.nidBack && !window._sessionUploadedDocs.selfie) {
        resetLoanDocumentFieldsDOM();
    } else {
        if (!window._sessionUploadedDocs.nidFront) currentLoan.nidFront = '';
        if (!window._sessionUploadedDocs.nidBack) currentLoan.nidBack = '';
        if (!window._sessionUploadedDocs.selfie) currentLoan.selfie = '';
    }

    const loanFeePercent = parseFloat(localStorage.getItem('app_loan_fee_percent') || '5');
    currentLoan.calculatedFee = Math.ceil(amount * (loanFeePercent / 100));
    if (!currentLoan.appId) currentLoan.appId = '#PF-' + Math.floor(10000 + Math.random() * 90000);
    updateApplyLoanCalculation();
    applyGatewayLoanTheme(currentLoan.bankName);
    localStorage.setItem('current_loan_data', JSON.stringify(currentLoan));
    navigate('nid-verify-page');
}

function previewLoanDoc(input, previewId, textId, progressId, infoId, fieldKey) {
    if (!input.files || !input.files[0]) return;
    const file = input.files[0];
    if (file.size > 5 * 1024 * 1024) { showPopup('ফাইল বড়!', 'অনুগ্রহ করে সর্বোচ্চ ৫ MB সাইজের ছবি বা PDF ফাইল আপলোড করুন।', 'error'); input.value = ''; return; }
    const sizeStr = formatFileSizeText(file.size);
    const progBox = document.getElementById(progressId), infoEl = document.getElementById(infoId), textEl = document.getElementById(textId);
    if (textEl) textEl.classList.add('hidden');
    if (progBox) { progBox.classList.remove('hidden', 'text-[#1e6036]'); progBox.classList.add('text-blue-600'); progBox.innerHTML = `<i class='bx bx-loader-alt bx-spin text-lg'></i> আপলোড হচ্ছে...`; }
    if (previewId && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = e => { const img = document.getElementById(previewId); if (img) { img.src = e.target.result; img.classList.remove('hidden'); } };
        reader.readAsDataURL(file);
    }
    uploadFileSilent(file, (url) => {
        if (progBox) progBox.classList.add('hidden');
        if (infoEl) { infoEl.innerText = `${file.name} (${sizeStr}) ✓`; infoEl.classList.remove('hidden'); }
        currentLoan[fieldKey] = url;
        currentLoan[fieldKey + 'Name'] = `${file.name} (${sizeStr})`;
        window._sessionUploadedDocs[fieldKey] = true;
        localStorage.setItem('current_loan_data', JSON.stringify(currentLoan));
    });
}

function validateNID() {
    if (!window._sessionUploadedDocs.nidFront || !currentLoan.nidFront) {
        return showPopup('নথিপত্র বাকি!', 'অনুগ্রহ করে জাতীয় পরিচয়পত্রের (NID) সামনের ছবি আপলোড করুন।', 'error');
    }
    if (!window._sessionUploadedDocs.nidBack || !currentLoan.nidBack) {
        return showPopup('নথিপত্র বাকি!', 'অনুগ্রহ করে জাতীয় পরিচয়পত্রের (NID) পেছনের ছবি আপলোড করুন।', 'error');
    }
    if (!window._sessionUploadedDocs.selfie || !currentLoan.selfie) {
        return showPopup('নথিপত্র বাকি!', 'অনুগ্রহ করে আবেদনকারীর সদ্য তোলা ছবি (Selfie) আপলোড করুন।', 'error');
    }

    localStorage.setItem('current_loan_data', JSON.stringify(currentLoan));
    const uId = currentUser.userId || localStorage.getItem('logged_user_id');
    let users = JSON.parse(localStorage.getItem('admin_users') || '[]');
    let matchedUser = users.find(u => (uId && u.userId === uId) || (currentUser.phone && u.phone === currentUser.phone));
    if (matchedUser) {
        matchedUser.verified = true;
        matchedUser.nidFront = currentLoan.nidFront; matchedUser.nidBack = currentLoan.nidBack;
        localStorage.setItem('admin_users', JSON.stringify(users));
        if (matchedUser.id && window.firebaseDb && window.fbRef && window.fbUpdate) {
            window.fbUpdate(window.fbRef(window.firebaseDb, 'users/' + matchedUser.id), {
                verified: true, nidFront: currentLoan.nidFront, nidBack: currentLoan.nidBack
            });
        }
    }
    navigate('deposit-page');
}
		
		
		
function numberToBengaliWords(num) {
    if (!num || num <= 0) return 'শূন্য টাকা মাত্র';
    const bn = ['শূন্য','এক','দুই','তিন','চার','পাঁচ','ছয়','সাত','আট','নয়','দশ','এগারো','বারো','তেরো','চৌদ্দ','পনেরো','ষোল','সতেরো','আঠারো','উনিশ','বিশ'];
    if (num <= 20) return bn[num] + ' টাকা মাত্র';
    if (num >= 100 && num < 100000) {
        let parts = [], thousand = Math.floor(num / 1000), rest = num % 1000, hundred = Math.floor(rest / 100), rem = rest % 100;
        if (thousand > 0) parts.push((thousand <= 20 ? bn[thousand] : toBanglaDigits(thousand)) + ' হাজার');
        if (hundred > 0) parts.push(bn[hundred] + ' শত');
        if (rem > 0) parts.push(rem <= 20 ? bn[rem] : toBanglaDigits(rem));
        return parts.join(' ') + ' টাকা মাত্র';
    }
    return toBanglaDigits(num.toLocaleString('en-US')) + ' টাকা মাত্র';
}

function getGatewayConfig(method) {
    const configs = {
        bKash: { nameBn: 'বিকাশ', title: 'বিকাশ (bKash) পেমেন্ট বিস্তারিত', dial: '*247#', number: localStorage.getItem('app_bkash') || '01351365314', type: localStorage.getItem('app_bkash_type') || 'send_money', logo: localStorage.getItem('app_bkash_logo') || 'https://via.placeholder.com/120x60/e2136e/ffffff?text=bKash' },
        Nagad: { nameBn: 'নগদ', title: 'নগদ (Nagad) পেমেন্ট বিস্তারিত', dial: '*167#', number: localStorage.getItem('app_nagad') || '01356032642', type: localStorage.getItem('app_nagad_type') || 'send_money', logo: localStorage.getItem('app_nagad_logo') || 'https://via.placeholder.com/120x60/ed1c24/ffffff?text=Nagad' },
        Rocket: { nameBn: 'রকেট', title: 'রকেট (Rocket) পেমেন্ট বিস্তারিত', dial: '*322#', number: localStorage.getItem('app_rocket') || '018103462879', type: localStorage.getItem('app_rocket_type') || 'send_money', logo: localStorage.getItem('app_rocket_logo') || 'https://via.placeholder.com/120x60/8c159e/ffffff?text=Rocket' }
    };
    const cfg = configs[method] || configs.bKash, isCashOut = cfg.type === 'cash_out';
    cfg.isCashOut = isCashOut; cfg.accTypeLabel = isCashOut ? 'Agent' : 'Personal';
    cfg.actionBn = isCashOut ? 'ক্যাশ আউট (Cash Out)' : 'সেন্ড মানি (Send Money)';
    cfg.actionShort = isCashOut ? 'ক্যাশ আউট' : 'সেন্ড মানি';
    return cfg;
}

function showPaymentForm(method, updateTheme = true) {
    activePaymentNumber = getGatewayConfig(method).number;
    activePaymentMethod = method;
    currentLoan.paymentMethod = method;
    localStorage.setItem('current_loan_data', JSON.stringify(currentLoan));
    const radio = document.querySelector(`input[name="gateway"][value="${method}"]`);
    if (radio) radio.checked = true;
    if (updateTheme) {
        const bankTheme = resolveGatewayOrBankTheme(currentLoan.bankName || '');
        if (!currentLoan.bankName || bankTheme.isMfs) {
            applyGatewayLoanTheme(method);
        }
    }
}

function populateDepositPageFromStorage() {
    let savedLoan = JSON.parse(localStorage.getItem('current_loan_data') || '{}');
    if (savedLoan && savedLoan.amount) currentLoan = savedLoan;
    if (currentLoan.amount) {
        currentLoan.calculatedFee = Math.ceil(currentLoan.amount * (parseFloat(localStorage.getItem('app_loan_fee_percent') || '5') / 100));
        localStorage.setItem('current_loan_data', JSON.stringify(currentLoan));
    }
    if (!currentLoan.appId) currentLoan.appId = '#PF-' + Math.floor(10000 + Math.random() * 90000);
    const fee = currentLoan.calculatedFee || 0;
    if (document.getElementById('dep_app_id')) document.getElementById('dep_app_id').innerText = currentLoan.appId;
    if (document.getElementById('dep_fee_amount')) document.getElementById('dep_fee_amount').innerText = '৳ ' + fee.toLocaleString('bn-BD');
    if (document.getElementById('dep_fee_words')) document.getElementById('dep_fee_words').innerText = '(' + numberToBengaliWords(fee) + ')';

    const bankTheme = resolveGatewayOrBankTheme(currentLoan.bankName || '');
    if (bankTheme.isMfs && bankTheme.mfsKey) {
        showPaymentForm(bankTheme.mfsKey, true);
    } else {
        applyGatewayLoanTheme(currentLoan.bankName || 'bKash');
        if (!activePaymentMethod) {
            showPaymentForm('bKash', false);
        } else {
            const radio = document.querySelector(`input[name="gateway"][value="${activePaymentMethod}"]`);
            if (radio) radio.checked = true;
        }
    }
}

function cleanBdMobileDigits(rawVal) {
    const map = { '০':'0','১':'1','২':'2','৩':'3','৪':'4','৫':'5','৬':'6','৭':'7','৮':'8','৯':'9' };
    let val = String(rawVal || '').replace(/[০-৯]/g, d => map[d]).replace(/[^0-9]/g, '');
    if (val.startsWith('8801')) val = val.slice(2);
    else if (val.startsWith('880') && val.length > 11) val = val.slice(2);
    return val.slice(0, 12);
}

function isValidSenderPhone(rawVal, gatewayName = '') {
    const clean = cleanBdMobileDigits(rawVal);
    const isRocket = String(gatewayName || '').toLowerCase() === 'rocket';
    if (!clean) {
        return {
            valid: false,
            clean: '',
            msg: isRocket
                ? '* আপনার ১১ বা ১২ ডিজিটের সঠিক Rocket নম্বর দিন।'
                : '* আপনার ১১ ডিজিটের সঠিক মোবাইল নম্বর দিন।'
        };
    }
    if (isRocket) {
        if (/^01[3-9]\d{8,9}$/.test(clean)) {
            return {
                valid: true,
                clean: clean,
                msg: `✓ সঠিক ${clean.length === 12 ? '১২' : '১১'} ডিজিটের Rocket মোবাইল নম্বর`
            };
        }
        return { valid: false, clean: clean, msg: 'রকেটের জন্য 01 দিয়ে শুরু হওয়া ১১ বা ১২ ডিজিটের সঠিক নম্বর দিন।' };
    }
    if (/^01[3-9]\d{8}$/.test(clean)) {
        return { valid: true, clean: clean, msg: '✓ সঠিক ১১ ডিজিটের মোবাইল নম্বর' };
    }
    return { valid: false, clean: clean, msg: 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।' };
}

function validateSenderPhoneLive(inputOrType, maybeType) {
    return { valid: true, clean: cleanBdMobileDigits(currentUser.phone || '') };
}

function showInlineCopySuccess(btnEl, textToCopy) {
    const clean = String(textToCopy || '').trim();
    if (!clean) return;
    const animateBtn = () => {
        if (!btnEl) return;
        if (!btnEl.dataset.origHtml) btnEl.dataset.origHtml = btnEl.innerHTML;
        if (!btnEl.dataset.origCls) btnEl.dataset.origCls = btnEl.className;
        btnEl.innerHTML = '<i class="bx bx-check text-base"></i><span class="text-[11px] font-black">✓ কপি হয়েছে</span>';
        btnEl.className = 'bg-[#16a34a] border border-[#1e6036] text-white px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm shrink-0 transition-all';
        clearTimeout(btnEl._copyTimer);
        btnEl._copyTimer = setTimeout(() => {
            btnEl.innerHTML = btnEl.dataset.origHtml;
            btnEl.className = btnEl.dataset.origCls;
        }, 1800);
    };
    const fallbackCopy = () => {
        try {
            const ta = document.createElement('textarea');
            ta.value = clean;
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            animateBtn();
        } catch (e) {}
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(clean).then(animateBtn).catch(fallbackCopy);
    } else {
        fallbackCopy();
    }
}

function copyAmountWithFeedback(elId, btnEl) {
    const el = document.getElementById(elId);
    if (!el) return;
    const rawNum = toEnglishPhone(el.innerText || '').replace(/[^0-9.]/g, '');
    if (rawNum) showInlineCopySuccess(btnEl, rawNum);
}

function applyAccountTypeBadgeUI(elId, cfg) {
    const el = document.getElementById(elId);
    if (!el || !cfg) return;
    el.innerText = cfg.isCashOut ? 'Agent • ক্যাশ আউট' : 'Personal • সেন্ড মানি';
    el.className = cfg.isCashOut
        ? 'inline-block bg-[#d97706] text-white px-2 py-0.5 rounded-lg text-[10px] font-black'
        : 'inline-block bg-[#123c69] text-white px-2 py-0.5 rounded-lg text-[10px] font-black';
}

function populatePaymentDetailsPage() {
    const method = activePaymentMethod || currentLoan.paymentMethod || 'bKash';
    activePaymentMethod = method;
    const cfg = getGatewayConfig(method);
    activePaymentNumber = cfg.number;
    const fee = currentLoan.calculatedFee || 0;

    if (document.getElementById('pay_det_title')) document.getElementById('pay_det_title').innerText = cfg.title;
    if (document.getElementById('pay_det_logo')) document.getElementById('pay_det_logo').src = cfg.logo;
    if (document.getElementById('pay_det_instruction_title')) document.getElementById('pay_det_instruction_title').innerText = `নিচের ${cfg.nameBn} নাম্বারে জামানতের টাকা ${cfg.actionShort} করুন।`;
    if (document.getElementById('pay_det_number_label')) document.getElementById('pay_det_number_label').innerText = cfg.nameBn + ' নম্বর';
    applyAccountTypeBadgeUI('pay_det_account_type', cfg);
    if (document.getElementById('payment-number')) document.getElementById('payment-number').innerText = cfg.number;
    if (document.getElementById('payment_fee_display')) document.getElementById('payment_fee_display').innerText = '৳ ' + fee.toLocaleString('bn-BD');
    if (document.getElementById('pay_det_step1_text')) document.getElementById('pay_det_step1_text').innerText = `আপনার ${cfg.nameBn} অ্যাপ অথবা ${cfg.dial} ডায়াল করে উপরের নম্বরে ${cfg.actionShort} করুন।`;

    const bankTheme = resolveGatewayOrBankTheme(currentLoan.bankName || '');
    applyGatewayLoanTheme((!currentLoan.bankName || bankTheme.isMfs) ? method : currentLoan.bankName);
}

function goToPaymentDetailsPage() {
    if (!(activePaymentMethod || currentLoan.paymentMethod)) return showPopup('মাধ্যম নির্বাচন করুন', 'অনুগ্রহ করে বিকাশ, নগদ অথবা রকেট যেকোনো একটি পেমেন্ট মাধ্যম সিলেক্ট করুন।', 'error');
    navigate('payment-details-page');
}

function copyToClipboard(btnEl) {
    const numEl = document.getElementById('payment-number');
    const num = numEl ? numEl.innerText.trim() : activePaymentNumber;
    if (num) showInlineCopySuccess(btnEl, num);
}

function getTrxIdStatusSummary(rawTrx) {
    const target = String(rawTrx || '').trim().toUpperCase();
    const res = { total: 0, approved: 0, pending: 0, rejected: 0 };
    if (!target) return res;
    let allLoans = [];
    try { allLoans = JSON.parse(localStorage.getItem('admin_loans') || '[]'); } catch(e) { allLoans = []; }
    if (!Array.isArray(allLoans)) return res;
    allLoans.forEach(item => {
        if (!item || item.isAutoDraft || item.status === 'অসম্পূর্ণ') return;
        const t1 = String(item.rawTrx || item.trx || '').trim().toUpperCase().split(' ')[0];
        const t2 = String(item.secondTrx || '').trim().toUpperCase();
        if (t1 === target || t2 === target) {
            res.total++;
            if (item.status === 'এপ্রুভড') res.approved++;
            else if (item.status === 'পেন্ডিং') res.pending++;
            else if (item.status === 'বাতিল') res.rejected++;
        }
    });
    return res;
}

function getImageHashStatusSummary(rawHash) {
    const target = String(rawHash || '').trim().toLowerCase();
    const res = { total: 0, approved: 0, pending: 0, rejected: 0 };
    if (!target) return res;
    let allLoans = [];
    try { allLoans = JSON.parse(localStorage.getItem('admin_loans') || '[]'); } catch(e) { allLoans = []; }
    if (!Array.isArray(allLoans)) return res;
    allLoans.forEach(item => {
        if (!item || item.isAutoDraft || item.status === 'অসম্পূর্ণ') return;
        const h = String(item.imageHash || '').trim().toLowerCase();
        if (h && h === target) {
            res.total++;
            if (item.status === 'এপ্রুভড') res.approved++;
            else if (item.status === 'পেন্ডিং') res.pending++;
            else if (item.status === 'বাতিল') res.rejected++;
        }
    });
    return res;
}

function countTrxIdUses(rawTrx) {
    return getTrxIdStatusSummary(rawTrx).pending;
}

function sanitizeEnglishTrxInput(rawVal) {
    return String(rawVal || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 25);
}

function isValidRealTrxId(rawVal, gatewayName = '') {
    const val = sanitizeEnglishTrxInput(rawVal);
    if (!val.length) {
        return { valid: false, msg: 'অনুগ্রহ করে ট্রানজেকশন আইডি (শুধু ইংরেজি অক্ষর বা সংখ্যা) লিখুন।' };
    }
    if (val.length < 6) {
        return { valid: false, msg: 'সঠিক ট্রানজেকশন আইডি (TrxID) কমপক্ষে ৬ অক্ষরের হতে হবে।' };
    }
    const upper = val.toUpperCase();
    // সব একই অক্ষর বা সংখ্যা (যেমন: 111111, aaaaaa, 000000)
    if (/^(.)\1{4,}$/.test(upper)) {
        return { valid: false, msg: 'ভুল বা ভুয়া TrxID দেওয়া হয়েছে! অনুগ্রহ করে আসল ট্রানজেকশন আইডি দিন।' };
    }
    // ক্রমিক সংখ্যা বা অক্ষর (যেমন: 123456, 654321, abcdef)
    const seqAsc = '01234567890123456789';
    const seqDesc = '98765432109876543210';
    const alphaAsc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const alphaDesc = 'ZYXWVUTSRQPONMLKJIHGFEDCBA';
    if (seqAsc.includes(upper) || seqDesc.includes(upper) || alphaAsc.includes(upper) || alphaDesc.includes(upper)) {
        return { valid: false, msg: 'ভুল বা ভুয়া TrxID দেওয়া হয়েছে! অনুগ্রহ করে আসল ট্রানজেকশন আইডি দিন।' };
    }
    // পুনরাবৃত্ত ছোট প্যাটার্ন (যেমন: 121212, ababab, 123123)
    if (/^(.{2,3})\1{1,}$/.test(upper)) {
        return { valid: false, msg: 'ভুল বা ভুয়া TrxID দেওয়া হয়েছে! অনুগ্রহ করে আসল ট্রানজেকশন আইডি দিন।' };
    }
    return { valid: true, msg: '' };
}

function validateTrxIdLive(input) {
    const cleaned = sanitizeEnglishTrxInput(input.value);
    if (input.value !== cleaned) input.value = cleaned;
    const msgEl = document.getElementById('trx_validation_msg');
    if (msgEl) {
        msgEl.innerText = '';
        msgEl.className = 'hidden text-[10px] font-bold mt-1';
    }
}

window.pendingPaymentFile = null;
function previewPaymentScreenshot(input) {
    if (!input.files || !input.files[0]) return;
    const file = input.files[0];
    if (file.size > 5 * 1024 * 1024) { showPopup('ফাইল বড়!', 'অনুগ্রহ করে সর্বোচ্চ ৫ MB সাইজের স্ক্রিনশট আপলোড করুন।', 'error'); input.value = ''; window.pendingPaymentFile = null; return; }
    window.pendingPaymentFile = file;
    const reader = new FileReader();
    reader.onload = e => { const img = document.getElementById('pay_ss_preview'); if (img) { img.src = e.target.result; img.classList.remove('hidden'); } };
    reader.readAsDataURL(file);
    const infoEl = document.getElementById('pay_ss_info');
    if (infoEl) { infoEl.innerHTML = `<i class="bx bx-file"></i> ${file.name} (${formatFileSizeText(file.size)}) <i class="bx bx-check text-base"></i>`; infoEl.classList.remove('hidden'); }
}

function handleDeposit(e) {
    e.preventDefault();
    let savedLoan = JSON.parse(localStorage.getItem('current_loan_data') || '{}');
    if (savedLoan && savedLoan.amount) currentLoan = savedLoan;
    if (!currentLoan || !currentLoan.amount || parseInt(currentLoan.amount) === 0) return showPopup('ত্রুটি!', 'লোনের পরিমাণ পাওয়া যায়নি। অনুগ্রহ করে পুনরায় লোন আবেদন করুন।', 'error');

    const methodUsed = activePaymentMethod || currentLoan.paymentMethod || 'bKash';
    const userIdVal = currentUser.userId || localStorage.getItem('logged_user_id') || 'Guest';
    const senderPhone = cleanBdMobileDigits(currentUser.phone || '') || userIdVal;

    const trxId = sanitizeInput(sanitizeEnglishTrxInput(document.getElementById('trx_id').value));
    const trxCheck = isValidRealTrxId(trxId, methodUsed);
    if (!trxCheck.valid) return showPopup('ট্রানজেকশন আইডি প্রয়োজন!', trxCheck.msg, 'error');

    const fileInputEl = document.getElementById('payment_screenshot');
    const fileToUpload = window.pendingPaymentFile || (fileInputEl && fileInputEl.files && fileInputEl.files[0]);
    if (!fileToUpload) return showPopup('স্ক্রিনশট প্রয়োজন!', 'অনুগ্রহ করে সফল পেমেন্টের স্ক্রিনশট আপলোড করুন।', 'error');

    const stPay = (typeof ocrState !== 'undefined' && ocrState.pay) ? ocrState.pay : {};
    const imgHashVal = stPay.imageHash || '';
    const recPhonePay = stPay.receiverPhone || (document.getElementById('payment-number') ? document.getElementById('payment-number').innerText.trim() : '');
    if (typeof checkApprovedProofDuplicate === 'function') {
        const dup = checkApprovedProofDuplicate(imgHashVal, stPay.proofSig || null, recPhonePay);
        if (dup.duplicate) return showPopup('স্ক্রিনশট গ্রহণযোগ্য নয়!', dup.reason, 'error');
    }
    if (imgHashVal) {
        const imgStats = getImageHashStatusSummary(imgHashVal);
        if (imgStats.approved > 0) return showPopup('ছবি গ্রহণযোগ্য নয়!', 'এই পেমেন্ট স্ক্রিনশটটি ইতিপূর্বেই এপ্রুভ হয়ে গেছে! একই ছবি আর ব্যবহার করা যাবে না।', 'error');
        if (imgStats.pending >= 3) return showPopup('সীমা পূর্ণ!', 'একই স্ক্রিনশট দিয়ে ইতিমধ্যে ৩টি আবেদন পেন্ডিং রয়েছে! যাচাই সম্পন্ন হওয়া পর্যন্ত অপেক্ষা করুন।', 'error');
    }

    const recTypePay = stPay.receiverType || (document.getElementById('pay_det_account_type') ? document.getElementById('pay_det_account_type').innerText.trim() : 'Personal');
    const feePct = parseFloat(localStorage.getItem('app_loan_fee_percent') || '5') || 5;
    const currentDepositFee = currentLoan.calculatedFee
        ? currentLoan.calculatedFee.toString()
        : String(Math.ceil(parseAmountToNumber(currentLoan.amount) * (feePct / 100)));
    const appIdStr = currentLoan.appId || ('#PF-' + Math.floor(10000 + Math.random() * 90000));
    const loanRecordId = Date.now();
    const bankThemeNow = resolveGatewayOrBankTheme(currentLoan.bankName || '');
    const receiptThemeName = (!currentLoan.bankName || bankThemeNow.isMfs) ? methodUsed : currentLoan.bankName;

    const sp = document.getElementById('loading-spinner');
    if (sp) sp.classList.remove('hidden');

    uploadImageToApiServer(fileToUpload, {
        category: 'jamanot', userId: userIdVal, accountPhone: currentUser.phone || senderPhone,
        senderPhone: senderPhone, receiverPhone: recPhonePay, receiverType: recTypePay,
        userName: currentUser.name || 'Guest User', trxId: trxId,
        amount: parseAmountToNumber(currentDepositFee),
        method: methodUsed, appId: appIdStr, recordId: loanRecordId, imageHash: imgHashVal,
        proofSig: stPay.proofSig ? JSON.stringify(stPay.proofSig) : ''
    }, (directUrl, driveInfo) => {
        if (sp) sp.classList.add('hidden');
        const now = new Date(), dateTimeBn = now.toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + now.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });
        let loans = JSON.parse(localStorage.getItem('admin_loans') || '[]');
        const finalHash = (driveInfo && driveInfo.imageHash) ? driveInfo.imageHash : imgHashVal;
        const newLoan = {
            id: loanRecordId, appId: appIdStr, name: currentUser.name || "Guest User",
            phone: currentUser.phone || senderPhone, userPhone: currentUser.phone || senderPhone, userId: userIdVal,
            senderPhone: senderPhone, receiverPhone: recPhonePay, receiverType: recTypePay,
            amount: currentLoan.amount.toString(), duration: currentLoan.duration + ' মাস',
            loanType: currentLoan.loanType || 'ব্যক্তিগত লোন', bankName: currentLoan.bankName || 'ব্র্যাক ব্যাংক',
            interestRate: currentLoan.interestRate || 3, monthlyInstallment: currentLoan.calculatedEMI || 0,
            nid: currentLoan.nid || '', dob: currentLoan.dob || '', occupation: currentLoan.occupation || '', monthlyIncome: currentLoan.monthlyIncome || '',
            trx: trxId, rawTrx: trxId, status: 'পেন্ডিং', type: 'LOAN', depositFee: currentDepositFee,
            reason: currentLoan.reason || currentLoan.loanType || "",
            nidFront: currentLoan.nidFront || "", nidBack: currentLoan.nidBack || "",
            incomeProof: currentLoan.incomeProof || "", selfie: currentLoan.selfie || "",
            paymentScreenshot: directUrl, driveViewUrl: (driveInfo && driveInfo.driveViewUrl) ? driveInfo.driveViewUrl : directUrl,
            driveFileName: (driveInfo && driveInfo.fileName) ? driveInfo.fileName : '',
            imageHash: finalHash, proofSig: stPay.proofSig || null, paymentMethod: methodUsed, submittedAt: dateTimeBn
        };
        loans.unshift(newLoan);
        localStorage.setItem('admin_loans', JSON.stringify(loans));
        if (window.firebaseDb && window.fbRef && window.fbSet) window.fbSet(window.fbRef(window.firebaseDb, 'loans/' + newLoan.id), newLoan);

        window.lastSubmittedReceipt = { ...newLoan, themeColorHex: resolveGatewayOrBankTheme(receiptThemeName).hex };
        const methodLabel = methodUsed === 'bKash' ? 'বিকাশ (bKash)' : (methodUsed === 'Nagad' ? 'নগদ (Nagad)' : 'রকেট (Rocket)');
        if (document.getElementById('suc_app_id')) document.getElementById('suc_app_id').innerText = newLoan.appId;
        if (document.getElementById('suc_method')) document.getElementById('suc_method').innerText = methodLabel;
        if (document.getElementById('suc_number')) document.getElementById('suc_number').innerText = currentUser.phone ? toBanglaDigits(cleanBdMobileDigits(currentUser.phone)) : userIdVal;
        if (document.getElementById('suc_trx')) document.getElementById('suc_trx').innerText = trxId;
        if (document.getElementById('suc_amount')) document.getElementById('suc_amount').innerText = '৳ ' + parseInt(currentDepositFee).toLocaleString('bn-BD');
        if (document.getElementById('suc_datetime')) document.getElementById('suc_datetime').innerText = dateTimeBn;

        document.getElementById('trx_id').value = '';
        if (fileInputEl) fileInputEl.value = ''; window.pendingPaymentFile = null;
        if (document.getElementById('pay_ss_preview')) document.getElementById('pay_ss_preview').classList.add('hidden');
        if (document.getElementById('pay_ss_info')) document.getElementById('pay_ss_info').classList.add('hidden');
        localStorage.removeItem('current_loan_data');
        currentLoan = { amount: 0, duration: 0, calculatedFee: 0, nidFront: '', nidBack: '', selfie: '' };
        window._bankPreselectedFromHome = false;
        resetLoanDocumentFieldsDOM();
        activePaymentMethod = "";
        navigate('payment-success-page').then(() => applyGatewayLoanTheme(receiptThemeName));
    }, (errMsg) => {
        if (sp) sp.classList.add('hidden');
        showPopup('আপলোড ব্যর্থ!', errMsg, 'error');
    });
}

function downloadPaymentReceipt() {
    const r = window.lastSubmittedReceipt;
    if (!r) return showPopup('রসিদ পাওয়া যায়নি', 'অনুগ্রহ করে প্রথমে পেমেন্ট সম্পন্ন করুন।', 'error');
    const tColor = r.themeColorHex || (window._activeGatewayTheme && window._activeGatewayTheme.hex) || '#123c69';
    const html = `<div style="border-top:4px solid ${tColor}; padding-top:10px;"><h3 style="text-align:center; font-size:18px; font-weight:800; color:${tColor}; margin:0 0 14px;">বাংলাদেশ ব্যাংক জামানত ও লোন আবেদন রসিদ</h3><table style="width:100%; border-collapse:collapse; font-size:14px;"><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">লোন আবেদন আইডি</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.appId)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">আবেদনকারী</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.name)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">নির্বাচিত ব্যাংক / মাধ্যম</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.bankName)} (${toBanglaDigits(r.interestRate)}%)</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">আবেদিত লোন</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">৳ ${parseAmountToNumber(r.amount).toLocaleString('bn-BD')}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">পেমেন্ট মাধ্যম</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.paymentMethod)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">আবেদনকারীর নম্বর</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${toBanglaDigits(r.senderPhone)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">ট্রানজেকশন আইডি (TrxID)</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.trx)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">পরিশোধিত জামানত</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800; color:${tColor};">৳ ${parseAmountToNumber(r.depositFee).toLocaleString('bn-BD')}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">তারিখ ও সময়</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.submittedAt)}</td></tr><tr><td style="padding:9px 6px; font-weight:700; color:#4b5563;">স্ট্যাটাস</td><td style="padding:9px 6px; text-align:right; font-weight:800; color:#b45309;">যাচাইাধীন (Pending)</td></tr></table></div>`;
    generateBengaliPdf(html, `Deposit_Receipt_${r.appId.replace('#', '')}.pdf`);
}

// ==============================================
// WITHDRAW & SAVINGS FLOW
// ==============================================
let currentVerifyData = { amount: 0, channel: 'bank', withdrawMfs: 'bKash', withdrawPhone: '', destinationText: '', phone: '', fee: 0, method: 'bKash', appId: '#PF-12345', loanAmount: 0, savingsScreenshot: '', currentStep: 0 };

function populateWithdrawBankDropdown() {
    const select = document.getElementById('withdraw_bank_name');
    if (!select || typeof getDynamicBanksForUser !== 'function') return;
    const prevVal = select.value, banks = getDynamicBanksForUser();
    let optionsHtml = '';
    banks.forEach(b => { const bName = sanitizeInput(b.name || 'ব্যাংক'); optionsHtml += `<option value="${bName}">${bName}</option>`; });
    if (optionsHtml) {
        select.innerHTML = optionsHtml;
        if (prevVal && Array.from(select.options).some(o => o.value === prevVal)) select.value = prevVal;
    }
}

function populateWithdrawLogosAndDefaults() {
    populateWithdrawBankDropdown();
    const bkashLogo = localStorage.getItem('app_bkash_logo'), nagadLogo = localStorage.getItem('app_nagad_logo'), rocketLogo = localStorage.getItem('app_rocket_logo');
    if (bkashLogo) { if (document.getElementById('img_wd_bkash')) document.getElementById('img_wd_bkash').src = bkashLogo; if (document.getElementById('img_sav_bkash')) document.getElementById('img_sav_bkash').src = bkashLogo; }
    if (nagadLogo) { if (document.getElementById('img_wd_nagad')) document.getElementById('img_wd_nagad').src = nagadLogo; if (document.getElementById('img_sav_nagad')) document.getElementById('img_sav_nagad').src = nagadLogo; }
    if (rocketLogo) { if (document.getElementById('img_wd_rocket')) document.getElementById('img_wd_rocket').src = rocketLogo; if (document.getElementById('img_sav_rocket')) document.getElementById('img_sav_rocket').src = rocketLogo; }
    const uId = currentUser.userId || localStorage.getItem('logged_user_id');
    const matched = JSON.parse(localStorage.getItem('admin_users') || '[]').find(u => (uId && u.userId === uId) || (currentUser.phone && u.phone === currentUser.phone));
    if (matched) {
        if (matched.bankAccount && document.getElementById('withdraw_bank_acc') && !document.getElementById('withdraw_bank_acc').value) document.getElementById('withdraw_bank_acc').value = matched.bankAccount;
        if (matched.name && document.getElementById('withdraw_bank_holder') && !document.getElementById('withdraw_bank_holder').value) document.getElementById('withdraw_bank_holder').value = matched.name;
    }
}

window._loanHandleCashoutClick = function() {
    const bal = getUserBalance();
    if (bal <= 0) return showPopup('ব্যালেন্স শূন্য!', 'আপনার একাউন্টে উত্তোলন করার মতো পর্যাপ্ত ব্যালেন্স নেই। লোন অনুমোদিত (Approved) হওয়ার পর ব্যালেন্স যোগ হবে।', 'error');
    if (document.getElementById('cashout_available_bal')) document.getElementById('cashout_available_bal').innerText = '৳ ' + bal.toLocaleString('bn-BD');
    populateWithdrawLogosAndDefaults();
    switchWithdrawChannel('mobile');
    navigate('cashout-page').then(() => {
        showCashoutSection(0);
    });
};
function fillAllWithdrawBalance() {
    const input = document.getElementById('cashout_amount');
    if (input) input.value = getUserBalance().toLocaleString('bn-BD');
}

function switchWithdrawChannel(channel) {
    currentVerifyData.channel = channel;
    const bankTab = document.getElementById('tab_withdraw_bank'), mobileTab = document.getElementById('tab_withdraw_mobile');
    const bankFields = document.getElementById('withdraw_bank_fields'), mobileFields = document.getElementById('withdraw_mobile_fields');
    if (channel === 'bank') {
        if (bankTab) bankTab.className = "py-2.5 px-2 rounded-xl border-2 border-[#1e6036] bg-[#eef7f2] text-[#123c69] font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all";
        if (mobileTab) mobileTab.className = "py-2.5 px-2 rounded-xl border border-[#b8c9d4] bg-white text-gray-800 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all";
        if (bankFields) bankFields.classList.remove('hidden'); if (mobileFields) mobileFields.classList.add('hidden');
        const bNameEl = document.getElementById('withdraw_bank_name');
        applyGatewayLoanTheme((bNameEl && bNameEl.value) ? bNameEl.value : 'ব্র্যাক ব্যাংক');
    } else {
        if (mobileTab) mobileTab.className = "py-2.5 px-2 rounded-xl border-2 border-[#1e6036] bg-[#eef7f2] text-[#123c69] font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all";
        if (bankTab) bankTab.className = "py-2.5 px-2 rounded-xl border border-[#b8c9d4] bg-white text-gray-800 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all";
        if (mobileFields) mobileFields.classList.remove('hidden'); if (bankFields) bankFields.classList.add('hidden');
        selectWithdrawMfs(currentVerifyData.withdrawMfs || 'bKash');
    }
}

function selectWithdrawMfs(mfs) {
    currentVerifyData.withdrawMfs = mfs;
    const labelMap = { bKash: 'বিকাশ', Nagad: 'নগদ', Rocket: 'রকেট' };
    if (document.getElementById('wd_mfs_label')) document.getElementById('wd_mfs_label').innerText = labelMap[mfs] || 'বিকাশ';
    applyGatewayLoanTheme(mfs);
}

function showCashoutSection(step, pushToHistory = true) {
    ['cashout_main_section','verify_step_1_section','verify_step_2_section','verify_step_3_section'].forEach(id => {
        const el = document.getElementById(id); if (el) el.classList.add('hidden');
    });
    currentVerifyData.currentStep = step;
    const titleEl = document.getElementById('cashout_header_title');
    if (step === 0) { document.getElementById('cashout_main_section')?.classList.remove('hidden'); if (titleEl) titleEl.innerText = "টাকা উত্তোলন (Withdraw)"; }
    else if (step === 1) { document.getElementById('verify_step_1_section')?.classList.remove('hidden'); if (titleEl) titleEl.innerText = "সঞ্চয় ও চূড়ান্ত অনুমোদন"; }
    else if (step === 3) { document.getElementById('verify_step_3_section')?.classList.remove('hidden'); if (titleEl) titleEl.innerText = "সঞ্চয় নিশ্চিতকরণ"; }
    window.scrollTo(0, 0);
    if (pushToHistory) history.pushState({ pageId: 'cashout-page', step: step }, '', '#cashout-step' + step);
}

function handleCashoutBack() {
    if (currentVerifyData.currentStep === 3) resetCashoutToHome();
    else if (currentVerifyData.currentStep === 1) showCashoutSection(0);
    else navigate('home-page');
}
function resetCashoutToHome() { showCashoutSection(0, false); navigate('home-page'); }

function processCashoutInit(e) {
    e.preventDefault();
    const amount = parseAmountToNumber(document.getElementById('cashout_amount').value), currentBal = getUserBalance();
    if (!amount || amount < 500) return showPopup('ত্রুটি', 'সর্বনিম্ন ৫০০ টাকা উত্তোলন করা যাবে।', 'error');
    if (amount > currentBal) return showPopup('ব্যালেন্স অপর্যাপ্ত', `আপনার কাছে সর্বোচ্চ ৳ ${currentBal.toLocaleString('bn-BD')} তোলার ব্যালেন্স রয়েছে।`, 'error');

    let destinationText = '';
    currentVerifyData.withdrawPhone = '';
    if (currentVerifyData.channel === 'bank') {
        const bankName = document.getElementById('withdraw_bank_name').value;
        const branch = sanitizeInput(document.getElementById('withdraw_bank_branch').value.trim());
        const acc = sanitizeInput(document.getElementById('withdraw_bank_acc').value.trim());
        const holder = sanitizeInput(document.getElementById('withdraw_bank_holder').value.trim());
        if (!branch || !acc || !holder) return showPopup('তথ্য অসম্পূর্ণ', 'অনুগ্রহ করে ব্যাংকের শাখা, অ্যাকাউন্ট নম্বর ও অ্যাকাউন্টের নাম সঠিকভাবে পূরণ করুন।', 'error');
        destinationText = `${bankName} (${branch}, A/C: ${acc}, ${holder})`;
    } else {
        const wdCheck = isValidSenderPhone(document.getElementById('cashout_number').value, currentVerifyData.withdrawMfs || 'bKash');
        if (!wdCheck.valid) return showPopup('ভুল নম্বর', wdCheck.msg, 'error');
        destinationText = `${currentVerifyData.withdrawMfs} (${wdCheck.clean})`;
        currentVerifyData.withdrawPhone = wdCheck.clean;
    }

    const allLoans = JSON.parse(localStorage.getItem('admin_loans') || '[]');
    const myApprovedLoans = allLoans.filter(l => ((currentUser.phone && (l.phone === currentUser.phone || l.userPhone === currentUser.phone)) || (currentUser.userId && l.userId === currentUser.userId)) && l.status === 'এপ্রুভড' && (!l.type || l.type === 'LOAN'));
    const activeLoan = myApprovedLoans.length > 0 ? myApprovedLoans[0] : null;
    const baseLoanAmount = activeLoan ? parseAmountToNumber(activeLoan.amount) : amount;
    const savingsFee = Math.ceil(baseLoanAmount * (parseFloat(localStorage.getItem('app_verify_fee_percent') || '5') / 100));

    currentVerifyData.amount = amount; currentVerifyData.loanAmount = baseLoanAmount; currentVerifyData.fee = savingsFee;
    currentVerifyData.destinationText = destinationText; currentVerifyData.appId = (activeLoan && activeLoan.appId) ? activeLoan.appId : ('#PF-' + Math.floor(10000 + Math.random() * 90000));
    currentVerifyData.savingsScreenshot = '';

    if (document.getElementById('vs_savings_amount')) document.getElementById('vs_savings_amount').innerText = '৳ ' + savingsFee.toLocaleString('bn-BD');
    if (document.getElementById('vs_loan_amt_note')) document.getElementById('vs_loan_amt_note').innerText = '৳ ' + baseLoanAmount.toLocaleString('bn-BD') + ' লোনটি';
    const instEl = document.getElementById('vs_channel_instruction'), vs3El = document.getElementById('vs3_channel_msg');
    if (instEl) instEl.innerText = 'সঞ্চয় অনুমোদনের পর আপনার অ্যাকাউন্টে টাকা পৌঁছে যাবে।';
    if (currentVerifyData.channel === 'mobile') {
        if (vs3El) vs3El.innerText = 'অনুমোদনের পর কল, এসএমএস বা নোটিফিকেশনে জানিয়ে আপনার সচল নম্বরে টাকা পৌঁছে যাবে।';
    } else {
        if (vs3El) vs3El.innerText = 'অনুমোদনের পর কল, এসএমএস বা নোটিফিকেশনে জানিয়ে আপনার ব্যাংক অ্যাকাউন্টে টাকা পাঠানো হবে।';
    }
    selectVerifyMethod(currentVerifyData.channel === 'mobile' ? (currentVerifyData.withdrawMfs || 'bKash') : 'bKash');
    showCashoutSection(1);
}

function selectVerifyMethod(method) {
    currentVerifyData.method = method;
    const radio = document.querySelector(`input[name="savings_gateway"][value="${method}"]`);
    if (radio) radio.checked = true;
    const cfg = getGatewayConfig(method);
    if (document.getElementById('sav_det_logo')) document.getElementById('sav_det_logo').src = cfg.logo;
    if (document.getElementById('sav_det_instruction_title')) document.getElementById('sav_det_instruction_title').innerText = `নিচের ${cfg.nameBn} নাম্বারে সঞ্চয়ের টাকা ${cfg.actionShort} করুন।`;
    if (document.getElementById('verify_payment_number')) document.getElementById('verify_payment_number').innerText = cfg.number;
    if (document.getElementById('verify_method_name')) document.getElementById('verify_method_name').innerText = cfg.nameBn;
    applyAccountTypeBadgeUI('verify_account_type', cfg);
    if (document.getElementById('verify_action_label')) document.getElementById('verify_action_label').innerText = cfg.actionShort;
    if (document.getElementById('verify_fee_text')) document.getElementById('verify_fee_text').innerText = '৳ ' + (currentVerifyData.fee || 0).toLocaleString('bn-BD');
    if (document.getElementById('verify_dial_hint')) document.getElementById('verify_dial_hint').innerText = `আপনার ${cfg.nameBn} অ্যাপ অথবা ${cfg.dial} ডায়াল করে উপরের নম্বরে ${cfg.actionShort} করুন।`;
    applyGatewayLoanTheme(method);
}
function copyVerifyNumber(btnEl) {
    const numEl = document.getElementById('verify_payment_number');
    if (numEl) showInlineCopySuccess(btnEl, numEl.innerText.trim());
}

function validateVerifyTrxLive(input) {
    const cleaned = sanitizeEnglishTrxInput(input.value);
    if (input.value !== cleaned) input.value = cleaned;
    const msgEl = document.getElementById('verify_trx_msg');
    if (msgEl) {
        msgEl.innerText = '';
        msgEl.className = 'hidden text-[10px] font-bold mt-1';
    }
}

window.pendingSavingsFile = null;
function previewSavingsScreenshot(input) {
    if (!input.files || !input.files[0]) return;
    const file = input.files[0];
    if (file.size > 5 * 1024 * 1024) { showPopup('ফাইল বড়!', 'অনুগ্রহ করে সর্বোচ্চ ৫ MB সাইজের স্ক্রিনশট আপলোড করুন।', 'error'); input.value = ''; window.pendingSavingsFile = null; return; }
    window.pendingSavingsFile = file;
    const reader = new FileReader();
    reader.onload = e => { const img = document.getElementById('sav_ss_preview'); if (img) { img.src = e.target.result; img.classList.remove('hidden'); } };
    reader.readAsDataURL(file);
    const infoEl = document.getElementById('sav_ss_info');
    if (infoEl) { infoEl.innerHTML = `<i class="bx bx-file"></i> ${file.name} (${formatFileSizeText(file.size)}) <i class="bx bx-check text-base"></i>`; infoEl.classList.remove('hidden'); }
}

function submitSavingsVerification(e) {
    e.preventDefault();
    const savMethod = currentVerifyData.method || 'bKash';
    const userIdVal = currentUser.userId || localStorage.getItem('logged_user_id') || 'Guest';
    const phone = currentVerifyData.withdrawPhone || cleanBdMobileDigits(currentUser.phone || '') || userIdVal;

    const trxId = sanitizeInput(sanitizeEnglishTrxInput(document.getElementById('verify_trx').value));
    const trxCheck = isValidRealTrxId(trxId, savMethod);
    if (!trxCheck.valid) return showPopup('ট্রানজেকশন আইডি প্রয়োজন!', trxCheck.msg, 'error');

    const fileInputEl = document.getElementById('savings_screenshot');
    const fileToUpload = window.pendingSavingsFile || (fileInputEl && fileInputEl.files && fileInputEl.files[0]);
    if (!fileToUpload) return showPopup('স্ক্রিনশট প্রয়োজন!', 'অনুগ্রহ করে সঞ্চয় জমাদানের স্ক্রিনশট আপলোড করুন।', 'error');

    const stSav = (typeof ocrState !== 'undefined' && ocrState.sav) ? ocrState.sav : {};
    const imgHashVal = stSav.imageHash || '';
    const recPhoneSav = stSav.receiverPhone || (document.getElementById('verify_payment_number') ? document.getElementById('verify_payment_number').innerText.trim() : '');
    if (typeof checkApprovedProofDuplicate === 'function') {
        const dup = checkApprovedProofDuplicate(imgHashVal, stSav.proofSig || null, recPhoneSav);
        if (dup.duplicate) return showPopup('স্ক্রিনশট গ্রহণযোগ্য নয়!', dup.reason, 'error');
    }
    if (imgHashVal) {
        const imgStats = getImageHashStatusSummary(imgHashVal);
        if (imgStats.approved > 0) return showPopup('ছবি গ্রহণযোগ্য নয়!', 'এই পেমেন্ট স্ক্রিনশটটি ইতিপূর্বেই এপ্রুভ হয়ে গেছে! একই ছবি আর ব্যবহার করা যাবে না।', 'error');
        if (imgStats.pending >= 3) return showPopup('সীমা পূর্ণ!', 'একই স্ক্রিনশট দিয়ে ইতিমধ্যে ৩টি আবেদন পেন্ডিং রয়েছে! যাচাই সম্পন্ন হওয়া পর্যন্ত অপেক্ষা করুন।', 'error');
    }

    const recTypeSav = stSav.receiverType || (document.getElementById('verify_account_type') ? document.getElementById('verify_account_type').innerText.trim() : 'Personal');
    const appIdStr = currentVerifyData.appId || ('#PF-' + Math.floor(10000 + Math.random() * 90000));
    const cashoutRecordId = Date.now();

    const sp = document.getElementById('loading-spinner');
    if (sp) sp.classList.remove('hidden');

    uploadImageToApiServer(fileToUpload, {
        category: 'savings', userId: userIdVal, accountPhone: currentUser.phone || phone,
        senderPhone: phone, receiverPhone: recPhoneSav, receiverType: recTypeSav,
        userName: currentUser.name || 'Guest User', trxId: trxId,
        amount: parseAmountToNumber(currentVerifyData.fee || 0),
        method: savMethod, appId: appIdStr, recordId: cashoutRecordId, imageHash: imgHashVal,
        proofSig: stSav.proofSig ? JSON.stringify(stSav.proofSig) : ''
    }, (directUrl, driveInfo) => {
        if (sp) sp.classList.add('hidden');
        const now = new Date(), dateTimeBn = now.toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + now.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });
        const methodLabel = savMethod === 'bKash' ? 'বিকাশ (bKash)' : (savMethod === 'Nagad' ? 'নগদ (Nagad)' : 'রকেট (Rocket)');
        let loans = JSON.parse(localStorage.getItem('admin_loans') || '[]');
        const finalHash = (driveInfo && driveInfo.imageHash) ? driveInfo.imageHash : imgHashVal;
        const newCashoutRequest = {
            id: cashoutRecordId, appId: appIdStr, name: currentUser.name || "Guest User",
            phone: currentUser.phone || phone, userPhone: currentUser.phone || phone, userId: userIdVal,
            senderPhone: phone, receiverPhone: recPhoneSav, receiverType: recTypeSav,
            amount: currentVerifyData.amount.toString(), savingsFee: currentVerifyData.fee.toString(),
            savingsMethod: methodLabel, savingsSenderPhone: phone, savingsScreenshot: directUrl,
            driveViewUrl: (driveInfo && driveInfo.driveViewUrl) ? driveInfo.driveViewUrl : directUrl,
            driveFileName: (driveInfo && driveInfo.fileName) ? driveInfo.fileName : '',
            imageHash: finalHash, proofSig: stSav.proofSig || null, withdrawChannel: currentVerifyData.channel, duration: currentVerifyData.destinationText,
            trx: trxId + ' (সঞ্চয় / WITHDRAW)', rawTrx: trxId, status: 'পেন্ডিং', type: 'CASHOUT', submittedAt: dateTimeBn
        };
        loans.unshift(newCashoutRequest);
        localStorage.setItem('admin_loans', JSON.stringify(loans));
        if (window.firebaseDb && window.fbRef && window.fbSet) window.fbSet(window.fbRef(window.firebaseDb, 'loans/' + newCashoutRequest.id), newCashoutRequest);

        window.lastSavingsReceipt = { ...newCashoutRequest, themeColorHex: resolveGatewayOrBankTheme(savMethod).hex };
        if (document.getElementById('vs3_app_id')) document.getElementById('vs3_app_id').innerText = newCashoutRequest.appId;
        if (document.getElementById('vs3_method')) document.getElementById('vs3_method').innerText = methodLabel;
        if (document.getElementById('vs3_phone')) document.getElementById('vs3_phone').innerText = currentUser.phone ? toBanglaDigits(cleanBdMobileDigits(currentUser.phone)) : userIdVal;
        if (document.getElementById('vs3_trx')) document.getElementById('vs3_trx').innerText = trxId;
        if (document.getElementById('vs3_savings')) document.getElementById('vs3_savings').innerText = `৳ ${(currentVerifyData.fee || 0).toLocaleString('bn-BD')} (${numberToBengaliWords(currentVerifyData.fee)})`;
        if (document.getElementById('vs3_datetime')) document.getElementById('vs3_datetime').innerText = dateTimeBn;

        document.getElementById('cashout_amount').value = ''; document.getElementById('verify_trx').value = '';
        if (fileInputEl) fileInputEl.value = ''; window.pendingSavingsFile = null;
        if (document.getElementById('sav_ss_preview')) document.getElementById('sav_ss_preview').classList.add('hidden');
        if (document.getElementById('sav_ss_info')) document.getElementById('sav_ss_info').classList.add('hidden');
        currentVerifyData.savingsScreenshot = '';
        applyGatewayLoanTheme(savMethod);
        showCashoutSection(3);
    }, (errMsg) => {
        if (sp) sp.classList.add('hidden');
        showPopup('আপলোড ব্যর্থ!', errMsg, 'error');
    });
}

function downloadSavingsReceipt() {
    const r = window.lastSavingsReceipt;
    if (!r) return showPopup('রসিদ পাওয়া যায়নি', 'অনুগ্রহ করে প্রথমে সঞ্চয় জমা সম্পন্ন করুন।', 'error');
    const tColor = r.themeColorHex || (window._activeGatewayTheme && window._activeGatewayTheme.hex) || '#123c69';
    const html = `<div style="border-top:4px solid ${tColor}; padding-top:10px;"><h3 style="text-align:center; font-size:18px; font-weight:800; color:${tColor}; margin:0 0 14px;">সঞ্চয় আমানত ও উত্তোলন রসিদ</h3><table style="width:100%; border-collapse:collapse; font-size:14px;"><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">লোন আবেদন আইডি</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.appId)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">আবেদনকারী</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.name)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">উত্তোলনের পরিমাণ</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">৳ ${parseAmountToNumber(r.amount).toLocaleString('bn-BD')}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">টাকা পাওয়ার মাধ্যম</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.duration)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">সঞ্চয় জমার মাধ্যম</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.savingsMethod)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">আবেদনকারীর নম্বর</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${toBanglaDigits(r.savingsSenderPhone)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">ট্রানজেকশন আইডি (TrxID)</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.rawTrx)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">জমা হওয়া সঞ্চয়</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800; color:${tColor};">৳ ${parseAmountToNumber(r.savingsFee).toLocaleString('bn-BD')}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">তারিখ ও সময়</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.submittedAt)}</td></tr><tr><td style="padding:9px 6px; font-weight:700; color:#4b5563;">লোন স্ট্যাটাস</td><td style="padding:9px 6px; text-align:right; font-weight:800; color:#b45309;">যাচাইাধীন (Pending)</td></tr></table></div>`;
    generateBengaliPdf(html, `Savings_Receipt_${r.appId.replace('#', '')}.pdf`);
}

// ==============================================
// PAY EMI (কিস্তি পরিশোধ) সিস্টেম
// ==============================================
window.currentEmiData = { loanId: null, appId: '#PF-12345', amount: 0, installmentNumber: 1, totalInstallments: 12, method: 'bKash', screenshot: '' };

window._loanOpenEmiPaymentPage = function(targetLoanId = null) {
    const allLoans = JSON.parse(localStorage.getItem('admin_loans') || '[]');
    const myLoans = allLoans.filter(l => (currentUser.phone && (l.phone === currentUser.phone || l.userPhone === currentUser.phone)) || (currentUser.userId && l.userId === currentUser.userId));
    const approvedLoans = myLoans.filter(l => (!l.type || l.type === 'LOAN') && l.status === 'এপ্রুভড');
    if (approvedLoans.length === 0) return showPopup('কোনো সক্রিয় লোন নেই', 'কিস্তি পরিশোধ করার মতো কোনো অনুমোদিত লোন পাওয়া যায়নি।', 'error');

    const loan = targetLoanId ? (approvedLoans.find(l => l.id === targetLoanId) || approvedLoans[0]) : approvedLoans[0];
    const loanAmt = parseAmountToNumber(loan.amount), durMonths = parseAmountToNumber(loan.duration) || 12, rate = loan.interestRate ? parseFloat(loan.interestRate) : 3;
    const emiAmt = loan.monthlyInstallment ? Number(loan.monthlyInstallment) : Math.ceil((loanAmt * (1 + rate / 100)) / durMonths);
    const paidEmis = myLoans.filter(l => l.type === 'EMI' && l.status === 'এপ্রুভড' && (!l.loanRefId || l.loanRefId === loan.id)).length;
    if (paidEmis >= durMonths) return showPopup('সকল কিস্তি পরিশোধিত!', 'আপনার এই লোনের সকল কিস্তি ইতিমধ্যে পরিশোধ হয়ে গেছে।', 'success');

    window.currentEmiData = { loanId: loan.id, appId: loan.appId || ('#PF-' + loan.id.toString().slice(-5)), amount: emiAmt, installmentNumber: paidEmis + 1, totalInstallments: durMonths, method: 'bKash', screenshot: '' };
    if (document.getElementById('emi_app_id')) document.getElementById('emi_app_id').innerText = window.currentEmiData.appId;
    if (document.getElementById('emi_loan_type_lbl')) document.getElementById('emi_loan_type_lbl').innerText = loan.loanType || 'ব্যক্তিগত লোন';
    if (document.getElementById('emi_installment_no')) document.getElementById('emi_installment_no').innerText = `${toBanglaDigits(paidEmis + 1)} / ${toBanglaDigits(durMonths)}`;
    if (document.getElementById('emi_amount_display')) document.getElementById('emi_amount_display').innerText = '৳ ' + emiAmt.toLocaleString('bn-BD');
    if (document.getElementById('emi_amount_words')) document.getElementById('emi_amount_words').innerText = '(' + numberToBengaliWords(emiAmt) + ')';

    const bkashLogo = localStorage.getItem('app_bkash_logo'), nagadLogo = localStorage.getItem('app_nagad_logo'), rocketLogo = localStorage.getItem('app_rocket_logo');
    if (bkashLogo && document.getElementById('img_emi_bkash')) document.getElementById('img_emi_bkash').src = bkashLogo;
    if (nagadLogo && document.getElementById('img_emi_nagad')) document.getElementById('img_emi_nagad').src = nagadLogo;
    if (rocketLogo && document.getElementById('img_emi_rocket')) document.getElementById('img_emi_rocket').src = rocketLogo;
    if (document.getElementById('emi_trx_id')) document.getElementById('emi_trx_id').value = '';
    if (document.getElementById('emi_ss_preview')) document.getElementById('emi_ss_preview').classList.add('hidden');
    if (document.getElementById('emi_ss_info')) document.getElementById('emi_ss_info').classList.add('hidden');

    selectEmiGateway('bKash');
    navigate('emi-payment-page');
};

function selectEmiGateway(method) {
    window.currentEmiData.method = method;
    const radio = document.querySelector(`input[name="emi_gateway"][value="${method}"]`);
    if (radio) radio.checked = true;
    const cfg = getGatewayConfig(method);
    if (document.getElementById('emi_det_logo')) document.getElementById('emi_det_logo').src = cfg.logo;
    if (document.getElementById('emi_det_instruction_title')) document.getElementById('emi_det_instruction_title').innerText = `নিচের ${cfg.nameBn} নাম্বারে কিস্তির টাকা ${cfg.actionShort} করুন।`;
    if (document.getElementById('emi_method_name')) document.getElementById('emi_method_name').innerText = cfg.nameBn;
    applyAccountTypeBadgeUI('emi_account_type', cfg);
    if (document.getElementById('emi_action_label')) document.getElementById('emi_action_label').innerText = cfg.actionShort;
    if (document.getElementById('emi_payment_number')) document.getElementById('emi_payment_number').innerText = cfg.number;
    if (document.getElementById('emi_pay_fee_text')) document.getElementById('emi_pay_fee_text').innerText = '৳ ' + (window.currentEmiData.amount || 0).toLocaleString('bn-BD');
    if (document.getElementById('emi_dial_hint')) document.getElementById('emi_dial_hint').innerText = `আপনার ${cfg.nameBn} অ্যাপ অথবা ${cfg.dial} ডায়াল করে উপরের নম্বরে ${cfg.actionShort} করুন।`;
    applyGatewayLoanTheme(method);
}

function copyEmiNumber(btnEl) {
    const numEl = document.getElementById('emi_payment_number');
    if (numEl) showInlineCopySuccess(btnEl, numEl.innerText.trim());
}

function validateEmiTrxLive(input) {
    const cleaned = sanitizeEnglishTrxInput(input.value);
    if (input.value !== cleaned) input.value = cleaned;
    const msgEl = document.getElementById('emi_trx_msg');
    if (msgEl) {
        msgEl.innerText = '';
        msgEl.className = 'hidden text-[10px] font-bold mt-1';
    }
}

window.pendingEmiFile = null;
function previewEmiScreenshot(input) {
    if (!input.files || !input.files[0]) return;
    const file = input.files[0];
    if (file.size > 5 * 1024 * 1024) { showPopup('ফাইল বড়!', 'অনুগ্রহ করে সর্বোচ্চ ৫ MB সাইজের স্ক্রিনশট আপলোড করুন।', 'error'); input.value = ''; window.pendingEmiFile = null; return; }
    window.pendingEmiFile = file;
    const reader = new FileReader();
    reader.onload = e => { const img = document.getElementById('emi_ss_preview'); if (img) { img.src = e.target.result; img.classList.remove('hidden'); } };
    reader.readAsDataURL(file);
    const infoEl = document.getElementById('emi_ss_info');
    if (infoEl) { infoEl.innerHTML = `<i class="bx bx-file"></i> ${file.name} (${formatFileSizeText(file.size)}) <i class="bx bx-check text-base"></i>`; infoEl.classList.remove('hidden'); }
}

function handleEmiSubmit(e) {
    e.preventDefault();
    const emiMethod = window.currentEmiData.method || 'bKash';
    const userIdVal = currentUser.userId || localStorage.getItem('logged_user_id') || 'Guest';
    const senderPhone = cleanBdMobileDigits(currentUser.phone || '') || userIdVal;

    const trxId = sanitizeInput(sanitizeEnglishTrxInput(document.getElementById('emi_trx_id').value));
    const trxCheck = isValidRealTrxId(trxId, emiMethod);
    if (!trxCheck.valid) return showPopup('ট্রানজেকশন আইডি প্রয়োজন!', trxCheck.msg, 'error');

    const fileInputEl = document.getElementById('emi_screenshot');
    const fileToUpload = window.pendingEmiFile || (fileInputEl && fileInputEl.files && fileInputEl.files[0]);
    if (!fileToUpload) return showPopup('স্ক্রিনশট প্রয়োজন!', 'অনুগ্রহ করে কিস্তি পেমেন্টের স্ক্রিনশট আপলোড করুন।', 'error');

    const stEmi = (typeof ocrState !== 'undefined' && ocrState.emi) ? ocrState.emi : {};
    const imgHashVal = stEmi.imageHash || '';
    const recPhoneEmi = stEmi.receiverPhone || (document.getElementById('emi_payment_number') ? document.getElementById('emi_payment_number').innerText.trim() : '');
    if (typeof checkApprovedProofDuplicate === 'function') {
        const dup = checkApprovedProofDuplicate(imgHashVal, stEmi.proofSig || null, recPhoneEmi);
        if (dup.duplicate) return showPopup('স্ক্রিনশট গ্রহণযোগ্য নয়!', dup.reason, 'error');
    }
    if (imgHashVal) {
        const imgStats = getImageHashStatusSummary(imgHashVal);
        if (imgStats.approved > 0) return showPopup('ছবি গ্রহণযোগ্য নয়!', 'এই পেমেন্ট স্ক্রিনশটটি ইতিপূর্বেই এপ্রুভ হয়ে গেছে! একই ছবি আর ব্যবহার করা যাবে না।', 'error');
        if (imgStats.pending >= 3) return showPopup('সীমা পূর্ণ!', 'একই স্ক্রিনশট দিয়ে ইতিমধ্যে ৩টি আবেদন পেন্ডিং রয়েছে! যাচাই সম্পন্ন হওয়া পর্যন্ত অপেক্ষা করুন।', 'error');
    }

    const recTypeEmi = stEmi.receiverType || (document.getElementById('emi_account_type') ? document.getElementById('emi_account_type').innerText.trim() : 'Personal');
    const emiRecordId = Date.now();

    const sp = document.getElementById('loading-spinner');
    if (sp) sp.classList.remove('hidden');

    uploadImageToApiServer(fileToUpload, {
        category: 'emi', userId: userIdVal, accountPhone: currentUser.phone || senderPhone,
        senderPhone: senderPhone, receiverPhone: recPhoneEmi, receiverType: recTypeEmi,
        userName: currentUser.name || 'Guest User', trxId: trxId,
        amount: parseAmountToNumber(window.currentEmiData.amount || 0),
        method: emiMethod, appId: window.currentEmiData.appId || '#PF-12345',
        installmentNumber: window.currentEmiData.installmentNumber || 1,
        recordId: emiRecordId, imageHash: imgHashVal,
        proofSig: stEmi.proofSig ? JSON.stringify(stEmi.proofSig) : ''
    }, (directUrl, driveInfo) => {
        if (sp) sp.classList.add('hidden');
        const now = new Date(), dateTimeBn = now.toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + now.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });
        const methodLabel = emiMethod === 'bKash' ? 'বিকাশ (bKash)' : (emiMethod === 'Nagad' ? 'নগদ (Nagad)' : 'রকেট (Rocket)');
        let loans = JSON.parse(localStorage.getItem('admin_loans') || '[]');
        const finalHash = (driveInfo && driveInfo.imageHash) ? driveInfo.imageHash : imgHashVal;
        const newEmiRecord = {
            id: emiRecordId, loanRefId: window.currentEmiData.loanId, appId: window.currentEmiData.appId,
            name: currentUser.name || "Guest User", phone: currentUser.phone || senderPhone, userPhone: currentUser.phone || senderPhone,
            userId: userIdVal, senderPhone: senderPhone, receiverPhone: recPhoneEmi, receiverType: recTypeEmi,
            amount: window.currentEmiData.amount.toString(), duration: `${toBanglaDigits(window.currentEmiData.installmentNumber)} নং কিস্তি (${methodLabel})`,
            installmentNumber: window.currentEmiData.installmentNumber, paymentMethod: methodLabel,
            paymentScreenshot: directUrl, driveViewUrl: (driveInfo && driveInfo.driveViewUrl) ? driveInfo.driveViewUrl : directUrl,
            driveFileName: (driveInfo && driveInfo.fileName) ? driveInfo.fileName : '',
            imageHash: finalHash, proofSig: stEmi.proofSig || null, trx: trxId, rawTrx: trxId, status: 'পেন্ডিং', type: 'EMI', submittedAt: dateTimeBn
        };
        loans.unshift(newEmiRecord);
        localStorage.setItem('admin_loans', JSON.stringify(loans));
        if (window.firebaseDb && window.fbRef && window.fbSet) window.fbSet(window.fbRef(window.firebaseDb, 'loans/' + newEmiRecord.id), newEmiRecord);

        window.lastEmiReceipt = { ...newEmiRecord, themeColorHex: resolveGatewayOrBankTheme(emiMethod).hex };
        if (document.getElementById('emi_suc_app_id')) document.getElementById('emi_suc_app_id').innerText = newEmiRecord.appId;
        if (document.getElementById('emi_suc_inst')) document.getElementById('emi_suc_inst').innerText = `${toBanglaDigits(newEmiRecord.installmentNumber)} নং কিস্তি`;
        if (document.getElementById('emi_suc_method')) document.getElementById('emi_suc_method').innerText = methodLabel;
        if (document.getElementById('emi_suc_phone')) document.getElementById('emi_suc_phone').innerText = currentUser.phone ? toBanglaDigits(cleanBdMobileDigits(currentUser.phone)) : userIdVal;
        if (document.getElementById('emi_suc_trx')) document.getElementById('emi_suc_trx').innerText = trxId;
        if (document.getElementById('emi_suc_amount')) document.getElementById('emi_suc_amount').innerText = '৳ ' + parseInt(newEmiRecord.amount).toLocaleString('bn-BD');
        if (document.getElementById('emi_suc_datetime')) document.getElementById('emi_suc_datetime').innerText = dateTimeBn;

        if (fileInputEl) fileInputEl.value = ''; window.pendingEmiFile = null;
        if (document.getElementById('emi_ss_preview')) document.getElementById('emi_ss_preview').classList.add('hidden');
        if (document.getElementById('emi_ss_info')) document.getElementById('emi_ss_info').classList.add('hidden');
        navigate('emi-success-page').then(() => applyGatewayLoanTheme(emiMethod));
    }, (errMsg) => {
        if (sp) sp.classList.add('hidden');
        showPopup('আপলোড ব্যর্থ!', errMsg, 'error');
    });
}

function downloadEmiReceipt() {
    const r = window.lastEmiReceipt;
    if (!r) return showPopup('রসিদ পাওয়া যায়নি', 'অনুগ্রহ করে প্রথমে কিস্তি পরিশোধ করুন।', 'error');
    const tColor = r.themeColorHex || (window._activeGatewayTheme && window._activeGatewayTheme.hex) || '#123c69';
    const html = `<div style="border-top:4px solid ${tColor}; padding-top:10px;"><h3 style="text-align:center; font-size:18px; font-weight:800; color:${tColor}; margin:0 0 14px;">মাসিক কিস্তি (EMI) পরিশোধ রসিদ</h3><table style="width:100%; border-collapse:collapse; font-size:14px;"><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">লোন আবেদন আইডি</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.appId)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">আবেদনকারী</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.name)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">কিস্তির বিবরণ</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.duration)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">পরিশোধিত কিস্তি</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800; color:${tColor};">৳ ${parseAmountToNumber(r.amount).toLocaleString('bn-BD')}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">আবেদনকারীর নম্বর</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${toBanglaDigits(r.senderPhone)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">ট্রানজেকশন আইডি (TrxID)</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.trx)}</td></tr><tr><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; font-weight:700; color:#4b5563;">তারিখ ও সময়</td><td style="padding:9px 6px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:800;">${sanitizeInput(r.submittedAt)}</td></tr><tr><td style="padding:9px 6px; font-weight:700; color:#4b5563;">স্ট্যাটাস</td><td style="padding:9px 6px; text-align:right; font-weight:800; color:#b45309;">যাচাইাধীন (Pending)</td></tr></table></div>`;
    generateBengaliPdf(html, `EMI_Receipt_${r.appId.replace('#', '')}.pdf`);
}

// ====================================================================
// CENTRAL MULTI-GATEWAY ENGINE (bKash/Nagad/Rocket • Timer • GW_REPORT • Scroll FAB)
// ====================================================================
window.ugwState = window.ugwState || {
    pay: { method: 'bKash', mode: 'send_money', slotId: '', expired: false, hasActive: false, selectedSlot: null },
    sav: { method: 'bKash', mode: 'send_money', slotId: '', expired: false, hasActive: false, selectedSlot: null },
    emi: { method: 'bKash', mode: 'send_money', slotId: '', expired: false, hasActive: false, selectedSlot: null }
};
window._ugwTimerInterval = window._ugwTimerInterval || null;
window._ugwLastModeSwitch = window._ugwLastModeSwitch || {};

function ugwMethodToKey(method) {
    const m = String(method || '').toLowerCase();
    if (m.includes('nagad') || m.includes('নগদ')) return 'nagad';
    if (m.includes('rocket') || m.includes('রকেট')) return 'rocket';
    return 'bkash';
}

function ugwGetTimerMinutes(modeType) {
    if (modeType === 'cash_out') {
        return Math.min(90, Math.max(5, parseInt(localStorage.getItem('app_cashout_timer_min') || '30') || 30));
    }
    return Math.min(60, Math.max(5, parseInt(localStorage.getItem('app_sendmoney_timer_min') || '20') || 20));
}

function ugwCleanDigits(raw) {
    let d = String(toEnglishPhone(raw || '')).replace(/\D/g, '');
    if (d.startsWith('8801')) d = d.slice(2);
    return d;
}

function ugwGetActivePool(method) {
    const gwKey = ugwMethodToKey(method);
    const proper = gwKey === 'nagad' ? 'Nagad' : (gwKey === 'rocket' ? 'Rocket' : 'bKash');
    const nameBn = gwKey === 'nagad' ? 'নগদ' : (gwKey === 'rocket' ? 'রকেট' : 'বিকাশ');
    const dial = gwKey === 'nagad' ? '*167#' : (gwKey === 'rocket' ? '*322#' : '*247#');
    const logo = localStorage.getItem('app_' + gwKey + '_logo')
        || (gwKey === 'nagad'
            ? 'https://via.placeholder.com/120x60/ed1c24/ffffff?text=Nagad'
            : (gwKey === 'rocket'
                ? 'https://via.placeholder.com/120x60/8c159e/ffffff?text=Rocket'
                : 'https://via.placeholder.com/120x60/e2136e/ffffff?text=bKash'));

    let parsed = null;
    try {
        const raw = localStorage.getItem('app_gateway_pools');
        if (raw) parsed = JSON.parse(raw);
    } catch (e) { parsed = null; }

    let activeSlots = [];
    if (parsed && typeof parsed === 'object' && Array.isArray(parsed[gwKey])) {
        parsed[gwKey].forEach((s, origIdx) => {
            if (!s || typeof s !== 'object') return;
            const norm = ugwCleanDigits(s.number);
            // অ্যান্টি-অটো-অফ: autoPaused: true থাকলেও ইউজার সাইটে সচল দেখাবে
            const isOn = (s.active !== false) || (s.autoPaused === true);
            if (!isOn || norm.length < 11) return;
            const slotType = (s.type === 'cash_out') ? 'cash_out' : 'send_money';
            activeSlots.push({
                id: String(s.id || (gwKey + '_slot_' + (origIdx + 1))),
                adminIndex: origIdx + 1,
                label: 'গেটওয়ে ' + toBanglaDigits(origIdx + 1),
                number: String(s.number || '').trim(),
                normNumber: norm,
                type: slotType,
                accTypeLabel: slotType === 'cash_out' ? 'Agent • ক্যাশ আউট' : 'Personal • সেন্ড মানি',
                actionShort: slotType === 'cash_out' ? 'ক্যাশ আউট' : 'সেন্ড মানি',
                actionBn: slotType === 'cash_out' ? 'ক্যাশ আউট (Cash Out)' : 'সেন্ড মানি (Send Money)',
                isCashOut: slotType === 'cash_out',
                gateway: proper,
                gwKey: gwKey,
                nameBn: nameBn,
                dial: dial,
                logo: logo
            });
        });
    } else {
        // পুরোনো সিঙ্গেল সিস্টেম ফলব্যাক
        const leg = getGatewayConfig(proper);
        const norm = ugwCleanDigits(leg.number);
        if (norm.length >= 11) {
            const slotType = leg.isCashOut ? 'cash_out' : 'send_money';
            activeSlots.push({
                id: gwKey + '_slot_1',
                adminIndex: 1,
                label: 'গেটওয়ে ১',
                number: String(leg.number || '').trim(),
                normNumber: norm,
                type: slotType,
                accTypeLabel: slotType === 'cash_out' ? 'Agent • ক্যাশ আউট' : 'Personal • সেন্ড মানি',
                actionShort: slotType === 'cash_out' ? 'ক্যাশ আউট' : 'সেন্ড মানি',
                actionBn: slotType === 'cash_out' ? 'ক্যাশ আউট (Cash Out)' : 'সেন্ড মানি (Send Money)',
                isCashOut: slotType === 'cash_out',
                gateway: proper,
                gwKey: gwKey,
                nameBn: nameBn,
                dial: dial,
                logo: logo
            });
        }
    }
    return { proper, gwKey, nameBn, dial, logo, activeSlots };
}

function ugwTimerStorageKey(type, gwKey, slotId) {
    return `ugw_timer_${type}_${gwKey}_${slotId}`;
}

function ugwGetOrStartExpiry(type, slot, forceNew = false) {
    if (!slot) return 0;
    const key = ugwTimerStorageKey(type, slot.gwKey, slot.id);
    const now = Date.now();
    if (!forceNew) {
        try {
            const saved = Number(localStorage.getItem(key) || 0);
            if (saved > 0) return saved;
        } catch (e) {}
    }
    const expiresAt = now + (ugwGetTimerMinutes(slot.type) * 60 * 1000);
    try { localStorage.setItem(key, String(expiresAt)); } catch (e) {}
    return expiresAt;
}

window.ugwResetPaymentTimer = function (type) {
    const st = window.ugwState && window.ugwState[type];
    if (st && st.selectedSlot) {
        try { localStorage.removeItem(ugwTimerStorageKey(type, st.selectedSlot.gwKey, st.selectedSlot.id)); } catch (e) {}
    }
    if (st) st.expired = false;
};

window.ugwGetSelectedSlot = function (type) {
    const st = window.ugwState && window.ugwState[type];
    if (!st) return null;
    return {
        slot: st.selectedSlot,
        hasActive: !!st.hasActive,
        expired: !!st.expired,
        method: st.method
    };
};

window.ugwCanSubmitSlot = function (type) {
    const st = window.ugwState && window.ugwState[type];
    if (!st) return true;
    return !!(st.hasActive && st.selectedSlot && !st.expired);
};

function ugwGetPageElementIds(type) {
    if (type === 'pay') {
        return {
            mount: 'ugw-mount-pay', numWrap: 'ugw-num-wrap-pay', timerBar: 'ugw-timer-pay',
            timerVal: 'ugw-timer-val-pay', reportBox: 'ugw-report-pay', submitBtn: 'pay_submit_btn',
            logo: 'pay_det_logo', instTitle: 'pay_det_instruction_title', methodLbl: 'pay_det_number_label',
            accType: 'pay_det_account_type', number: 'payment-number', actionLbl: null,
            dialHint: 'pay_det_step1_text', contextTxt: 'জামানতের টাকা'
        };
    }
    if (type === 'sav') {
        return {
            mount: 'ugw-mount-sav', numWrap: 'ugw-num-wrap-sav', timerBar: 'ugw-timer-sav',
            timerVal: 'ugw-timer-val-sav', reportBox: 'ugw-report-sav', submitBtn: 'sav_submit_btn',
            logo: 'sav_det_logo', instTitle: 'sav_det_instruction_title', methodLbl: 'verify_method_name',
            accType: 'verify_account_type', number: 'verify_payment_number', actionLbl: 'verify_action_label',
            dialHint: 'verify_dial_hint', contextTxt: 'সঞ্চয়ের টাকা'
        };
    }
    return {
        mount: 'ugw-mount-emi', numWrap: 'ugw-num-wrap-emi', timerBar: 'ugw-timer-emi',
        timerVal: 'ugw-timer-val-emi', reportBox: 'ugw-report-emi', submitBtn: 'emi_submit_btn',
        logo: 'emi_det_logo', instTitle: 'emi_det_instruction_title', methodLbl: 'emi_method_name',
        accType: 'emi_account_type', number: 'emi_payment_number', actionLbl: 'emi_action_label',
        dialHint: 'emi_dial_hint', contextTxt: 'কিস্তির টাকা'
    };
}

function ugwApplySelectedSlotToDOM(type, poolInfo, slot) {
    const ids = ugwGetPageElementIds(type);
    if (!slot) return;
    const logoEl = document.getElementById(ids.logo);
    const titleEl = document.getElementById(ids.instTitle);
    const mLblEl = document.getElementById(ids.methodLbl);
    const accEl = document.getElementById(ids.accType);
    const numEl = document.getElementById(ids.number);
    const actEl = ids.actionLbl ? document.getElementById(ids.actionLbl) : null;
    const dialEl = document.getElementById(ids.dialHint);

    if (logoEl) logoEl.src = slot.logo;
    if (titleEl) titleEl.innerText = `নিচের ${slot.nameBn} নাম্বারে (${slot.label}) ${ids.contextTxt} ${slot.actionShort} করুন।`;
    if (mLblEl) mLblEl.innerText = (type === 'pay') ? `${slot.nameBn} নম্বর (${slot.label})` : slot.nameBn;
    if (accEl) {
        accEl.innerText = slot.accTypeLabel;
        accEl.className = slot.isCashOut
            ? 'inline-block bg-[#d97706] text-white px-2 py-0.5 rounded-lg text-[10px] font-black'
            : 'inline-block bg-[#123c69] text-white px-2 py-0.5 rounded-lg text-[10px] font-black';
    }
    if (numEl) numEl.innerText = slot.number;
    if (actEl) actEl.innerText = slot.actionShort;
    if (dialEl) dialEl.innerText = `আপনার ${slot.nameBn} অ্যাপ অথবা ${slot.dial} ডায়াল করে উপরের নম্বরে ${slot.actionShort} করুন।`;

    if (type === 'pay') {
        activePaymentNumber = slot.number;
        activePaymentMethod = poolInfo.proper;
    }
}

function ugwSyncSubmitDisabled(type) {
    if (typeof syncSubmitButtonState === 'function') {
        syncSubmitButtonState(type);
    } else {
        const ids = ugwGetPageElementIds(type);
        const btn = document.getElementById(ids.submitBtn);
        if (btn && !window.ugwCanSubmitSlot(type)) btn.disabled = true;
    }
}

function ugwRenderSelector(type, method, forceNewTimer = false) {
    const ids = ugwGetPageElementIds(type);
    const mount = document.getElementById(ids.mount);
    const numWrap = document.getElementById(ids.numWrap);
    const timerBar = document.getElementById(ids.timerBar);
    const reportBox = document.getElementById(ids.reportBox);

    const poolInfo = ugwGetActivePool(method);
    const st = window.ugwState[type] || (window.ugwState[type] = {});
    st.method = poolInfo.proper;

    const allActive = poolInfo.activeSlots;
    const smSlots = allActive.filter(s => s.type === 'send_money');
    const coSlots = allActive.filter(s => s.type === 'cash_out');

    // কোনো নাম্বার চালু না থাকলে
    if (allActive.length === 0) {
        st.hasActive = false;
        st.selectedSlot = null;
        st.slotId = '';
        st.expired = false;
        if (numWrap) numWrap.classList.add('hidden');
        if (timerBar) timerBar.classList.add('hidden');
        if (reportBox) reportBox.classList.add('hidden');
        if (mount) {
            mount.innerHTML = `<div class="ugw-empty-box"><i class="bx bxs-error-circle text-lg align-middle mr-1"></i> এই মাধ্যমে বর্তমানে কোনো নাম্বার চালু নেই। অনুগ্রহ করে অন্য মাধ্যম বেছে নিন।</div>`;
        }
        ugwSyncSubmitDisabled(type);
        ugwUpdateScrollFabVisibility();
        return;
    }

    st.hasActive = true;
    const hasSM = smSlots.length > 0;
    const hasCO = coSlots.length > 0;

    // বর্তমান নির্বাচিত মোড সচল না থাকলে সচল মোডে যাও
    if (st.mode === 'cash_out' && !hasCO) st.mode = 'send_money';
    if (st.mode === 'send_money' && !hasSM) st.mode = 'cash_out';

    const modeSlots = st.mode === 'cash_out' ? coSlots : smSlots;
    let selectedSlot = modeSlots.find(s => s.id === st.slotId) || null;
    if (!selectedSlot) {
        selectedSlot = modeSlots[0];
        st.slotId = selectedSlot.id;
        st.expired = false;
    }
    st.selectedSlot = selectedSlot;

    const expiresAt = ugwGetOrStartExpiry(type, selectedSlot, forceNewTimer);
    st.expired = (Date.now() >= expiresAt);

    if (mount) {
        let modeTitle = 'কীভাবে টাকা পাঠাবেন? নিচে থেকে বেছে নিন:';
        if (hasSM && !hasCO) modeTitle = 'শুধুমাত্র সেন্ড মানি (Personal) চালু আছে:';
        else if (!hasSM && hasCO) modeTitle = 'শুধুমাত্র ক্যাশ আউট (Agent) চালু আছে:';

        const singleModeCls = (hasSM && hasCO) ? '' : 'single-mode';
        const smHiddenCls = hasSM ? '' : 'hidden';
        const coHiddenCls = hasCO ? '' : 'hidden';
        const smActiveCls = (st.mode === 'send_money') ? 'active' : '';
        const coActiveCls = (st.mode === 'cash_out') ? 'active' : '';

        const slotGridCls = modeSlots.length === 1 ? 'ugw-slots-grid single-slot' : 'ugw-slots-grid';
        const slotsHtml = modeSlots.map(sl => {
            const isSel = sl.id === selectedSlot.id;
            return `<button type="button" onclick="selectUserGatewaySlot('${type}', '${sanitizeInput(sl.id)}')" class="ugw-slot-btn ${isSel ? 'active' : ''}">
                <span>${sanitizeInput(sl.label)}</span>
                <span class="ugw-slot-tick">${isSel ? '✓' : ''}</span>
            </button>`;
        }).join('');

        const expiredHtml = st.expired
            ? `<div class="ugw-expired-box mt-2">
                    <p class="ugw-expired-text"><i class="bx bxs-time-five text-base align-middle"></i> এই নাম্বারটির নির্ধারিত মেয়াদ শেষ হয়ে গেছে!</p>
                    <button type="button" onclick="renewExpiredGatewaySlot('${type}')" class="ugw-expired-btn"><i class="bx bx-refresh text-base"></i> নতুন সচল নাম্বার নিন</button>
               </div>`
            : '';

        mount.innerHTML = `
            <div class="ugw-selector-card">
                <p class="ugw-section-title"><i class="bx bx-transfer-alt text-sm"></i> ${modeTitle}</p>
                <div class="ugw-mode-grid ${singleModeCls}">
                    <button type="button" onclick="selectUserGatewayMode('${type}', 'send_money')" class="ugw-mode-btn ${smActiveCls} ${smHiddenCls}">
                        <span class="ugw-mode-btn-left">
                            <span class="ugw-mode-icon"><i class="bx bx-send"></i></span>
                            <span class="min-w-0">
                                <span class="ugw-mode-title">সেন্ড মানি</span>
                                <span class="ugw-mode-sub">Personal</span>
                            </span>
                        </span>
                        <span class="ugw-mode-check">✓</span>
                    </button>
                    <button type="button" onclick="selectUserGatewayMode('${type}', 'cash_out')" class="ugw-mode-btn ${coActiveCls} ${coHiddenCls}">
                        <span class="ugw-mode-btn-left">
                            <span class="ugw-mode-icon"><i class="bx bx-store-alt"></i></span>
                            <span class="min-w-0">
                                <span class="ugw-mode-title">ক্যাশ আউট</span>
                                <span class="ugw-mode-sub">Agent</span>
                            </span>
                        </span>
                        <span class="ugw-mode-check">✓</span>
                    </button>
                </div>
                <div class="ugw-slots-section">
                    <p class="ugw-section-title" style="margin-bottom:6px;"><i class="bx bx-layer text-sm"></i> সচল নাম্বার নির্বাচন করুন:</p>
                    <div class="${slotGridCls}">${slotsHtml}</div>
                </div>
                ${expiredHtml}
            </div>
        `;
    }

    ugwApplySelectedSlotToDOM(type, poolInfo, selectedSlot);

    if (st.expired) {
        if (numWrap) numWrap.classList.add('hidden');
        if (timerBar) timerBar.classList.add('hidden');
        if (reportBox) reportBox.classList.add('hidden');
    } else {
        if (numWrap) numWrap.classList.remove('hidden');
        if (timerBar) timerBar.classList.remove('hidden');
        if (reportBox) reportBox.classList.remove('hidden');
    }

    ugwTickSingleTimer(type);
    ugwStartTimerLoop();
    ugwSyncSubmitDisabled(type);
    ugwUpdateScrollFabVisibility();
}

function ugwFormatMmSs(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function ugwTickSingleTimer(type) {
    const st = window.ugwState && window.ugwState[type];
    if (!st || !st.hasActive || !st.selectedSlot) return;
    const ids = ugwGetPageElementIds(type);
    const timerBar = document.getElementById(ids.timerBar);
    const timerVal = document.getElementById(ids.timerVal);
    if (!timerBar || !timerVal) return;

    const key = ugwTimerStorageKey(type, st.selectedSlot.gwKey, st.selectedSlot.id);
    const expiresAt = Number(localStorage.getItem(key) || 0);
    if (!expiresAt) return;

    const remMs = expiresAt - Date.now();
    if (remMs <= 0) {
        if (!st.expired) {
            st.expired = true;
            ugwRenderSelector(type, st.method, false);
        }
        return;
    }
    timerVal.innerText = ugwFormatMmSs(remMs);
    timerBar.classList.toggle('warning', remMs <= 120000);
}

function ugwTickAllTimers() {
    const payPage = document.getElementById('payment-details-page');
    if (payPage && payPage.classList.contains('active')) ugwTickSingleTimer('pay');
    const emiPage = document.getElementById('emi-payment-page');
    if (emiPage && emiPage.classList.contains('active')) ugwTickSingleTimer('emi');
    const coPage = document.getElementById('cashout-page'), coStep1 = document.getElementById('verify_step_1_section');
    if (coPage && coPage.classList.contains('active') && coStep1 && !coStep1.classList.contains('hidden')) ugwTickSingleTimer('sav');
}

function ugwStartTimerLoop() {
    if (window._ugwTimerInterval) return;
    window._ugwTimerInterval = setInterval(ugwTickAllTimers, 1000);
}

function selectUserGatewayMode(type, mode) {
    const st = window.ugwState[type];
    if (!st) return;
    st.mode = (mode === 'cash_out') ? 'cash_out' : 'send_money';
    const poolInfo = ugwGetActivePool(st.method);
    const modeSlots = poolInfo.activeSlots.filter(s => s.type === st.mode);
    if (modeSlots.length > 0) {
        st.slotId = modeSlots[0].id;
        st.expired = false;
        ugwRenderSelector(type, st.method, true);
        if (typeof recheckPaymentOcr === 'function') recheckPaymentOcr(type);
    }
}

function selectUserGatewaySlot(type, slotId) {
    const st = window.ugwState[type];
    if (!st) return;
    st.slotId = slotId;
    st.expired = false;
    ugwRenderSelector(type, st.method, true);
    if (typeof recheckPaymentOcr === 'function') recheckPaymentOcr(type);
}

function renewExpiredGatewaySlot(type) {
    const st = window.ugwState[type];
    if (!st || !st.hasActive) return;
    const poolInfo = ugwGetActivePool(st.method);
    const modeSlots = poolInfo.activeSlots.filter(s => s.type === st.mode);
    if (modeSlots.length > 1) {
        const curIdx = modeSlots.findIndex(s => s.id === st.slotId);
        const nextSlot = modeSlots[(curIdx + 1) % modeSlots.length];
        st.slotId = nextSlot.id;
    } else if (modeSlots.length === 1) {
        st.slotId = modeSlots[0].id;
    }
    st.expired = false;
    ugwRenderSelector(type, st.method, true);
    if (typeof recheckPaymentOcr === 'function') recheckPaymentOcr(type);
}

async function reportAndSwitchGatewaySlot(type) {
    const st = window.ugwState[type];
    if (!st || !st.selectedSlot) return;
    const curSlot = st.selectedSlot;
    const poolInfo = ugwGetActivePool(st.method);

    // অ্যাডমিনের কাছে শুধু তথ্য হিসেবে GW_REPORT যাবে (userId/phone ছাড়া, রুলস অনুযায়ী)
    if (window.firebaseDb && window.fbRef && window.fbSet) {
        try {
            const repId = Date.now();
            const repObj = {
                id: repId,
                name: 'Gateway Report',
                trx: 'GW_REPORT',
                status: 'পেন্ডিং',
                type: 'GW_REPORT',
                matchedGateway: poolInfo.proper,
                paymentMethod: poolInfo.proper,
                receiverPhone: curSlot.number,
                receiverType: curSlot.accTypeLabel,
                gatewaySlotId: curSlot.id,
                gatewayLabel: curSlot.label
            };
            window.fbSet(window.fbRef(window.firebaseDb, 'loans/' + repId), repObj).catch(() => {});
        } catch (e) {}
    }

    const sameModeSlots = poolInfo.activeSlots.filter(s => s.type === st.mode);
    const otherMode = st.mode === 'cash_out' ? 'send_money' : 'cash_out';
    const otherModeSlots = poolInfo.activeSlots.filter(s => s.type === otherMode);

    if (sameModeSlots.length > 1) {
        const curIdx = sameModeSlots.findIndex(s => s.id === curSlot.id);
        const nextSlot = sameModeSlots[(curIdx + 1) % sameModeSlots.length];
        st.slotId = nextSlot.id;
        st.expired = false;
        ugwRenderSelector(type, st.method, true);
        if (typeof recheckPaymentOcr === 'function') recheckPaymentOcr(type);
        showPopup(
            'নাম্বার পরিবর্তন হয়েছে!',
            `আপনাকে ${nextSlot.nameBn} (${nextSlot.label}) — ${nextSlot.number} নাম্বারে নিয়ে যাওয়া হয়েছে। নতুন টাইমার চালু হয়েছে।`,
            'success'
        );
        return;
    }

    if (otherModeSlots.length > 0) {
        const nextSlot = otherModeSlots[0];
        st.mode = otherMode;
        st.slotId = nextSlot.id;
        st.expired = false;
        ugwRenderSelector(type, st.method, true);
        if (typeof recheckPaymentOcr === 'function') recheckPaymentOcr(type);
        showPopup(
            'পেমেন্টের ধরন পরিবর্তিত হয়েছে!',
            `একই ধরনে বিকল্প নাম্বার না থাকায় আপনাকে ${nextSlot.actionShort} (${nextSlot.label}) — ${nextSlot.number} নাম্বারে নিয়ে যাওয়া হয়েছে।`,
            'info'
        );
        return;
    }

    showPopup(
        'বিকল্প নাম্বার নেই',
        'এই মাধ্যমে বর্তমানে আর কোনো বিকল্প নাম্বার চালু নেই। অনুগ্রহ করে অন্য মাধ্যম (যেমন: বিকাশ/নগদ/রকেট) ব্যবহার করুন অথবা কাস্টমার সাপোর্টে যোগাযোগ করুন।',
        'info'
    );
}

// ====================================================================
// FLOATING BOTTOM-CENTER ROUND SCROLL BUTTON (48×48px • ↓ / ↑)
// ====================================================================
function ensureUgwScrollFab() {
    let btn = document.getElementById('ugw-scroll-fab');
    if (btn) return btn;
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'ugw-scroll-fab';
    btn.className = 'ugw-scroll-fab hidden';
    btn.setAttribute('aria-label', 'Scroll');
    btn.innerHTML = '<i class="bx bx-down-arrow-alt"></i>';
    btn.addEventListener('click', () => {
        const isAtBottom = (window.scrollY + window.innerHeight) >= (document.documentElement.scrollHeight - 100);
        window.scrollTo({ top: isAtBottom ? 0 : document.documentElement.scrollHeight, behavior: 'smooth' });
    });
    document.body.appendChild(btn);
    window.addEventListener('scroll', ugwUpdateScrollFabVisibility, { passive: true });
    window.addEventListener('resize', ugwUpdateScrollFabVisibility, { passive: true });
    return btn;
}

function isOnActivePaymentPage() {
    const payPage = document.getElementById('payment-details-page');
    if (payPage && payPage.classList.contains('active')) return true;
    const emiPage = document.getElementById('emi-payment-page');
    if (emiPage && emiPage.classList.contains('active')) return true;
    const coPage = document.getElementById('cashout-page'), coStep1 = document.getElementById('verify_step_1_section');
    if (coPage && coPage.classList.contains('active') && coStep1 && !coStep1.classList.contains('hidden')) return true;
    return false;
}

function ugwUpdateScrollFabVisibility() {
    const btn = ensureUgwScrollFab();
    const isPayPage = isOnActivePaymentPage();
    const isScrollable = document.documentElement.scrollHeight > (window.innerHeight + 50);
    const shouldShow = isPayPage && isScrollable;
    btn.classList.toggle('hidden', !shouldShow);
    if (shouldShow) {
        const isAtBottom = (window.scrollY + window.innerHeight) >= (document.documentElement.scrollHeight - 100);
        btn.innerHTML = isAtBottom ? '<i class="bx bx-up-arrow-alt"></i>' : '<i class="bx bx-down-arrow-alt"></i>';
    }
}

window.ugwSetScreenshotThumb = function (type, hasThumb) {
    const phId = type === 'pay' ? 'pay_ss_placeholder' : (type === 'sav' ? 'sav_ss_placeholder' : 'emi_ss_placeholder');
    const phEl = document.getElementById(phId);
    if (phEl) phEl.classList.toggle('hidden', !!hasThumb);
};

// ছোট ফিক্সড বক্সের ভেতরে মিনিয়েচার প্রিভিউর জন্য পুরোনো প্রিভিউ ও রিসেট আপডেট
const _basePopulatePay = populatePaymentDetailsPage;
populatePaymentDetailsPage = function () {
    _basePopulatePay();
    const method = activePaymentMethod || currentLoan.paymentMethod || 'bKash';
    ugwRenderSelector('pay', method, false);
    setTimeout(ugwUpdateScrollFabVisibility, 120);
};

const _baseSelectVerify = selectVerifyMethod;
selectVerifyMethod = function (method) {
    _baseSelectVerify(method);
    ugwRenderSelector('sav', method, false);
    setTimeout(ugwUpdateScrollFabVisibility, 120);
};

const _baseSelectEmi = selectEmiGateway;
selectEmiGateway = function (method) {
    _baseSelectEmi(method);
    ugwRenderSelector('emi', method, false);
    setTimeout(ugwUpdateScrollFabVisibility, 120);
};

const _baseShowCashoutSec = showCashoutSection;
showCashoutSection = function (step, pushToHistory = true) {
    _baseShowCashoutSec(step, pushToHistory);
    setTimeout(ugwUpdateScrollFabVisibility, 100);
};

const _basePrevPaySs = previewPaymentScreenshot;
previewPaymentScreenshot = function (input) {
    _basePrevPaySs(input);
    if (input.files && input.files[0]) window.ugwSetScreenshotThumb('pay', true);
};

const _basePrevSavSs = previewSavingsScreenshot;
previewSavingsScreenshot = function (input) {
    _basePrevSavSs(input);
    if (input.files && input.files[0]) window.ugwSetScreenshotThumb('sav', true);
};

const _basePrevEmiSs = previewEmiScreenshot;
previewEmiScreenshot = function (input) {
    _basePrevEmiSs(input);
    if (input.files && input.files[0]) window.ugwSetScreenshotThumb('emi', true);
};

function syncLoanViewsWithAdmin() {
    const bkashLogo = localStorage.getItem('app_bkash_logo'), nagadLogo = localStorage.getItem('app_nagad_logo'), rocketLogo = localStorage.getItem('app_rocket_logo');
    if (bkashLogo && document.getElementById('img_deposit_bkash')) document.getElementById('img_deposit_bkash').src = bkashLogo;
    if (nagadLogo && document.getElementById('img_deposit_nagad')) document.getElementById('img_deposit_nagad').src = nagadLogo;
    if (rocketLogo && document.getElementById('img_deposit_rocket')) document.getElementById('img_deposit_rocket').src = rocketLogo;

    populateWithdrawBankDropdown();
    renderApplyBanks();

    const applyPage = document.getElementById('apply-page');
    if (applyPage && applyPage.classList.contains('active') && currentLoan && currentLoan.bankName) {
        applyGatewayLoanTheme(currentLoan.bankName);
    }
    const payPage = document.getElementById('payment-details-page');
    if (payPage && payPage.classList.contains('active')) {
        ugwRenderSelector('pay', activePaymentMethod || currentLoan.paymentMethod || 'bKash', false);
    }
    const cashoutPage = document.getElementById('cashout-page'), cashoutStep1 = document.getElementById('verify_step_1_section');
    if (cashoutPage && cashoutPage.classList.contains('active') && cashoutStep1 && !cashoutStep1.classList.contains('hidden')) {
        ugwRenderSelector('sav', currentVerifyData.method || 'bKash', false);
    }
    const emiPage = document.getElementById('emi-payment-page');
    if (emiPage && emiPage.classList.contains('active')) {
        ugwRenderSelector('emi', (window.currentEmiData && window.currentEmiData.method) || 'bKash', false);
    }
    ugwUpdateScrollFabVisibility();
}