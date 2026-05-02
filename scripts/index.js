// --- 1. データ定義 (Data & appTextContent の統合) ---
const Data = {
    numbers: {
        volumeMax: 100, volumeMin: 0, volumeStep: 1,
        osdDisplayDuration: 3000, initialSetupDelay: 1000, channelChangeDelay: 800,
        channelInputBufferTimeout: 1500, signalUpdateInterval: 5000,
        signalThresholdRed: 30, signalThresholdOrange: 50,
        signalRandomRangeGoodMin: 60, signalRandomRangeGoodMax: 95,
        tvScreenBorderBottom: 8, modalHeightVh: 70, dpadContinuousPressInterval: 200
    },
    bcasStates: { inserted: 'inserted', partiallyInserted: 'partially', removed: 'removed' },
    errorCodes: { bcasError: 'BCAS_ERR', e202: 'E202', e203: 'E203', e204: 'E204' },
    channelTypes: ['地デジ', 'BS', 'CS', 'アナログ'],
    helpCategories: {
        main: 'MAIN', troubleshootOptions: 'TROUBLE', symptomCategoriesList: 'SYMPTOMS',
        errorGroupsList: 'ERRORS', displaySymptomSolution: 'SYMPTOM_SOL',
        displayErrorSolution: 'ERR_SOL', howToDoList: 'HOWTO', howToDoIndexGroups: 'INDEX_GRP',
        howToDoIndexItemsList: 'INDEX_ITEMS', displayHowToSolution: 'HOWTO_SOL'
    },
    helpItemValues: { readFirst: 'READ_FIRST', tvProblem: 'TV_PROB', whatToDo: 'WHAT_TO', index: 'INDEX' },
    subMenuActions: {
        initialSetup: 'INIT', advancedSettings: 'ADV', displaySettings: 'DISP',
        otherSettings: 'OTHER', programGuide: 'EPG', mute: 'MUTE', signalLevel: 'SIGNAL', inputSelect: 'INPUT'
    },
    urls: {
        placeholderVirtualTv: 'https://placehold.jp/24/000000/ffffff/800x450.png?text=',
        placeholderNoSignal: 'https://placehold.jp/24/222222/ffffff/800x450.png?text=',
        analogBackgrounds: { default: 'https://media.giphy.com/media/oEI9uWUicLmr6/giphy.gif' },
        digitalChannel1GoodSignal: 'https://media4.giphy.com/media/rR3uq7dgpXWzC/giphy.gif?cid=ecf05e47a34a65bdcaec9475e013f7247e63f78df4e9ac910&rid=giphy.giphy.gif'
    }
};

const appTextContent = {
    osdMessages: {
        channel: (type, num) => `${type} ${num}ch`,
        volume: (val) => `音量 ${val}`,
        muted: "消音",
        brightness: (val) => `明るさ ${val}`,
        contrast: (val) => `コントラスト ${val}`,
        color: (val) => `色の濃さ ${val}`
    },
    errorMessages: {
        BCAS_ERR: { title: "B-CASカードエラー", description: "カードを正しく挿入してください。", opacity: "opacity-100" },
        E202: { title: "E202", description: "信号を受信できません。アンテナ線を確認してください。", opacity: "opacity-100" },
        E203: { title: "E203", description: "現在放送されていません。", opacity: "opacity-100" },
        E204: { title: "E204", description: "信号が不安定です。", opacity: "opacity-80" }
    },
    screenMessages: { powerOff: "Geminas", digitalNoProgram: "番組情報がありません", virtualTv: "放送受信中..." },
    readFirst: { cautionMessage: "本機を初めて使用しますか？\nテストモードを開始します。", testButtonLabel: "はい（テストモード開始）" }
};

const dummyProgramData = {
    '地デジ-1': [{ time: '19:00', title: '今日の風景', summary: '美しい風景を巡る旅。' }, { time: '20:00', title: 'ニュース９', summary: '夜の総合ニュース。' }],
    '地デジ-2': [{ time: '19:00', title: '天才！どうぶつ園', summary: '可愛い動物たちが登場。' }]
};

