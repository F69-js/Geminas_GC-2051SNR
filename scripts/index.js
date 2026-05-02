// --- 1. データ定義 ---
const Data = {
    numbers: {
        volumeMax: 100, volumeMin: 0, volumeStep: 1,
        osdDisplayDuration: 3000,
        signalUpdateInterval: 5000,
        signalThresholdRed: 30, signalThresholdOrange: 50,
        remoteControlMaxWidth: 300,
        dpadContinuousPressInterval: 100, // 長押し時の間隔
        dpadContinuousPressStartDelay: 500 // 長押し判定までの時間
    },
    displaySettingsOptions: {
        pictureMode: ['標準', 'ダイナミック', '映画', 'ゲーム'],
        aspectRatio: ['16:9', '4:3', 'ズーム'],
        autoBrightness: ['OFF', 'ON']
    },
    errorCodes: { bcasError: 'BCAS_ERR', e202: 'E202', e203: 'E203', e204: 'E204' },
    channelTypes: ['地デジ', 'BS', 'CS', 'アナログ'],
    channelNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    subMenuActions: ['番組表', '初期設定', '信号レベル', '映像設定'],
    urls: {
        digitalStandard: 'https://media4.giphy.com/media/rR3uq7dgpXWzC/giphy.gif?cid=ecf05e47a34a65bdcaec9475e013f7247e63f78df4e9ac910&rid=giphy.giphy.gif',
        previewImage: 'https://images.unsplash.com/photo-1509233725247-49e657c54213?auto=format&fit=crop&w=800&q=80',
        analogBackgrounds: {
            1: 'https://mam-mam.net/javascript/gif/img1/sablal128.gif',
            2: 'https://mam-mam.net/javascript/gif/img1/sablaf128.gif',
            3: 'https://mam-mam.net/javascript/gif/img1/sablan128.gif',
            default: "https://mam-mam.net/javascript/gif/img1/sablaf096.gif",
        }
    }
};

const appTextContent = {
    displaySettingLabels: {
        display: "映像設定", brightness: "明るさ", contrast: "コントラスト", color: "色の濃さ",
        pictureMode: "映像モード", aspectRatio: "アスペクト比", autoBrightness: "明るさ自動調整",
        preview: "プレビューで調整", back: "戻る",
        autoBrightnessDescription: "周囲の明るさに合わせて画面を調整します。"
    },
    osdMessages: {
        channel: (type, num) => `${type} ${num}ch`,
        volume: (val) => `音量 ${val}`
    },
    errorMessages: {
        BCAS_ERR: { title: "B-CASカードエラー", description: "カードを正しく挿入してください。" },
        E203: { title: "E203", description: "現在放送されていません。" },
        E204: { title: "E204", description: "信号が不安定です。" }
    }
};

// --- 2. ステート管理 ---
let state = {
    isOn: false,
    currentChannel: { type: '地デジ', number: 1 },
    volume: 50,
    currentError: null,
    showSubMenu: false,
    showHelp: false,
    showDisplaySettings: false, // 映像設定画面の表示フラグ
    showPreview: false,         // プレビューモードのフラグ
    focusedSubMenuItemIndex: 0,
    focusedSettingIndex: 0,     // 映像設定内のカーソル
    displaySettings: {
        brightness: 50, contrast: 50, color: 50,
        pictureMode: '標準', aspectRatio: '16:9', autoBrightness: 'OFF'
    },
    signalLevels: {}
};

// 長押し用タイマー
let dpadTimer = null;
let dpadInterval = null;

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
        state.showDisplaySettings = false;
        state.showPreview = false;
        state.currentError = null;
    } else {
        checkCurrentChannelError();
    }
    renderAll();
}

// 映像設定の変更処理
function updateDisplaySetting(direction) {
    const settingsList = [
        { key: 'brightness', type: 'range', min: 0, max: 100, step: 2 },
        { key: 'contrast', type: 'range', min: 0, max: 100, step: 2 },
        { key: 'color', type: 'range', min: 0, max: 100, step: 2 },
        { key: 'pictureMode', type: 'select', options: Data.displaySettingsOptions.pictureMode },
        { key: 'aspectRatio', type: 'select', options: Data.displaySettingsOptions.aspectRatio },
        { key: 'autoBrightness', type: 'select', options: Data.displaySettingsOptions.autoBrightness }
    ];

    const current = settingsList[state.focusedSettingIndex];
    if (!current) return;

    if (current.type === 'range') {
        const delta = direction === 'right' ? current.step : -current.step;
        state.displaySettings[current.key] = Math.min(current.max, Math.max(current.min, state.displaySettings[current.key] + delta));
    } else {
        const idx = current.options.indexOf(state.displaySettings[current.key]);
        let newIdx = direction === 'right' ? (idx + 1) % current.options.length : (idx - 1 + current.options.length) % current.options.length;
        state.displaySettings[current.key] = current.options[newIdx];
    }
    renderAll();
}

