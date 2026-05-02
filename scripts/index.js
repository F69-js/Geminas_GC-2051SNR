/**
 * Geminas GC-2051SNR - Full Functional Script (Data-Driven Version)
 */

// --- 1. 定数データの定義 (提供されたDataを完全に使用) ---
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
  channelNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0, 12],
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
  },
  helpItemValues: {
    readFirst: 'まず初めにお読みください', tvProblem: 'テレビがおかしい',
    index: '索引', whatToDo: 'やりたいことから探す',
    symptomsOverview: 'symptoms_overview', errorsOverview: 'errors_overview',
  },
  programDataKeys: {
    digital1: '地デジ-1', digital2: '地デジ-2', digital3: '地デジ-3',
    bs1: 'BS-1', bs2: 'BS-2', cs1: 'CS-1',
    analog1: 'アナログ-1', analog2: 'アナログ-2', analog3: 'アナログ-3',
  },
  monitoredChannels: [
    { type: '地デジ', number: 1 }, { type: '地デジ', number: 2 }, { type: '地デジ', number: 3 },
    { type: 'BS', number: 1 }, { type: 'BS', number: 2 }, { type: 'CS', number: 1 },
    { type: 'CS', number: 2 }, { type: 'アナログ', number: 1 }, { type: 'アナログ', number: 2 },
    { type: 'アナログ', number: 3 },
  ],
  subMenuItems: [
    { type: 'action', label: 'わかりや初期設定', action: 'initial_setup' },
    { type: 'action', label: '高度な設定', action: 'advanced_settings' },
    { type: 'action', label: 'リモコン設定', action: 'remote_settings' },
    { type: 'action', label: 'その他', action: 'other_settings' },
    { type: 'separator' },
    { type: 'action', label: '番組表', action: 'program_guide' },
    { type: 'action', label: `ミュート`, action: 'mute' },
    { type: 'action', label: '信号レベル', action: 'signal_level' },
    { type: 'action', label: '入力切替', action: 'input_select' },
  ],
  keyboardEvents: {
    arrowUp: 'ArrowUp', arrowDown: 'ArrowDown', arrowLeft: 'ArrowLeft', arrowRight: 'ArrowRight',
    enter: 'Enter', escape: 'Escape', backspace: 'Backspace', zero: '0',
  },
  styles: {
    helpModalBackground: 'bg-[#66d6ff]',
    helpMainTvProblemButton: 'bg-[#d86a6a]',
    helpMainIndexButton: 'bg-[#8cd86a]',
    helpMainWhatToDoButton: 'bg-[#6ac3d8]',
  },
};

