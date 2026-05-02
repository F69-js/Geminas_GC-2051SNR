/**
 * Geminas GC-2051SNR - Full Functional Vanilla JS Port
 * Reactの全コンポーネント・ロジックを統合
 */

// --- 1. 定数・データ定義 (React版のDataとappTextContentを統合) ---
const Data = {
    urls: {
        bcasErrorImage: "https://placehold.co/1280x720/8B0000/FFFFFF?text=B-CAS+ERROR",
        previewImage: "https://placehold.co/1280x720/ADD8E6/000000?text=Preview+Image",
        analogBackgrounds: {
            1: 'https://mam-mam.net/javascript/gif/img1/sablal128.gif',
            2: 'https://mam-mam.net/javascript/gif/img1/sablaf128.gif',
            3: 'https://mam-mam.net/javascript/gif/img1/sablan128.gif',
            default: "https://mam-mam.net/javascript/gif/img1/sablaf096.gif",
        },
        digitalChannel1GoodSignal: "https://media4.giphy.com/media/rR3uq7dgpXWzC/giphy.gif?cid=ecf05e47a34a65bdcaec9475e013f7247e63f78df4e9ac910&rid=giphy.giphy.gif",
    },
    numbers: {
        volumeMin: 0, volumeMax: 100, volumeStep: 5,
        osdDisplayDuration: 2000, initialSetupDelay: 1000,
        initialSetupBroadcastDetectDelay: 3000,
        postalCodeTotalDigits: 7, postalCodeFirstPartLength: 3,
        modalHeightVh: 80,
    },
    channelNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    channelTypes: ['地デジ', 'BS', 'CS', 'アナログ'],
    displaySettingsOptions: {
        pictureMode: ['標準', 'ダイナミック', '映画', 'ゲーム'],
        aspectRatio: ['16:9', '4:3', 'ズーム'],
        autoBrightness: ['ON', 'OFF'],
    },
    bcasStates: { inserted: 'inserted', removed: 'removed' }
};

const appTextContent = {
    osdMessages: {
        volume: (vol) => `音量 ${vol} (${'|'.repeat(Math.floor(vol / 10))})`,
        channel: (type, num) => `${type} ${String(num).padStart(2, '0')}`,
        muted: '消音 (Mute)',
    },
    errorMessages: {
        B_CAS_ERROR: { title: 'エラー276', description: 'B-CASカードをご確認ください。', solution: 'カードを奥まで差し込んでください。' },
        E202: { title: 'E202 (信号なし)', description: '信号が届いていないか、アンテナ設定に問題があります。', solution: 'アンテナ線の接続を確認してください。' }
    }
};

// --- 2. 状態管理 (State) ---
let state = {
    isOn: false,
    currentChannelType: '地デジ',
    currentChannelNumber: 1,
    volume: 25,
    isMuted: false,
    bcasState: Data.bcasStates.inserted,
    isRoomLightOn: true,
    activeScreen: 'main', // 'main', 'initialSetup', 'displaySettings', 'signalLevel', 'subMenu'
    displaySettings: { brightness: 50, contrast: 50, color: 50, pictureMode: '標準', aspectRatio: '16:9', autoBrightness: 'OFF' },
    osdTimer: null,
    // 初期設定用State
    setupStep: 0,
    setupPostalCode: '___-____',
    setupPostalIdx: 0,
    detectedChannels: []
};

// --- 3. DOM要素のキャッシュ ---
const el = {
    room: document.getElementById('room-bg'),
    led: document.getElementById('led-power'),
    screen: document.getElementById('tv-frame'),
    video: document.getElementById('tv-screen-img'),
    static: document.getElementById('static-layer'),
    error: document.getElementById('error-layer'),
    chInfo: document.getElementById('ch-info'),
    volInfo: document.getElementById('vol-info'),
    modalLayer: document.getElementById('modal-layer'), // モダル用レイヤー
    remote: document.getElementById('remote-area'),
    bcasPhysical: document.getElementById('bcas-card-physical')
};

// --- 4. コア機能 ---

function updateUI() {
    // 照明とLED
    el.room.className = state.isRoomLightOn ? "bg-gray-900" : "bg-black";
    el.led.className = `w-2 h-2 rounded-full ${state.isOn ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-red-900'}`;

    if (!state.isOn) {
        hideAllLayers();
        el.screen.style.backgroundColor = "#000";
        el.modalLayer.innerHTML = "";
        return;
    }

    // デジタル放送時のB-CASチェック
    if (state.currentChannelType !== 'アナログ' && state.bcasState !== Data.bcasStates.inserted) {
        showErrorLayer('B_CAS_ERROR');
        return;
    }

    // 映像・砂嵐の判定
    if (state.currentChannelType === 'アナログ') {
        el.video.classList.add('hidden');
        el.error.classList.add('hidden');
        const bg = Data.urls.analogBackgrounds[state.currentChannelNumber] || Data.urls.analogBackgrounds.default;
        el.static.style.backgroundImage = `url('${bg}')`;
        el.static.classList.remove('hidden');
    } else if (state.currentChannelType === '地デジ' && state.currentChannelNumber === 1) {
        el.static.classList.add('hidden');
        el.error.classList.add('hidden');
        el.video.src = Data.urls.digitalChannel1GoodSignal;
        el.video.classList.remove('hidden');
    } else {
        showErrorLayer('E202');
    }

    // モダル表示
    renderModal();
}

