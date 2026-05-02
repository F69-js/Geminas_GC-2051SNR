/**
 * Geminas GC-2051SNR - Full Functional Port (React Logic to Vanilla JS)
 */

// --- 1. 定数データの完全定義 ---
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
        placeholderNoSignal: "https://placehold.co/1280x720/000000/FFFFFF?text=",
        placeholderVirtualTv: "https://placehold.co/1280x720/000000/FFFFFF?text=",
        placeholderImageError: "https://placehold.co/1280x720/333333/FFFFFF?text=",
        placeholderTestingMode: "https://placehold.co/1280x720/ADD8E6/ADD8E6?text=",
        fontAwesome: "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.3/css/all.min.css",
        googleFontsInter: "https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap",
        bcasCardImage: "https://placehold.co/100x60/8B0000/FFFFFF?text=B-CAS",
    },
    numbers: {
        volumeMin: 0, volumeMax: 100, volumeStep: 5,
        osdDisplayDuration: 2000, channelChangeDelay: 2000,
        initialSetupDelay: 1000, initialSetupBroadcastDetectDelay: 3000,
        channelInputBufferTimeout: 800, signalUpdateInterval: 500,
        noSignalBlinkInterval: 500, meterHeight: 150, meterWidth: 24,
        signalThresholdRed: 10,
        signalThresholdOrange: 45,
        signalThresholdYellow: 75,
        signalRandomChanceRed: 0.05, signalRandomRangeRed: 25,
        signalRandomRangeGoodMin: 60, signalRandomRangeGoodMax: 100,
        remoteControlMaxWidth: 300, tvScreenBorderBottom: 4,
        modalHeightVh: 80, postalCodeFirstPartLength: 3, postalCodeTotalDigits: 7,
        dpadContinuousPressInterval: 100, dpadContinuousPressStartDelay: 500,
        remoteButtonSize: { w48h24: 'w-48 h-24' }
    },
    channelNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    channelTypes: ['地デジ', 'BS', 'CS', 'アナログ'],
    displaySettingsOptions: {
        pictureMode: ['標準', 'ダイナミック', '映画', 'ゲーム'],
        aspectRatio: ['16:9', '4:3', 'ズーム'],
        autoBrightness: ['ON', 'OFF'],
    },
    bcasStates: { inserted: 'inserted', partiallyInserted: 'partially_inserted', removed: 'removed' },
    errorCodes: { bcasError: 'B_CAS_ERROR', e202: 'E202', e204: 'E204', e203: 'E203' },
    subMenuActions: {
        initialSetup: 'initial_setup', advancedSettings: 'advanced_settings',
        displaySettings: 'display_settings', remoteSettings: 'remote_settings',
        otherSettings: 'other_settings', programGuide: 'program_guide',
        mute: 'mute', signalLevel: 'signal_level', inputSelect: 'input_select',
    },
    helpCategories: {
        main: 'main', troubleshootOptions: 'troubleshoot_options',
        symptomCategoriesList: 'symptom_categories_list', errorGroupsList: 'error_groups_list',
        displaySymptomsForCategory: 'display_symptoms_for_category', troubleshootErrorIndexItemsList: 'troubleshoot_error_index_items_list',
        displayErrorSolution: 'display_error_solution', howToDoList: 'how_to_do_list',
        howToDoIndexGroups: 'how_to_do_index_groups', howToDoIndexItemsList: 'how_to_do_index_items_list',
        displayHowToSolution: 'display_how_to_solution', readFirstModal: 'read_first_modal',
    }
};

