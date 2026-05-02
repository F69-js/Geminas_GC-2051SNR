// --- 1. データ定義 ---
const Data = {
    numbers: {
        volumeMax: 100, volumeMin: 0, volumeStep: 1,
        osdDisplayDuration: 3000, channelChangeDelay: 800,
        signalUpdateInterval: 5000,
        signalThresholdRed: 30, signalThresholdOrange: 50,
        signalRandomRangeGoodMin: 60, signalRandomRangeGoodMax: 95,
        remoteControlMaxWidth: 300
    },
    bcasStates: { inserted: 'inserted', removed: 'removed' },
    errorCodes: { bcasError: 'BCAS_ERR', e202: 'E202', e203: 'E203', e204: 'E204' },
    channelTypes: ['地デジ', 'BS', 'CS', 'アナログ'],
    channelNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    subMenuActions: ['番組表', '初期設定', '信号レベル', '映像設定'],
    urls: {
        digitalStandard: 'https://media4.giphy.com/media/rR3uq7dgpXWzC/giphy.gif?cid=ecf05e47a34a65bdcaec9475e013f7247e63f78df4e9ac910&rid=giphy.giphy.gif',
        analogBackgrounds: {
            1: 'https://mam-mam.net/javascript/gif/img1/sablal128.gif',
            2: 'https://mam-mam.net/javascript/gif/img1/sablaf128.gif',
            3: 'https://mam-mam.net/javascript/gif/img1/sablan128.gif',
            default: "https://mam-mam.net/javascript/gif/img1/sablaf096.gif",
        }
    }
};

const appTextContent = {
    osdMessages: {
        channel: (type, num) => `${type} ${num}ch`,
        volume: (val) => `音量 ${val}`
    },
    remoteControlLabels: {
        power: "電源", back: "戻る", channel: "チャンネル", volume: "音量",
        ok: "決定", help: "ヘルプ", subMenu: "サブメニュー",
        terrestrial: "地デジ", bs: "BS", cs: "CS", アナログ: "アナログ"
    },
    errorMessages: {
        BCAS_ERR: { title: "B-CASカードエラー", description: "カードを正しく挿入してください。" },
        E202: { title: "E202", description: "信号を受信できません。" },
        E203: { title: "E203", description: "現在放送されていません。" },
        E204: { title: "E204", description: "信号が不安定です。" }
    }
};

// --- 2. ステート管理 ---
let state = {
    isOn: false,
    isProcessing: false,
    currentChannel: { type: '地デジ', number: 1 },
    volume: 50,
    currentError: null,
    showSubMenu: false,
    showHelp: false, // ヘルプ表示フラグ
    focusedSubMenuItemIndex: 0,
    signalLevels: {}
};

// --- 3. DOM参照 ---
const el = {
    tvScreenImg: document.getElementById('tv-screen-img'),
    powerOffScreen: document.getElementById('power-off-screen'),
    staticLayer: document.getElementById('static-layer'),
    errorLayer: document.getElementById('error-layer'),
    errorTitle: document.getElementById('error-title'),
    errorDesc: document.getElementById('error-desc'),
    chInfo: document.getElementById('ch-info'),
    volInfo: document.getElementById('vol-info'),
    volValue: document.getElementById('vol-value'),
    modalLayer: document.getElementById('modal-layer'),
    ledPower: document.getElementById('led-power'),
    remoteArea: document.getElementById('remote-area')
};

// --- 4. ロジック関数 ---

function init() {
    Data.channelTypes.forEach(type => {
        Data.channelNumbers.forEach(n => { state.signalLevels[`${type}-${n}`] = 80; });
    });
    renderRemote();
    renderAll();
    setupEventListeners();
    setInterval(updateSignalLogic, Data.numbers.signalUpdateInterval);
}

function updateSignalLogic() {
    if (!state.isOn) return;
    Object.keys(state.signalLevels).forEach(key => {
        state.signalLevels[key] = Math.floor(Math.random() * 100);
    });
    checkCurrentChannelError();
    renderAll();
}

function checkCurrentChannelError() {
    if (!state.isOn || state.currentChannel.type === 'アナログ') {
        if (state.currentError?.startsWith('E2')) state.currentError = null;
        return;
    }
    const level = state.signalLevels[`${state.currentChannel.type}-${state.currentChannel.number}`];
    if (level < Data.numbers.signalThresholdRed) state.currentError = Data.errorCodes.e203;
    else if (level < Data.numbers.signalThresholdOrange) state.currentError = Data.errorCodes.e204;
    else if (state.currentError === Data.errorCodes.e203 || state.currentError === Data.errorCodes.e204) state.currentError = null;
}