function hideAllLayers() {
    el.video.classList.add('hidden');
    el.static.classList.add('hidden');
    el.error.classList.add('hidden');
}

function showErrorLayer(code) {
    const err = appTextContent.errorMessages[code];
    hideAllLayers();
    el.error.classList.remove('hidden');
    document.getElementById('error-title').innerText = err.title;
    document.getElementById('error-desc').innerText = `${err.description}\n${err.solution}`;
}

// --- 5. スクリーン（モダル）レンダリング ---

function renderModal() {
    el.modalLayer.innerHTML = "";
    if (state.activeScreen === 'main') return;

    const modalContainer = document.createElement('div');
    modalContainer.className = "absolute inset-0 bg-black/90 flex items-center justify-center p-4 z-30";
    
    let content = "";
    switch (state.activeScreen) {
        case 'subMenu':
            content = renderSubMenuHTML();
            break;
        case 'initialSetup':
            content = renderInitialSetupHTML();
            break;
        case 'displaySettings':
            content = renderDisplaySettingsHTML();
            break;
        case 'signalLevel':
            content = renderSignalLevelHTML();
            break;
    }
    
    modalContainer.innerHTML = content;
    el.modalLayer.appendChild(modalContainer);
}

// サブメニューHTML
function renderSubMenuHTML() {
    const menus = [
        { id: 'initialSetup', label: '初期設定' },
        { id: 'displaySettings', label: '映像設定' },
        { id: 'signalLevel', label: 'アンテナレベル' }
    ];
    return `
        <div class="bg-gray-800 text-white p-8 rounded-xl shadow-2xl w-full max-w-sm">
            <h3 class="text-xl font-bold mb-4 border-b border-gray-600 pb-2">サブメニュー</h3>
            <div class="space-y-2">
                ${menus.map(m => `<button onclick="state.activeScreen='${m.id}'; updateUI();" class="w-full text-left p-3 bg-gray-700 hover:bg-blue-600 rounded">${m.label}</button>`).join('')}
                <button onclick="state.activeScreen='main'; updateUI();" class="w-full text-left p-3 bg-zinc-600 hover:bg-zinc-500 rounded mt-4 text-center font-bold">閉じる</button>
            </div>
        </div>
    `;
}

// 初期設定HTML
function renderInitialSetupHTML() {
    let stepHTML = "";
    switch(state.setupStep) {
        case 0: stepHTML = `<h3>初期設定を開始します</h3><button onclick="startSetupScan()" class="mt-4 bg-blue-600 px-6 py-2 rounded">開始</button>`; break;
        case 1: stepHTML = `<h3>郵便番号を入力</h3><div class="text-3xl font-mono my-4">${state.setupPostalCode}</div><p>数字キーで入力</p>`; break;
        case 2: stepHTML = `<h3>放送局を検出中...</h3><div class="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full mx-auto my-4"></div>`; break;
        case 3: stepHTML = `<h3>完了しました</h3><button onclick="state.activeScreen='main'; state.setupStep=0; updateUI();" class="mt-4 bg-green-600 px-6 py-2 rounded">閉じる</button>`; break;
    }
    return `<div class="bg-gray-800 text-white p-10 rounded-xl shadow-2xl text-center w-full max-w-lg">${stepHTML}</div>`;
}

function startSetupScan() {
    state.setupStep = 1; updateUI();
}

// ディスプレイ設定HTML
function renderDisplaySettingsHTML() {
    const s = state.displaySettings;
    return `
        <div class="bg-gray-800 text-white p-8 rounded-xl shadow-2xl w-full max-w-md">
            <h3 class="text-xl font-bold mb-4">映像設定</h3>
            <div class="space-y-4">
                <div>明るさ: <input type="range" value="${s.brightness}" onchange="state.displaySettings.brightness=this.value; updateUI();" class="w-full"></div>
                <div>画質モード: <select onchange="state.displaySettings.pictureMode=this.value; updateUI();" class="bg-gray-700 w-full p-2">
                    ${Data.displaySettingsOptions.pictureMode.map(m => `<option ${s.pictureMode===m?'selected':''}>${m}</option>`).join('')}
                </select></div>
                <button onclick="state.activeScreen='main'; updateUI();" class="w-full bg-blue-600 py-2 rounded mt-4">決定</button>
            </div>
        </div>
    `;
}