const appTextContent = {
    osdMessages: {
        volume: (vol) => `音量 ${vol} (${'|'.repeat(Math.floor(vol / 10))})`,
        channel: (type, num) => `${type} ${String(num).padStart(2, '0')}`,
        muted: '消音 (Mute)',
    },
    screenMessages: {
        noSignal: '信号がありません (E202)',
        broadcastingEnd: '放送を終了しました',
        bcasError: 'B-CASカードを正しく挿入してください'
    },
    remoteControlLabels: {
        power: '電源', terrestrial: '地デジ', bs: 'BS', cs: 'CS', analog: 'アナログ',
        help: 'ヘルプ', subMenu: 'サブメニュー', mute: '消音', back: '戻る'
    },
    errorMessages: {
        B_CAS_ERROR: { title: 'エラー276', description: 'B-CASカードをご確認ください。', solution: 'B-CASカードを一度抜き、再度奥までしっかりと挿し込んでください。' },
        E202: { title: 'E202 (受信できません)', description: '信号が届いていないか、アンテナの設定が正しくありません。', solution: 'アンテナの接続を確認してください。' }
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
    isProcessing: false,
    osdTimer: null
};

// --- 3. DOM要素の取得 ---
const el = {
    room: document.getElementById('room-bg'),
    led: document.getElementById('led-power'),
    screen: document.getElementById('tv-frame'),
    video: document.getElementById('tv-screen-img'),
    static: document.getElementById('static-layer'),
    error: document.getElementById('error-layer'),
    chInfo: document.getElementById('ch-info'),
    volInfo: document.getElementById('vol-info'),
    remote: document.getElementById('remote-area'),
    bcasPhysical: document.getElementById('bcas-card-physical')
};

// --- 4. メインロジック ---

function togglePower() {
    if (state.isProcessing) return;
    state.isProcessing = true;

    if (!state.isOn) {
        // 電源ONシーケンス
        el.led.className = "w-2 h-2 rounded-full bg-orange-500"; // 起動中
        setTimeout(() => {
            state.isOn = true;
            state.isProcessing = false;
            updateUI();
        }, Data.numbers.initialSetupDelay);
    } else {
        // 電源OFFシーケンス
        state.isOn = false;
        state.isProcessing = false;
        updateUI();
    }
}

function setChannel(type, number) {
    if (!state.isOn) return;
    state.currentChannelType = type;
    state.currentChannelNumber = number;
    showOSD('ch');
    updateUI();
}

function changeVolume(delta) {
    if (!state.isOn) return;
    state.isMuted = false;
    state.volume = Math.max(Data.numbers.volumeMin, Math.min(Data.numbers.volumeMax, state.volume + delta));
    showOSD('vol');
}

function toggleMute() {
    if (!state.isOn) return;
    state.isMuted = !state.isMuted;
    showOSD('vol');
}

function showOSD(type) {
    if (state.osdTimer) clearTimeout(state.osdTimer);
    
    if (type === 'ch') {
        el.chInfo.innerText = appTextContent.osdMessages.channel(state.currentChannelType, state.currentChannelNumber);
        el.chInfo.classList.remove('hidden');
        el.volInfo.classList.add('hidden');
    } else {
        document.getElementById('vol-value').innerText = state.isMuted ? appTextContent.osdMessages.muted : appTextContent.osdMessages.volume(state.volume);
        el.volInfo.classList.remove('hidden');
        el.chInfo.classList.add('hidden');
    }

    state.osdTimer = setTimeout(() => {
        el.chInfo.classList.add('hidden');
        el.volInfo.classList.add('hidden');
    }, Data.numbers.osdDisplayDuration);
}

/**
 * 画面描画の核心ロジック
 * Reactのレンダー関数に相当
 */
function updateUI() {
    // 1. LED・照明状態
    el.room.className = state.isRoomLightOn ? "bg-gray-900" : "bg-black";
    el.led.className = `w-2 h-2 rounded-full ${state.isOn ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-red-900'}`;

    // 2. 電源OFF時の処理
    if (!state.isOn) {
        el.video.classList.add('hidden');
        el.static.classList.add('hidden');
        el.error.classList.add('hidden');
        el.screen.style.backgroundColor = "#000";
        return;
    }

    // 3. B-CASエラー判定 (デジタル放送のみ)
    if (state.currentChannelType !== 'アナログ' && state.bcasState !== Data.bcasStates.inserted) {
        showError('B_CAS_ERROR');
        return;
    }

    // 4. 放送種別ごとの表示判定
    if (state.currentChannelType === 'アナログ') {
        // アナログ放送：すべて砂嵐。ch1,2,3は個別URL、それ以外はdefault
        el.video.classList.add('hidden');
        el.error.classList.add('hidden');
        const bg = Data.urls.analogBackgrounds[state.currentChannelNumber] || Data.urls.analogBackgrounds.default;
        el.static.style.backgroundImage = `url('${bg}')`;
        el.static.classList.remove('hidden');
    } 
    else if (state.currentChannelType === '地デジ' && state.currentChannelNumber === 1) {
        // 地デジ1chのみ正常表示
        el.static.classList.add('hidden');
        el.error.classList.add('hidden');
        el.video.src = Data.urls.digitalChannel1GoodSignal;
        el.video.classList.remove('hidden');
    } 
    else {
        // それ以外のデジタル放送 (地デジ2ch~, BS, CS) は「信号なし」
        showError('E202');
    }
}

function showError(code) {
    const err = appTextContent.errorMessages[code];
    el.video.classList.add('hidden');
    el.static.classList.add('hidden');
    el.error.classList.remove('hidden');
    document.getElementById('error-title').innerText = err.title;
    document.getElementById('error-desc').innerText = `${err.description}\n${err.solution}`;
}

// --- 5. リモコン描画 & イベント ---

function renderRemote() {
    const labels = appTextContent.remoteControlLabels;
    const channels = Data.channelNumbers;
    
    let html = `
        <div class="bg-zinc-800 p-5 rounded-[3rem] border-4 border-zinc-600 shadow-2xl space-y-6 select-none" style="max-width: ${Data.numbers.remoteControlMaxWidth}px">
            <div class="flex justify-between items-center px-4">
                <button onclick="togglePower()" class="w-14 h-14 bg-red-600 rounded-full border-b-4 border-red-900 active:border-0 active:translate-y-1 text-white text-xl shadow-lg">
                    <i class="fas fa-power-off"></i>
                </button>
                <div class="text-[10px] text-zinc-500 font-bold tracking-tighter">Geminas GC-2051SNR</div>
            </div>

            <div class="grid grid-cols-4 gap-1 px-2">
                <button onclick="setChannel('地デジ', state.currentChannelNumber)" class="bg-zinc-700 py-2 rounded text-[10px] text-blue-400 font-bold hover:bg-zinc-600">${labels.terrestrial}</button>
                <button onclick="setChannel('BS', state.currentChannelNumber)" class="bg-zinc-700 py-2 rounded text-[10px] text-blue-200 font-bold hover:bg-zinc-600">${labels.bs}</button>
                <button onclick="setChannel('CS', state.currentChannelNumber)" class="bg-zinc-700 py-2 rounded text-[10px] text-purple-300 font-bold hover:bg-zinc-600">${labels.cs}</button>
                <button onclick="setChannel('アナログ', state.currentChannelNumber)" class="bg-zinc-700 py-2 rounded text-[10px] text-orange-300 font-bold hover:bg-zinc-600">${labels.analog}</button>
            </div>

            <div class="grid grid-cols-3 gap-3 px-4">
                ${channels.map(n => `
                    <button onclick="setChannel(state.currentChannelType, ${n})" class="bg-zinc-700 h-12 rounded-xl text-white text-lg font-bold shadow-md hover:bg-zinc-600 active:bg-zinc-900 active:shadow-inner transition-all">${n}</button>
                `).join('')}
            </div>

            <div class="flex justify-around items-center bg-zinc-900/50 py-4 rounded-3xl mx-2">
                <div class="flex flex-col items-center gap-2">
                    <button onclick="changeVolume(${Data.numbers.volumeStep})" class="bg-zinc-600 w-12 h-12 rounded-full text-white shadow-md active:scale-95"><i class="fas fa-plus"></i></button>
                    <span class="text-[10px] text-zinc-400 font-bold">${labels.volume}</span>
                    <button onclick="changeVolume(-${Data.numbers.volumeStep})" class="bg-zinc-600 w-12 h-12 rounded-full text-white shadow-md active:scale-95"><i class="fas fa-minus"></i></button>
                </div>
                <div class="flex flex-col gap-3">
                    <button onclick="toggleMute()" class="bg-zinc-700 px-4 py-2 rounded-lg text-white text-xs font-bold shadow-md">${labels.mute}</button>
                    <button class="bg-zinc-700 px-4 py-2 rounded-lg text-white text-xs font-bold shadow-md">${labels.subMenu}</button>
                    <button class="bg-blue-600 px-4 py-2 rounded-lg text-white text-xs font-bold shadow-md">${labels.help}</button>
                </div>
            </div>
        </div>
    `;
    el.remote.innerHTML = html;
}

// --- 6. 物理パーツ操作 ---

// 部屋の照明
document.getElementById('btn-room-light').addEventListener('click', () => {
    state.isRoomLightOn = !state.isRoomLightOn;
    updateUI();
});

// B-CAS物理カードの抜き差し
document.getElementById('side-panel-trigger').addEventListener('click', () => {
    if (state.bcasState === Data.bcasStates.inserted) {
        state.bcasState = Data.bcasStates.removed;
        el.bcasPhysical.classList.remove('hidden'); // カードがはみ出ている演出
    } else {
        state.bcasState = Data.bcasStates.inserted;
        el.bcasPhysical.classList.add('hidden');
    }
    updateUI();
});

// 初期化
renderRemote();
updateUI();