// --- 5. レンダリングエンジン ---

function renderAll() {
    if (state.isOn) {
        el.powerOffScreen.classList.add('hidden');
        el.ledPower.className = "w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]";
        
        // 映像設定（明るさ等）を実際の画面に反映
        const filterStr = `brightness(${state.displaySettings.brightness * 1.5}%) contrast(${state.displaySettings.contrast * 1.5}%) saturate(${state.displaySettings.color * 1.5}%)`;
        el.tvScreenImg.style.filter = filterStr;
        el.staticLayer.style.filter = filterStr;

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

    // エラー
    if (state.isOn && state.currentError) {
        const err = appTextContent.errorMessages[state.currentError];
        el.errorTitle.innerText = err.title;
        el.errorDesc.innerText = err.description;
        el.errorLayer.classList.remove('hidden');
    } else {
        el.errorLayer.classList.add('hidden');
    }

    // モーダル管理
    renderModals();
    updateRemoteButtonStates();
}

function renderModals() {
    el.modalLayer.classList.toggle('hidden', !state.showSubMenu && !state.showHelp && !state.showDisplaySettings);
    el.modalLayer.innerHTML = '';

    if (state.showSubMenu) {
        el.modalLayer.innerHTML = `
            <div class="absolute left-10 top-10 bg-gray-900 bg-opacity-95 p-6 rounded-xl text-white border-2 border-blue-500 shadow-2xl min-w-[200px]">
                <h3 class="font-bold mb-4 text-blue-400 border-b border-gray-700 pb-2">サブメニュー</h3>
                <div class="flex flex-col gap-2">
                    ${Data.subMenuActions.map((t, i) => `
                        <div class="px-4 py-2 rounded-lg ${state.focusedSubMenuItemIndex === i ? 'bg-blue-600' : 'text-gray-400'}">
                            ${state.focusedSubMenuItemIndex === i ? '▶ ' : '&nbsp;&nbsp;'} ${t}
                        </div>
                    `).join('')}
                </div>
            </div>`;
    } else if (state.showDisplaySettings) {
        const settingsKeys = [
            { key: 'brightness', label: '明るさ' },
            { key: 'contrast', label: 'コントラスト' },
            { key: 'color', label: '色の濃さ' },
            { key: 'pictureMode', label: '映像モード' },
            { key: 'aspectRatio', label: 'アスペクト比' },
            { key: 'autoBrightness', label: '明るさ自動調整' }
        ];

        el.modalLayer.innerHTML = `
            <div class="absolute inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center p-4">
                <div class="bg-gray-800 text-white p-8 rounded-xl shadow-2xl w-full max-w-lg flex flex-col">
                    <h3 class="text-2xl font-bold mb-6 text-center border-b border-gray-700 pb-4">${appTextContent.displaySettingLabels.display}</h3>
                    
                    ${state.showPreview ? `
                        <div class="flex-grow flex flex-col items-center justify-center">
                            <div class="w-full aspect-video bg-gray-700 rounded-lg overflow-hidden relative shadow-inner" 
                                 style="filter: brightness(${state.displaySettings.brightness * 1.5}%) contrast(${state.displaySettings.contrast * 1.5}%) saturate(${state.displaySettings.color * 1.5}%)">
                                <img src="${Data.urls.previewImage}" class="w-full h-full object-cover" />
                            </div>
                            <p class="text-sm mt-4 text-yellow-400">左右キーで調整 / 決定キーで一覧に戻る</p>
                        </div>
                    ` : `
                        <div class="space-y-2">
                            ${settingsKeys.map((s, i) => `
                                <div class="flex justify-between items-center px-4 py-3 rounded-lg ${state.focusedSettingIndex === i ? 'bg-blue-700 border-2 border-yellow-400' : 'bg-gray-700'}">
                                    <span>${s.label}</span>
                                    <span class="font-bold text-blue-300">${state.displaySettings[s.key]}</span>
                                </div>
                            `).join('')}
                            <div class="px-4 py-3 rounded-lg transition-all ${state.focusedSettingIndex === 6 ? 'bg-blue-700 border-2 border-yellow-400' : 'bg-gray-700'}">
                                プレビューで調整
                            </div>
                        </div>
                    `}
                    <button id="close-display-settings" class="mt-6 bg-red-600 py-2 rounded-lg font-bold">閉じる</button>
                </div>
            </div>`;
        document.getElementById('close-display-settings').onclick = () => { state.showDisplaySettings = false; renderAll(); };
    } else if (state.showHelp) {
        // ... (Help rendering from previous version)
        el.modalLayer.innerHTML = `<div class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80"><div class="bg-gray-800 p-8 rounded-xl text-white"><h2>ヘルプ</h2><button id="close-help" class="mt-4 bg-blue-600 px-4 py-2 rounded">閉じる</button></div></div>`;
        document.getElementById('close-help').onclick = () => { state.showHelp = false; renderAll(); };
    }
}

function updateRemoteButtonStates() {
    const isE204Active = state.currentError === Data.errorCodes.e204;
    const isE203Active = state.currentError === Data.errorCodes.e203;
    const isLocked = !state.isOn || ((isE204Active || isE203Active) && !state.showSubMenu && !state.showDisplaySettings);

    document.querySelectorAll('.rem-btn-cvn').forEach(btn => btn.disabled = isLocked);
    document.getElementById('rem-ok').disabled = !state.isOn;
}

// --- 6. リモコン描画 ---
function renderRemote() {
    el.remoteArea.innerHTML = `
        <div class="bg-gray-700 p-4 rounded-3xl shadow-2xl flex flex-col items-center w-full max-w-[300px] mx-auto mt-8 relative">
            <div class="absolute top-2 left-2 flex flex-col items-center">
                <button id="rem-power" class="w-10 h-10 rounded-full font-bold bg-red-800 hover:bg-red-700 text-white shadow-md flex items-center justify-center">
                    <span class="text-[8px]">●●●</span>
                </button>
                <span class="text-gray-300 text-[10px] mt-1">電源</span>
            </div>

            <button id="rem-back" class="absolute top-2 right-2 w-10 h-10 rounded-full bg-gray-700 text-white flex items-center justify-center shadow-md">
                <i class="fas fa-undo"></i>
            </button>

            <div class="flex justify-center items-center w-full gap-2 mb-4 mt-14">
                <div class="flex flex-col items-center">
                    <button class="rem-btn-cvn w-12 h-12 rounded-full bg-blue-600 text-white text-xs mb-1" id="rem-ch-up">CH+</button>
                    <button class="rem-btn-cvn w-12 h-12 rounded-full bg-blue-600 text-white text-xs" id="rem-ch-down">CH-</button>
                </div>

                <div class="grid grid-cols-3 grid-rows-3 w-36 h-36 bg-gray-600 rounded-full p-2">
                    <button class="rem-btn-cvn col-start-2 row-start-1 w-9 h-9 rounded-full bg-gray-700 text-white m-auto" id="rem-up"><i class="fas fa-chevron-up"></i></button>
                    <button class="rem-btn-cvn col-start-1 row-start-2 w-9 h-9 rounded-full bg-gray-700 text-white m-auto" id="rem-left"><i class="fas fa-chevron-left"></i></button>
                    <button class="col-start-2 row-start-2 w-12 h-12 rounded-full bg-red-600 text-white font-bold text-xs m-auto" id="rem-ok">決定</button>
                    <button class="rem-btn-cvn col-start-3 row-start-2 w-9 h-9 rounded-full bg-gray-700 text-white m-auto" id="rem-right"><i class="fas fa-chevron-right"></i></button>
                    <button class="rem-btn-cvn col-start-2 row-start-3 w-9 h-9 rounded-full bg-gray-700 text-white m-auto" id="rem-down"><i class="fas fa-chevron-down"></i></button>
                </div>

                <div class="flex flex-col items-center">
                    <button class="rem-btn-cvn w-12 h-12 rounded-full bg-purple-600 text-white text-xs mb-1" id="rem-vol-up">音+</button>
                    <button class="rem-btn-cvn w-12 h-12 rounded-full bg-purple-600 text-white text-xs" id="rem-vol-down">音-</button>
                </div>
            </div>

            <div class="grid grid-cols-3 gap-1 w-full mb-2">
                ${[1,2,3,4,5,6,7,8,9,10,11,12].map(n => `<button class="rem-btn-cvn h-10 rounded-full bg-gray-600 text-white text-sm rem-num" data-num="${n}">${n}</button>`).join('')}
            </div>

            <button id="rem-help" class="w-full h-10 rounded-full bg-gray-600 text-white text-sm mb-2">ヘルプ</button>

            <button id="rem-submenu" class="w-10 h-10 rounded-full bg-gray-600 text-white flex items-center justify-center">
                <div class="w-1 h-1 bg-white rounded-full"></div>
            </button>
            <span class="text-gray-300 text-[10px] mt-1">サブメニュー</span>
        </div>
    `;
}

// --- 7. イベントリスナー ---
function setupEventListeners() {
    el.remoteArea.addEventListener('mousedown', (e) => {
        const btn = e.target.closest('button');
        if (!btn || btn.disabled) return;

        if (btn.id === 'rem-power') { handlePowerToggle(); return; }
        if (!state.isOn) return;

        // DPAD操作
        if (['rem-up', 'rem-down', 'rem-left', 'rem-right'].includes(btn.id)) {
            const dir = btn.id.replace('rem-', '');
            handleDpadAction(dir);
            
            // 長押し処理開始
            dpadTimer = setTimeout(() => {
                dpadInterval = setInterval(() => handleDpadAction(dir), Data.numbers.dpadContinuousPressInterval);
            }, Data.numbers.dpadContinuousPressStartDelay);
        }
    });

    window.addEventListener('mouseup', () => {
        clearTimeout(dpadTimer);
        clearInterval(dpadInterval);
    });

    el.remoteArea.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn || btn.disabled || !state.isOn) return;

        if (btn.id === 'rem-ok') handleOkAction();
        if (btn.id === 'rem-submenu') { state.showSubMenu = !state.showSubMenu; state.showDisplaySettings = false; renderAll(); }
        if (btn.id === 'rem-help') { state.showHelp = true; renderAll(); }
        if (btn.id === 'rem-back') handleBackAction();
        if (btn.classList.contains('rem-num')) {
            state.currentChannel.number = parseInt(btn.dataset.num);
            checkCurrentChannelError();
            renderAll();
        }
    });
}

