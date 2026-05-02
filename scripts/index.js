// --- Data & appTextContent (React版からそのまま流用) ---
const Data = {
    numbers: {
        maxVolume: 100,
        osdTimeout: 3000,
        processDelay: 500,
        remoteButtonSize: { w48h24: "w-48 h-24" }
    },
    broadcastTypes: { terrestrial: '地上D', bs: 'BS', cs: 'CS', analog: 'アナログ' },
    bcasStates: { inserted: 'inserted', partiallyInserted: 'partiallyInserted', removed: 'removed' },
    helpCategories: { main: 'main', settings: 'settings', trouble: 'trouble' },
    subMenuActions: { displaySettings: 'displaySettings', signalLevel: 'signalLevel', manual: 'manual' },
    styles: { helpModalBackground: "bg-white" },
    urls: { bcasCardImage: "https://via.placeholder.com/150/FF0000/FFFFFF?text=B-CAS" }
};

const appTextContent = {
    errorMessages: {
        'E201': { title: "E201 受信できません", description: "アンテナ設定や接続を確認してください。", opacity: "opacity-100" },
        'E202': { title: "E202 信号が届いていません", description: "悪天候やアンテナの不具合の可能性があります。", opacity: "opacity-100" },
        'E203': { title: "E203 放送されていません", description: "現在、このチャンネルは放送休止中です。", opacity: "opacity-100" },
        'E204': { title: "E204 信号が不安定です", description: "ブロックノイズが発生する可能性があります。", opacity: "opacity-50" },
        'BCAS_ERR': { title: "B-CASカードを確認してください", description: "カードが正しく挿入されていません。", opacity: "opacity-100" }
    },
    bodyControlLabels: {
        power: "電源", powerLamp: "電源ランプ", brightnessSensor: "明るさセンサー",
        operationButtons: "本体操作ボタン", bcas: "B-CASスロット",
        bcasInserted: "挿入中", bcasPartiallyInserted: "半挿入", bcasRemoved: "未挿入",
        bcasOperate: "カード操作", roomLight: "部屋の照明"
    }
};

// チャンネルリスト
const channels = [
    { number: 1, name: "Geminas総合", type: "地上D" },
    { number: 2, name: "Geminas教育", type: "地上D" },
    { number: 4, name: "GTV", type: "地上D" },
    { number: 101, name: "BS Geminas 1", type: "BS" },
    { number: 1, name: "アナログ総合", type: "アナログ" }
];

// --- 状態管理 (State) ---
let state = {
    isOn: false,
    currentChannelIndex: 0,
    volume: 25,
    isMuted: false,
    bcasState: Data.bcasStates.inserted,
    isRoomLightOn: true,
    currentError: null,
    isProcessing: false,
    showSubMenu: false,
    osdTimer: null
};

// --- DOM要素の取得 ---
const el = {
    roomBg: document.getElementById('room-bg'),
    ledPower: document.getElementById('led-power'),
    powerOffScreen: document.getElementById('power-off-screen'),
    tvScreenImg: document.getElementById('tv-screen-img'),
    staticLayer: document.getElementById('static-layer'),
    errorLayer: document.getElementById('error-layer'),
    errorTitle: document.getElementById('error-title'),
    errorDesc: document.getElementById('error-desc'),
    chInfo: document.getElementById('ch-info'),
    volInfo: document.getElementById('vol-info'),
    volValue: document.getElementById('vol-value'),
    btnRoomLight: document.getElementById('btn-room-light'),
    bcasPhysical: document.getElementById('bcas-card-physical'),
    remoteArea: document.getElementById('remote-area')
};

// --- リモコンの描画 ---
function renderRemote() {
    el.remoteArea.innerHTML = `
        <div class="bg-gray-800 p-4 rounded-3xl shadow-2xl border-4 border-gray-600 flex flex-col gap-4">
            <div class="flex justify-between items-center mb-2">
                <button onclick="handlePowerToggle()" class="w-12 h-12 bg-red-600 rounded-full border-b-4 border-red-800 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center text-white">
                    <i class="fas fa-power-off"></i>
                </button>
                <div class="text-[10px] text-gray-500 font-bold uppercase">Remote Control</div>
            </div>
            
            <div class="grid grid-cols-3 gap-2">
                ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `
                    <button onclick="handleNumberPress(${n})" class="bg-gray-700 h-10 rounded-lg text-white font-bold hover:bg-gray-600 active:bg-gray-900">${n}</button>
                `).join('')}
            </div>

            <div class="flex justify-around gap-2 mt-4">
                <div class="flex flex-col items-center">
                    <button onclick="handleChannelChange('up')" class="bg-gray-600 w-12 h-10 rounded-t-xl text-white">∧</button>
                    <div class="text-[8px] text-gray-400 my-1">CH</div>
                    <button onclick="handleChannelChange('down')" class="bg-gray-600 w-12 h-10 rounded-b-xl text-white">∨</button>
                </div>
                <div class="flex flex-col items-center">
                    <button onclick="handleVolumeChange('up')" class="bg-gray-600 w-12 h-10 rounded-t-xl text-white">+</button>
                    <div class="text-[8px] text-gray-400 my-1">VOL</div>
                    <button onclick="handleVolumeChange('down')" class="bg-gray-600 w-12 h-10 rounded-b-xl text-white">-</button>
                </div>
            </div>

            <div class="grid grid-cols-2 gap-2 mt-4">
                <button onclick="toggleMute()" class="bg-gray-700 py-2 rounded text-xs text-white">消音</button>
                <button onclick="toggleSubMenu()" class="bg-blue-800 py-2 rounded text-xs text-white">メニュー</button>
            </div>
        </div>
    `;
}