function handlePowerToggle() {
    state.isOn = !state.isOn;
    if (!state.isOn) {
        state.showSubMenu = false;
        state.showHelp = false;
        state.currentError = null;
    } else {
        checkCurrentChannelError();
    }
    renderAll();
}

function displayOsd(msg, isCh = false) {
    if (isCh) { el.chInfo.innerText = msg; el.chInfo.classList.remove('hidden'); }
    else { el.volValue.innerText = msg; el.volInfo.classList.remove('hidden'); }
    setTimeout(() => {
        el.chInfo.classList.add('hidden');
        el.volInfo.classList.add('hidden');
    }, Data.numbers.osdDisplayDuration);
}

// --- 5. レンダリングエンジン ---

function renderAll() {
    if (state.isOn) {
        el.powerOffScreen.classList.add('hidden');
        el.ledPower.className = "w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]";
        
        if (state.currentChannel.type === 'アナログ') {
            el.tvScreenImg.classList.add('hidden');
            el.staticLayer.classList.remove('hidden');
            const bg = Data.urls.analogBackgrounds[state.currentChannel.number] || Data.urls.analogBackgrounds.default;
            el.staticLayer.style.backgroundImage = `url('${bg}')`;
        } else {
            el.staticLayer.classList.add('hidden');
            el.tvScreenImg.classList.remove('hidden');
            el.tvScreenImg.src = Data.urls.digitalStandard;
        }
    } else {
        el.powerOffScreen.classList.remove('hidden');
        el.tvScreenImg.classList.add('hidden');
        el.staticLayer.classList.add('hidden');
        el.ledPower.className = "w-2 h-2 rounded-full bg-red-900";
    }

    // エラーレイヤー
    if (state.isOn && state.currentError) {
        const err = appTextContent.errorMessages[state.currentError];
        el.errorTitle.innerText = err.title;
        el.errorDesc.innerText = err.description;
        el.errorLayer.classList.remove('hidden');
        el.errorLayer.style.opacity = state.currentError === Data.errorCodes.e204 ? "0.8" : "1";
    } else {
        el.errorLayer.classList.add('hidden');
    }

    // モーダルレイヤー (サブメニュー or ヘルプ)
    el.modalLayer.classList.toggle('hidden', !state.showSubMenu && !state.showHelp);
    el.modalLayer.innerHTML = '';
    
    if (state.showSubMenu) {
        el.modalLayer.innerHTML = `
            <div class="absolute left-10 top-10 bg-gray-900 bg-opacity-95 p-6 rounded-xl text-white border-2 border-blue-500 shadow-2xl min-w-[200px]">
                <h3 class="font-bold mb-4 text-blue-400 border-b border-gray-700 pb-2">サブメニュー</h3>
                <div class="flex flex-col gap-2">
                    ${Data.subMenuActions.map((t, i) => `
                        <div class="px-4 py-2 rounded-lg transition-colors ${state.focusedSubMenuItemIndex === i ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400'}">
                            ${state.focusedSubMenuItemIndex === i ? '▶ ' : '&nbsp;&nbsp;'} ${t}
                        </div>
                    `).join('')}
                </div>
            </div>`;
    } else if (state.showHelp) {
        el.modalLayer.innerHTML = `
            <div class="absolute inset-0 flex items-center justify-center p-10 bg-black bg-opacity-80">
                <div class="bg-gray-800 p-8 rounded-2xl border border-gray-600 max-w-lg text-white">
                    <h2 class="text-2xl font-bold mb-4 flex items-center"><i class="fas fa-question-circle mr-3 text-blue-400"></i>ヘルプセンター</h2>
                    <p class="text-gray-300 mb-6">困ったときは、以下の操作をお試しください：</p>
                    <ul class="list-disc list-inside space-y-2 text-sm text-gray-400">
                        <li>映像が出ない：入力切替やチャンネルを確認してください。</li>
                        <li>E202/E203エラー：アンテナ接続を確認してください。</li>
                        <li>B-CASエラー：カードを一度抜き、奥まで挿し直してください。</li>
                    </ul>
                    <button id="help-close-btn" class="mt-8 w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold">閉じる</button>
                </div>
            </div>`;
        document.getElementById('help-close-btn').onclick = () => { state.showHelp = false; renderAll(); };
    }

    updateRemoteButtonStates();
}