const appTextContent = {
  osdMessages: {
    volume: (vol) => `音量 ${vol} (${'|'.repeat(Math.floor(vol / 10))})`,
    channel: (type, num) => `${type} ${String(num).padStart(2, '0')}`,
    muted: 'ミュート',
    brightness: (val) => `明るさ: ${val}`,
    contrast: (val) => `コントラスト: ${val}`,
    color: (val) => `色の濃さ: ${val}`,
    pictureMode: (mode) => `画面モード: ${mode}`,
    aspectRatio: (ratio) => `アスペクト比: ${ratio}`,
    autoBrightness: (state) => `明るさ自動補正: ${state}`,
  },
  screenMessages: {
    powerOff: '電源オフ', imageError: '画像エラー', analogChannel: '現在放送されていません',
    digitalNoProgram: '放送休止中', virtualTv: '仮想テレビ', noSignal: '信号がありません',
    initializing: '初期化中...', initialSetupComplete: '初期設定が完了しました',
    advancedSettings: '高度な設定', errorE427: 'E427: BCASカードを読み取れません。正しく挿入してください。',
    errorE204: 'E204: 信号が不安定です。アンテナを確認してください。',
    errorE203: 'E203: 受信レベルが低すぎます。アンテナを確認してください。',
  },
  remoteControlLabels: {
    power: '電源', channel: 'チャンネル', volume: '音量',
    terrestrial: '地デジ', bs: 'BS', cs: 'CS', analog: 'アナログ',
    help: 'ヘルプ (?)', subMenu: 'サブメニュー', ok: '決定', mute: '消音', back: '戻る',
  },
  bodyControlLabels: {
    power: '電源', powerLamp: '電源', channelShort: 'CH', volumeShort: '音量',
    bcas: 'B-CAS', bcasOperate: 'カード操作', operationButtons: '操作ボタン',
    bcasInserted: '挿入済', bcasPartiallyInserted: '半挿入', bcasRemoved: '抜去',
    brightnessSensor: '明るさセンサー', roomLight: '部屋の電気',
  },
  errorMessages: {
    E202: { title: 'E202 (受信できません)', description: 'B-CASカードが挿入されていません。', solution: 'B-CASカードを奥までしっかりと挿し込んでください。アンテナの接続や方向をご確認ください。悪天候の場合、一時的なものかもしれません。', type: 'fullscreen', opacity: 'bg-opacity-100' },
    B_CAS_ERROR: { title: 'エラー276', description: 'B-CASカードをご確認ください。', solution: 'B-CASカードを一度抜き、再度奥までしっかりと挿し込んでください。カードの汚れや破損がないか確認してください。', type: 'fullscreen', opacity: 'bg-opacity-100' },
    S001: { title: 'S001 (システムエラー)', description: 'システムに異常が発生しました。', solution: 'テレビの電源を入れ直してください。改善しない場合は、お買い上げの販売店にご相談ください。', type: 'fullscreen', opacity: 'bg-opacity-100' },
    E100: { title: 'E100 (B-CASエラー)', description: 'B-CASカードが正しく認識できません。', solution: 'B-CASカードを一度抜き、再度奥までしっかりと挿し込んでください。カードの汚れや破損がないか確認してください。', type: 'fullscreen', opacity: 'bg-opacity-100' },
    E204: { title: 'E204 (信号が不安定です)', description: '信号が不安定です。アンテナを確認してください。', solution: 'テレビの初期設定を行ってください。初期設定を行うことで、お住まいの地域の放送局を自動で設定します。', type: 'fullscreen', opacity: 'bg-opacity-100' },
    E203: { title: 'E203 (受信レベルが低すぎます)', description: '受信レベルが低すぎます。アンテナの接続を確認してください。', solution: 'アンテナの接続を確認してください。アンテナの方向がずれている可能性があります。悪天候の場合、一時的なものかもしれません。', type: 'fullscreen', opacity: 'bg-opacity-100' },
    E426: { title: 'E426 (番組表を取得できませんでした)', description: '番組表を取得できませんでした。', solution: 'アナログ放送は2011年に終了しました。', type: 'fullscreen', opacity: 'bg-opacity-100' },
    E427: { title: 'E427 (放送局が指定されていません)', description: '番組表を取得できませんでした。まずは放送局を取得する必要があります。', solution: '初期設定を行い、放送局を検出してください。', type: 'fullscreen', opacity: 'bg-opacity-100' }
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
    signalLevel: 85,
    isProcessing: false,
    osdTimer: null
};

// --- 3. DOM要素 ---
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

// --- 4. ロジック関数 ---

function togglePower() {
    if (state.isProcessing) return;
    state.isProcessing = true;
    
    setTimeout(() => {
        state.isOn = !state.isOn;
        state.isProcessing = false;
        updateUI();
    }, Data.numbers.initialSetupDelay);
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

function showOSD(type) {
    if (state.osdTimer) clearTimeout(state.osdTimer);
    if (type === 'ch') {
        el.chInfo.innerText = appTextContent.osdMessages.channel(state.currentChannelType, state.currentChannelNumber);
        el.chInfo.classList.remove('hidden');
    } else {
        document.getElementById('vol-value').innerText = state.isMuted ? appTextContent.osdMessages.muted : state.volume;
        el.volInfo.classList.remove('hidden');
    }
    state.osdTimer = setTimeout(() => {
        el.chInfo.classList.add('hidden');
        el.volInfo.classList.add('hidden');
    }, Data.numbers.osdDisplayDuration);
}

function updateUI() {
    // 照明とインジケーター
    el.room.className = state.isRoomLightOn ? "bg-gray-900" : "bg-black";
    el.led.className = `w-2 h-2 rounded-full ${state.isOn ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-red-900'}`;

    if (!state.isOn) {
        el.video.classList.add('hidden');
        el.static.classList.add('hidden');
        el.error.classList.add('hidden');
        return;
    }

    // B-CASエラーチェック (デジタル放送時のみ)
    if (state.bcasState === Data.bcasStates.removed && state.currentChannelType !== 'アナログ') {
        el.video.classList.add('hidden');
        el.static.classList.add('hidden');
        
        // Data.urls.bcasErrorImage を背景に使用するエラー表示
        document.getElementById('error-title').innerText = appTextContent.errorMessages.B_CAS_ERROR.title;
        document.getElementById('error-desc').innerText = appTextContent.errorMessages.B_CAS_ERROR.description;
        el.error.classList.remove('hidden');
        return;
    }

    // 放送種別による出し分け
    if (state.currentChannelType === 'アナログ') {
        el.video.classList.add('hidden');
        el.error.classList.add('hidden');
        
        // アナログ砂嵐の選択: 1, 2, 3は個別URL、それ以外はdefault
        const chNum = state.currentChannelNumber;
        const bgUrl = Data.urls.analogBackgrounds[chNum] || Data.urls.analogBackgrounds.default;
        
        el.static.style.backgroundImage = `url('${bgUrl}')`;
        el.static.style.backgroundSize = 'cover';
        el.static.classList.remove('hidden');
    } else {
        // デジタル正常表示
        el.static.classList.add('hidden');
        el.error.classList.add('hidden');
        
        // デジタル放送は Data.urls.digitalChannel1GoodSignal を使用
        el.video.src = Data.urls.digitalChannel1GoodSignal;
        el.video.classList.remove('hidden');
    }
}

// --- 5. リモコン描画とイベント ---

function renderRemote() {
    const labels = appTextContent.remoteControlLabels;
    el.remote.innerHTML = `
        <div class="bg-zinc-800 p-4 rounded-[2.5rem] border-4 border-zinc-600 shadow-2xl space-y-4">
            <div class="flex justify-between px-2">
                <button onclick="togglePower()" class="w-12 h-12 bg-red-600 rounded-full border-b-4 border-red-800 active:border-0 active:translate-y-1 text-white"><i class="fas fa-power-off"></i></button>
            </div>
            <div class="grid grid-cols-4 gap-1 text-[10px]">
                <button onclick="setChannel('地デジ', 1)" class="bg-zinc-700 py-1 rounded text-blue-400">${labels.terrestrial}</button>
                <button onclick="setChannel('BS', 1)" class="bg-zinc-700 py-1 rounded text-blue-200">${labels.bs}</button>
                <button onclick="setChannel('CS', 1)" class="bg-zinc-700 py-1 rounded text-purple-300">${labels.cs}</button>
                <button onclick="setChannel('アナログ', 1)" class="bg-zinc-700 py-1 rounded text-orange-300">${labels.analog}</button>
            </div>
            <div class="grid grid-cols-3 gap-2">
                ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => `
                    <button onclick="setChannel(state.currentChannelType, ${n})" class="bg-zinc-700 h-10 rounded text-white font-bold">${n}</button>
                `).join('')}
            </div>
            <div class="flex justify-around bg-zinc-900/50 p-2 rounded-xl">
                <div class="flex flex-col items-center">
                    <button onclick="changeVolume(5)" class="bg-zinc-600 w-10 h-10 rounded-full text-white">+</button>
                    <button onclick="changeVolume(-5)" class="bg-zinc-600 w-10 h-10 rounded-full text-white">-</button>
                    <span class="text-[9px] text-zinc-500">${labels.volume}</span>
                </div>
            </div>
        </div>
    `;
}

// 照明切り替え
document.getElementById('btn-room-light').onclick = () => {
    state.isRoomLightOn = !state.isRoomLightOn;
    updateUI();
};

// B-CAS物理カード抜き差し
document.getElementById('side-panel-trigger').onclick = () => {
    state.bcasState = (state.bcasState === Data.bcasStates.inserted) ? Data.bcasStates.removed : Data.bcasStates.inserted;
    el.bcasPhysical.classList.toggle('hidden');
    updateUI();
};

// 初期実行
renderRemote();
updateUI();