// --- 主要ロジック ---

// 電源切替
function handlePowerToggle() {
    if (state.isProcessing) return;
    state.isProcessing = true;
    
    setTimeout(() => {
        state.isOn = !state.isOn;
        state.isProcessing = false;
        updateUI();
    }, Data.numbers.processDelay);
}

// チャンネル変更
function handleChannelChange(dir) {
    if (!state.isOn || state.isProcessing) return;
    if (dir === 'up') {
        state.currentChannelIndex = (state.currentChannelIndex + 1) % channels.length;
    } else {
        state.currentChannelIndex = (state.currentChannelIndex - 1 + channels.length) % channels.length;
    }
    showOSD('ch');
    updateUI();
}

function handleNumberPress(n) {
    if (!state.isOn) return;
    const found = channels.findIndex(c => c.number === n);
    if (found !== -1) {
        state.currentChannelIndex = found;
        showOSD('ch');
        updateUI();
    }
}

// 音量変更
function handleVolumeChange(dir) {
    if (!state.isOn) return;
    state.isMuted = false;
    if (dir === 'up') {
        state.volume = Math.min(state.volume + 1, Data.numbers.maxVolume);
    } else {
        state.volume = Math.max(state.volume - 1, 0);
    }
    showOSD('vol');
}

function toggleMute() {
    if (!state.isOn) return;
    state.isMuted = !state.isMuted;
    showOSD('vol');
}

// OSD表示
function showOSD(type) {
    if (state.osdTimer) clearTimeout(state.osdTimer);
    
    if (type === 'ch') {
        const ch = channels[state.currentChannelIndex];
        el.chInfo.innerText = `${ch.number} ${ch.name}`;
        el.chInfo.classList.remove('hidden');
    } else {
        el.volValue.innerText = state.isMuted ? "消音" : state.volume;
        el.volInfo.classList.remove('hidden');
    }

    state.osdTimer = setTimeout(() => {
        el.chInfo.classList.add('hidden');
        el.volInfo.classList.add('hidden');
    }, Data.numbers.osdTimeout);
}

// UI更新 (全ての状態を反映)
function updateUI() {
    // 部屋の照明
    if (state.isRoomLightOn) {
        el.roomBg.classList.replace('bg-black', 'bg-gray-900');
        el.btnRoomLight.innerText = "ON";
        el.btnRoomLight.classList.replace('bg-gray-600', 'bg-yellow-500');
    } else {
        el.roomBg.classList.replace('bg-gray-900', 'bg-black');
        el.btnRoomLight.innerText = "OFF";
        el.btnRoomLight.classList.replace('bg-yellow-500', 'bg-gray-600');
    }

    // 電源ランプ
    el.ledPower.className = `w-2 h-2 rounded-full transition-colors duration-300 ${state.isOn ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-red-900'}`;

    if (!state.isOn) {
        el.powerOffScreen.classList.remove('hidden');
        el.tvScreenImg.classList.add('hidden');
        el.staticLayer.classList.add('hidden');
        el.errorLayer.classList.add('hidden');
        return;
    }

    // 電源ON時の処理
    el.powerOffScreen.classList.add('hidden');
    const ch = channels[state.currentChannelIndex];

    // B-CAS確認
    if (state.bcasState !== Data.bcasStates.inserted && ch.type !== 'アナログ') {
        showError('BCAS_ERR');
        return;
    }

    // チャンネル種別ごとの表示
    if (ch.type === 'アナログ') {
        el.tvScreenImg.classList.add('hidden');
        el.staticLayer.classList.remove('hidden');
        el.errorLayer.classList.add('hidden');
    } else {
        el.staticLayer.classList.add('hidden');
        // 本来はここで画像を切り替え
        el.tvScreenImg.src = "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=800";
        el.tvScreenImg.classList.remove('hidden');
        el.errorLayer.classList.add('hidden');
    }
}

function showError(code) {
    const err = appTextContent.errorMessages[code];
    el.errorTitle.innerText = err.title;
    el.errorDesc.innerText = err.description;
    el.errorLayer.classList.remove('hidden');
    el.tvScreenImg.classList.add('hidden');
}

// B-CASカード操作
document.getElementById('side-panel-trigger').addEventListener('click', () => {
    if (state.bcasState === Data.bcasStates.inserted) {
        state.bcasState = Data.bcasStates.removed;
        el.bcasPhysical.classList.remove('hidden');
    } else {
        state.bcasState = Data.bcasStates.inserted;
        el.bcasPhysical.classList.add('hidden');
    }
    updateUI();
});

// 照明ボタン
el.btnRoomLight.addEventListener('click', () => {
    state.isRoomLightOn = !state.isRoomLightOn;
    updateUI();
});

// 本体電源ボタン
document.getElementById('btn-physical-power').addEventListener('click', handlePowerToggle);

// 初期化
renderRemote();
updateUI();
