// ====================================================================
// MODULE: modules/app-support.js (WhatsApp-Style Real-Time Support v2)
// ====================================================================

(function () {
    const DEFAULT_CHAT_DRIVE_URL = 'https://script.google.com/macros/s/AKfycbwf9o3tJghsczkv-NAsIEzX8nISKdKdSqbK9dSwnIlxOjX_rBamKpjSlq44mg_XU1QPoA/exec';

    let _chatConfig = {
        welcomeMessage: 'আসসালামু আলাইকুম! আমার লোন | সুফল ফিন্যান্স সাপোর্টে স্বাগতম। আপনার কোন বিষয়ে সহায়তা প্রয়োজন নিচে থেকে সিলেক্ট করুন:',
        queueEnabled: true,
        fullApprovedAutoReply: {
            enabled: true,
            message: 'আপনার আবেদন, ব্যাংক ফি ও সঞ্চয়সহ সবকটি ধাপ (৪/৪) সফলভাবে অনুমোদিত হয়েছে। অনুগ্রহ করে ৭ থেকে ১০ কর্মদিবস অপেক্ষা করুন—এই সময়ের মধ্যেই আপনার নির্ধারিত অ্যাকাউন্টে টাকা পৌঁছে যাবে।'
        },
        options: [
            { id: 'opt_1', text: '১. লোন আবেদন ও ব্যাংক ফি সমস্যা', mode: 'normal', autoReplyText: '', closeTopic: false },
            {
                id: 'opt_2',
                text: '২. ব্যাংক ফি ও সঞ্চয় জমা সম্পন্ন, টাকা এখনো পাইনি',
                mode: 'deposit_savings_auto',
                autoReplyText: 'আপনার আবেদন, ব্যাংক ফি এবং সঞ্চয় জমা প্রক্রিয়া সম্পূর্ণ হয়েছে। অনুগ্রহ করে সর্বোচ্চ ৭ থেকে ১০ কর্মদিবস অপেক্ষা করুন—আপনার উত্তোলনের টাকা স্বয়ংক্রিয়ভাবে প্রদত্ত নম্বরে/অ্যাকাউন্টে পৌঁছে যাবে।',
                closeTopic: true
            },
            { id: 'opt_3', text: '৩. কিস্তি (EMI) ও অন্যান্য তথ্য', mode: 'normal', autoReplyText: '', closeTopic: false }
        ],
        keywordRules: [],
        breakMode: { enabled: false, message: '' }
    };

    let _activeChatId = null;
    let _activeChatListenerRef = null;
    let _activeMsgsListenerRef = null;
    let _queueListenerRef = null;
    let _activeMeta = null;
    let _latestMsgs = [];
    let _hasMessages = false;
    let _configListenerAttached = false;
    let _isUploadingImg = false;
    let _lastUserTypingSent = 0;
    let _lastDeliveredMarkedAt = 0;
    let _lastReadMarkedAt = 0;
    let _localReopenTopic = false;
    let _forceHumanTalk = false;
    let _queuePosition = 0;
    let _queueWaitingBefore = 0;
    let _breakAutoSentThisOpen = false;
    let _popListenerAdded = false;

    function esc(str) {
        return String(str || '').replace(/[&<>"']/g, m => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
        }[m]));
    }

    function toBn(val) {
        const map = { '0':'০','1':'১','2':'২','3':'৩','4':'৪','5':'৫','6':'৬','7':'৭','8':'৮','9':'৯' };
        return String(val).replace(/[0-9]/g, d => map[d]);
    }

    function normalizeFollowUpsList(arr) {
        if (!Array.isArray(arr)) return [];
        return arr.map(f => ({
            label: String((f && f.label) || '').trim(),
            reply: String((f && f.reply) || '').trim()
        })).filter(f => f.label);
    }

    function normalizeConfig(val) {
        if (!val || typeof val !== 'object') return;
        if (val.welcomeMessage) _chatConfig.welcomeMessage = val.welcomeMessage;
        _chatConfig.queueEnabled = (val.queueEnabled !== false);
        if (val.fullApprovedAutoReply && typeof val.fullApprovedAutoReply === 'object') {
            _chatConfig.fullApprovedAutoReply = {
                enabled: val.fullApprovedAutoReply.enabled !== false,
                message: val.fullApprovedAutoReply.message || _chatConfig.fullApprovedAutoReply.message
            };
        }
        if (Array.isArray(val.options)) {
            _chatConfig.options = val.options.map((o, idx) => {
                if (typeof o === 'string') return { id: 'opt_' + idx, text: o, mode: 'normal', autoReplyText: '', closeTopic: false, allowHumanTalk: true, followUps: [] };
                return {
                    id: o.id || ('opt_' + idx),
                    text: o.text || '',
                    mode: o.mode || 'normal',
                    autoReplyText: o.autoReplyText || '',
                    closeTopic: !!o.closeTopic,
                    allowHumanTalk: (o.allowHumanTalk !== false),
                    followUps: normalizeFollowUpsList(o.followUps)
                };
            }).filter(o => o.text);
        }
        if (Array.isArray(val.keywordRules)) {
            _chatConfig.keywordRules = val.keywordRules.map(k => ({
                keywords: (k && k.keywords) || '',
                replyText: (k && k.replyText) || '',
                moveToSpam: k ? (k.moveToSpam !== false) : true,
                closeTopic: !!(k && k.closeTopic),
                allowHumanTalk: k ? (k.allowHumanTalk !== false) : true,
                followUps: normalizeFollowUpsList(k && k.followUps)
            }));
        }
        if (val.breakMode && typeof val.breakMode === 'object') {
            _chatConfig.breakMode = { enabled: !!val.breakMode.enabled, message: val.breakMode.message || '' };
        }
    }

    function getChatUserIdentity() {
        try { localStorage.removeItem('support_guest_chat_id'); } catch (e) {}

        const savedUid = (localStorage.getItem('logged_user_id') || '').trim();
        const savedPhone = (localStorage.getItem('logged_user_phone') || '').trim();
        const u = (typeof currentUser === 'object' && currentUser) ? currentUser : {};
        const uid = String(u.userId || savedUid || u.phone || savedPhone || '').trim();
        const phone = String(u.phone || savedPhone || '').trim();
        const name = (u.name && u.name !== 'Guest User') ? String(u.name).trim() : '';

        if (typeof isUserLoggedIn === 'function' && !isUserLoggedIn()) {
            return null;
        }
        if (!uid) {
            return null;
        }

        const safeKey = uid.replace(/[^a-zA-Z0-9_-]/g, '_');
        if (!safeKey) {
            return null;
        }

        return {
            chatId: 'u_' + safeKey,
            userId: uid,
            phone: phone,
            name: name || uid,
            isGuest: false
        };
    }

    function injectSupportStylesAndDOM() {
        if (document.getElementById('fb-support-modal')) return;

        const style = document.createElement('style');
        style.id = 'fb-support-styles';
        style.textContent = `
            #fb-support-modal {
                position: fixed; inset: 0; z-index: 9996;
                background: rgba(0, 0, 0, 0.55); backdrop-filter: blur(4px);
                display: none; align-items: flex-end; justify-content: center;
            }
            #fb-support-modal.open { display: flex; }
            #fb-support-modal.open { display: flex; }
            @media (min-width: 640px) { #fb-support-modal { align-items: center; padding: 16px; } }
            .fbs-sheet {
                width: 100%; max-width: 450px; height: 100dvh; max-height: 100dvh;
                background: #f0f6fa; color: #111827;
                display: flex; flex-direction: column; overflow: hidden;
                box-shadow: 0 25px 50px rgba(0,0,0,0.3);
            }
            @media (min-width: 640px) {
                .fbs-sheet { height: 86vh; max-height: 700px; border-radius: 22px; border: 2px solid #b8c9d4; }
            }
            .fbs-header {
                background: linear-gradient(135deg, #1e6036, #123c69);
                color: #ffffff; padding: 11px 14px;
                display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-shrink: 0;
            }
            .fbs-header-info { display: flex; align-items: center; gap: 10px; min-width: 0; }
            .fbs-h-icon {
                width: 38px; height: 38px; border-radius: 50%;
                background: rgba(255,255,255,0.18); border: 1.5px solid rgba(255,255,255,0.45);
                display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;
            }
            .fbs-h-title { font-size: 14px; font-weight: 800; margin: 0; line-height: 1.25; }
            .fbs-h-sub { font-size: 11px; color: #bbf7d0; font-weight: 700; display: block; }
            .fbs-close-btn {
                width: 34px; height: 34px; border-radius: 50%; border: none;
                background: rgba(255,255,255,0.18); color: #fff; font-size: 22px;
                cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
            }
            .fbs-top-banner {
                padding: 8px 12px; font-size: 11.5px; font-weight: 800;
                display: flex; align-items: center; gap: 7px; flex-shrink: 0; line-height: 1.35;
            }
            .fbs-queue-banner {
                background: #fef3c7; border-bottom: 1px solid #fcd34d; color: #92400e;
            }
            .fbs-break-banner {
                background: #ffedd5; border-bottom: 1px solid #fdba74; color: #9a3412;
            }
            .fbs-messages {
                flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 9px;
            }
            .fbs-welcome-card {
                background: #ffffff; border: 1.5px solid #a7d7bc; border-radius: 16px;
                padding: 13px; box-shadow: 0 3px 10px rgba(30,96,54,0.08);
            }
            .fbs-welcome-txt { font-size: 13px; font-weight: 700; color: #1f2937; line-height: 1.55; margin: 0 0 10px; }
            .fbs-options-wrap { display: flex; flex-direction: column; gap: 8px; }
            .fbs-opt-btn {
                width: 100%; text-align: left; background: #eef7f2;
                border: 1.5px solid #1e6036; color: #1e6036; border-radius: 13px; padding: 11px 13px;
                font-size: 12.5px; font-weight: 800; cursor: pointer;
                display: flex; align-items: center; justify-content: space-between; gap: 8px;
                line-height: 1.4;
            }
            .fbs-opt-btn:hover, .fbs-opt-btn:active { background: #dcfce7; }
            .fbs-msg-row { display: flex; flex-direction: column; max-width: 84%; }
            .fbs-msg-row.user { align-self: flex-end; align-items: flex-end; }
            .fbs-msg-row.admin { align-self: flex-start; align-items: flex-start; }
            .fbs-bubble {
                padding: 9px 12px; border-radius: 16px; font-size: 13px; font-weight: 600;
                line-height: 1.5; word-break: break-word; white-space: pre-wrap;
                box-shadow: 0 2px 6px rgba(0,0,0,0.06);
            }
            .fbs-msg-row.user .fbs-bubble {
                background: linear-gradient(135deg, #1e6036, #164b29);
                color: #ffffff; border-bottom-right-radius: 4px;
            }
            .fbs-msg-row.admin .fbs-bubble {
                background: #ffffff; color: #111827; border: 1px solid #cbd5e1; border-bottom-left-radius: 4px;
            }
            .fbs-msg-img {
                max-width: 210px; max-height: 240px; border-radius: 10px;
                margin-top: 6px; display: block; cursor: pointer; border: 1px solid rgba(0,0,0,0.12); object-fit: cover;
            }
            .fbs-msg-meta {
                display: flex; align-items: center; gap: 4px; font-size: 10px; color: #64748b; font-weight: 700; margin-top: 3px; padding: 0 4px;
            }
            .fbs-tick-sent { color: #64748b; font-size: 14px; }
            .fbs-tick-deliv { color: #475569; font-size: 15px; }
            .fbs-tick-read { color: #0284c7; font-size: 15px; }

            /* Typing Indicator */
            .fbs-typing-row {
                padding: 0 12px 6px; flex-shrink: 0;
            }
            .fbs-typing-pill {
                display: inline-flex; align-items: center; gap: 6px;
                background: #ffffff; border: 1px solid #cbd5e1; border-radius: 14px;
                padding: 6px 12px; font-size: 11px; font-weight: 800; color: #1e6036;
            }
            .fbs-dots { display: inline-flex; gap: 3px; }
            .fbs-dots span {
                width: 6px; height: 6px; border-radius: 50%; background: #1e6036;
                animation: fbsDot 1.1s infinite ease-in-out;
            }
            .fbs-dots span:nth-child(2) { animation-delay: 0.15s; }
            .fbs-dots span:nth-child(3) { animation-delay: 0.3s; }
            @keyframes fbsDot { 0%, 80%, 100% { transform: translateY(0); opacity: 0.35; } 40% { transform: translateY(-4px); opacity: 1; } }

            /* Large Horizontal Scrollable Suggestion Cards */
            .fbs-suggest-bar {
                background: #e9f4f9; border-top: 1px solid #cbd5e1;
                padding: 8px 10px; flex-shrink: 0;
            }
            .fbs-suggest-lbl { font-size: 10.5px; font-weight: 800; color: #123c69; margin: 0 0 6px 2px; display: flex; justify-content: space-between; }
            .fbs-suggest-scroll {
                display: flex; gap: 8px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 2px;
            }
            .fbs-suggest-scroll::-webkit-scrollbar { display: none; }
            .fbs-suggest-card {
                flex-shrink: 0; scroll-snap-align: start;
                min-width: 195px; max-width: 235px;
                background: #ffffff; border: 1.5px solid #1e6036; color: #1e6036;
                border-radius: 13px; padding: 9px 11px;
                font-size: 12px; font-weight: 800; line-height: 1.35; text-align: left;
                cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 7px;
                box-shadow: 0 2px 6px rgba(30,96,54,0.08);
            }
            .fbs-suggest-card:active { transform: scale(0.97); background: #eef7f2; }

            /* Input & Blocked / Closed States */
            .fbs-input-bar {
                background: #ffffff; border-top: 1px solid #cbd5e1;
                padding: 8px 10px; padding-bottom: max(10px, env(safe-area-inset-bottom));
                display: flex; align-items: flex-end; gap: 7px; flex-shrink: 0;
            }
            .fbs-attach-btn {
                width: 40px; height: 40px; border-radius: 12px;
                background: #eef7f2; border: 1.5px solid #a7d7bc; color: #1e6036;
                display: flex; align-items: center; justify-content: center; font-size: 20px; cursor: pointer; flex-shrink: 0;
            }
            .fbs-textarea {
                flex: 1; background: #f0f4f7; border: 1.5px solid #94a3b8;
                border-radius: 12px; padding: 9px 11px; font-size: 13.5px; font-weight: 700;
                color: #111827; outline: none; resize: none; min-height: 40px; max-height: 110px;
            }
            .fbs-textarea:focus { background: #ffffff; border-color: #1e6036; }
            .fbs-send-btn {
                height: 40px; padding: 0 13px; border-radius: 12px; border: none;
                background: #1e6036; color: #ffffff; font-size: 12.5px; font-weight: 800;
                cursor: pointer; flex-shrink: 0; display: flex; align-items: center; gap: 4px;
            }
            .fbs-state-footer {
                background: #ffffff; border-top: 1px solid #cbd5e1;
                padding: 12px 14px; padding-bottom: max(14px, env(safe-area-inset-bottom));
                text-align: center; flex-shrink: 0;
            }
            .fbs-reopen-btn {
                width: 100%; border: none; border-radius: 12px; padding: 11px;
                background: linear-gradient(135deg, #1e6036, #123c69); color: #fff;
                font-size: 12.5px; font-weight: 800; cursor: pointer;
            }
            .fbs-rating-card {
                background: #fffbeb; border: 1.5px solid #fcd34d; border-radius: 14px;
                padding: 11px; text-align: center; margin-top: 4px;
            }
            .fbs-stars { display: flex; justify-content: center; gap: 8px; margin-top: 6px; }
            .fbs-star-btn {
                background: #ffffff; border: 1px solid #f59e0b; color: #f59e0b;
                width: 36px; height: 36px; border-radius: 10px; font-size: 20px; cursor: pointer;
                display: flex; align-items: center; justify-content: center;
            }
            #fbs-zoom-modal {
                position: fixed; inset: 0; z-index: 99998; background: rgba(0,0,0,0.85);
                display: none; align-items: center; justify-content: center; padding: 16px;
            }
            #fbs-zoom-modal.open { display: flex; }
            .fbs-closed-note { margin: 0 0 8px; font-size: 11.5px; font-weight: 800; color: #475569; line-height: 1.45; }
            #fb-support-modal .hidden,
            #fb-support-modal .fbs-top-banner.hidden,
            #fb-support-modal .fbs-input-bar.hidden,
            #fb-support-modal .fbs-state-footer.hidden,
            #fb-support-modal .fbs-suggest-bar.hidden,
            #fb-support-modal .fbs-typing-row.hidden { display: none !important; }

            /* Dark mode */
            body.dark-mode .fbs-sheet { background: #0b1120; color: #f1f5f9; border-color: #334155; }
            body.dark-mode .fbs-messages { background: #0b1120; }
            body.dark-mode .fbs-welcome-card { background: #161e2e; border-color: #334155; }
            body.dark-mode .fbs-welcome-txt { color: #e2e8f0; }
            body.dark-mode .fbs-opt-btn, body.dark-mode .fbs-suggest-card { background: #132a23; border-color: #34d399; color: #6ee7b7; }
            body.dark-mode .fbs-msg-row.admin .fbs-bubble { background: #1e293b; color: #f1f5f9; border-color: #334155; }
            body.dark-mode .fbs-msg-meta { color: #94a3b8; }
            body.dark-mode .fbs-queue-banner { background: #451a03; border-color: #92400e; color: #fde68a; }
            body.dark-mode .fbs-break-banner { background: #431407; border-color: #9a3412; color: #fed7aa; }
            body.dark-mode .fbs-rating-card { background: #2b2112; border-color: #b45309; color: #fde68a; }
            body.dark-mode .fbs-rating-card > div:first-child { color: #fde68a !important; }
            body.dark-mode .fbs-star-btn { background: #1e293b; border-color: #f59e0b; color: #fbbf24; }
            body.dark-mode .fbs-suggest-bar { background: #111827; border-color: #1e293b; }
            body.dark-mode .fbs-suggest-lbl { color: #93c5fd; }
            body.dark-mode .fbs-input-bar, body.dark-mode .fbs-state-footer { background: #111827; border-color: #1e293b; }
            body.dark-mode .fbs-closed-note { color: #cbd5e1; }
            body.dark-mode .fbs-attach-btn { background: #1e293b; border-color: #34d399; color: #34d399; }
            body.dark-mode .fbs-textarea { background: #0f172a; border-color: #475569; color: #f8fafc; }
            body.dark-mode .fbs-send-btn { background: #16a34a; color: #ffffff; }
            body.dark-mode .fbs-typing-pill { background: #1e293b; border-color: #334155; color: #6ee7b7; }
            .fbs-followup-card {
                background: #ffffff; border: 1.5px solid #a7d7bc; border-radius: 15px;
                padding: 11px; margin-top: 4px; display: flex; flex-direction: column; gap: 7px;
                box-shadow: 0 3px 10px rgba(30,96,54,0.08);
            }
            .fbs-followup-title { font-size: 11.5px; font-weight: 800; color: #123c69; margin: 0 0 2px; }
            .fbs-human-btn {
                width: 100%; border: none; border-radius: 12px; padding: 10px 12px;
                background: linear-gradient(135deg, #123c69, #1e6036); color: #ffffff;
                font-size: 12px; font-weight: 800; cursor: pointer;
                display: flex; align-items: center; justify-content: center; gap: 6px;
            }
            .fbs-unavail-card {
                background: #fef2f2; border: 1.5px solid #fca5a5; border-radius: 14px;
                padding: 12px; text-align: center; color: #b91c1c; font-size: 12px; font-weight: 800; margin-top: 6px;
            }
            body.dark-mode .fbs-followup-card { background: #161e2e; border-color: #334155; }
            body.dark-mode .fbs-followup-title { color: #93c5fd; }
            body.dark-mode .fbs-unavail-card { background: #2c161b; border-color: #7f1d1d; color: #fca5a5; }
        `;
        document.head.appendChild(style);

        const wrap = document.createElement('div');
        wrap.innerHTML = `
            <div id="fb-support-modal">
                <div class="fbs-sheet">
                    <div class="fbs-header">
                        <div class="fbs-header-info">
                            <div class="fbs-h-icon"><i class="bx bx-support"></i></div>
                            <div>
                                <h3 class="fbs-h-title">আমার লোন — কাস্টমার সাপোর্ট</h3>
                                <span id="fbs-header-sub" class="fbs-h-sub">সরাসরি সাপোর্ট ইনবক্স • ২৪/৭ সক্রিয়</span>
                            </div>
                        </div>
                        <button type="button" onclick="window._closeFirebaseSupportChat(false)" class="fbs-close-btn" title="বন্ধ করুন"><i class="bx bx-x"></i></button>
                    </div>
                    <div id="fbs-queue-banner" class="fbs-top-banner fbs-queue-banner hidden"></div>
                    <div id="fbs-break-banner" class="fbs-top-banner fbs-break-banner hidden"></div>
                    <div id="fbs-messages-list" class="fbs-messages"></div>
                    <div id="fbs-typing-row" class="fbs-typing-row hidden">
                        <div class="fbs-typing-pill">
                            <span>প্রতিনিধি উত্তর লিখছেন</span>
                            <div class="fbs-dots"><span></span><span></span><span></span></div>
                        </div>
                    </div>
                    <div id="fbs-suggest-bar" class="fbs-suggest-bar hidden">
                        <div class="fbs-suggest-lbl">
                            <span>আপনার সমস্যাটি এখান থেকে বাছাই করুন:</span>
                            <span style="opacity:0.75;">বামে/ডানে সরান →</span>
                        </div>
                        <div id="fbs-suggest-scroll" class="fbs-suggest-scroll"></div>
                    </div>
                    <div id="fbs-input-bar" class="fbs-input-bar">
                        <label class="fbs-attach-btn" title="স্ক্রিনশট / ছবি পাঠান">
                            <i class="bx bx-image-add"></i>
                            <input type="file" id="fbs-img-input" accept="image/*" class="hidden">
                        </label>
                        <textarea id="fbs-msg-input" class="fbs-textarea" rows="1" placeholder="আপনার মেসেজ লিখুন..."></textarea>
                        <button type="button" id="fbs-send-btn" class="fbs-send-btn"><i class="bx bx-send"></i> পাঠান</button>
                    </div>
                    <div id="fbs-blocked-footer" class="fbs-state-footer hidden">
                        <p style="margin:0;font-size:12.5px;font-weight:800;color:#ef4444;">⚠️ দুঃখিত, কাস্টমার সাপোর্ট এই মুহূর্তে Unavailable (অনুপলব্ধ) রয়েছে।</p>
                    </div>
                    <div id="fbs-closed-footer" class="fbs-state-footer hidden">
                        <p id="fbs-closed-note" class="fbs-closed-note">এই বিষয়ের উত্তর দেওয়া হয়েছে। অন্য কোনো প্রশ্ন থাকলে নিচে চাপ দিন:</p>
                        <button type="button" id="fbs-reopen-btn" class="fbs-reopen-btn">অন্য বিষয়ে কথা বলুন</button>
                    </div>
                </div>
            </div>
            <div id="fbs-zoom-modal" onclick="this.classList.remove('open')">
            <div id="fbs-zoom-modal" onclick="this.classList.remove('open')">
                <img id="fbs-zoom-img" src="" style="max-width:96%;max-height:86vh;border-radius:12px;" alt="Preview">
            </div>
        `;
        document.body.appendChild(wrap);

        document.getElementById('fbs-send-btn').addEventListener('click', () => {
            const inp = document.getElementById('fbs-msg-input');
            const txt = (inp.value || '').trim();
            if (!txt) return;
            inp.value = '';
            handleUserFreeTextSubmit(txt);
        });

        const msgInp = document.getElementById('fbs-msg-input');
        msgInp.addEventListener('input', notifyUserTyping);
        msgInp.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey && window.innerWidth >= 640) {
                e.preventDefault();
                document.getElementById('fbs-send-btn').click();
            }
        });

        document.getElementById('fbs-img-input').addEventListener('change', (e) => {
            handleUserImageUpload(e.target);
        });

        document.getElementById('fbs-reopen-btn').addEventListener('click', () => {
            _localReopenTopic = true;
            _forceHumanTalk = true;
            updateFooterAndBanners();
            setTimeout(() => { document.getElementById('fbs-msg-input')?.focus(); }, 60);
        });

        setInterval(updateAdminTypingUI, 2000);
    }

    function notifyUserTyping() {
        if (!_activeChatId || !_activeMeta || !_activeMeta.userId || !_activeMeta.lastTime || _activeMeta.blocked) return;
        const now = Date.now();
        if (now - _lastUserTypingSent < 2200) return;
        _lastUserTypingSent = now;
        window.firebaseDb.ref('chats/' + _activeChatId + '/meta').update({
            userTypingAt: firebase.database.ServerValue.TIMESTAMP
        }).catch(() => {});
    }

    function updateAdminTypingUI() {
        const row = document.getElementById('fbs-typing-row');
        if (!row) return;
        const isAdmTyping = _activeMeta && (Date.now() - (Number(_activeMeta.adminTypingAt) || 0)) < 4500;
        row.classList.toggle('hidden', !isAdmTyping);
    }


    function fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = e => { const res = e.target.result || ''; resolve(res.includes(',') ? res.split(',')[1] : res); };
            r.onerror = () => reject(new Error('ফাইল পড়তে সমস্যা'));
            r.readAsDataURL(file);
        });
    }

    async function handleUserImageUpload(input) {
        if (!input.files || !input.files[0] || _isUploadingImg || (_activeMeta && _activeMeta.blocked)) return;
        const identity = getChatUserIdentity();
        if (!identity) {
            input.value = '';
            redirectUnauthenticatedSupportUser();
            return;
        }
        const file = input.files[0]; input.value = '';
        if (file.size > 5 * 1024 * 1024) {
            if (typeof showPopup === 'function') showPopup('ফাইল বড়!', 'সর্বোচ্চ ৫ MB সাইজের ছবি পাঠাতে পারবেন।', 'error');
            return;
        }
        _isUploadingImg = true;
        if (typeof toggleLoadingSpinner === 'function') toggleLoadingSpinner(true);

        try {
            const customDrive = localStorage.getItem('app_drive_api_url');
            const apiUrl = (customDrive && customDrive.trim().startsWith('https://script.google.com/')) ? customDrive.trim() : DEFAULT_CHAT_DRIVE_URL;
            const b64 = await fileToBase64(file);
            const res = await fetch(apiUrl, {
                method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    imageBase64: b64, mimeType: file.type || 'image/jpeg', category: 'chat',
                    userId: identity.userId, accountPhone: identity.phone, userName: identity.name
                })
            });
            const json = JSON.parse(await res.text());
            if (json && json.success && json.url) await sendUserChatMessage('', json.url);
            else if (typeof showPopup === 'function') showPopup('আপলোড ব্যর্থ', (json && json.error) ? json.error : 'ছবি পাঠানো যায়নি।', 'error');
        } catch (err) {
            if (typeof showPopup === 'function') showPopup('ত্রুটি', 'ছবি পাঠাতে সমস্যা হয়েছে, আবার চেষ্টা করুন।', 'error');
        } finally {
            _isUploadingImg = false;
            if (typeof toggleLoadingSpinner === 'function') toggleLoadingSpinner(false);
        }
    }

    window._openFirebaseSupportChat = function (prefillMsg = '') {
        const identity = getChatUserIdentity();
        if (!identity) {
            if (typeof setPendingSupportIntent === 'function') {
                setPendingSupportIntent(typeof getPendingSupportToken === 'function' ? getPendingSupportToken() : '');
            }
            if (typeof navigate === 'function') navigate('register-page');
            if (typeof showPopup === 'function') {
                showPopup('একাউন্ট প্রয়োজন', 'সাপোর্ট টিমের সাথে কথা বলতে অনুগ্রহ করে আগে একাউন্ট তৈরি করুন বা লগইন করুন।', 'info');
            }
            return;
        }

        injectSupportStylesAndDOM();
        ensureSupportConfigListener();

        if (!_popListenerAdded) {
            _popListenerAdded = true;
            window.addEventListener('popstate', () => {
                const m = document.getElementById('fb-support-modal');
                if (m && m.classList.contains('open')) {
                    window._closeFirebaseSupportChat(true);
                }
            });
        }

        const modal = document.getElementById('fb-support-modal');
        modal.classList.add('open');
        _localReopenTopic = false;
        _forceHumanTalk = false;
        _breakAutoSentThisOpen = false;

        if (!(history.state && history.state.supportChatOpen)) {
            const curPage = localStorage.getItem('active_app_page') || 'home-page';
            history.pushState({ pageId: curPage, supportChatOpen: true }, '', '#' + curPage);
        }

        ensureQueueListener(identity.chatId);

        if (_activeChatId !== identity.chatId || !_activeChatListenerRef) {
            if (_activeChatListenerRef) _activeChatListenerRef.off('value');
            if (_activeMsgsListenerRef) _activeMsgsListenerRef.off('value');
            _activeChatId = identity.chatId;
            _activeMeta = null;
            _latestMsgs = [];
            _hasMessages = false;
            _lastDeliveredMarkedAt = 0;
            _lastReadMarkedAt = 0;
            renderMessages([]);

            _activeChatListenerRef = window.firebaseDb.ref('chats/' + _activeChatId + '/meta');
            _activeMsgsListenerRef = window.firebaseDb.ref('chats/' + _activeChatId + '/messages').orderByChild('timestamp').limitToLast(50);

            _activeChatListenerRef.on('value', snap => {
                _activeMeta = snap.val() || null;
                renderMessages(_latestMsgs);
                updateFooterAndBanners();

                if (_activeMeta && _activeMeta.userId && _activeMeta.lastTime && !_activeMeta.blocked) {
                    const lastT = Number(_activeMeta.lastTime) || 0;
                    const isOpen = modal.classList.contains('open');
                    if (isOpen && ((Number(_activeMeta.unreadByUser) || 0) > 0 || (_activeMeta.lastSender === 'admin' && lastT > _lastReadMarkedAt))) {
                        _lastReadMarkedAt = lastT;
                        _lastDeliveredMarkedAt = lastT;
                        const upd = {};
                        upd['chats/' + _activeChatId + '/meta/unreadByUser'] = 0;
                        upd['chats/' + _activeChatId + '/meta/adminLastDeliveredAt'] = firebase.database.ServerValue.TIMESTAMP;
                        upd['chats/' + _activeChatId + '/meta/adminLastReadAt'] = firebase.database.ServerValue.TIMESTAMP;
                        upd['support_threads/' + _activeChatId + '/userId'] = _activeMeta.userId;
                        upd['support_threads/' + _activeChatId + '/lastTime'] = _activeMeta.lastTime;
                        upd['support_threads/' + _activeChatId + '/unreadByUser'] = 0;
                        upd['support_threads/' + _activeChatId + '/adminLastDeliveredAt'] = firebase.database.ServerValue.TIMESTAMP;
                        upd['support_threads/' + _activeChatId + '/adminLastReadAt'] = firebase.database.ServerValue.TIMESTAMP;
                        window.firebaseDb.ref().update(upd).catch(() => {});
                    } else if (!isOpen && _activeMeta.lastSender === 'admin' && lastT > _lastDeliveredMarkedAt) {
                        _lastDeliveredMarkedAt = lastT;
                        const upd = {};
                        upd['chats/' + _activeChatId + '/meta/adminLastDeliveredAt'] = firebase.database.ServerValue.TIMESTAMP;
                        upd['support_threads/' + _activeChatId + '/userId'] = _activeMeta.userId;
                        upd['support_threads/' + _activeChatId + '/lastTime'] = _activeMeta.lastTime;
                        upd['support_threads/' + _activeChatId + '/adminLastDeliveredAt'] = firebase.database.ServerValue.TIMESTAMP;
                        window.firebaseDb.ref().update(upd).catch(() => {});
                    }
                }
            });

            _activeMsgsListenerRef.on('value', snap => {
                const msgsObj = snap.val() || {};
                const msgs = Object.values(msgsObj).sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));
                renderMessages(msgs);
            });
        } else {
            updateFooterAndBanners();
            if (_activeMeta && _activeMeta.userId && _activeMeta.lastTime && !_activeMeta.blocked && (Number(_activeMeta.unreadByUser) || 0) > 0) {
                const upd = {};
                upd['chats/' + _activeChatId + '/meta/unreadByUser'] = 0;
                upd['chats/' + _activeChatId + '/meta/adminLastDeliveredAt'] = firebase.database.ServerValue.TIMESTAMP;
                upd['chats/' + _activeChatId + '/meta/adminLastReadAt'] = firebase.database.ServerValue.TIMESTAMP;
                upd['support_threads/' + _activeChatId + '/userId'] = _activeMeta.userId;
                upd['support_threads/' + _activeChatId + '/lastTime'] = _activeMeta.lastTime;
                upd['support_threads/' + _activeChatId + '/unreadByUser'] = 0;
                upd['support_threads/' + _activeChatId + '/adminLastDeliveredAt'] = firebase.database.ServerValue.TIMESTAMP;
                upd['support_threads/' + _activeChatId + '/adminLastReadAt'] = firebase.database.ServerValue.TIMESTAMP;
                window.firebaseDb.ref().update(upd).catch(() => {});
            }
        }

        if (prefillMsg && String(prefillMsg).trim()) {
            const inp = document.getElementById('fbs-msg-input');
            if (inp) { inp.value = String(prefillMsg).trim(); inp.focus(); }
        }
    };

    window._closeFirebaseSupportChat = function (fromPopstate = false) {
        if (!fromPopstate && history.state && history.state.supportChatOpen) {
            history.back();
            return;
        }
        const modal = document.getElementById('fb-support-modal');
        if (modal) modal.classList.remove('open');
    };
})();