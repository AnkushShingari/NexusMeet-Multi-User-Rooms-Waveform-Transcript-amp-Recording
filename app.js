if (window.lucide) {
            lucide.createIcons();
        }

        // ==========================================
        // 1. GLOBAL APPLICATION STATE
        // ==========================================
        const state = {
            displayName: '',
            roomName: '',       // Descriptive room title
            roomId: '',         // Required login ID
            roomPassword: '',
            passwordHash: '',
            scheduledTime: '',  // ISO datetime string if scheduled
            scheduledDuration: 30,

            role: 'host',       // 'host' or 'participant'
            myPeerId: '',
            peer: null,
            hostDataConn: null,
            sandboxChannel: null,
            transportMode: 'peerjs', // 'peerjs' or 'local-channel'

            // Multi-user remote peer tiles & connections keyed by peerId
            peers: new Map(),

            localStream: null,
            screenStream: null,
            isMicMuted: false,
            isCamOff: false,
            isScreenSharing: false,
            isDemoMode: false,
            demoAnimId: null,

            // Audio Waveform Analyser & Active Speaker Tracking
            localAudioCtx: null,
            localAnalyser: null,
            waveformAnimId: null,
            remoteAudioMonitorCtx: null,

            // UI Panels & Timers
            isChatOpen: false,
            isTranscriptOpen: false,
            isLeaving: false,
            scheduleIntervalId: null,

            // Live Speech Recognition Transcript
            recognition: null,
            isTranscribing: false,
            transcriptEntries: [],

            // Call Recording (MediaRecorder)
            isRecording: false,
            mediaRecorder: null,
            recordedChunks: [],
            recordAnimId: null,
            recordAudioCtx: null,
            recordTimerId: null,
            recordStartTime: 0
        };

        // DOM Elements Cache
        const els = {
            lobbyView: document.getElementById('lobby-view'),
            roomView: document.getElementById('room-view'),
            inviteBanner: document.getElementById('invite-banner'),
            inviteBannerDetails: document.getElementById('invite-banner-details'),
            authDot: document.getElementById('auth-dot'),
            authStatusText: document.getElementById('auth-status-text'),
            lobbyError: document.getElementById('lobby-error'),
            lobbyErrorText: document.getElementById('lobby-error-text'),

            joinRoomForm: document.getElementById('join-room-form'),
            displayNameInput: document.getElementById('display-name'),
            roomNameInput: document.getElementById('room-name'),
            roomIdInput: document.getElementById('room-id'),
            roomPasswordInput: document.getElementById('room-password'),
            togglePasswordVis: document.getElementById('toggle-password-vis'),
            eyeOpen: document.getElementById('eye-open'),
            eyeClosed: document.getElementById('eye-closed'),
            generateRoomBtn: document.getElementById('generate-room-btn'),
            joinSubmitBtn: document.getElementById('join-submit-btn'),
            joinBtnText: document.getElementById('join-btn-text'),
            joinBtnSpinner: document.getElementById('join-btn-spinner'),

            enableScheduleToggle: document.getElementById('enable-schedule-toggle'),
            scheduleFields: document.getElementById('schedule-fields'),
            scheduleDatetime: document.getElementById('schedule-datetime'),
            scheduleDuration: document.getElementById('schedule-duration'),

            savedRoomsSection: document.getElementById('saved-rooms-section'),
            savedRoomsList: document.getElementById('saved-rooms-list'),
            clearSavedRoomsBtn: document.getElementById('clear-saved-rooms-btn'),

            lobbyQuickShare: document.getElementById('lobby-quick-share'),
            lobbyDirectLinkInput: document.getElementById('lobby-direct-link-input'),
            lobbyBaseUrlInput: document.getElementById('lobby-base-url-input'),
            lobbyCopyLinkBtn: document.getElementById('lobby-copy-link-btn'),

            activeRoomTitle: document.getElementById('active-room-title'),
            activeRoomIdPill: document.getElementById('active-room-id-pill'),
            activeRoomIdText: document.getElementById('active-room-id-text'),
            roleBadge: document.getElementById('role-badge'),
            participantCountText: document.getElementById('participant-count-text'),
            connectionStateLabel: document.getElementById('connection-state-label'),
            recordingStatusPill: document.getElementById('recording-status-pill'),
            recordingTimer: document.getElementById('recording-timer'),
            headerCopyInviteBtn: document.getElementById('header-copy-invite-btn'),
            openShareModalBtn: document.getElementById('open-share-modal-btn'),

            roomScheduleBanner: document.getElementById('room-schedule-banner'),
            roomScheduleText: document.getElementById('room-schedule-text'),
            roomScheduleCountdown: document.getElementById('room-schedule-countdown'),

            videoGrid: document.getElementById('video-grid'),
            localTile: document.getElementById('local-tile'),
            localVideo: document.getElementById('local-video'),
            localCamOffOverlay: document.getElementById('local-cam-off-overlay'),
            localAvatarInitials: document.getElementById('local-avatar-initials'),
            localNameBadge: document.getElementById('local-name-badge'),
            localTileWaveform: document.getElementById('local-tile-waveform'),
            localMicBadge: document.getElementById('local-mic-badge'),
            demoModeBadge: document.getElementById('demo-mode-badge'),
            btnRetryMedia: document.getElementById('btn-retry-media'),

            transcriptSidebar: document.getElementById('transcript-sidebar'),
            closeTranscriptBtn: document.getElementById('close-transcript-btn'),
            toggleCaptionsBtn: document.getElementById('toggle-captions-btn'),
            downloadTranscriptBtn: document.getElementById('download-transcript-btn'),
            transcriptStatusLabel: document.getElementById('transcript-status-label'),
            transcriptEntries: document.getElementById('transcript-entries'),
            transcriptEmptyHint: document.getElementById('transcript-empty-hint'),
            transcriptInterimBox: document.getElementById('transcript-interim-box'),

            chatSidebar: document.getElementById('chat-sidebar'),
            closeChatBtn: document.getElementById('close-chat-btn'),
            chatMessages: document.getElementById('chat-messages'),
            chatForm: document.getElementById('chat-form'),
            chatInput: document.getElementById('chat-input'),
            chatUnreadDot: document.getElementById('chat-unread-dot'),

            btnToggleMic: document.getElementById('btn-toggle-mic'),
            iconMicOn: document.getElementById('icon-mic-on'),
            iconMicOff: document.getElementById('icon-mic-off'),
            dockWaveformMeter: document.getElementById('dock-waveform-meter'),
            btnToggleCam: document.getElementById('btn-toggle-cam'),
            iconCamOn: document.getElementById('icon-cam-on'),
            iconCamOff: document.getElementById('icon-cam-off'),
            btnToggleScreen: document.getElementById('btn-toggle-screen'),
            btnToggleTranscript: document.getElementById('btn-toggle-transcript'),
            btnToggleRecord: document.getElementById('btn-toggle-record'),
            iconRecordIdle: document.getElementById('icon-record-idle'),
            iconRecordActive: document.getElementById('icon-record-active'),
            btnToggleChat: document.getElementById('btn-toggle-chat'),
            btnLeaveRoom: document.getElementById('btn-leave-room'),

            shareModal: document.getElementById('share-modal'),
            closeShareModalBtn: document.getElementById('close-share-modal-btn'),
            modalBaseUrlInput: document.getElementById('modal-base-url-input'),
            modalDirectLink: document.getElementById('modal-direct-link'),
            modalRoomLink: document.getElementById('modal-room-link'),
            modalQrImage: document.getElementById('modal-qr-image'),
            copyDirectLinkBtn: document.getElementById('copy-direct-link-btn'),
            copyRoomLinkBtn: document.getElementById('copy-room-link-btn'),
            copyFullInviteBtn: document.getElementById('copy-full-invite-btn'),

            demoCanvas: document.getElementById('demo-canvas'),
            recordCanvas: document.getElementById('record-canvas'),
            toastContainer: document.getElementById('toast-container')
        };

        // ==========================================
        // 2. UTILITY, INVITE LINKS & LOCAL STORAGE
        // ==========================================
        function showToast(message, type = 'info') {
            const palette = {
                info: 'bg-slate-800/95 border-slate-700 text-slate-100',
                success: 'bg-emerald-950/95 border-emerald-700/80 text-emerald-200',
                warning: 'bg-amber-950/95 border-amber-700/80 text-amber-200',
                error: 'bg-rose-950/95 border-rose-700/80 text-rose-200'
            };

            const toast = document.createElement('div');
            toast.className = `px-4 py-2.5 rounded-xl border text-xs font-medium shadow-xl backdrop-blur-md transition-all duration-300 ${palette[type] || palette.info}`;
            toast.textContent = message;

            els.toastContainer.appendChild(toast);
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(-6px)';
                setTimeout(() => toast.remove(), 300);
            }, 3200);
        }

        function showLobbyError(msg) {
            els.lobbyErrorText.textContent = msg;
            els.lobbyError.classList.remove('hidden');
        }

        function hideLobbyError() {
            els.lobbyError.classList.add('hidden');
            els.lobbyErrorText.textContent = '';
        }

        function sanitizeRoomId(id) {
            return (id || '')
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9-_]/g, '-')
                .replace(/-+/g, '-')
                .replace(/^-|-$/g, '')
                .slice(0, 48);
        }

        function getInitials(name) {
            const parts = (name || 'U').trim().split(/\s+/);
            if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        }

        async function hashPassword(password) {
            const encoder = new TextEncoder();
            const data = encoder.encode(password);
            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        }

        async function copyTextToClipboard(text, successMsg = 'Copied to clipboard!') {
            if (!text) return;
            try {
                await navigator.clipboard.writeText(text);
                showToast(successMsg, 'success');
            } catch (err) {
                const tempInput = document.createElement('textarea');
                tempInput.value = text;
                tempInput.style.position = 'fixed';
                tempInput.style.opacity = '0';
                document.body.appendChild(tempInput);
                tempInput.select();
                try {
                    document.execCommand('copy');
                    showToast(successMsg, 'success');
                } catch (e) {
                    showToast('Could not copy automatically. Please copy manually.', 'warning');
                } finally {
                    tempInput.remove();
                }
            }
        }

        function getCleanBaseUrl(overrideUrl = '') {
            const candidate = (overrideUrl || '').trim();
            if (candidate) {
                try {
                    const parsed = new URL(candidate);
                    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
                        return `${parsed.origin}${parsed.pathname}`;
                    }
                } catch (e) {}
            }
            return window.location.href.split('#')[0].split('?')[0];
        }

        function buildInviteLinks(roomName, roomId, password, scheduledTime = '', duration = 30, overrideBaseUrl = '') {
            const baseUrl = getCleanBaseUrl(overrideBaseUrl);
            const cleanName = (roomName || '').trim();
            const cleanId = sanitizeRoomId(roomId);
            const cleanPwd = password || '';

            const queryParts = [];
            if (cleanId) queryParts.push(`id=${encodeURIComponent(cleanId)}`);
            if (cleanName) queryParts.push(`name=${encodeURIComponent(cleanName)}`);
            if (scheduledTime) queryParts.push(`sched=${encodeURIComponent(scheduledTime)}`);
            if (duration) queryParts.push(`dur=${encodeURIComponent(duration)}`);

            const roomLink = queryParts.length > 0 ? `${baseUrl}?${queryParts.join('&')}` : baseUrl;

            const hashParts = [...queryParts];
            if (cleanPwd) hashParts.push(`pwd=${encodeURIComponent(cleanPwd)}`);

            const directLink = hashParts.length > 0 ? `${baseUrl}#${hashParts.join('&')}` : roomLink;
            const scheduleLine = scheduledTime
                ? `Scheduled Time: ${new Date(scheduledTime).toLocaleString()} (${duration} mins)\n`
                : '';

            const fullInviteMessage =
                `Join my NexusMeet room:\n` +
                `Room Name: ${cleanName || cleanId}\n` +
                `Room ID (Required): ${cleanId}\n` +
                `Password: ${cleanPwd}\n` +
                scheduleLine +
                `1-Click Direct Link: ${directLink}`;

            return { directLink, roomLink, fullInviteMessage };
        }

        function updateLobbyQuickShare() {
            const nameVal = els.roomNameInput.value.trim();
            const idVal = sanitizeRoomId(els.roomIdInput.value);
            const pwdVal = els.roomPasswordInput.value;
            const schedVal = els.enableScheduleToggle.checked ? els.scheduleDatetime.value : '';
            const durVal = els.scheduleDuration.value || 30;

            if (!idVal || !pwdVal) {
                els.lobbyQuickShare.classList.add('hidden');
                return;
            }

            const { directLink } = buildInviteLinks(nameVal, idVal, pwdVal, schedVal, durVal, els.lobbyBaseUrlInput.value);
            els.lobbyDirectLinkInput.value = directLink;
            els.lobbyQuickShare.classList.remove('hidden');
        }

        function parseInviteFromUrl() {
            const hashParams = new URLSearchParams(window.location.hash.length > 1 ? window.location.hash.slice(1) : '');
            const searchParams = new URLSearchParams(window.location.search);

            const invitedId = hashParams.get('id') || searchParams.get('id') || hashParams.get('room') || searchParams.get('room') || '';
            const invitedName = hashParams.get('name') || searchParams.get('name') || '';
            const invitedPwd = hashParams.get('pwd') || searchParams.get('pwd') || '';
            const invitedSched = hashParams.get('sched') || searchParams.get('sched') || '';
            const invitedDur = hashParams.get('dur') || searchParams.get('dur') || '30';

            if (invitedId) {
                els.roomIdInput.value = invitedId;
                if (invitedName) els.roomNameInput.value = invitedName;
                if (invitedPwd) els.roomPasswordInput.value = invitedPwd;

                if (invitedSched) {
                    els.enableScheduleToggle.checked = true;
                    els.scheduleFields.classList.remove('hidden');
                    els.scheduleFields.classList.add('grid');
                    els.scheduleDatetime.value = invitedSched;
                    els.scheduleDuration.value = invitedDur;
                }

                const label = invitedName ? `"${invitedName}" (ID: ${invitedId})` : `ID "${invitedId}"`;
                els.inviteBannerDetails.textContent = invitedPwd
                    ? `Room ${label} and password pre-filled. Enter your display name to join!`
                    : `Room ${label} pre-filled. Enter your display name and room password to join.`;
                els.inviteBanner.classList.remove('hidden');
                els.joinBtnText.textContent = 'Join Room Now';
                setTimeout(() => els.displayNameInput.focus(), 100);
            }

            updateLobbyQuickShare();
        }

        function generateRandomCredentials() {
            const titles = ['Product Design Sync', 'Engineering Standup', 'Sprint Planning', 'Client Demo Session', 'Architecture Review'];
            const adjectives = ['swift', 'orbit', 'nova', 'clear', 'pulse', 'summit'];
            const num = Math.floor(1000 + Math.random() * 9000);
            const title = titles[Math.floor(Math.random() * titles.length)];
            const adj = adjectives[Math.floor(Math.random() * adjectives.length)];

            const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
            let pwd = '';
            for (let i = 0; i < 8; i++) {
                pwd += chars.charAt(Math.floor(Math.random() * chars.length));
            }

            els.roomNameInput.value = title;
            els.roomIdInput.value = `${adj}-${num}`;
            els.roomPasswordInput.value = pwd;
            hideLobbyError();
            updateLobbyQuickShare();
            showToast('Generated Room Name, Room ID & password.', 'info');
        }

        function openShareModal() {
            const activeName = state.roomName || els.roomNameInput.value.trim();
            const activeId = state.roomId || sanitizeRoomId(els.roomIdInput.value);
            const activePwd = state.roomPassword || els.roomPasswordInput.value;
            const activeSched = state.scheduledTime || (els.enableScheduleToggle.checked ? els.scheduleDatetime.value : '');
            const activeDur = state.scheduledDuration || els.scheduleDuration.value || 30;
            const overrideUrl = els.modalBaseUrlInput.value || els.lobbyBaseUrlInput.value;

            if (overrideUrl && !els.modalBaseUrlInput.value) {
                els.modalBaseUrlInput.value = overrideUrl;
            }

            const { directLink, roomLink } = buildInviteLinks(activeName, activeId, activePwd, activeSched, activeDur, els.modalBaseUrlInput.value);
            els.modalDirectLink.value = directLink;
            els.modalRoomLink.value = roomLink;
            els.modalQrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(directLink)}`;
            els.shareModal.classList.remove('hidden');
        }

        function closeShareModal() {
            els.shareModal.classList.add('hidden');
        }

        // LocalStorage Persistence for Saved & Scheduled Rooms
        function getSavedRooms() {
            try {
                return JSON.parse(localStorage.getItem('nexusmeet_saved_rooms') || '[]');
            } catch (e) {
                return [];
            }
        }

        function saveRoomLocally(roomObj) {
            try {
                const list = getSavedRooms().filter(r => r.roomId !== roomObj.roomId);
                list.unshift({ ...roomObj, updatedAt: Date.now() });
                localStorage.setItem('nexusmeet_saved_rooms', JSON.stringify(list.slice(0, 8)));
                renderSavedRoomsList();
            } catch (e) {}
        }

        function renderSavedRoomsList() {
            const rooms = getSavedRooms();
            if (!rooms.length) {
                els.savedRoomsSection.classList.add('hidden');
                return;
            }

            els.savedRoomsSection.classList.remove('hidden');
            els.savedRoomsList.innerHTML = '';

            rooms.forEach(room => {
                const row = document.createElement('div');
                row.className = 'flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-indigo-500/40 transition';

                const info = document.createElement('div');
                info.className = 'min-w-0';

                const title = document.createElement('p');
                title.className = 'text-xs font-medium text-slate-200 truncate';
                title.textContent = `${room.roomName || room.roomId} (${room.roomId})`;

                const sub = document.createElement('p');
                sub.className = 'text-[11px] text-slate-400 truncate';
                sub.textContent = room.scheduledTime
                    ? `Scheduled: ${new Date(room.scheduledTime).toLocaleString()}`
                    : 'Instant Room';

                info.appendChild(title);
                info.appendChild(sub);

                const loadBtn = document.createElement('button');
                loadBtn.type = 'button';
                loadBtn.className = 'px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-[11px] font-medium shrink-0 transition';
                loadBtn.textContent = 'Load';
                loadBtn.addEventListener('click', () => {
                    els.roomNameInput.value = room.roomName || '';
                    els.roomIdInput.value = room.roomId || '';
                    if (room.roomPassword) els.roomPasswordInput.value = room.roomPassword;
                    if (room.scheduledTime) {
                        els.enableScheduleToggle.checked = true;
                        els.scheduleFields.classList.remove('hidden');
                        els.scheduleFields.classList.add('grid');
                        els.scheduleDatetime.value = room.scheduledTime;
                        els.scheduleDuration.value = room.scheduledDuration || 30;
                    } else {
                        els.enableScheduleToggle.checked = false;
                        els.scheduleFields.classList.add('hidden');
                        els.scheduleFields.classList.remove('grid');
                    }
                    updateLobbyQuickShare();
                    showToast(`Loaded room "${room.roomName || room.roomId}".`, 'info');
                });

                row.appendChild(info);
                row.appendChild(loadBtn);
                els.savedRoomsList.appendChild(row);
            });
        }

        // Active Room Registry in LocalStorage so rejoining the same Room ID & Password
        // reliably reconnects to the existing meeting instead of spawning a duplicate host room.
        const ACTIVE_ROOMS_STORAGE_KEY = 'nexusmeet_active_rooms_v1';

        function getActiveRoomsRegistry() {
            try {
                return JSON.parse(localStorage.getItem(ACTIVE_ROOMS_STORAGE_KEY) || '{}');
            } catch (e) {
                return {};
            }
        }

        function setActiveRoomRecord(roomId, record) {
            try {
                const reg = getActiveRoomsRegistry();
                reg[roomId] = { ...record, lastSeenAt: Date.now() };
                localStorage.setItem(ACTIVE_ROOMS_STORAGE_KEY, JSON.stringify(reg));
            } catch (e) {}
        }

        function clearActiveRoomRecordIfMatch(roomId, hostPeerId) {
            try {
                const reg = getActiveRoomsRegistry();
                if (reg[roomId] && (!hostPeerId || reg[roomId].hostPeerId === hostPeerId)) {
                    delete reg[roomId];
                    localStorage.setItem(ACTIVE_ROOMS_STORAGE_KEY, JSON.stringify(reg));
                }
            } catch (e) {}
        }

        // ==========================================
        // 3. SERVERLESS P2P SIGNALING INITIALIZATION
        // ==========================================
        const peerConfig = {
            debug: 1,
            config: {
                iceServers: [
                    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] }
                ]
            }
        };

        function getHostPeerId(roomId) {
            return `nexusmeet-v2-room-${roomId}`;
        }

        function initSignaling() {
            if (typeof Peer === 'undefined') {
                els.authDot.className = 'w-2 h-2 rounded-full bg-amber-400';
                els.authStatusText.textContent = 'PeerJS CDN offline — Local tab mesh ready';
            } else {
                els.authDot.className = 'w-2 h-2 rounded-full bg-emerald-400';
                els.authStatusText.textContent = 'Serverless P2P signaling ready (No database needed)';
            }
            els.joinSubmitBtn.disabled = false;
        }

        // ==========================================
        // 4. MEDIA STREAM & REAL-TIME MIC WAVEFORM
        // ==========================================
        function createSimulatedVideoStream() {
            const canvas = els.demoCanvas;
            const ctx = canvas.getContext('2d');
            let frame = 0;

            function draw() {
                frame++;
                const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
                const hue1 = (frame * 0.4) % 360;
                const hue2 = (hue1 + 60) % 360;
                grad.addColorStop(0, `hsl(${hue1}, 55%, 16%)`);
                grad.addColorStop(1, `hsl(${hue2}, 55%, 10%)`);
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                ctx.strokeStyle = 'rgba(129, 140, 248, 0.35)';
                ctx.lineWidth = 3;
                ctx.beginPath();
                const radius = 56 + Math.sin(frame * 0.04) * 8;
                ctx.arc(canvas.width / 2, canvas.height / 2 - 20, radius, 0, Math.PI * 2);
                ctx.stroke();

                ctx.fillStyle = '#e2e8f0';
                ctx.font = '600 22px Inter, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(state.displayName || 'Participant', canvas.width / 2, canvas.height / 2 - 13);

                ctx.fillStyle = '#94a3b8';
                ctx.font = '400 13px Inter, sans-serif';
                ctx.fillText('Simulated Camera Feed', canvas.width / 2, canvas.height / 2 + 75);

                state.demoAnimId = requestAnimationFrame(draw);
            }

            draw();
            const stream = canvas.captureStream(24);

            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) {
                    const audioCtx = new AudioCtx();
                    const dest = audioCtx.createMediaStreamDestination();
                    const osc = audioCtx.createOscillator();
                    const gain = audioCtx.createGain();
                    gain.gain.value = 0.0001;
                    osc.connect(gain);
                    gain.connect(dest);
                    osc.start();
                    const silentTrack = dest.stream.getAudioTracks()[0];
                    if (silentTrack) stream.addTrack(silentTrack);
                }
            } catch (e) {}

            return stream;
        }

        async function acquireLocalMedia() {
            state.isDemoMode = false;
            els.demoModeBadge.classList.add('hidden');
            els.btnRetryMedia.classList.add('hidden');

            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                state.isDemoMode = true;
                els.demoModeBadge.classList.remove('hidden');
                els.btnRetryMedia.classList.remove('hidden');
                showToast('MediaDevices unavailable (requires HTTPS or localhost). Using simulated stream.', 'warning');
                return createSimulatedVideoStream();
            }

            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
                    audio: true
                });
                return stream;
            } catch (err) {
                console.warn('Primary getUserMedia failed, trying basic constraints / audio-only fallback:', err);

                try {
                    const basicVideoStream = await navigator.mediaDevices.getUserMedia({
                        video: true,
                        audio: true
                    });
                    return basicVideoStream;
                } catch (basicErr) {
                    try {
                        const audioOnlyStream = await navigator.mediaDevices.getUserMedia({
                            video: false,
                            audio: true
                        });
                        const simStream = createSimulatedVideoStream();
                        const simVideoTrack = simStream.getVideoTracks()[0];
                        if (simVideoTrack) {
                            audioOnlyStream.addTrack(simVideoTrack);
                        }
                        state.isDemoMode = true;
                        els.demoModeBadge.classList.remove('hidden');
                        els.btnRetryMedia.classList.remove('hidden');

                        const reasonMsg = (err?.name === 'NotReadableError' || basicErr?.name === 'NotReadableError')
                            ? 'Camera is in use by another tab/app; using live mic + simulated video. Click Retry when free.'
                            : 'Camera permission blocked/unavailable; using live mic + simulated video.';
                        showToast(reasonMsg, 'warning');
                        return audioOnlyStream;
                    } catch (audioErr) {
                        state.isDemoMode = true;
                        els.demoModeBadge.classList.remove('hidden');
                        els.btnRetryMedia.classList.remove('hidden');

                        const errName = err?.name || audioErr?.name || '';
                        let friendlyReason = 'Camera/mic unavailable; using simulated stream.';
                        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
                            friendlyReason = 'Camera/mic permission blocked by browser. Allow access & click Retry.';
                        } else if (errName === 'NotReadableError') {
                            friendlyReason = 'Camera/mic is busy in another tab or app. Close it & click Retry.';
                        } else if (errName === 'NotFoundError') {
                            friendlyReason = 'No camera or microphone detected; using simulated stream.';
                        }
                        showToast(friendlyReason, 'warning');
                        return createSimulatedVideoStream();
                    }
                }
            }
        }

        async function retryLocalMediaInRoom() {
            if (!state.roomId) return;
            els.btnRetryMedia.disabled = true;
            els.btnRetryMedia.textContent = 'Requesting...';

            try {
                const freshStream = await acquireLocalMedia();
                const oldStream = state.localStream;
                state.localStream = freshStream;
                els.localVideo.srcObject = freshStream;

                const newVideoTrack = freshStream.getVideoTracks()[0];
                const newAudioTrack = freshStream.getAudioTracks()[0];

                if (newVideoTrack && !state.isScreenSharing) {
                    newVideoTrack.enabled = !state.isCamOff;
                    state.peers.forEach((entry) => {
                        const pc = entry.mediaCall?.peerConnection;
                        if (pc) {
                            const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
                            if (sender) sender.replaceTrack(newVideoTrack).catch(() => {});
                        }
                    });
                }

                if (newAudioTrack) {
                    newAudioTrack.enabled = !state.isMicMuted;
                    state.peers.forEach((entry) => {
                        const pc = entry.mediaCall?.peerConnection;
                        if (pc) {
                            const sender = pc.getSenders().find(s => s.track && s.track.kind === 'audio');
                            if (sender) sender.replaceTrack(newAudioTrack).catch(() => {});
                        }
                    });
                }

                setupAudioWaveformAnalyser(freshStream);
                startWaveformLoop();

                if (oldStream && oldStream !== freshStream) {
                    oldStream.getTracks().forEach(t => t.stop());
                }

                if (!state.isDemoMode) {
                    showToast('Real camera & microphone connected!', 'success');
                }
            } catch (e) {
                showToast('Could not access camera/microphone yet.', 'warning');
            } finally {
                els.btnRetryMedia.disabled = false;
                els.btnRetryMedia.innerHTML = `<i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i><span>Retry Camera &amp; Mic</span>`;
                if (window.lucide) lucide.createIcons();
            }
        }

        function setupAudioWaveformAnalyser(stream) {
            stopWaveformLoop();
            if (!stream || stream.getAudioTracks().length === 0) return;

            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;

                const audioCtx = new AudioCtx();
                const source = audioCtx.createMediaStreamSource(stream);
                const analyser = audioCtx.createAnalyser();
                analyser.fftSize = 64;
                analyser.smoothingTimeConstant = 0.75;
                source.connect(analyser);

                state.localAudioCtx = audioCtx;
                state.localAnalyser = analyser;
            } catch (e) {
                state.localAnalyser = null;
            }
        }

        function attachRemoteSpeakerAnalyser(entry, stream) {
            if (!entry || !stream || stream.getAudioTracks().length === 0) return;
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                if (!state.remoteAudioMonitorCtx) {
                    state.remoteAudioMonitorCtx = new AudioCtx();
                }
                if (state.remoteAudioMonitorCtx.state === 'suspended') {
                    state.remoteAudioMonitorCtx.resume().catch(() => {});
                }
                const source = state.remoteAudioMonitorCtx.createMediaStreamSource(stream);
                const analyser = state.remoteAudioMonitorCtx.createAnalyser();
                analyser.fftSize = 64;
                analyser.smoothingTimeConstant = 0.72;
                source.connect(analyser);
                entry.analyser = analyser;
                entry.audioData = new Uint8Array(analyser.frequencyBinCount);
            } catch (e) {
                entry.analyser = null;
            }
        }

        function startWaveformLoop() {
            if (state.waveformAnimId) cancelAnimationFrame(state.waveformAnimId);

            const tileBars = Array.from(els.localTileWaveform.querySelectorAll('.wave-bar'));
            const dockBars = Array.from(els.dockWaveformMeter.querySelectorAll('.dock-wave-bar'));
            const dataArray = state.localAnalyser ? new Uint8Array(state.localAnalyser.frequencyBinCount) : null;

            let tick = 0;
            const renderFrame = () => {
                tick++;
                let level = 0;

                if (!state.isMicMuted) {
                    if (state.localAnalyser && dataArray) {
                        state.localAnalyser.getByteFrequencyData(dataArray);
                        let sum = 0;
                        const bins = Math.min(12, dataArray.length);
                        for (let i = 0; i < bins; i++) sum += dataArray[i];
                        level = Math.min(1, (sum / bins) / 140);
                    } else if (state.isDemoMode) {
                        level = 0.15 + Math.abs(Math.sin(tick * 0.08)) * 0.45;
                    }
                }

                const isSpeaking = !state.isMicMuted && level > 0.14;
                els.localTile.classList.toggle('speaking-ring', isSpeaking);

                // Monitor active speaker status across remote peers
                state.peers.forEach((peerEntry) => {
                    let remoteSpeaking = false;
                    if (!peerEntry.isMicMuted && peerEntry.analyser && peerEntry.audioData) {
                        peerEntry.analyser.getByteFrequencyData(peerEntry.audioData);
                        let sum = 0;
                        const bins = Math.min(12, peerEntry.audioData.length);
                        for (let i = 0; i < bins; i++) sum += peerEntry.audioData[i];
                        const rLevel = Math.min(1, (sum / bins) / 135);
                        remoteSpeaking = rLevel > 0.13;
                    }
                    if (peerEntry.tile) {
                        peerEntry.tile.classList.toggle('speaking-ring', remoteSpeaking);
                    }
                    if (peerEntry.speakingBadge) {
                        peerEntry.speakingBadge.classList.toggle('hidden', !remoteSpeaking);
                    }
                });

                tileBars.forEach((bar, idx) => {
                    if (state.isMicMuted) {
                        bar.style.height = '4px';
                        bar.classList.remove('bg-emerald-400');
                        bar.classList.add('bg-rose-400/70');
                    } else {
                        bar.classList.remove('bg-rose-400/70');
                        bar.classList.add('bg-emerald-400');
                        const waveFactor = 0.45 + 0.55 * Math.abs(Math.sin(tick * 0.16 + idx * 0.9));
                        const hPx = Math.max(4, Math.min(24, Math.round(4 + level * 20 * waveFactor)));
                        bar.style.height = `${hPx}px`;
                    }
                });

                dockBars.forEach((bar, idx) => {
                    if (state.isMicMuted) {
                        bar.style.height = '4px';
                    } else {
                        const centerWeight = 1 - Math.abs(idx - Math.floor(dockBars.length / 2)) * 0.15;
                        const waveFactor = 0.4 + 0.6 * Math.abs(Math.cos(tick * 0.18 + idx * 0.85));
                        const hPx = Math.max(4, Math.min(30, Math.round(4 + level * 26 * waveFactor * centerWeight)));
                        bar.style.height = `${hPx}px`;
                    }
                });

                state.waveformAnimId = requestAnimationFrame(renderFrame);
            };

            renderFrame();
        }

        function stopWaveformLoop() {
            if (state.waveformAnimId) {
                cancelAnimationFrame(state.waveformAnimId);
                state.waveformAnimId = null;
            }
            if (state.localAudioCtx) {
                try { state.localAudioCtx.close(); } catch (e) {}
                state.localAudioCtx = null;
                state.localAnalyser = null;
            }
            if (state.remoteAudioMonitorCtx) {
                try { state.remoteAudioMonitorCtx.close(); } catch (e) {}
                state.remoteAudioMonitorCtx = null;
            }
            els.localTile.classList.remove('speaking-ring');
        }

        // ==========================================
        // 5. ROOM UI, SCHEDULE BANNER & MULTI-USER GRID
        // ==========================================
        function updateScheduleBannerUI() {
            if (state.scheduleIntervalId) {
                clearInterval(state.scheduleIntervalId);
                state.scheduleIntervalId = null;
            }

            if (!state.scheduledTime) {
                els.roomScheduleBanner.classList.add('hidden');
                return;
            }

            const startMs = new Date(state.scheduledTime).getTime();
            if (Number.isNaN(startMs)) {
                els.roomScheduleBanner.classList.add('hidden');
                return;
            }

            const durationMins = Number(state.scheduledDuration) || 30;
            const endMs = startMs + durationMins * 60 * 1000;
            const formattedStart = new Date(startMs).toLocaleString([], {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            els.roomScheduleText.textContent = `Scheduled: ${formattedStart} (${durationMins} mins)`;
            els.roomScheduleBanner.classList.remove('hidden');

            const updateCountdown = () => {
                const now = Date.now();
                if (now < startMs) {
                    const diffSec = Math.max(0, Math.floor((startMs - now) / 1000));
                    const hrs = Math.floor(diffSec / 3600);
                    const mins = Math.floor((diffSec % 3600) / 60);
                    const secs = diffSec % 60;
                    els.roomScheduleCountdown.textContent = hrs > 0
                        ? `Starts in ${hrs}h ${mins}m ${secs}s`
                        : `Starts in ${mins}m ${secs}s`;
                } else if (now <= endMs) {
                    const remMins = Math.max(1, Math.ceil((endMs - now) / 60000));
                    els.roomScheduleCountdown.textContent = `In Progress • ${remMins}m left`;
                } else {
                    els.roomScheduleCountdown.textContent = 'Scheduled window ended';
                }
            };

            updateCountdown();
            state.scheduleIntervalId = setInterval(updateCountdown, 1000);
        }

        function enterRoomUI() {
            els.activeRoomTitle.textContent = state.roomName || state.roomId;
            els.activeRoomIdText.textContent = state.roomId;
            els.activeRoomIdPill.classList.remove('hidden');
            els.activeRoomIdPill.classList.add('inline-flex');
            els.roleBadge.textContent = state.role === 'host' ? 'Host' : 'Participant';

            els.localNameBadge.textContent = `${state.displayName} (You)`;
            els.localAvatarInitials.textContent = getInitials(state.displayName);
            els.localVideo.srcObject = state.localStream;

            setupAudioWaveformAnalyser(state.localStream);
            startWaveformLoop();
            updateScheduleBannerUI();
            updateMultiUserGrid();

            els.lobbyView.classList.add('hidden');
            els.roomView.classList.remove('hidden');
        }

        function updateMultiUserGrid() {
            const totalParticipants = 1 + state.peers.size;
            els.participantCountText.textContent = String(totalParticipants);

            els.videoGrid.classList.remove('grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3');
            if (totalParticipants === 1) {
                els.videoGrid.classList.add('grid-cols-1');
            } else if (totalParticipants === 2) {
                els.videoGrid.classList.add('grid-cols-1', 'md:grid-cols-2');
            } else {
                els.videoGrid.classList.add('grid-cols-1', 'sm:grid-cols-2', 'lg:grid-cols-3');
            }
        }

        function updateRemotePeerCamUI(peerId, isCamOff) {
            const entry = state.peers.get(peerId);
            if (!entry) return;
            entry.isCamOff = !!isCamOff;

            if (entry.isCamOff) {
                entry.videoEl.classList.add('opacity-0');
                entry.placeholderEl.classList.remove('hidden');
                entry.statusEl.innerHTML = `<span class="inline-flex items-center gap-1.5 text-slate-400"><i data-lucide="video-off" class="w-3.5 h-3.5 text-slate-400"></i><span>Camera is off</span></span>`;
                if (window.lucide) lucide.createIcons();
            } else if (entry.stream) {
                entry.videoEl.classList.remove('opacity-0');
                entry.placeholderEl.classList.add('hidden');
            }
        }

        function createOrUpdateRemoteTile(peerId, displayName, isMicMuted = false, isCamOff = false) {
            if (!peerId || peerId === state.myPeerId) {
                return null;
            }

            let entry = state.peers.get(peerId);
            if (entry) {
                if (displayName && displayName !== 'Participant') {
                    entry.displayName = displayName;
                    entry.nameBadge.textContent = displayName;
                    entry.initialsEl.textContent = getInitials(displayName);
                }
                updateRemotePeerMicUI(peerId, isMicMuted);
                updateRemotePeerCamUI(peerId, isCamOff);
                return entry;
            }

            const normalizedName = (displayName || '').trim().toLowerCase();
            if (normalizedName && normalizedName !== 'participant' && normalizedName !== 'peer') {
                for (const [existingId, existingEntry] of state.peers.entries()) {
                    if (existingId !== peerId && (existingEntry.displayName || '').trim().toLowerCase() === normalizedName) {
                        removeRemotePeer(existingId);
                    }
                }
            }

            const existingTileByDom = document.getElementById(`remote-tile-${peerId}`);
            if (existingTileByDom && existingTileByDom.parentNode) {
                existingTileByDom.parentNode.removeChild(existingTileByDom);
            }

            const tile = document.createElement('div');
            tile.id = `remote-tile-${peerId}`;
            tile.className = 'relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800/90 shadow-xl flex items-center justify-center min-h-[220px] transition-shadow duration-150';

            const videoEl = document.createElement('video');
            videoEl.autoplay = true;
            videoEl.playsinline = true;
            videoEl.className = 'w-full h-full object-cover transition-opacity duration-200';

            const placeholderEl = document.createElement('div');
            placeholderEl.className = 'absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-4 text-center gap-2';

            const initialsEl = document.createElement('div');
            initialsEl.className = 'w-20 h-20 rounded-full bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 text-2xl font-bold flex items-center justify-center';
            initialsEl.textContent = getInitials(displayName || 'Peer');

            const statusEl = document.createElement('p');
            statusEl.className = 'text-xs text-slate-400';
            statusEl.textContent = `Connecting ${displayName || 'participant'}...`;

            placeholderEl.appendChild(initialsEl);
            placeholderEl.appendChild(statusEl);

            const footerBar = document.createElement('div');
            footerBar.className = 'absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none';

            const nameBadge = document.createElement('span');
            nameBadge.className = 'px-3 py-1.5 rounded-xl bg-slate-950/75 backdrop-blur-md text-xs font-medium text-white border border-white/10 truncate';
            nameBadge.textContent = displayName || 'Participant';

            const rightControls = document.createElement('div');
            rightControls.className = 'flex items-center gap-2';

            const speakingBadge = document.createElement('span');
            speakingBadge.className = 'hidden px-2.5 py-1 rounded-xl bg-emerald-500/20 backdrop-blur-md border border-emerald-400/40 text-[11px] font-semibold text-emerald-300 items-center gap-1';
            speakingBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span><span>Speaking</span>`;

            const micBadge = document.createElement('span');
            micBadge.className = 'w-8 h-8 rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/10 flex items-center justify-center text-emerald-400';
            micBadge.innerHTML = `<i data-lucide="mic" class="w-4 h-4"></i>`;

            rightControls.appendChild(speakingBadge);
            rightControls.appendChild(micBadge);

            footerBar.appendChild(nameBadge);
            footerBar.appendChild(rightControls);

            tile.appendChild(videoEl);
            tile.appendChild(placeholderEl);
            tile.appendChild(footerBar);

            els.videoGrid.appendChild(tile);
            if (window.lucide) lucide.createIcons();

            entry = {
                peerId,
                displayName: displayName || 'Participant',
                tile,
                videoEl,
                placeholderEl,
                statusEl,
                initialsEl,
                nameBadge,
                speakingBadge,
                micBadge,
                stream: null,
                dataConn: null,
                mediaCall: null,
                analyser: null,
                audioData: null,
                isMicMuted: !!isMicMuted,
                isCamOff: !!isCamOff
            };

            state.peers.set(peerId, entry);
            updateRemotePeerMicUI(peerId, isMicMuted);
            updateRemotePeerCamUI(peerId, isCamOff);
            updateMultiUserGrid();
            return entry;
        }

        function attachStreamToRemotePeer(peerId, remoteStream) {
            if (!peerId || peerId === state.myPeerId) return;
            const entry = createOrUpdateRemoteTile(peerId, 'Participant', false, false);
            if (!entry) return;
            entry.stream = remoteStream;
            entry.videoEl.srcObject = remoteStream;
            entry.videoEl.play().catch(() => {});
            attachRemoteSpeakerAnalyser(entry, remoteStream);

            if (!entry.isCamOff && entry.placeholderEl) {
                entry.videoEl.classList.remove('opacity-0');
                entry.placeholderEl.classList.add('hidden');
            }
            els.connectionStateLabel.textContent = `Connected • ${1 + state.peers.size} participants in room`;
        }

        function updateRemotePeerMicUI(peerId, isMuted) {
            const entry = state.peers.get(peerId);
            if (!entry || !entry.micBadge) return;
            entry.isMicMuted = !!isMuted;
            if (entry.isMicMuted) {
                entry.micBadge.classList.remove('text-emerald-400');
                entry.micBadge.classList.add('text-rose-400');
                entry.micBadge.innerHTML = `<i data-lucide="mic-off" class="w-4 h-4"></i>`;
                if (entry.tile) entry.tile.classList.remove('speaking-ring');
                if (entry.speakingBadge) entry.speakingBadge.classList.add('hidden');
            } else {
                entry.micBadge.classList.remove('text-rose-400');
                entry.micBadge.classList.add('text-emerald-400');
                entry.micBadge.innerHTML = `<i data-lucide="mic" class="w-4 h-4"></i>`;
            }
            if (window.lucide) lucide.createIcons();
        }

        function removeRemotePeer(peerId) {
            const entry = state.peers.get(peerId);
            if (!entry) return;
            if (entry.mediaCall) {
                try { entry.mediaCall.close(); } catch (e) {}
            }
            if (entry.dataConn && entry.dataConn !== state.hostDataConn) {
                try { entry.dataConn.close(); } catch (e) {}
            }
            if (entry.tile && entry.tile.parentNode) {
                entry.tile.parentNode.removeChild(entry.tile);
            }
            state.peers.delete(peerId);
            updateMultiUserGrid();
            if (state.peers.size === 0) {
                els.connectionStateLabel.textContent = 'Waiting for participants to join...';
            } else {
                els.connectionStateLabel.textContent = `Connected • ${1 + state.peers.size} participants in room`;
            }
        }

        // ==========================================
        // 6. SERVERLESS PEERJS MULTI-USER MESH + SANDBOX FALLBACK
        // ==========================================
        function bindPeerMediaCall(call, fallbackName = 'Participant') {
            const remotePeerId = call.peer;
            const entry = createOrUpdateRemoteTile(remotePeerId, fallbackName, false, false);
            entry.mediaCall = call;

            call.on('stream', (remoteStream) => {
                attachStreamToRemotePeer(remotePeerId, remoteStream);
            });

            call.on('close', () => {
                if (!state.isLeaving && state.transportMode === 'peerjs') {
                    const existing = state.peers.get(remotePeerId);
                    if (existing && (!existing.dataConn || !existing.dataConn.open)) {
                        removeRemotePeer(remotePeerId);
                    }
                }
            });

            call.on('error', (err) => {
                console.warn('WebRTC media call error:', err);
            });
        }

        function bindPeerDataConnection(conn) {
            conn.on('data', (payload) => {
                if (!payload || typeof payload !== 'object') return;
                handlePeerDataMessage(conn.peer, payload);
            });

            conn.on('close', () => {
                if (state.isLeaving) return;
                const entry = state.peers.get(conn.peer);
                const leftName = entry ? entry.displayName : 'Participant';
                removeRemotePeer(conn.peer);
                showToast(`${leftName} left the room.`, 'info');
            });
        }

        function connectToPeerJSNetwork() {
            return new Promise((resolve, reject) => {
                if (typeof Peer === 'undefined') {
                    reject(new Error('PEERJS_UNAVAILABLE'));
                    return;
                }

                const hostPeerId = getHostPeerId(state.roomId);
                const activeReg = getActiveRoomsRegistry()[state.roomId];
                let settled = false;

                // If this Room ID already has an active meeting registered with matching credentials,
                // join the existing meeting as a participant instead of trying to create a new host room.
                const hasExistingActiveMeeting = Boolean(
                    activeReg &&
                    activeReg.passwordHash === state.passwordHash &&
                    (Date.now() - (activeReg.lastSeenAt || 0)) < 12 * 60 * 60 * 1000
                );

                if (hasExistingActiveMeeting) {
                    joinAsParticipantPeerJS(hostPeerId).then(resolve).catch((joinErr) => {
                        // If the previous host cleanly exited, allow starting a fresh host session
                        clearActiveRoomRecordIfMatch(state.roomId, hostPeerId);
                        startHostPeer(hostPeerId).then(resolve).catch(reject);
                    });
                    return;
                }

                startHostPeer(hostPeerId).then(resolve).catch(reject);

                function startHostPeer(targetHostPeerId) {
                    return new Promise((resHost, rejHost) => {
                        const hostCandidate = new Peer(targetHostPeerId, peerConfig);

                        hostCandidate.on('open', (id) => {
                            if (settled) return;
                            settled = true;
                            state.transportMode = 'peerjs';
                            state.role = 'host';
                            state.myPeerId = id;
                            state.peer = hostCandidate;

                            setActiveRoomRecord(state.roomId, {
                                hostPeerId: id,
                                roomName: state.roomName,
                                passwordHash: state.passwordHash
                            });

                            setupHostPeerListeners();
                            enterRoomUI();
                            els.connectionStateLabel.textContent = 'Room hosted • Waiting for participants to join...';
                            setJoinLoading(false);
                            resHost();
                        });

                        hostCandidate.on('error', (err) => {
                            if (settled) return;

                            if (err.type === 'unavailable-id') {
                                settled = true;
                                try { hostCandidate.destroy(); } catch (e) {}
                                setActiveRoomRecord(state.roomId, {
                                    hostPeerId: targetHostPeerId,
                                    roomName: state.roomName,
                                    passwordHash: state.passwordHash
                                });
                                joinAsParticipantPeerJS(targetHostPeerId).then(resHost).catch(rejHost);
                            } else if (err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error' || err.type === 'socket-closed') {
                                settled = true;
                                try { hostCandidate.destroy(); } catch (e) {}
                                rejHost(new Error('PEERJS_NETWORK_BLOCKED'));
                            } else {
                                settled = true;
                                try { hostCandidate.destroy(); } catch (e) {}
                                rejHost(new Error(`P2P signaling error (${err.type}). Please try again.`));
                            }
                        });
                    });
                }
            });
        }

        function setupHostPeerListeners() {
            state.peer.on('connection', (conn) => {
                conn.on('open', () => {
                    conn.on('data', (payload) => {
                        if (!payload || typeof payload !== 'object') return;

                        if (payload.type === 'AUTH_REQUEST') {
                            if (payload.passwordHash !== state.passwordHash) {
                                conn.send({ type: 'AUTH_REJECTED', reason: 'Incorrect password for this Room ID.' });
                                setTimeout(() => { try { conn.close(); } catch (e) {} }, 300);
                                return;
                            }

                            const guestId = conn.peer;
                            const guestName = (payload.displayName || 'Participant').trim();

                            if (state.peers.has(guestId)) {
                                removeRemotePeer(guestId);
                            }
                            const normalizedGuestName = guestName.toLowerCase();
                            Array.from(state.peers.entries()).forEach(([existingId, existingPeer]) => {
                                if ((existingPeer.displayName || '').trim().toLowerCase() === normalizedGuestName) {
                                    removeRemotePeer(existingId);
                                }
                            });

                            const roster = Array.from(state.peers.values()).map(p => ({
                                peerId: p.peerId,
                                displayName: p.displayName,
                                isMicMuted: !!p.isMicMuted,
                                isCamOff: !!p.isCamOff
                            }));

                            const entry = createOrUpdateRemoteTile(guestId, guestName, !!payload.isMicMuted, !!payload.isCamOff);
                            entry.dataConn = conn;
                            bindPeerDataConnection(conn);

                            state.peers.forEach((existingPeer, existingId) => {
                                if (existingId !== guestId && existingPeer.dataConn && existingPeer.dataConn.open) {
                                    existingPeer.dataConn.send({
                                        type: 'PEER_JOINED',
                                        peerId: guestId,
                                        displayName: guestName,
                                        isMicMuted: !!payload.isMicMuted,
                                        isCamOff: !!payload.isCamOff
                                    });
                                }
                            });

                            conn.send({
                                type: 'AUTH_ACCEPTED',
                                hostPeerId: state.myPeerId,
                                hostName: state.displayName,
                                hostMicMuted: state.isMicMuted,
                                hostCamOff: state.isCamOff,
                                roomName: state.roomName,
                                scheduledTime: state.scheduledTime,
                                scheduledDuration: state.scheduledDuration,
                                peers: roster
                            });

                            const call = state.peer.call(guestId, state.localStream, {
                                metadata: { displayName: state.displayName }
                            });
                            bindPeerMediaCall(call, guestName);
                            showToast(`${guestName} joined the room!`, 'success');
                        }
                    });
                });
            });

            state.peer.on('call', (call) => {
                const callerEntry = state.peers.get(call.peer);
                if (!callerEntry) {
                    call.close();
                    return;
                }
                call.answer(state.localStream);
                bindPeerMediaCall(call, callerEntry.displayName);
            });

            state.peer.on('error', (err) => {
                if (!state.isLeaving) {
                    console.warn('Host Peer error:', err);
                }
            });
        }

        function joinAsParticipantPeerJS(hostPeerId) {
            return new Promise((resolve, reject) => {
                const guestPeer = new Peer(peerConfig);
                let authTimeout = null;
                let resolved = false;

                guestPeer.on('open', (myId) => {
                    const hostConn = guestPeer.connect(hostPeerId, { reliable: true });

                    authTimeout = setTimeout(() => {
                        if (!resolved) {
                            resolved = true;
                            try { guestPeer.destroy(); } catch (e) {}
                            reject(new Error('Host did not respond in time. Please verify the Room ID and try again.'));
                        }
                    }, 9000);

                    hostConn.on('open', () => {
                        hostConn.send({
                            type: 'AUTH_REQUEST',
                            passwordHash: state.passwordHash,
                            displayName: state.displayName,
                            isMicMuted: state.isMicMuted,
                            isCamOff: state.isCamOff
                        });
                    });

                    hostConn.on('data', (payload) => {
                        if (!payload || typeof payload !== 'object') return;

                        if (payload.type === 'AUTH_REJECTED') {
                            clearTimeout(authTimeout);
                            if (!resolved) {
                                resolved = true;
                                try { guestPeer.destroy(); } catch (e) {}
                                reject(new Error(payload.reason || 'Incorrect password for this room.'));
                            }
                            return;
                        }

                        if (payload.type === 'AUTH_ACCEPTED') {
                            clearTimeout(authTimeout);
                            if (!resolved) {
                                resolved = true;
                                state.transportMode = 'peerjs';
                                state.role = 'participant';
                                state.myPeerId = myId;
                                state.peer = guestPeer;
                                state.hostDataConn = hostConn;

                                if (!state.roomName && payload.roomName) {
                                    state.roomName = payload.roomName;
                                }
                                if (!state.scheduledTime && payload.scheduledTime) {
                                    state.scheduledTime = payload.scheduledTime;
                                    state.scheduledDuration = payload.scheduledDuration || 30;
                                }

                                const hostEntry = createOrUpdateRemoteTile(
                                    hostPeerId,
                                    payload.hostName || 'Host',
                                    !!payload.hostMicMuted,
                                    !!payload.hostCamOff
                                );
                                hostEntry.dataConn = hostConn;

                                enterRoomUI();
                                els.connectionStateLabel.textContent = 'Reconnected to existing room • Syncing media...';

                                if (Array.isArray(payload.peers)) {
                                    payload.peers.forEach(p => {
                                        if (p.peerId && p.peerId !== myId) {
                                            connectDirectToMeshPeer(p.peerId, p.displayName, !!p.isMicMuted, !!p.isCamOff, true);
                                        }
                                    });
                                }

                                setJoinLoading(false);
                                resolve();
                            }
                            return;
                        }

                        if (payload.type === 'PEER_JOINED') {
                            if (payload.peerId && payload.peerId !== state.myPeerId) {
                                createOrUpdateRemoteTile(
                                    payload.peerId,
                                    payload.displayName || 'Participant',
                                    !!payload.isMicMuted,
                                    !!payload.isCamOff
                                );
                                showToast(`${payload.displayName || 'Participant'} joined the room.`, 'info');
                            }
                            return;
                        }

                        handlePeerDataMessage(hostPeerId, payload);
                    });

                    hostConn.on('close', () => {
                        if (!state.isLeaving && resolved) {
                            showToast('Host ended the meeting.', 'warning');
                            leaveRoom(false);
                        }
                    });
                });

                guestPeer.on('connection', (peerConn) => {
                    peerConn.on('open', () => {
                        const entry = createOrUpdateRemoteTile(peerConn.peer, 'Participant', false, false);
                        entry.dataConn = peerConn;
                        bindPeerDataConnection(peerConn);
                        peerConn.send({
                            type: 'PEER_INTRO',
                            displayName: state.displayName,
                            isMicMuted: state.isMicMuted,
                            isCamOff: state.isCamOff
                        });
                    });
                });

                guestPeer.on('call', (call) => {
                    const callerName = call.metadata?.displayName || 'Participant';
                    call.answer(state.localStream);
                    bindPeerMediaCall(call, callerName);
                });

                guestPeer.on('error', (err) => {
                    clearTimeout(authTimeout);
                    if (!resolved) {
                        resolved = true;
                        try { guestPeer.destroy(); } catch (e) {}
                        if (err.type === 'peer-unavailable') {
                            reject(new Error('Room Host unavailable. Please check the Room ID or try again.'));
                        } else {
                            reject(new Error(`Could not connect to room (${err.type}).`));
                        }
                    }
                });
            });
        }

        function connectDirectToMeshPeer(targetPeerId, targetName, isMicMuted, isCamOff, initiateMediaCall) {
            const entry = createOrUpdateRemoteTile(targetPeerId, targetName, isMicMuted, isCamOff);
            if (!state.peer) return;

            const conn = state.peer.connect(targetPeerId, { reliable: true });
            entry.dataConn = conn;
            conn.on('open', () => {
                bindPeerDataConnection(conn);
                conn.send({
                    type: 'PEER_INTRO',
                    displayName: state.displayName,
                    isMicMuted: state.isMicMuted,
                    isCamOff: state.isCamOff
                });
            });

            if (initiateMediaCall && state.localStream) {
                const call = state.peer.call(targetPeerId, state.localStream, {
                    metadata: { displayName: state.displayName }
                });
                bindPeerMediaCall(call, targetName);
            }
        }

        function connectViaLocalBroadcastChannel() {
            return new Promise((resolve) => {
                state.transportMode = 'local-channel';
                state.myPeerId = `local-peer-${Math.random().toString(36).slice(2, 9)}`;
                state.role = 'host';

                if (typeof BroadcastChannel !== 'undefined') {
                    const channelName = `nexusmeet-local-room-${state.roomId}`;
                    const bc = new BroadcastChannel(channelName);
                    state.sandboxChannel = bc;

                    bc.onmessage = (event) => {
                        if (state.isLeaving) return;
                        const msg = event.data;
                        if (!msg || typeof msg !== 'object' || msg.fromPeerId === state.myPeerId) return;
                        if (msg.roomId !== state.roomId) return;

                        if (msg.type === 'MESH_HELLO') {
                            if (msg.passwordHash && msg.passwordHash !== state.passwordHash) return;
                            const peerInfo = createOrUpdateRemoteTile(msg.fromPeerId, msg.displayName || 'Participant', !!msg.isMicMuted, !!msg.isCamOff);
                            if (peerInfo.videoEl && !peerInfo.videoEl.srcObject) {
                                peerInfo.videoEl.srcObject = createSimulatedVideoStream();
                                if (peerInfo.placeholderEl) peerInfo.placeholderEl.classList.add('hidden');
                            }
                            els.connectionStateLabel.textContent = `Local tab mesh • ${1 + state.peers.size} participants`;

                            bc.postMessage({
                                type: 'MESH_WELCOME',
                                roomId: state.roomId,
                                fromPeerId: state.myPeerId,
                                targetPeerId: msg.fromPeerId,
                                displayName: state.displayName,
                                isMicMuted: state.isMicMuted,
                                isCamOff: state.isCamOff,
                                roomName: state.roomName,
                                scheduledTime: state.scheduledTime,
                                scheduledDuration: state.scheduledDuration
                            });
                            showToast(`${msg.displayName || 'Participant'} joined the room.`, 'success');
                            return;
                        }

                        if (msg.type === 'MESH_WELCOME') {
                            if (msg.targetPeerId && msg.targetPeerId !== state.myPeerId) return;
                            state.role = 'participant';
                            els.roleBadge.textContent = 'Participant';
                            if (!state.roomName && msg.roomName) state.roomName = msg.roomName;
                            if (!state.scheduledTime && msg.scheduledTime) {
                                state.scheduledTime = msg.scheduledTime;
                                state.scheduledDuration = msg.scheduledDuration || 30;
                            }
                            const peerInfo = createOrUpdateRemoteTile(msg.fromPeerId, msg.displayName || 'Participant', !!msg.isMicMuted, !!msg.isCamOff);
                            if (peerInfo.videoEl && !peerInfo.videoEl.srcObject) {
                                peerInfo.videoEl.srcObject = createSimulatedVideoStream();
                                if (peerInfo.placeholderEl) peerInfo.placeholderEl.classList.add('hidden');
                            }
                            els.connectionStateLabel.textContent = `Local tab mesh • ${1 + state.peers.size} participants`;
                            return;
                        }

                        if (msg.type === 'MESH_LEAVE') {
                            removeRemotePeer(msg.fromPeerId);
                            showToast(`${msg.displayName || 'Participant'} left the room.`, 'info');
                            return;
                        }

                        handlePeerDataMessage(msg.fromPeerId, msg);
                    };

                    bc.postMessage({
                        type: 'MESH_HELLO',
                        roomId: state.roomId,
                        fromPeerId: state.myPeerId,
                        passwordHash: state.passwordHash,
                        displayName: state.displayName,
                        isMicMuted: state.isMicMuted,
                        isCamOff: state.isCamOff
                    });
                }

                enterRoomUI();
                els.connectionStateLabel.textContent = 'Local tab mesh active (Sandbox fallback)';
                setJoinLoading(false);
                resolve();
            });
        }

        function broadcastToAllPeers(messageObj) {
            if (state.transportMode === 'peerjs') {
                state.peers.forEach((entry) => {
                    if (entry.dataConn && entry.dataConn.open) {
                        try {
                            entry.dataConn.send(messageObj);
                        } catch (e) {}
                    }
                });
            } else if (state.sandboxChannel) {
                try {
                    state.sandboxChannel.postMessage({
                        ...messageObj,
                        roomId: state.roomId,
                        fromPeerId: state.myPeerId
                    });
                } catch (e) {}
            }
        }

        function handlePeerDataMessage(senderPeerId, payload) {
            if (payload.type === 'PEER_INTRO') {
                createOrUpdateRemoteTile(senderPeerId, payload.displayName || 'Participant', !!payload.isMicMuted, !!payload.isCamOff);
            } else if (payload.type === 'CHAT_MESSAGE') {
                appendChatMessage({
                    senderName: payload.senderName,
                    text: payload.text,
                    timestamp: payload.timestamp,
                    isSelf: false
                });
                if (!state.isChatOpen) {
                    els.chatUnreadDot.classList.remove('hidden');
                }
            } else if (payload.type === 'TRANSCRIPT_LINE') {
                appendTranscriptEntry({
                    speaker: payload.speaker,
                    text: payload.text,
                    timestamp: payload.timestamp,
                    isSelf: false
                });
            } else if (payload.type === 'MIC_STATUS') {
                updateRemotePeerMicUI(senderPeerId, !!payload.isMuted);
            } else if (payload.type === 'CAM_STATUS') {
                updateRemotePeerCamUI(senderPeerId, !!payload.isCamOff);
            } else if (payload.type === 'LEAVE_NOTICE') {
                const entry = state.peers.get(senderPeerId);
                const leftName = entry ? entry.displayName : 'Participant';
                removeRemotePeer(senderPeerId);
                showToast(`${leftName} left the room.`, 'info');
            }
        }

        function setJoinLoading(isLoading) {
            els.joinSubmitBtn.disabled = isLoading;
            els.joinBtnSpinner.classList.toggle('hidden', !isLoading);
            els.joinBtnText.textContent = isLoading ? 'Connecting P2P...' : (els.inviteBanner.classList.contains('hidden') ? 'Join / Create Room' : 'Join Room Now');
        }

        async function handleJoinRoom(e) {
            if (e && typeof e.preventDefault === 'function') {
                e.preventDefault();
            }
            hideLobbyError();

            const displayName = els.displayNameInput.value.trim();
            const roomName = els.roomNameInput.value.trim();
            const rawRoomId = els.roomIdInput.value.trim();
            const roomId = sanitizeRoomId(rawRoomId);
            const password = els.roomPasswordInput.value;

            if (!displayName) {
                showLobbyError('Please enter your display name.');
                return;
            }
            if (!roomId) {
                showLobbyError('Please enter a valid Room ID (letters, numbers, or hyphens).');
                return;
            }
            if (!password) {
                showLobbyError('Please enter a room password.');
                return;
            }

            state.displayName = displayName;
            state.roomName = roomName || `Room ${roomId}`;
            state.roomId = roomId;
            state.roomPassword = password;
            state.scheduledTime = els.enableScheduleToggle.checked ? (els.scheduleDatetime.value || '') : '';
            state.scheduledDuration = Number(els.scheduleDuration.value || 30);
            state.isLeaving = false;

            setJoinLoading(true);

            try {
                state.passwordHash = await hashPassword(password);
                state.localStream = await acquireLocalMedia();

                saveRoomLocally({
                    roomId: state.roomId,
                    roomName: state.roomName,
                    roomPassword: state.roomPassword,
                    scheduledTime: state.scheduledTime,
                    scheduledDuration: state.scheduledDuration,
                    hostName: state.displayName
                });

                try {
                    await connectToPeerJSNetwork();
                } catch (p2pErr) {
                    if (p2pErr && (p2pErr.message === 'PEERJS_UNAVAILABLE' || p2pErr.message === 'PEERJS_NETWORK_BLOCKED')) {
                        showToast('External P2P signaling blocked in sandbox; using local tab mesh.', 'warning');
                        await connectViaLocalBroadcastChannel();
                    } else {
                        throw p2pErr;
                    }
                }
            } catch (err) {
                console.error('Failed to join room:', err);
                stopLocalMediaStreams();
                showLobbyError(err?.message || 'Unable to join or create room. Please try again.');
                setJoinLoading(false);
            }
        }

        // ==========================================
        // 7. MULTI-USER GROUP CHAT
        // ==========================================
        function appendChatMessage(msg) {
            const isSelf = !!msg.isSelf;
            const wrapper = document.createElement('div');
            wrapper.className = `flex flex-col ${isSelf ? 'items-end' : 'items-start'}`;

            const timeStr = msg.timestamp
                ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : '';

            const meta = document.createElement('span');
            meta.className = 'text-[11px] text-slate-400 mb-1 px-1';
            meta.textContent = `${isSelf ? 'You' : msg.senderName} • ${timeStr}`;

            const bubble = document.createElement('div');
            bubble.className = `max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm break-words ${
                isSelf
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-bl-sm'
            }`;
            bubble.textContent = msg.text;

            wrapper.appendChild(meta);
            wrapper.appendChild(bubble);
            els.chatMessages.appendChild(wrapper);
            els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
        }

        function handleSendChatMessage(e) {
            e.preventDefault();
            if (!state.roomId) return;

            const text = els.chatInput.value.trim();
            if (!text) return;

            els.chatInput.value = '';
            const timestamp = Date.now();

            appendChatMessage({
                senderName: state.displayName,
                text: text,
                timestamp: timestamp,
                isSelf: true
            });

            broadcastToAllPeers({
                type: 'CHAT_MESSAGE',
                senderName: state.displayName,
                text: text,
                timestamp: timestamp
            });
        }

        // ==========================================
        // 8. LIVE SPEECH-TO-TEXT TRANSCRIPT
        // ==========================================
        function appendTranscriptEntry(entry) {
            if (els.transcriptEmptyHint) {
                els.transcriptEmptyHint.classList.add('hidden');
            }

            state.transcriptEntries.push(entry);

            const card = document.createElement('div');
            card.className = 'p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/90 space-y-1';

            const header = document.createElement('div');
            header.className = 'flex items-center justify-between text-[11px]';

            const speaker = document.createElement('span');
            speaker.className = entry.isSelf ? 'font-semibold text-indigo-300' : 'font-semibold text-emerald-300';
            speaker.textContent = entry.isSelf ? `${entry.speaker} (You)` : entry.speaker;

            const time = document.createElement('span');
            time.className = 'text-slate-500 font-mono';
            time.textContent = new Date(entry.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

            header.appendChild(speaker);
            header.appendChild(time);

            const body = document.createElement('p');
            body.className = 'text-xs text-slate-200 leading-relaxed';
            body.textContent = entry.text;

            card.appendChild(header);
            card.appendChild(body);
            els.transcriptEntries.appendChild(card);
            els.transcriptEntries.scrollTop = els.transcriptEntries.scrollHeight;
        }

        function startSpeechTranscription() {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) {
                showToast('Live Speech Recognition is not supported in this browser (try Chrome or Edge).', 'warning');
                return;
            }

            if (state.isTranscribing) return;

            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'en-US';

            recognition.onstart = () => {
                state.isTranscribing = true;
                els.transcriptStatusLabel.textContent = 'Listening live...';
                els.transcriptStatusLabel.className = 'text-emerald-400 font-medium';
                els.toggleCaptionsBtn.textContent = 'Stop Captions';
                els.btnToggleTranscript.classList.add('bg-emerald-600/25', 'border-emerald-500/50', 'text-emerald-300');
            };

            recognition.onresult = (event) => {
                let interimText = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const res = event.results[i];
                    const transcriptText = res[0].transcript.trim();
                    if (!transcriptText) continue;

                    if (res.isFinal) {
                        const timestamp = Date.now();
                        appendTranscriptEntry({
                            speaker: state.displayName,
                            text: transcriptText,
                            timestamp,
                            isSelf: true
                        });

                        broadcastToAllPeers({
                            type: 'TRANSCRIPT_LINE',
                            speaker: state.displayName,
                            text: transcriptText,
                            timestamp
                        });
                    } else {
                        interimText += transcriptText + ' ';
                    }
                }

                if (interimText.trim()) {
                    els.transcriptInterimBox.textContent = `${state.displayName}: ${interimText.trim()}...`;
                    els.transcriptInterimBox.classList.remove('hidden');
                } else {
                    els.transcriptInterimBox.classList.add('hidden');
                }
            };

            recognition.onerror = (event) => {
                if (event.error === 'not-allowed') {
                    showToast('Microphone permission denied for live captions.', 'error');
                    stopSpeechTranscription();
                }
            };

            recognition.onend = () => {
                if (state.isTranscribing && !state.isLeaving) {
                    try { recognition.start(); } catch (e) {}
                }
            };

            state.recognition = recognition;
            try {
                recognition.start();
            } catch (e) {
                showToast('Could not start speech recognition.', 'warning');
            }
        }

        function stopSpeechTranscription() {
            state.isTranscribing = false;
            if (state.recognition) {
                try { state.recognition.stop(); } catch (e) {}
                state.recognition = null;
            }
            els.transcriptInterimBox.classList.add('hidden');
            els.transcriptStatusLabel.textContent = 'Captions paused';
            els.transcriptStatusLabel.className = 'text-slate-400';
            els.toggleCaptionsBtn.textContent = 'Start Captions';
            els.btnToggleTranscript.classList.remove('bg-emerald-600/25', 'border-emerald-500/50', 'text-emerald-300');
        }

        function downloadTranscriptFile() {
            if (!state.transcriptEntries.length) {
                showToast('No transcript lines recorded yet.', 'info');
                return;
            }

            const header = [
                `Room Name: ${state.roomName || state.roomId}`,
                `Room ID: ${state.roomId}`,
                `Exported: ${new Date().toLocaleString()}`,
                '----------------------------------------',
                ''
            ].join('\n');

            const lines = state.transcriptEntries.map(item => {
                const t = new Date(item.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                return `[${t}] ${item.speaker}: ${item.text}`;
            }).join('\n');

            const blob = new Blob([header + lines], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `transcript-${state.roomId || 'room'}-${Date.now()}.txt`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            showToast('Transcript downloaded (.txt).', 'success');
        }

        // ==========================================
        // 9. CALL RECORDING (MEDIARECORDER)
        // ==========================================
        function startCallRecording() {
            if (typeof MediaRecorder === 'undefined') {
                showToast('Call recording is not supported in this browser.', 'warning');
                return;
            }

            try {
                const canvas = els.recordCanvas;
                const ctx = canvas.getContext('2d');
                state.recordedChunks = [];

                const drawCompositeFrame = () => {
                    ctx.fillStyle = '#070b14';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);

                    const videos = [els.localVideo];
                    state.peers.forEach(peer => {
                        if (peer.videoEl && peer.videoEl.srcObject) {
                            videos.push(peer.videoEl);
                        }
                    });

                    const count = videos.length;
                    const cols = count === 1 ? 1 : (count <= 4 ? 2 : 3);
                    const rows = Math.ceil(count / cols);
                    const cellW = canvas.width / cols;
                    const cellH = canvas.height / rows;

                    videos.forEach((vid, idx) => {
                        const c = idx % cols;
                        const r = Math.floor(idx / cols);
                        const x = c * cellW + 8;
                        const y = r * cellH + 8;
                        const w = cellW - 16;
                        const h = cellH - 16;

                        ctx.fillStyle = '#0f172a';
                        ctx.fillRect(x, y, w, h);

                        if (vid && vid.readyState >= 2) {
                            try {
                                ctx.drawImage(vid, x, y, w, h);
                            } catch (e) {}
                        }
                    });

                    state.recordAnimId = requestAnimationFrame(drawCompositeFrame);
                };

                drawCompositeFrame();
                const canvasStream = canvas.captureStream(24);

                const tracks = [...canvasStream.getVideoTracks()];
                try {
                    const AudioCtx = window.AudioContext || window.webkitAudioContext;
                    if (AudioCtx && state.localStream && state.localStream.getAudioTracks().length > 0) {
                        const audioCtx = new AudioCtx();
                        const dest = audioCtx.createMediaStreamDestination();
                        const src = audioCtx.createMediaStreamSource(state.localStream);
                        src.connect(dest);
                        state.recordAudioCtx = audioCtx;
                        tracks.push(...dest.stream.getAudioTracks());
                    }
                } catch (e) {}

                const combinedStream = new MediaStream(tracks);
                const mimeTypes = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
                const supportedMime = mimeTypes.find(t => MediaRecorder.isTypeSupported(t)) || '';

                const recorder = supportedMime
                    ? new MediaRecorder(combinedStream, { mimeType: supportedMime })
                    : new MediaRecorder(combinedStream);

                recorder.ondataavailable = (ev) => {
                    if (ev.data && ev.data.size > 0) {
                        state.recordedChunks.push(ev.data);
                    }
                };

                recorder.onstop = () => {
                    if (state.recordAnimId) {
                        cancelAnimationFrame(state.recordAnimId);
                        state.recordAnimId = null;
                    }
                    if (state.recordAudioCtx) {
                        try { state.recordAudioCtx.close(); } catch (e) {}
                        state.recordAudioCtx = null;
                    }
                    if (state.recordTimerId) {
                        clearInterval(state.recordTimerId);
                        state.recordTimerId = null;
                    }

                    if (state.recordedChunks.length > 0) {
                        const blob = new Blob(state.recordedChunks, { type: recorder.mimeType || 'video/webm' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `nexusmeet-${state.roomId || 'call'}-${Date.now()}.webm`;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        setTimeout(() => URL.revokeObjectURL(url), 2000);
                        showToast('Call recording saved (.webm).', 'success');
                    }
                    state.recordedChunks = [];
                };

                state.mediaRecorder = recorder;
                state.isRecording = true;
                state.recordStartTime = Date.now();
                recorder.start(1000);

                els.recordingStatusPill.classList.remove('hidden');
                els.recordingStatusPill.classList.add('inline-flex');
                els.iconRecordIdle.classList.add('hidden');
                els.iconRecordActive.classList.remove('hidden');
                els.btnToggleRecord.classList.add('bg-rose-500/20', 'border-rose-500/50');
                els.recordingTimer.textContent = '00:00';

                state.recordTimerId = setInterval(() => {
                    const elapsedSec = Math.floor((Date.now() - state.recordStartTime) / 1000);
                    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
                    const ss = String(elapsedSec % 60).padStart(2, '0');
                    els.recordingTimer.textContent = `${mm}:${ss}`;
                }, 1000);

                showToast('Call recording started.', 'info');
            } catch (err) {
                console.error('Recording error:', err);
                showToast('Unable to start call recording.', 'warning');
            }
        }

        function stopCallRecording() {
            state.isRecording = false;
            els.recordingStatusPill.classList.add('hidden');
            els.recordingStatusPill.classList.remove('inline-flex');
            els.iconRecordIdle.classList.remove('hidden');
            els.iconRecordActive.classList.add('hidden');
            els.btnToggleRecord.classList.remove('bg-rose-500/20', 'border-rose-500/50');

            if (state.mediaRecorder && state.mediaRecorder.state !== 'inactive') {
                try { state.mediaRecorder.stop(); } catch (e) {}
            }
            state.mediaRecorder = null;
        }

        // ==========================================
        // 10. MEDIA CONTROLS & LEAVE LOGIC
        // ==========================================
        function toggleMicrophone() {
            if (!state.localStream) return;
            state.isMicMuted = !state.isMicMuted;

            state.localStream.getAudioTracks().forEach(track => {
                track.enabled = !state.isMicMuted;
            });

            els.iconMicOn.classList.toggle('hidden', state.isMicMuted);
            els.iconMicOff.classList.toggle('hidden', !state.isMicMuted);
            els.btnToggleMic.classList.toggle('bg-rose-500/20', state.isMicMuted);
            els.btnToggleMic.classList.toggle('border-rose-500/40', state.isMicMuted);

            if (state.isMicMuted) {
                els.localMicBadge.classList.remove('text-emerald-400');
                els.localMicBadge.classList.add('text-rose-400');
                els.localMicBadge.innerHTML = `<i data-lucide="mic-off" class="w-4 h-4"></i>`;
            } else {
                els.localMicBadge.classList.remove('text-rose-400');
                els.localMicBadge.classList.add('text-emerald-400');
                els.localMicBadge.innerHTML = `<i data-lucide="mic" class="w-4 h-4"></i>`;
            }
            if (window.lucide) lucide.createIcons();

            broadcastToAllPeers({ type: 'MIC_STATUS', isMuted: state.isMicMuted });
        }

        function toggleCamera() {
            if (!state.localStream) return;
            state.isCamOff = !state.isCamOff;

            state.localStream.getVideoTracks().forEach(track => {
                track.enabled = !state.isCamOff;
            });

            els.iconCamOn.classList.toggle('hidden', state.isCamOff);
            els.iconCamOff.classList.toggle('hidden', !state.isCamOff);
            els.btnToggleCam.classList.toggle('bg-rose-500/20', state.isCamOff);
            els.btnToggleCam.classList.toggle('border-rose-500/40', state.isCamOff);
            els.localCamOffOverlay.classList.toggle('hidden', !state.isCamOff);
            if (window.lucide) lucide.createIcons();

            broadcastToAllPeers({ type: 'CAM_STATUS', isCamOff: state.isCamOff });
        }

        async function toggleScreenShare() {
            if (state.isScreenSharing) {
                await stopScreenShare();
                return;
            }

            if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
                showToast('Screen sharing is not supported in this browser.', 'warning');
                return;
            }

            try {
                const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
                const screenTrack = screenStream.getVideoTracks()[0];
                state.screenStream = screenStream;
                state.isScreenSharing = true;

                state.peers.forEach((entry) => {
                    const pc = entry.mediaCall?.peerConnection;
                    if (pc) {
                        const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
                        if (sender) {
                            sender.replaceTrack(screenTrack).catch(() => {});
                        }
                    }
                });

                els.localVideo.srcObject = screenStream;
                els.localVideo.classList.remove('mirror-video');
                els.btnToggleScreen.classList.add('bg-indigo-600', 'border-indigo-500');
                els.btnToggleScreen.classList.remove('bg-slate-800', 'border-slate-700/80');
                showToast('Screen sharing started.', 'success');

                screenTrack.onended = () => stopScreenShare();
            } catch (err) {
                if (err.name !== 'NotAllowedError') {
                    showToast('Unable to start screen share.', 'warning');
                }
            }
        }

        async function stopScreenShare() {
            if (!state.isScreenSharing) return;
            state.isScreenSharing = false;

            if (state.screenStream) {
                state.screenStream.getTracks().forEach(t => t.stop());
                state.screenStream = null;
            }

            const cameraTrack = state.localStream?.getVideoTracks()[0];
            if (cameraTrack) {
                state.peers.forEach((entry) => {
                    const pc = entry.mediaCall?.peerConnection;
                    if (pc) {
                        const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
                        if (sender) {
                            sender.replaceTrack(cameraTrack).catch(() => {});
                        }
                    }
                });
            }

            els.localVideo.srcObject = state.localStream;
            els.localVideo.classList.add('mirror-video');
            els.btnToggleScreen.classList.remove('bg-indigo-600', 'border-indigo-500');
            els.btnToggleScreen.classList.add('bg-slate-800', 'border-slate-700/80');
            showToast('Screen sharing stopped.', 'info');
        }

        function toggleChatSidebar(forceState) {
            state.isChatOpen = typeof forceState === 'boolean' ? forceState : !state.isChatOpen;
            els.chatSidebar.classList.toggle('hidden', !state.isChatOpen);
            if (state.isChatOpen) {
                state.isTranscriptOpen = false;
                els.transcriptSidebar.classList.add('hidden');
                els.chatUnreadDot.classList.add('hidden');
                els.chatInput.focus();
            }
        }

        function toggleTranscriptSidebar(forceState) {
            state.isTranscriptOpen = typeof forceState === 'boolean' ? forceState : !state.isTranscriptOpen;
            els.transcriptSidebar.classList.toggle('hidden', !state.isTranscriptOpen);
            if (state.isTranscriptOpen) {
                state.isChatOpen = false;
                els.chatSidebar.classList.add('hidden');
            }
        }

        function stopLocalMediaStreams() {
            stopWaveformLoop();
            if (state.demoAnimId) {
                cancelAnimationFrame(state.demoAnimId);
                state.demoAnimId = null;
            }
            if (state.screenStream) {
                state.screenStream.getTracks().forEach(t => t.stop());
                state.screenStream = null;
            }
            if (state.localStream) {
                state.localStream.getTracks().forEach(t => t.stop());
                state.localStream = null;
            }
        }

        function leaveRoom(notifyPeers = true) {
            state.isLeaving = true;

            if (state.isRecording) stopCallRecording();
            if (state.isTranscribing) stopSpeechTranscription();

            if (state.scheduleIntervalId) {
                clearInterval(state.scheduleIntervalId);
                state.scheduleIntervalId = null;
            }

            if (state.role === 'host' && state.roomId) {
                clearActiveRoomRecordIfMatch(state.roomId, state.myPeerId);
            }

            if (notifyPeers) {
                if (state.transportMode === 'peerjs') {
                    broadcastToAllPeers({ type: 'LEAVE_NOTICE' });
                } else if (state.sandboxChannel) {
                    try {
                        state.sandboxChannel.postMessage({
                            type: 'MESH_LEAVE',
                            roomId: state.roomId,
                            fromPeerId: state.myPeerId,
                            displayName: state.displayName
                        });
                    } catch (e) {}
                }
            }

            if (state.sandboxChannel) {
                try { state.sandboxChannel.close(); } catch (e) {}
                state.sandboxChannel = null;
            }

            Array.from(state.peers.keys()).forEach(peerId => removeRemotePeer(peerId));

            if (state.hostDataConn) {
                try { state.hostDataConn.close(); } catch (e) {}
                state.hostDataConn = null;
            }

            if (state.peer) {
                try { state.peer.destroy(); } catch (e) {}
                state.peer = null;
            }

            stopLocalMediaStreams();

            state.roomId = '';
            state.role = 'host';
            state.isMicMuted = false;
            state.isCamOff = false;
            state.isScreenSharing = false;
            state.isChatOpen = false;
            state.isTranscriptOpen = false;
            state.transcriptEntries = [];

            els.chatSidebar.classList.add('hidden');
            els.transcriptSidebar.classList.add('hidden');
            els.roomScheduleBanner.classList.add('hidden');
            els.chatMessages.innerHTML = `<div class="text-center text-xs text-slate-500 py-2">Multi-user group chat active for everyone in this room.</div>`;
            els.transcriptEntries.innerHTML = `<div id="transcript-empty-hint" class="text-center text-slate-500 py-4 leading-relaxed">Click <strong class="text-slate-300">Start Captions</strong> to transcribe spoken words live using your browser's speech recognition.</div>`;

            els.iconMicOn.classList.remove('hidden');
            els.iconMicOff.classList.add('hidden');
            els.btnToggleMic.classList.remove('bg-rose-500/20', 'border-rose-500/40');
            els.iconCamOn.classList.remove('hidden');
            els.iconCamOff.classList.add('hidden');
            els.btnToggleCam.classList.remove('bg-rose-500/20', 'border-rose-500/40');
            els.localCamOffOverlay.classList.add('hidden');
            updateMultiUserGrid();

            els.roomView.classList.add('hidden');
            els.lobbyView.classList.remove('hidden');
            closeShareModal();
        }

        // ==========================================
        // 11. EVENT LISTENERS
        // ==========================================
        els.generateRoomBtn.addEventListener('click', generateRandomCredentials);
        els.joinRoomForm.addEventListener('submit', handleJoinRoom);

        els.togglePasswordVis.addEventListener('click', () => {
            const isPwd = els.roomPasswordInput.type === 'password';
            els.roomPasswordInput.type = isPwd ? 'text' : 'password';
            els.eyeOpen.classList.toggle('hidden', isPwd);
            els.eyeClosed.classList.toggle('hidden', !isPwd);
        });

        els.enableScheduleToggle.addEventListener('change', () => {
            const enabled = els.enableScheduleToggle.checked;
            els.scheduleFields.classList.toggle('hidden', !enabled);
            els.scheduleFields.classList.toggle('grid', enabled);
            if (enabled && !els.scheduleDatetime.value) {
                const defaultDate = new Date(Date.now() + 15 * 60 * 1000);
                const pad = n => String(n).padStart(2, '0');
                els.scheduleDatetime.value = `${defaultDate.getFullYear()}-${pad(defaultDate.getMonth() + 1)}-${pad(defaultDate.getDate())}T${pad(defaultDate.getHours())}:${pad(defaultDate.getMinutes())}`;
            }
            updateLobbyQuickShare();
        });

        els.scheduleDatetime.addEventListener('change', updateLobbyQuickShare);
        els.scheduleDuration.addEventListener('change', updateLobbyQuickShare);

        els.roomNameInput.addEventListener('input', updateLobbyQuickShare);
        els.roomIdInput.addEventListener('input', updateLobbyQuickShare);
        els.roomPasswordInput.addEventListener('input', updateLobbyQuickShare);
        els.lobbyBaseUrlInput.addEventListener('input', () => {
            els.modalBaseUrlInput.value = els.lobbyBaseUrlInput.value;
            updateLobbyQuickShare();
        });

        els.lobbyCopyLinkBtn.addEventListener('click', () => {
            copyTextToClipboard(els.lobbyDirectLinkInput.value, 'Direct invite link copied!');
        });

        els.headerCopyInviteBtn.addEventListener('click', () => {
            const { fullInviteMessage } = buildInviteLinks(
                state.roomName,
                state.roomId,
                state.roomPassword,
                state.scheduledTime,
                state.scheduledDuration,
                els.modalBaseUrlInput.value || els.lobbyBaseUrlInput.value
            );
            copyTextToClipboard(fullInviteMessage, 'Full invite & Room ID copied!');
        });

        els.activeRoomIdPill.addEventListener('click', () => {
            if (state.roomId) {
                copyTextToClipboard(state.roomId, `Room ID "${state.roomId}" copied!`);
            }
        });

        els.openShareModalBtn.addEventListener('click', openShareModal);
        els.closeShareModalBtn.addEventListener('click', closeShareModal);

        els.modalBaseUrlInput.addEventListener('input', () => {
            els.lobbyBaseUrlInput.value = els.modalBaseUrlInput.value;
            updateLobbyQuickShare();
            const activeName = state.roomName || els.roomNameInput.value.trim();
            const activeId = state.roomId || sanitizeRoomId(els.roomIdInput.value);
            const activePwd = state.roomPassword || els.roomPasswordInput.value;
            const activeSched = state.scheduledTime || (els.enableScheduleToggle.checked ? els.scheduleDatetime.value : '');
            const activeDur = state.scheduledDuration || els.scheduleDuration.value;
            const { directLink, roomLink } = buildInviteLinks(activeName, activeId, activePwd, activeSched, activeDur, els.modalBaseUrlInput.value);
            els.modalDirectLink.value = directLink;
            els.modalRoomLink.value = roomLink;
            els.modalQrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(directLink)}`;
        });

        els.copyDirectLinkBtn.addEventListener('click', () => {
            copyTextToClipboard(els.modalDirectLink.value, '1-click direct link copied!');
        });

        els.copyRoomLinkBtn.addEventListener('click', () => {
            copyTextToClipboard(els.modalRoomLink.value, 'Standard room link copied!');
        });

        els.copyFullInviteBtn.addEventListener('click', () => {
            const activeName = state.roomName || els.roomNameInput.value.trim();
            const activeId = state.roomId || sanitizeRoomId(els.roomIdInput.value);
            const activePwd = state.roomPassword || els.roomPasswordInput.value;
            const activeSched = state.scheduledTime || (els.enableScheduleToggle.checked ? els.scheduleDatetime.value : '');
            const activeDur = state.scheduledDuration || els.scheduleDuration.value;
            const { fullInviteMessage } = buildInviteLinks(activeName, activeId, activePwd, activeSched, activeDur, els.modalBaseUrlInput.value);
            copyTextToClipboard(fullInviteMessage, 'Full invitation message copied!');
        });

        els.clearSavedRoomsBtn.addEventListener('click', () => {
            localStorage.removeItem('nexusmeet_saved_rooms');
            renderSavedRoomsList();
            showToast('Saved rooms cleared.', 'info');
        });

        // In-Room Controls
        els.btnRetryMedia.addEventListener('click', retryLocalMediaInRoom);
        els.btnToggleMic.addEventListener('click', toggleMicrophone);
        els.btnToggleCam.addEventListener('click', toggleCamera);
        els.btnToggleScreen.addEventListener('click', toggleScreenShare);
        els.btnToggleTranscript.addEventListener('click', () => toggleTranscriptSidebar());
        els.closeTranscriptBtn.addEventListener('click', () => toggleTranscriptSidebar(false));
        els.toggleCaptionsBtn.addEventListener('click', () => {
            if (state.isTranscribing) stopSpeechTranscription();
            else startSpeechTranscription();
        });
        els.downloadTranscriptBtn.addEventListener('click', downloadTranscriptFile);

        els.btnToggleRecord.addEventListener('click', () => {
            if (state.isRecording) stopCallRecording();
            else startCallRecording();
        });

        els.btnToggleChat.addEventListener('click', () => toggleChatSidebar());
        els.closeChatBtn.addEventListener('click', () => toggleChatSidebar(false));
        els.chatForm.addEventListener('submit', handleSendChatMessage);
        els.btnLeaveRoom.addEventListener('click', () => leaveRoom(true));

        window.addEventListener('beforeunload', () => {
            if (state.roomId) {
                leaveRoom(true);
            }
        });

        // Initialize UI & Serverless P2P Mesh safely
        try {
            renderSavedRoomsList();
            parseInviteFromUrl();
            initSignaling();
        } catch (err) {
            console.error('Initialization error:', err);
        }