function updateRemoteButtonStates() {
    const isE204Active = state.currentError === Data.errorCodes.e204;
    const isE203Active = state.currentError === Data.errorCodes.e203;
    const isChannelVolumeNumberDisabled = !state.isOn || state.isProcessing || ((isE204Active || isE203Active) && !state.showSubMenu);
    const isMenuAccessDisabled = !state.isOn || state.isProcessing || ((isE204Active || isE203Active) && !state.showSubMenu);

    document.querySelectorAll('.rem-btn-cvn').forEach(btn => btn.disabled = isChannelVolumeNumberDisabled);
    document.querySelectorAll('.rem-btn-menu').forEach(btn => btn.disabled = isMenuAccessDisabled);
    
    document.getElementById('rem-power').disabled = state.isProcessing;
    document.getElementById('rem-ok').disabled = !state.isOn || state.isProcessing;
}

// --- 6. リモコン描画 ---

function renderRemote() {
    el.remoteArea.innerHTML = `
        <div class="bg-gray-700 p-4 rounded-3xl shadow-2xl flex flex-col items-center w-full max-w-[${Data.numbers.remoteControlMaxWidth}px] mx-auto mt-8 relative">
            <div class="absolute top-2 left-2 flex flex-col items-center z-10">
                <button id="rem-power" class="w-10 h-10 rounded-full font-bold text-lg shadow-md transition-all duration-200 flex items-center justify-center bg-red-800 hover:bg-red-700 text-white">
                    <span class="flex"><span class="text-xs">・</span><span class="text-xs">・</span><span class="text-xs">・</span></span>
                </button>
                <span class="text-gray-300 text-xs mt-1">${appTextContent.remoteControlLabels.power}</span>
            </div>

            <button id="rem-back" class="rem-btn-menu absolute top-2 right-2 w-10 h-10 rounded-full bg-gray-700 hover:bg-gray-500 text-white flex items-center justify-center text-lg shadow-md disabled:opacity-50">
                <i class="fas fa-undo"></i>
            </button>

            <div class="flex justify-center items-center w-full gap-2 mb-4 mt-16">
                <div class="flex flex-col items-center">
                    <span class="text-gray-300 text-xs mb-1">CH</span>
                    <button class="rem-btn-cvn w-12 h-12 rounded-full bg-blue-600 text-white font-bold text-xs mb-1" id="rem-ch-up">+</button>
                    <button class="rem-btn-cvn w-12 h-12 rounded-full bg-blue-600 text-white font-bold text-xs" id="rem-ch-down">-</button>
                </div>

                <div class="grid grid-cols-3 grid-rows-3 gap-0 w-36 h-36 bg-gray-600 rounded-full p-2 relative">
                    <div class="col-start-2 row-start-1 flex justify-center items-start">
                        <button class="rem-btn-cvn w-9 h-9 rounded-full bg-gray-700 text-white flex items-center justify-center" id="rem-up"><i class="fas fa-chevron-up"></i></button>
                    </div>
                    <div class="col-start-1 row-start-2 flex justify-start items-center">
                        <button class="rem-btn-cvn w-9 h-9 rounded-full bg-gray-700 text-white flex items-center justify-center" id="rem-left"><i class="fas fa-chevron-left"></i></button>
                    </div>
                    <div class="col-start-2 row-start-2 flex justify-center items-center">
                        <button class="w-12 h-12 rounded-full bg-red-600 text-white font-bold text-xs shadow-md" id="rem-ok">決定</button>
                    </div>
                    <div class="col-start-3 row-start-2 flex justify-end items-center">
                        <button class="rem-btn-cvn w-9 h-9 rounded-full bg-gray-700 text-white flex items-center justify-center" id="rem-right"><i class="fas fa-chevron-right"></i></button>
                    </div>
                    <div class="col-start-2 row-start-3 flex justify-center items-end">
                        <button class="rem-btn-cvn w-9 h-9 rounded-full bg-gray-700 text-white flex items-center justify-center" id="rem-down"><i class="fas fa-chevron-down"></i></button>
                    </div>
                </div>

                <div class="flex flex-col items-center">
                    <span class="text-gray-300 text-xs mb-1">音量</span>
                    <button class="rem-btn-cvn w-12 h-12 rounded-full bg-purple-600 text-white font-bold text-xs mb-1" id="rem-vol-up">+</button>
                    <button class="rem-btn-cvn w-12 h-12 rounded-full bg-purple-600 text-white font-bold text-xs" id="rem-vol-down">-</button>
                </div>
            </div>

            <div class="grid grid-cols-3 gap-1 w-full mb-2 px-2">
                ${Data.channelNumbers.map(n => `<button class="rem-btn-cvn w-full h-12 rounded-full bg-gray-600 text-white font-bold rem-num text-sm" data-num="${n}">${n}</button>`).join('')}
            </div>

            <div class="flex flex-row gap-1 w-full justify-around mb-2 px-1">
                ${Data.channelTypes.map(t => `<button class="rem-btn-cvn flex-1 h-12 rounded-full bg-gray-600 text-white font-bold text-[0.6rem] rem-type" data-type="${t}">${t}</button>`).join('')}
            </div>

            <button id="rem-help" class="rem-btn-menu w-full h-10 rounded-full bg-gray-600 text-white font-bold text-sm mb-2">
                <i class="fas fa-question-circle mr-1"></i> ヘルプ
            </button>

            <div class="flex flex-col items-center">
                <button id="rem-submenu" class="w-10 h-10 rounded-full bg-gray-600 hover:bg-gray-500 text-white shadow-md flex items-center justify-center">
                    <div class="w-1 h-1 bg-white rounded-full"></div>
                </button>
                <span class="text-gray-300 text-xs mt-1">サブメニュー</span>
            </div>

            <div class="mt-4 text-gray-400 text-lg font-bold select-none italic">Geminas</div>
        </div>
    `;
}

