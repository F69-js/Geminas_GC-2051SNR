/**
 * Geminas GC-2051SNR - Full Functional Script
 */

// --- 1. Data & Text Content (React版から継承) ---
const Data = {
    numbers: {
        maxVolume: 100,
        osdTimeout: 3000,
        processDelay: 500,
        signalUpdateInterval: 5000
    },
    broadcastTypes: { terrestrial: '地上D', bs: 'BS', cs: 'CS', analog: 'アナログ' },
    bcasStates: { inserted: 'inserted', removed: 'removed' },
    helpCategories: { main: 'main', settings: 'settings', trouble: 'trouble' },
    subMenuActions: { displaySettings: 'displaySettings', signalLevel: 'signalLevel', manual: 'manual' }
};

const appTextContent = {
    errorMessages: {
        'E201': { title: "E201 受信できません", description: "アンテナ接続を確認してください。" },
        'E202': { title: "E202 信号が届いていません", description: "降雨による減衰の可能性があります。" },
        'BCAS_ERR': { title: "B-CASカード未挿入", description: "カードを正しく差し込んでください。" }
    },
    helpData: {
        main: { title: "電子説明書 - 目次", items: [
            { label: "初期設定について", target: 'settings' },
            { label: "困ったときは", target: 'trouble' }
        ]},
        settings: { title: "設定メニューの使いかた", items: [
            { label: "放送受信設定", desc: "信号レベル画面で確認できます。" }
        ]},
        trouble: { title: "故障かな？と思ったら", items: [
            { label: "画面が映らない", desc: "電源ランプが緑色か確認してください。" },
            { label: "E202が出る", desc: "アンテナの向きを調整してください。" }
        ]}
    }
};

const channels = [
    { number: 1, name: "Geminas総合", type: "地上D" },
    { number: 2, name: "Geminas教育", type: "地上D" },
    { number: 101, name: "BS Geminas 1", type: "BS" },
    { number: 1, name: "アナログ総合", type: "アナログ" }
];

// --- 2. State Management ---
let state = {
    isOn: false,
    currentChannelIndex: 0,
    volume: 25,
    isMuted: false,
    bcasState: Data.bcasStates.inserted,
    isRoomLightOn: true,
    isProcessing: false,
    currentMenu: null, // 'help', 'submenu', 'signal'
    helpHistory: [],
    currentHelpCategory: 'main',
    signalLevel: 82,
    osdTimer: null
};

// --- 3. DOM Elements ---
const dom = {
    screen: document.getElementById('tv-frame'),
    video: document.getElementById('tv-screen-img'),
    static: document.getElementById('static-layer'),
    error: document.getElementById('error-layer'),
    modal: document.getElementById('modal-layer'),
    led: document.getElementById('led-power'),
    room: document.getElementById('room-bg'),
    chInfo: document.getElementById('ch-info'),
    volInfo: document.getElementById('vol-info')
};

// --- 4. Logic & Handlers ---

// 電源操作
function handlePowerToggle() {
    if (state.isProcessing) return;
    state.isProcessing = true;
    
    // 消灯・点灯アニメーション
    dom.screen.style.transition = "filter 0.5s ease";
    dom.screen.style.filter = "brightness(0)";

    setTimeout(() => {
        state.isOn = !state.isOn;
        state.isProcessing = false;
        if (!state.isOn) closeAllMenus();
        updateUI();
        dom.screen.style.filter = state.isOn ? "brightness(1)" : "brightness(0)";
    }, Data.numbers.processDelay);
}

// チャンネル切り替え
function changeChannel(dir) {
    if (!state.isOn || state.isProcessing) return;
    state.currentChannelIndex = (dir === 'up') 
        ? (state.currentChannelIndex + 1) % channels.length 
        : (state.currentChannelIndex - 1 + channels.length) % channels.length;
    
    showOSD('ch');
    updateUI();
}

// 信号レベルシミュレーション
setInterval(() => {
    if (state.isOn) {
        state.signalLevel = Math.max(0, Math.min(100, state.signalLevel + (Math.random() * 10 - 5)));
        if (state.currentMenu === 'signal') renderSignalLevel();
    }
}, Data.numbers.signalUpdateInterval);

// --- 5. UI Rendering Engine ---

function updateUI() {
    // 部屋の照明反映
    dom.room.className = state.isRoomLightOn ? "bg-gray-900" : "bg-black";
    dom.led.className = `w-2 h-2 rounded-full ${state.isOn ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-red-900'}`;

    if (!state.isOn) {
        dom.video.classList.add('hidden');
        dom.static.classList.add('hidden');
        dom.error.classList.add('hidden');
        dom.modal.classList.add('hidden');
        return;
    }

    const ch = channels[state.currentChannelIndex];
    
    // エラー優先判定
    if (state.bcasState === Data.bcasStates.removed && ch.type !== 'アナログ') {
        showError('BCAS_ERR');
    } else if (state.signalLevel < 20) {
        showError('E202');
    } else if (ch.type === 'アナログ') {
        dom.video.classList.add('hidden');
        dom.static.classList.remove('hidden');
        dom.error.classList.add('hidden');
    } else {
        dom.video.classList.remove('hidden');
        dom.static.classList.add('hidden');
        dom.error.classList.add('hidden');
        dom.video.src = `https://picsum.photos/seed/${ch.number}/800/450`;
    }
}