// --- 2. ステート管理 ---
let state = {
    isOn: false,
    currentChannel: { type: '地デジ', number: 1 },
    volume: 50, isMuted: false, previousVolume: 50,
    currentError: null,
    showSubMenu: false, showHelpModal: false, showReadFirstModal: false,
    showProgramGuide: false, showInitialSetupScreen: false,
    showDisplaySettings: false, showOtherSettings: false,
    isRoomLightOn: true,
    bcasState: Data.bcasStates.inserted,
    helpCategory: Data.helpCategories.main,
    selectedHelpItem: null,
    navigationHistory: [],
    focusedHelpItemIndex: 0,
    focusedSubMenuItemIndex: 0,
    signalLevels: {},
    isChannelSwitching: false,
    channelInputBuffer: '',
    displaySettings: { brightness: 50, contrast: 70, color: 50, pictureMode: '標準', autoBrightness: 'OFF' }
};

// --- 3. DOM参照 ---
const el = {
    roomBg: document.getElementById('room-bg'),
    tvScreenImg: document.getElementById('tv-screen-img'),
    powerOffScreen: document.getElementById('power-off-screen'),
    staticLayer: document.getElementById('static-layer'),
    errorLayer: document.getElementById('error-layer'),
    errorTitle: document.getElementById('error-title'),
    errorDesc: document.getElementById('error-desc'),
    osdLayer: document.getElementById('osd-layer'),
    chInfo: document.getElementById('ch-info'),
    volInfo: document.getElementById('vol-info'),
    volValue: document.getElementById('vol-value'),
    modalLayer: document.getElementById('modal-layer'),
    setupLayer: document.getElementById('setup-layer'),
    ledPower: document.getElementById('led-power'),
    ledSensor: document.getElementById('led-sensor'),
    bcasCard: document.getElementById('bcas-card-physical'),
    remoteArea: document.getElementById('remote-area')
};

// --- 4. ロジック関数 ---

// 初期化
function init() {
    // 信号レベルの初期化
    Data.channelTypes.forEach(type => {
        for (let i = 1; i <= 12; i++) {
            state.signalLevels[`${type}-${i}`] = 100;
        }
    });
    renderRemote();
    renderAll();
    setupEventListeners();
    
    // 信号更新タイマー
    setInterval(updateSignalLogic, Data.numbers.signalUpdateInterval);
}

// 信号レベルのランダム生成
function generateSignalLevel(type) {
    if (type === 'アナログ') return Math.floor(Math.random() * 101);
    const rand = Math.random();
    if (rand < 0.10) return Math.floor(Math.random() * Data.numbers.signalThresholdRed);
    if (rand < 0.15) return Math.floor(Math.random() * (Data.numbers.signalThresholdOrange - Data.numbers.signalThresholdRed) + Data.numbers.signalThresholdRed);
    return Math.floor(Math.random() * (Data.numbers.signalRandomRangeGoodMax - Data.numbers.signalRandomRangeGoodMin) + Data.numbers.signalRandomRangeGoodMin);
}

function updateSignalLogic() {
    if (!state.isOn) return;
    Object.keys(state.signalLevels).forEach(key => {
        state.signalLevels[key] = generateSignalLevel(key.split('-')[0]);
    });
    checkCurrentChannelError();
    renderAll();
}

function checkCurrentChannelError() {
    if (!state.isOn || state.currentChannel.type === 'アナログ') {
        if (state.currentError === Data.errorCodes.e203 || state.currentError === Data.errorCodes.e204) state.currentError = null;
        return;
    }
    const key = `${state.currentChannel.type}-${state.currentChannel.number}`;
    const level = state.signalLevels[key];
    if (level < Data.numbers.signalThresholdRed) state.currentError = Data.errorCodes.e203;
    else if (level < Data.numbers.signalThresholdOrange) state.currentError = Data.errorCodes.e204;
    else if (state.currentError === Data.errorCodes.e203 || state.currentError === Data.errorCodes.e204) state.currentError = null;
}

