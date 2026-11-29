// ====================================================================
// MODULE: modules/app-support.js (Firebase Real-Time Support Chat)
// ====================================================================

(function () {
    const DEFAULT_CHAT_DRIVE_URL = 'https://script.google.com/macros/s/AKfycbwf9o3tJghsczkv-NAsIEzX8nISKdKdSqbK9dSwnIlxOjX_rBamKpjSlq44mg_XU1QPoA/exec';

    let _chatConfig = {
        welcomeMessage: 'আসসালামু আলাইকুম! আমার লোন | সুফল ফিন্যান্স সাপোর্টে স্বাগতম। আপনার কোন বিষয়ে সহায়তা প্রয়োজন নিচে থেকে সিলেক্ট করুন:',
        options: [
            '১. লোন আবেদন ও ব্যাংক ফি সমস্যা',
            '২. টাকা উত্তোলন ও সঞ্চয় জমা সমস্যা',
            '৩. কিস্তি (EMI) ও অন্যান্য তথ্য'
        ]
    };
    let _activeChatId = null;
    let _activeChatListenerRef = null;
    let _activeMeta = null;
    let _hasMessages = false;
    let _configListenerAttached = false;
    let _isUploadingImg = false;

    function esc(str) {
        return String(str || '').replace(/[&<>"']/g, m => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
        }[m]));
    }

    function getChatUserIdentity() {
        const savedUid = localStorage.getItem('logged_user_id') || '';
        const savedPhone = localStorage.getItem('logged_user_phone') || '';
        const u = (typeof currentUser === 'object' && currentUser) ? currentUser : {};
        const uid = (u.userId || savedUid || u.phone || savedPhone || '').trim();
        const phone = (u.phone || savedPhone || '').trim();
        const name = (u.name && u.name !== 'Guest User') ? u.name : '';

        if (uid) {
            const safeKey = uid.replace(/[^a-zA-Z0-9_-]/g, '_');
            return {
                chatId: 'u_' + safeKey,
                userId: uid,
                phone: phone,
                name: name || uid,
                isGuest: false
            };
        }

        let guestId = localStorage.getItem('support_guest_chat_id');
        if (!guestId) {
            guestId = 'guest_' + Date.now() + '_' + Math.floor(1000 + Math.random() * 9000);
            localStorage.setItem('support_guest_chat_id', guestId);
        }
        return {
            chatId: guestId,
            userId: guestId,
            phone: '',
            name: 'ভিজিটর (' + guestId.slice(-4) + ')',
            isGuest: true
        };
    }

    function injectSupportStylesAndDOM() {
        if (document.getElementById('fb-support-modal')) return;

        const style = document.createElement('style');
        style.id = 'fb-support-styles';
        style.textContent = `
            #fb-support-modal {
                position: fixed; inset: 0; z-index: 99997;
                background: rgba(0, 0, 0, 0.55); backdrop-filter: blur(4px);
                display: none; align-items: flex-end; justify-content: center;
            }
            #fb-support-modal.open { display: flex; }
            @media (min-width: 640px) {
                #fb-support-modal { align-items: center; padding: 16px; }
            }
            .fbs-sheet {
                width: 100%; max-width: 440px;
                height: 100dvh; max-height: 100dvh;
                background: #f0f6fa; color: #111827;
                display: flex; flex-direction: column; overflow: hidden;
                box-shadow: 0 25px 50px rgba(0,0,0,0.3);
            }
            @media (min-width: 640px) {
                .fbs-sheet { height: 84vh; max-height: 680px; border-radius: 22px; border: 2px solid #b8c9d4; }
            }
            .fbs-header {
                background: linear-gradient(135deg, #1e6036, #123c69);
                color: #ffffff; padding: 12px 14px;
                display: flex; align-items: center; justify-content: space-between; gap: 10px;
                flex-shrink: 0;
            }
            .fbs-header-info { display: flex; align-items: center; gap: 10px; min-width: 0; }
            .fbs-h-icon {
                width: 38px; height: 38px; border-radius: 50%;
                background: rgba(255,255,255,0.18); border: 1.5px solid rgba(255,255,255,0.45);
                display: flex; align-items: center; justify-content: center;
                font-size: 20px; flex-shrink: 0;
            }
            .fbs-h-title { font-size: 14px; font-weight: 800; margin: 0; line-height: 1.25; }
            .fbs-h-sub { font-size: 11px; color: #bbf7d0; font-weight: 700; display: block; }
            .fbs-close-btn {
                width: 34px; height: 34px; border-radius: 50%; border: none;
                background: rgba(255,255,255,0.18); color: #fff;
                font-size: 22px; cursor: pointer; display: flex; align-items: center; justify-content: center;
                flex-shrink: 0;
            }
            .fbs-messages {
                flex: 1; overflow-y: auto; padding: 14px;
                display: flex; flex-direction: column; gap: 10px;
            }
            .fbs-welcome-card {
                background: #ffffff; border: 1.5px solid #a7d7bc;
                border-radius: 16px; padding: 12px 13px;
                box-shadow: 0 3px 10px rgba(30,96,54,0.08);
            }
            .fbs-welcome-txt { font-size: 12.5px; font-weight: 700; color: #1f2937; line-height: 1.55; margin: 0 0 10px; }
            .fbs-options-wrap { display: flex; flex-direction: column; gap: 7px; }
            .fbs-opt-btn {
                width: 100%; text-align: left;
                background: #eef7f2;
                border: 1.5px solid #1e6036; color: #1e6036;
                border-radius: 12px; padding: 9px 12px;
                font-size: 12px; font-weight: 800; cursor: pointer;
                display: flex; align-items: center; justify-content: space-between; gap: 8px;
                transition: transform 0.12s ease, background 0.15s ease;
            }
            .fbs-opt-btn:hover { background: #dcfce7; }
            .fbs-opt-btn:active { transform: scale(0.98); background: #dcfce7; }
            .fbs-msg-row { display: flex; flex-direction: column; max-width: 82%; }
            .fbs-msg-row.user { align-self: flex-end; align-items: flex-end; }
            .fbs-msg-row.admin { align-self: flex-start; align-items: flex-start; }
            .fbs-bubble {
                padding: 9px 12px; border-radius: 16px;
                font-size: 13px; font-weight: 600; line-height: 1.5;
                word-break: break-word; white-space: pre-wrap;
                box-shadow: 0 2px 6px rgba(0,0,0,0.06);
            }
            .fbs-msg-row.user .fbs-bubble {
                background: linear-gradient(135deg, #1e6036, #164b29);
                color: #ffffff; border-bottom-right-radius: 4px;
            }
            .fbs-msg-row.admin .fbs-bubble {
                background: #ffffff; color: #111827;
                border: 1px solid #cbd5e1; border-bottom-left-radius: 4px;
            }
            .fbs-msg-img {
                max-width: 210px; max-height: 240px; border-radius: 10px;
                margin-top: 6px; display: block; cursor: pointer;
                border: 1px solid rgba(0,0,0,0.12); object-fit: cover;
            }
            .fbs-msg-time { font-size: 10px; color: #64748b; font-weight: 700; margin-top: 3px; padding: 0 4px; }
            .fbs-quick-strip {
                background: #e9f4f9; border-top: 1px solid #cbd5e1;
                padding: 6px 10px; display: flex; gap: 6px; overflow-x: auto; flex-shrink: 0;
            }
            .fbs-quick-pill {
                white-space: nowrap; flex-shrink: 0;
                background: #ffffff; border: 1px solid #1e6036; color: #1e6036;
                border-radius: 99px; padding: 4px 10px; font-size: 11px; font-weight: 800; cursor: pointer;
            }
            .fbs-input-bar {
                background: #ffffff; border-top: 1px solid #cbd5e1;
                padding: 8px 10px; padding-bottom: max(10px, env(safe-area-inset-bottom));
                display: flex; align-items: flex-end; gap: 7px; flex-shrink: 0;
            }
            .fbs-attach-btn {
                width: 40px; height: 40px; border-radius: 12px;
                background: #eef7f2; border: 1.5px solid #a7d7bc; color: #1e6036;
                display: flex; align-items: center; justify-content: center;
                font-size: 20px; cursor: pointer; flex-shrink: 0;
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
            #fbs-zoom-modal {
                position: fixed; inset: 0; z-index: 99999; background: rgba(0,0,0,0.85);
                display: none; align-items: center; justify-content: center; padding: 16px;
            }
            #fbs-zoom-modal.open { display: flex; }

            /* Dark mode support */
            body.dark-mode .fbs-sheet { background: #0b1120; color: #f1f5f9; border-color: #334155; }
            body.dark-mode .fbs-welcome-card { background: #161e2e; border-color: #334155; }
            body.dark-mode .fbs-welcome-txt { color: #e2e8f0; }
            body.dark-mode .fbs-opt-btn { background: #132a23; border-color: #34d399; color: #6ee7b7; }
            body.dark-mode .fbs-msg-row.admin .fbs-bubble { background: #1e293b; color: #f1f5f9; border-color: #334155; }
            body.dark-mode .fbs-quick-strip { background: #111827; border-color: #1e293b; }
            body.dark-mode .fbs-quick-pill { background: #1e293b; border-color: #34d399; color: #6ee7b7; }
            body.dark-mode .fbs-input-bar { background: #111827; border-color: #1e293b; }
            body.dark-mode .fbs-attach-btn { background: #1e293b; border-color: #34d399; color: #34d399; }
            body.dark-mode .fbs-textarea { background: #0f172a; border-color: #475569; color: #f8fafc; }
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
                                <span class="fbs-h-sub">সরাসরি সাপোর্ট ইনবক্স • ২৪/৭ সক্রিয়</span>
                            </div>
                        </div>
                        <button type="button" onclick="window._closeFirebaseSupportChat()" class="fbs-close-btn" title="বন্ধ করুন"><i class="bx bx-x"></i></button>
                    </div>
                    <div id="fbs-messages-list" class="fbs-messages"></div>
                    <div id="fbs-quick-strip" class="fbs-quick-strip hidden"></div>
                    <div class="fbs-input-bar">
                        <label class="fbs-attach-btn" title="স্ক্রিনশট / ছবি পাঠান">
                            <i class="bx bx-image-add"></i>
                            <input type="file" id="fbs-img-input" accept="image/*" class="hidden">
                        </label>
                        <textarea id="fbs-msg-input" class="fbs-textarea" rows="1" placeholder="আপনার মেসেজ লিখুন..."></textarea>
                        <button type="button" id="fbs-send-btn" class="fbs-send-btn"><i class="bx bx-send"></i> পাঠান</button>
                    </div>
                </div>
            </div>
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
            sendUserChatMessage(txt, '');
        });

        document.getElementById('fbs-msg-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey && window.innerWidth >= 640) {
                e.preventDefault();
                document.getElementById('fbs-send-btn').click();
            }
        });

        document.getElementById('fbs-img-input').addEventListener('change', (e) => {
            handleUserImageUpload(e.target);
        });
    }

    function ensureSupportConfigListener() {
        if (_configListenerAttached || !window.firebaseDb) return;
        _configListenerAttached = true;
        window.firebaseDb.ref('settings/support_chat_config').on('value', snap => {
            const val = snap.val();
            if (val && typeof val === 'object') {
                if (val.welcomeMessage) _chatConfig.welcomeMessage = val.welcomeMessage;
                if (Array.isArray(val.options)) _chatConfig.options = val.options;
            }
            if (document.getElementById('fb-support-modal')?.classList.contains('open')) {
                renderQuickOptionsStrip();
                if (!_hasMessages) renderMessages([]);
            }
        });
    }

    function renderQuickOptionsStrip() {
        const strip = document.getElementById('fbs-quick-strip');
        if (!strip) return;
        const opts = (_chatConfig.options || []).filter(Boolean);
        if (!_hasMessages || opts.length === 0) {
            strip.classList.add('hidden');
            return;
        }
        strip.classList.remove('hidden');
        strip.innerHTML = opts.map((opt, idx) => `
            <button type="button" class="fbs-quick-pill" data-opt-idx="${idx}">${esc(opt)}</button>
        `).join('');
        strip.querySelectorAll('.fbs-quick-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                const text = (_chatConfig.options || [])[Number(btn.getAttribute('data-opt-idx'))];
                if (text) sendUserChatMessage(text, '');
            });
        });
    }

    function renderMessages(msgs) {
        const box = document.getElementById('fbs-messages-list');
        if (!box) return;
        _hasMessages = Array.isArray(msgs) && msgs.length > 0;
        renderQuickOptionsStrip();

        if (!_hasMessages) {
            const opts = (_chatConfig.options || []).filter(Boolean);
            const optsHtml = opts.map((opt, idx) => `
                <button type="button" class="fbs-opt-btn" data-opt-idx="${idx}">
                    <span>${esc(opt)}</span>
                    <i class="bx bx-send" style="font-size:15px;flex-shrink:0;"></i>
                </button>
            `).join('');

            box.innerHTML = `
                <div class="fbs-welcome-card">
                    <p class="fbs-welcome-txt">${esc(_chatConfig.welcomeMessage)}</p>
                    <div class="fbs-options-wrap">${optsHtml}</div>
                </div>
            `;
            box.querySelectorAll('.fbs-opt-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const text = (_chatConfig.options || [])[Number(btn.getAttribute('data-opt-idx'))];
                    if (text) sendUserChatMessage(text, '');
                });
            });
            return;
        }

        let html = '';
        msgs.forEach(m => {
            const cls = m.sender === 'admin' ? 'admin' : 'user';
            const timeStr = m.timestamp ? new Date(Number(m.timestamp)).toLocaleString('bn-BD', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }) : '';
            const txtHtml = m.text ? `<div>${esc(m.text)}</div>` : '';
            const imgHtml = m.imageUrl ? `<img src="${esc(m.imageUrl)}" class="fbs-msg-img" onclick="document.getElementById('fbs-zoom-img').src=this.src;document.getElementById('fbs-zoom-modal').classList.add('open');" alt="Attachment">` : '';
            html += `
                <div class="fbs-msg-row ${cls}">
                    <div class="fbs-bubble">${txtHtml}${imgHtml}</div>
                    <span class="fbs-msg-time">${esc(timeStr)}</span>
                </div>
            `;
        });
        box.innerHTML = html;
        box.scrollTop = box.scrollHeight;
    }

    async function sendUserChatMessage(text, imageUrl) {
        if (!window.firebaseDb) return;
        const identity = getChatUserIdentity();
        _activeChatId = identity.chatId;

        const nowTs = Date.now();
        const msgId = 'm_' + nowTs + '_' + Math.floor(Math.random() * 1000);
        const msgObj = {
            id: msgId,
            sender: 'user',
            text: text || '',
            imageUrl: imageUrl || '',
            timestamp: firebase.database.ServerValue.TIMESTAMP
        };

        const prevAdminUnread = (_activeMeta && Number(_activeMeta.unreadByAdmin)) ? Number(_activeMeta.unreadByAdmin) : 0;
        const previewTxt = text ? text : '📷 ছবি পাঠিয়েছেন';

        const updates = {};
        updates['chats/' + _activeChatId + '/messages/' + msgId] = msgObj;
        updates['chats/' + _activeChatId + '/meta/chatId'] = _activeChatId;
        updates['chats/' + _activeChatId + '/meta/userId'] = identity.userId;
        updates['chats/' + _activeChatId + '/meta/name'] = identity.name;
        updates['chats/' + _activeChatId + '/meta/phone'] = identity.phone;
        updates['chats/' + _activeChatId + '/meta/isGuest'] = identity.isGuest;
        updates['chats/' + _activeChatId + '/meta/lastMessage'] = previewTxt.slice(0, 120);
        updates['chats/' + _activeChatId + '/meta/lastTime'] = firebase.database.ServerValue.TIMESTAMP;
        updates['chats/' + _activeChatId + '/meta/lastSender'] = 'user';
        updates['chats/' + _activeChatId + '/meta/unreadByAdmin'] = prevAdminUnread + 1;
        updates['chats/' + _activeChatId + '/meta/unreadByUser'] = 0;

        try {
            await window.firebaseDb.ref().update(updates);
        } catch (err) {
            if (typeof showPopup === 'function') {
                showPopup('মেসেজ পাঠানো যায়নি', 'দয়া করে ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন।', 'error');
            }
        }
    }

    function fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = e => {
                const res = e.target.result || '';
                resolve(res.includes(',') ? res.split(',')[1] : res);
            };
            r.onerror = () => reject(new Error('ফাইল পড়তে সমস্যা হয়েছে'));
            r.readAsDataURL(file);
        });
    }

    async function handleUserImageUpload(input) {
        if (!input.files || !input.files[0] || _isUploadingImg) return;
        const file = input.files[0];
        input.value = '';
        if (file.size > 5 * 1024 * 1024) {
            if (typeof showPopup === 'function') showPopup('ফাইল বড়!', 'সর্বোচ্চ ৫ MB সাইজের ছবি পাঠাতে পারবেন।', 'error');
            return;
        }
        _isUploadingImg = true;
        if (typeof toggleLoadingSpinner === 'function') toggleLoadingSpinner(true);

        try {
            const identity = getChatUserIdentity();
            const customDrive = localStorage.getItem('app_drive_api_url');
            const apiUrl = (customDrive && customDrive.trim().startsWith('https://script.google.com/'))
                ? customDrive.trim()
                : DEFAULT_CHAT_DRIVE_URL;

            const b64 = await fileToBase64(file);
            const res = await fetch(apiUrl, {
                method: 'POST',
                redirect: 'follow',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    imageBase64: b64,
                    mimeType: file.type || 'image/jpeg',
                    category: 'chat',
                    userId: identity.userId,
                    accountPhone: identity.phone,
                    userName: identity.name
                })
            });
            const json = JSON.parse(await res.text());
            if (json && json.success && json.url) {
                await sendUserChatMessage('', json.url);
            } else {
                if (typeof showPopup === 'function') showPopup('আপলোড ব্যর্থ', (json && json.error) ? json.error : 'ছবি পাঠানো যায়নি।', 'error');
            }
        } catch (err) {
            if (typeof showPopup === 'function') showPopup('ত্রুটি', 'ছবি পাঠাতে সমস্যা হয়েছে, আবার চেষ্টা করুন।', 'error');
        } finally {
            _isUploadingImg = false;
            if (typeof toggleLoadingSpinner === 'function') toggleLoadingSpinner(false);
        }
    }

    window._openFirebaseSupportChat = function (prefillMsg = '') {
        injectSupportStylesAndDOM();
        ensureSupportConfigListener();

        const modal = document.getElementById('fb-support-modal');
        modal.classList.add('open');

        const identity = getChatUserIdentity();
        if (_activeChatId !== identity.chatId || !_activeChatListenerRef) {
            if (_activeChatListenerRef) _activeChatListenerRef.off('value');
            _activeChatId = identity.chatId;
            _activeChatListenerRef = window.firebaseDb.ref('chats/' + _activeChatId);

            _activeChatListenerRef.on('value', snap => {
                const val = snap.val() || {};
                _activeMeta = val.meta || null;
                const msgsObj = val.messages || {};
                const msgs = Object.values(msgsObj).sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));
                renderMessages(msgs);

                if (modal.classList.contains('open') && _activeMeta && (Number(_activeMeta.unreadByUser) || 0) > 0) {
                    window.firebaseDb.ref('chats/' + _activeChatId + '/meta').update({ unreadByUser: 0 }).catch(() => {});
                }
            });
        } else if (_activeMeta && (Number(_activeMeta.unreadByUser) || 0) > 0) {
            window.firebaseDb.ref('chats/' + _activeChatId + '/meta').update({ unreadByUser: 0 }).catch(() => {});
        }

        if (prefillMsg && String(prefillMsg).trim()) {
            const inp = document.getElementById('fbs-msg-input');
            if (inp) {
                inp.value = String(prefillMsg).trim();
                inp.focus();
            }
        }
    };

    window._closeFirebaseSupportChat = function () {
        const modal = document.getElementById('fb-support-modal');
        if (modal) modal.classList.remove('open');
    };
})();