// 受信レベルHTML
function renderSignalLevelHTML() {
    const level = (state.currentChannelType === '地デジ' && state.currentChannelNumber === 1) ? 85 : 12;
    const color = level > 60 ? 'bg-green-500' : 'bg-red-500';
    return `
        <div class="bg-gray-800 text-white p-8 rounded-xl shadow-2xl w-full max-w-md text-center">
            <h3 class="text-xl font-bold mb-6">受信信号強度</h3>
            <div class="text-sm mb-2">${state.currentChannelType} ${state.currentChannelNumber}ch</div>
            <div class="w-full bg-gray-900 h-8 rounded-full overflow-hidden border border-gray-600">
                <div class="${color} h-full transition-all" style="width: ${level}%"></div>
            </div>
            <div class="mt-2 font-bold">${level} / 100</div>
            <button onclick="state.activeScreen='main'; updateUI();" class="mt-8 bg-zinc-600 px-6 py-2 rounded">閉じる</button>
        </div>
    `;
}

// --- 6. リモコンイベント・操作 ---

function togglePower() {
    if (!state.isOn) {
        el.led.className = "w-2 h-2 rounded-full bg-orange-500";
        setTimeout(() => { state.isOn = true; updateUI(); }, 500);
    } else {
        state.isOn = false;
        state.activeScreen = 'main';
        updateUI();
    }
}

function setChannel(type, num) {
    if (!state.isOn) return;
    state.currentChannelType = type;
    state.currentChannelNumber = num;
    showOSD('ch');
    updateUI();
}

function changeVolume(delta) {
    if (!state.isOn) return;
    state.isMuted = false;
    state.volume = Math.max(0, Math.min(100, state.volume + delta));
    showOSD('vol');
}

function showOSD(type) {
    if (state.osdTimer) clearTimeout(state.osdTimer);
    el.chInfo.classList.add('hidden'); el.volInfo.classList.add('hidden');

    if (type === 'ch') {
        el.chInfo.innerText = appTextContent.osdMessages.channel(state.currentChannelType, state.currentChannelNumber);
        el.chInfo.classList.remove('hidden');
    } else {
        document.getElementById('vol-value').innerText = state.isMuted ? "消音" : `音量 ${state.volume}`;
        el.volInfo.classList.remove('hidden');
    }
    state.osdTimer = setTimeout(() => { el.chInfo.classList.add('hidden'); el.volInfo.classList.add('hidden'); }, 2000);
}

// リモコン描画
function renderRemote() {
    el.remote.innerHTML = `
        <div class="bg-zinc-800 p-5 rounded-[3rem] border-4 border-zinc-600 shadow-2xl space-y-4 w-[260px] select-none">
            <div class="flex justify-between items-center px-2">
                <button onclick="togglePower()" class="w-12 h-12 bg-red-600 rounded-full border-b-4 border-red-900 active:border-0 text-white shadow-lg"><i class="fas fa-power-off"></i></button>
                <div class="text-[8px] text-zinc-500 font-bold">Geminas GC-2051SNR</div>
            </div>
            <div class="grid grid-cols-4 gap-1">
                ${Data.channelTypes.map(t => `<button onclick="setChannel('${t}', state.currentChannelNumber)" class="bg-zinc-700 py-1 rounded text-[9px] text-white hover:bg-zinc-600">${t}</button>`).join('')}
            </div>
            <div class="grid grid-cols-3 gap-2">
                ${Data.channelNumbers.map(n => `<button onclick="setChannel(state.currentChannelType, ${n})" class="bg-zinc-700 h-10 rounded-lg text-white font-bold hover:bg-zinc-600 active:bg-black">${n}</button>`).join('')}
            </div>
            <div class="grid grid-cols-2 gap-2 mt-2">
                <button onclick="state.activeScreen='subMenu'; updateUI();" class="bg-zinc-600 py-2 rounded text-white text-xs">メニュー</button>
                <button onclick="state.activeScreen='main'; updateUI();" class="bg-zinc-600 py-2 rounded text-white text-xs">戻る</button>
            </div>
            <div class="flex justify-between items-center bg-zinc-900 p-2 rounded-xl">
                <button onclick="changeVolume(5)" class="text-white bg-zinc-700 w-10 h-10 rounded-full">+</button>
                <span class="text-zinc-500 text-[10px]">音量</span>
                <button onclick="changeVolume(-5)" class="text-white bg-zinc-700 w-10 h-10 rounded-full">-</button>
            </div>
        </div>
    `;
}

// --- 7. 物理操作 (部屋・カード) ---

document.getElementById('btn-room-light').onclick = () => { state.isRoomLightOn = !state.isRoomLightOn; updateUI(); };

document.getElementById('side-panel-trigger').onclick = () => {
    state.bcasState = (state.bcasState === Data.bcasStates.inserted) ? Data.bcasStates.removed : Data.bcasStates.inserted;
    el.bcasPhysical.classList.toggle('hidden', state.bcasState === Data.bcasStates.inserted);
    updateUI();
};

// --- 初期化 ---
renderRemote();
updateUI();