// OSD制御
let osdTimer = null;
function displayOsd(msg, isCh = false) {
    if (isCh) {
        el.chInfo.innerText = msg;
        el.chInfo.classList.remove('hidden');
    } else {
        el.volValue.innerText = msg;
        el.volInfo.classList.remove('hidden');
    }
    if (osdTimer) clearTimeout(osdTimer);
    osdTimer = setTimeout(() => {
        el.chInfo.classList.add('hidden');
        el.volInfo.classList.add('hidden');
    }, Data.numbers.osdDisplayDuration);
}

// --- 5. 操作ハンドラ ---

function handlePowerToggle() {
    state.isOn = !state.isOn;
    if (state.isOn) {
        state.currentError = null;
        state.bcasState = Data.bcasStates.inserted;
        checkCurrentChannelError();
    } else {
        resetModals();
    }
    renderAll();
}

function resetModals() {
    state.showSubMenu = false;
    state.showHelpModal = false;
    state.showProgramGuide = false;
    state.showReadFirstModal = false;
    state.showInitialSetupScreen = false;
}

function handleChannelChange(direction) {
    if (!state.isOn || state.isChannelSwitching) return;
    state.isChannelSwitching = true;
    renderAll();
    
    setTimeout(() => {
        const type = state.currentChannel.type;
        let num = state.currentChannel.number;
        num = direction === 'up' ? (num % 12) + 1 : (num === 1 ? 12 : num - 1);
        state.currentChannel.number = num;
        state.isChannelSwitching = false;
        state.currentError = null;
        checkCurrentChannelError();
        displayOsd(appTextContent.osdMessages.channel(type, num), true);
        renderAll();
    }, Data.numbers.channelChangeDelay);
}

function handleVolumeChange(dir) {
    if (!state.isOn) return;
    state.isMuted = false;
    state.volume = dir === 'up' 
        ? Math.min(Data.numbers.volumeMax, state.volume + Data.numbers.volumeStep)
        : Math.max(Data.numbers.volumeMin, state.volume - Data.numbers.volumeStep);
    displayOsd(state.volume);
    renderAll();
}

// --- 6. レンダリングエンジン ---

function renderAll() {
    // 部屋の照明
    el.roomBg.className = state.isRoomLightOn ? 'bg-gray-600' : 'bg-gray-900';
    document.getElementById('btn-room-light').innerText = state.isRoomLightOn ? 'ON' : 'OFF';

    // 電源・LED
    if (state.isOn) {
        el.powerOffScreen.classList.add('hidden');
        el.ledPower.className = "w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]";
        
        // 画面フィルタ
        const b = state.displaySettings.autoBrightness === 'ON' ? (state.isRoomLightOn ? 100 : 50) : state.displaySettings.brightness;
        el.tvScreenImg.style.filter = `brightness(${b}%) contrast(${state.displaySettings.contrast}%) saturate(${state.displaySettings.color}%)`;
        
        if (state.isChannelSwitching) {
            el.tvScreenImg.classList.add('hidden');
            el.staticLayer.classList.add('hidden');
        } else {
            updateScreenImage();
        }
    } else {
        el.powerOffScreen.classList.remove('hidden');
        el.tvScreenImg.classList.add('hidden');
        el.staticLayer.classList.add('hidden');
        el.ledPower.className = "w-2 h-2 rounded-full bg-red-900 shadow-none";
        el.errorLayer.classList.add('hidden');
    }

    // エラー表示
    if (state.isOn && state.currentError) {
        el.errorLayer.classList.remove('hidden');
        const err = appTextContent.errorMessages[state.currentError];
        el.errorTitle.innerText = err.title;
        el.errorDesc.innerText = err.description;
        el.errorLayer.style.opacity = state.currentError === Data.errorCodes.e204 ? "0.8" : "1";
    } else {
        el.errorLayer.classList.add('hidden');
    }

    // B-CAS物理カード
    el.bcasCard.classList.toggle('hidden', state.bcasState !== Data.bcasStates.removed);

    // モーダル管理
    renderModals();
}