function showError(code) {
    const err = appTextContent.errorMessages[code];
    document.getElementById('error-title').innerText = err.title;
    document.getElementById('error-desc').innerText = err.description;
    dom.error.classList.remove('hidden');
    dom.video.classList.add('hidden');
    dom.static.classList.add('hidden');
}

// OSD (画面表示)
function showOSD(type) {
    if (state.osdTimer) clearTimeout(state.osdTimer);
    const ch = channels[state.currentChannelIndex];

    if (type === 'ch') {
        dom.chInfo.innerHTML = `<span class="text-sm block">${ch.type}</span>${ch.number} ${ch.name}`;
        dom.chInfo.classList.remove('hidden');
    } else {
        document.getElementById('vol-value').innerText = state.isMuted ? "消音" : state.volume;
        dom.volInfo.classList.remove('hidden');
    }

    state.osdTimer = setTimeout(() => {
        dom.chInfo.classList.add('hidden');
        dom.volInfo.classList.add('hidden');
    }, Data.numbers.osdTimeout);
}

// --- 6. Menus & Modals (電子説明書の実装) ---

function toggleHelp() {
    if (!state.isOn) return;
    if (state.currentMenu === 'help') {
        closeAllMenus();
    } else {
        state.currentMenu = 'help';
        state.currentHelpCategory = 'main';
        state.helpHistory = [];
        renderHelp();
    }
}

function renderHelp() {
    const cat = appTextContent.helpData[state.currentHelpCategory];
    dom.modal.innerHTML = `
        <div class="p-8 h-full flex flex-col text-white">
            <div class="flex justify-between items-center border-b border-gray-700 pb-4 mb-4">
                <h2 class="text-2xl font-bold">📖 ${cat.title}</h2>
                <button onclick="closeAllMenus()" class="text-3xl">&times;</button>
            </div>
            <div class="flex-grow space-y-4">
                ${cat.items.map((item, i) => `
                    <div onclick="handleHelpSelect('${item.target}', '${item.desc}')" class="bg-gray-800 p-4 rounded-lg hover:bg-gray-700 cursor-pointer transition-colors">
                        <div class="font-bold">${item.label}</div>
                        ${item.desc ? `<div class="text-sm text-gray-400 mt-1">${item.desc}</div>` : ''}
                    </div>
                `).join('')}
            </div>
            ${state.helpHistory.length > 0 ? `<button onclick="helpBack()" class="mt-4 text-blue-400 text-left">← 戻る</button>` : ''}
        </div>
    `;
    dom.modal.classList.remove('hidden');
}

function handleHelpSelect(target, desc) {
    if (target !== 'undefined') {
        state.helpHistory.push(state.currentHelpCategory);
        state.currentHelpCategory = target;
        renderHelp();
    }
}

function helpBack() {
    if (state.helpHistory.length > 0) {
        state.currentHelpCategory = state.helpHistory.pop();
        renderHelp();
    }
}

function closeAllMenus() {
    state.currentMenu = null;
    dom.modal.classList.add('hidden');
}

// --- 7. Event Listeners (Remote & Body) ---

// リモコン描画 (HTML版の構造に合わせて注入)
document.getElementById('remote-area').innerHTML = `
    <div class="bg-zinc-800 p-4 rounded-[2rem] border-4 border-zinc-600 shadow-2xl space-y-6">
        <div class="flex justify-between">
            <button onclick="handlePowerToggle()" class="w-12 h-12 bg-red-600 rounded-full border-b-4 border-red-900 active:border-0 active:translate-y-1"></button>
            <button onclick="toggleHelp()" class="bg-blue-600 px-4 py-1 rounded text-white text-xs font-bold">電子説明書</button>
        </div>
        <div class="grid grid-cols-3 gap-2">
            ${[1,2,3,4,5,6,7,8,9,0].map(n => `<button onclick="handleNumberPress(${n})" class="bg-zinc-700 h-10 rounded text-white font-bold">${n}</button>`).join('')}
        </div>
        <div class="flex justify-around">
            <div class="flex flex-col gap-1">
                <button onclick="changeChannel('up')" class="bg-zinc-600 w-12 h-10 rounded-t">∧</button>
                <button onclick="changeChannel('down')" class="bg-zinc-600 w-12 h-10 rounded-b">∨</button>
                <span class="text-[8px] text-zinc-500 text-center">CH</span>
            </div>
            <div class="flex flex-col gap-1">
                <button onclick="handleVolume(1)" class="bg-zinc-600 w-12 h-10 rounded-t">+</button>
                <button onclick="handleVolume(-1)" class="bg-zinc-600 w-12 h-10 rounded-b">-</button>
                <span class="text-[8px] text-zinc-500 text-center">音量</span>
            </div>
        </div>
    </div>
`;

// 各種イベント紐付け
document.getElementById('btn-room-light').onclick = () => {
    state.isRoomLightOn = !state.isRoomLightOn;
    updateUI();
};

document.getElementById('side-panel-trigger').onclick = () => {
    state.bcasState = (state.bcasState === 'inserted') ? 'removed' : 'inserted';
    document.getElementById('bcas-card-physical').classList.toggle('hidden');
    updateUI();
};

// 初期起動
updateUI();