function handleDpadAction(dir) {
    if (state.showSubMenu) {
        if (dir === 'up') state.focusedSubMenuItemIndex = (state.focusedSubMenuItemIndex - 1 + 4) % 4;
        if (dir === 'down') state.focusedSubMenuItemIndex = (state.focusedSubMenuItemIndex + 1) % 4;
    } else if (state.showDisplaySettings) {
        if (state.showPreview) {
            if (dir === 'left' || dir === 'right') updateDisplaySetting(dir);
        } else {
            if (dir === 'up') state.focusedSettingIndex = (state.focusedSettingIndex - 1 + 7) % 7;
            if (dir === 'down') state.focusedSettingIndex = (state.focusedSettingIndex + 1) % 7;
            if (dir === 'left' || dir === 'right') updateDisplaySetting(dir);
        }
    } else {
        if (dir === 'up') handleChannelChange('up');
        if (dir === 'down') handleChannelChange('down');
    }
    renderAll();
}

function handleOkAction() {
    if (state.showSubMenu) {
        if (state.focusedSubMenuItemIndex === 3) { // 映像設定
            state.showSubMenu = false;
            state.showDisplaySettings = true;
            state.focusedSettingIndex = 0;
        } else {
            state.showSubMenu = false;
        }
    } else if (state.showDisplaySettings) {
        if (state.showPreview) state.showPreview = false;
        else if (state.focusedSettingIndex === 6) state.showPreview = true;
        else state.showDisplaySettings = false;
    }
    renderAll();
}

function handleBackAction() {
    if (state.showPreview) state.showPreview = false;
    else if (state.showDisplaySettings) state.showDisplaySettings = false;
    else if (state.showSubMenu) state.showSubMenu = false;
    else if (state.showHelp) state.showHelp = false;
    renderAll();
}

function handleChannelChange(dir) {
    let n = state.currentChannel.number;
    state.currentChannel.number = dir === 'up' ? (n % 12) + 1 : (n === 1 ? 12 : n - 1);
    checkCurrentChannelError();
    renderAll();
}

init();