function updateScreenImage() {
    if (state.currentChannel.type === 'アナログ') {
        el.tvScreenImg.classList.add('hidden');
        el.staticLayer.classList.remove('hidden');
    } else {
        el.staticLayer.classList.add('hidden');
        el.tvScreenImg.classList.remove('hidden');
        // 簡易画像切り替え
        el.tvScreenImg.src = (state.currentChannel.number === 1) 
            ? Data.urls.digitalChannel1GoodSignal 
            : Data.urls.placeholderVirtualTv + encodeURIComponent(state.currentChannel.type + state.currentChannel.number);
    }
}

function renderModals() {
    el.modalLayer.innerHTML = '';
    if (state.showSubMenu) {
        el.modalLayer.classList.remove('hidden');
        const menu = document.createElement('div');
        menu.className = "absolute left-0 top-0 bottom-0 w-64 bg-gray-900 bg-opacity-95 p-6 text-white";
        menu.innerHTML = `<h3 class="text-xl font-bold mb-4 border-b border-gray-700 pb-2">サブメニュー</h3>`;
        const items = [
            { label: '番組表', act: Data.subMenuActions.programGuide },
            { label: '初期設定', act: Data.subMenuActions.initialSetup },
            { label: '信号レベル', act: Data.subMenuActions.signalLevel },
            { label: '映像設定', act: Data.subMenuActions.displaySettings }
        ];
        items.forEach((item, idx) => {
            const b = document.createElement('button');
            b.className = `w-full text-left px-4 py-3 my-1 rounded ${state.focusedSubMenuItemIndex === idx ? 'bg-blue-600 ring-2 ring-yellow-400' : 'bg-gray-800'}`;
            b.innerText = item.label;
            b.onclick = () => handleSubMenuAction(item.act);
            menu.appendChild(b);
        });
        el.modalLayer.appendChild(menu);
    } else if (state.showProgramGuide) {
        el.modalLayer.classList.remove('hidden');
        el.modalLayer.innerHTML = `
            <div class="p-8 h-full flex flex-col text-white">
                <h2 class="text-2xl font-bold mb-4">番組表 - ${state.currentChannel.type}</h2>
                <div class="grid grid-cols-2 gap-4">
                    ${(dummyProgramData[`${state.currentChannel.type}-${state.currentChannel.number}`] || [{title:'番組情報なし', time:'--', summary:''}]).map(p => `
                        <div class="bg-gray-800 p-4 rounded">
                            <span class="text-blue-400 text-sm">${p.time}</span>
                            <h4 class="font-bold">${p.title}</h4>
                            <p class="text-xs text-gray-400">${p.summary}</p>
                        </div>
                    `).join('')}
                </div>
                <button class="mt-auto bg-gray-700 p-2 rounded" onclick="state.showProgramGuide=false;renderAll();">閉じる</button>
            </div>`;
    } else {
        el.modalLayer.classList.add('hidden');
    }
}

function handleSubMenuAction(action) {
    state.showSubMenu = false;
    if (action === Data.subMenuActions.programGuide) state.showProgramGuide = true;
    if (action === Data.subMenuActions.initialSetup) {
        alert("初期設定スキャンを開始します..."); // 簡易実装
    }
    renderAll();
}

// --- 7. リモコン描画 & イベント ---