// --- 7. イベントリスナー ---

function setupEventListeners() {
    el.remoteArea.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn || btn.disabled) return;

        // 電源は常に動作
        if (btn.id === 'rem-power') { handlePowerToggle(); return; }
        
        // 電源OFF時は他を受け付けない
        if (!state.isOn) return;

        // サブメニュー操作
        if (state.showSubMenu) {
            if (btn.id === 'rem-up') {
                state.focusedSubMenuItemIndex = (state.focusedSubMenuItemIndex - 1 + Data.subMenuActions.length) % Data.subMenuActions.length;
                renderAll();
                return;
            }
            if (btn.id === 'rem-down') {
                state.focusedSubMenuItemIndex = (state.focusedSubMenuItemIndex + 1) % Data.subMenuActions.length;
                renderAll();
                return;
            }
            if (btn.id === 'rem-ok') {
                console.log("選択:", Data.subMenuActions[state.focusedSubMenuItemIndex]);
                state.showSubMenu = false;
                renderAll();
                return;
            }
            if (btn.id === 'rem-back' || btn.id === 'rem-submenu') {
                state.showSubMenu = false;
                renderAll();
                return;
            }
        }

        // 通常操作
        if (btn.id === 'rem-ch-up') handleChannelChange('up');
        if (btn.id === 'rem-ch-down') handleChannelChange('down');
        if (btn.id === 'rem-vol-up') handleVolumeChange('up');
        if (btn.id === 'rem-vol-down') handleVolumeChange('down');
        if (btn.id === 'rem-submenu') { state.showSubMenu = true; state.showHelp = false; renderAll(); }
        if (btn.id === 'rem-help') { state.showHelp = true; state.showSubMenu = false; renderAll(); }
        if (btn.id === 'rem-back') { state.showHelp = false; state.showSubMenu = false; renderAll(); }
        
        if (btn.classList.contains('rem-num')) {
            state.currentChannel.number = parseInt(btn.dataset.num);
            checkCurrentChannelError();
            displayOsd(appTextContent.osdMessages.channel(state.currentChannel.type, state.currentChannel.number), true);
            renderAll();
        }

        if (btn.classList.contains('rem-type')) {
            state.currentChannel.type = btn.dataset.type;
            checkCurrentChannelError();
            displayOsd(appTextContent.osdMessages.channel(state.currentChannel.type, state.currentChannel.number), true);
            renderAll();
        }
    });
}

function handleChannelChange(dir) {
    let n = state.currentChannel.number;
    n = dir === 'up' ? (n % 12) + 1 : (n === 1 ? 12 : n - 1);
    state.currentChannel.number = n;
    checkCurrentChannelError();
    displayOsd(appTextContent.osdMessages.channel(state.currentChannel.type, n), true);
    renderAll();
}

function handleVolumeChange(dir) {
    state.volume = dir === 'up' ? Math.min(100, state.volume + 1) : Math.max(0, state.volume - 1);
    displayOsd(state.volume);
    renderAll();
}

init();