function renderRemote() {
    el.remoteArea.innerHTML = `
        <div class="bg-gray-800 p-4 rounded-3xl border-4 border-gray-700 shadow-2xl flex flex-col gap-4 select-none">
            <div class="flex justify-between">
                <button id="rem-power" class="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg active:bg-red-800"><i class="fas fa-power-off"></i></button>
                <button id="rem-help" class="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg active:bg-blue-800 text-xs">ヘルプ</button>
            </div>
            <div class="grid grid-cols-3 gap-2">
                ${[1,2,3,4,5,6,7,8,9,10,11,12].map(n => `<button class="rem-num bg-gray-700 text-white p-2 rounded font-bold hover:bg-gray-600 active:scale-90" data-num="${n}">${n}</button>`).join('')}
            </div>
            <div class="flex justify-around bg-gray-900 p-2 rounded-xl">
                <div class="flex flex-col items-center">
                    <button id="rem-ch-up" class="p-2 text-white"><i class="fas fa-plus"></i></button>
                    <span class="text-[10px] text-gray-500">CH</span>
                    <button id="rem-ch-down" class="p-2 text-white"><i class="fas fa-minus"></i></button>
                </div>
                <div class="flex flex-col items-center">
                    <button id="rem-vol-up" class="p-2 text-white"><i class="fas fa-plus"></i></button>
                    <span class="text-[10px] text-gray-500">音量</span>
                    <button id="rem-vol-down" class="p-2 text-white"><i class="fas fa-minus"></i></button>
                </div>
            </div>
            <div class="flex flex-col items-center gap-2">
                <div class="grid grid-cols-3 gap-1">
                    <div></div><button id="rem-up" class="p-3 bg-gray-700 rounded-full text-white"><i class="fas fa-caret-up"></i></button><div></div>
                    <button id="rem-left" class="p-3 bg-gray-700 rounded-full text-white"><i class="fas fa-caret-left"></i></button>
                    <button id="rem-ok" class="p-3 bg-gray-600 rounded-full text-white font-bold text-xs">決定</button>
                    <button id="rem-right" class="p-3 bg-gray-700 rounded-full text-white"><i class="fas fa-caret-right"></i></button>
                    <div></div><button id="rem-down" class="p-3 bg-gray-700 rounded-full text-white"><i class="fas fa-caret-down"></i></button><div></div>
                </div>
            </div>
            <button id="rem-submenu" class="w-full py-2 bg-gray-600 text-white rounded text-sm font-bold">サブメニュー</button>
        </div>
    `;
}

function setupEventListeners() {
    // 物理電源ボタン
    document.getElementById('btn-physical-power').onclick = handlePowerToggle;
    
    // 部屋の照明
    document.getElementById('btn-room-light').onclick = () => {
        state.isRoomLightOn = !state.isRoomLightOn;
        renderAll();
    };

    // リモコンイベント委譲
    el.remoteArea.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;

        if (target.id === 'rem-power') handlePowerToggle();
        if (!state.isOn) return;

        if (target.id === 'rem-ch-up') handleChannelChange('up');
        if (target.id === 'rem-ch-down') handleChannelChange('down');
        if (target.id === 'rem-vol-up') handleVolumeChange('up');
        if (target.id === 'rem-vol-down') handleVolumeChange('down');
        if (target.id === 'rem-submenu') {
            state.showSubMenu = !state.showSubMenu;
            state.focusedSubMenuItemIndex = 0;
            renderAll();
        }
        if (target.id === 'rem-up' && state.showSubMenu) {
            state.focusedSubMenuItemIndex = (state.focusedSubMenuItemIndex + 3) % 4; // 簡易
            renderAll();
        }
        if (target.id === 'rem-down' && state.showSubMenu) {
            state.focusedSubMenuItemIndex = (state.focusedSubMenuItemIndex + 1) % 4;
            renderAll();
        }
        if (target.id === 'rem-ok' && state.showSubMenu) {
            const actions = [Data.subMenuActions.programGuide, Data.subMenuActions.initialSetup, Data.subMenuActions.signalLevel, Data.subMenuActions.displaySettings];
            handleSubMenuAction(actions[state.focusedSubMenuItemIndex]);
        }
        if (target.classList.contains('rem-num')) {
            const n = parseInt(target.dataset.num);
            state.currentChannel.number = n;
            checkCurrentChannelError();
            displayOsd(appTextContent.osdMessages.channel(state.currentChannel.type, n), true);
            renderAll();
        }
    });

    // サイドパネル（B-CAS抜き差しシミュレーション）
    document.getElementById('side-panel-trigger').onclick = () => {
        if (!state.isOn) return;
        if (state.bcasState === Data.bcasStates.inserted) {
            state.bcasState = Data.bcasStates.removed;
            state.currentError = Data.errorCodes.bcasError;
        } else {
            state.bcasState = Data.bcasStates.inserted;
            state.currentError = null;
            checkCurrentChannelError();
        }
        renderAll();
    };
}

// 実行
init();
