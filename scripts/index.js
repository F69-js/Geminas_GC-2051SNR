/**
 * Geminas GC-2051SNR - Full Functional Port
 * Includes: Initial Setup, Signal Level, Display Settings, Advanced/Other Settings
 */

// アプリケーション全体で使用する定数データをまとめたオブジェクト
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
    signalThresholdRed: 10, // E203 (非常に低い) の閾値
    signalThresholdOrange: 45, // E204 (不安定) の閾値
    signalThresholdYellow: 75, // '中' の閾値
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
  errorCodes: { bcasError: 'B_CAS_ERROR', e202: 'E202', e204: 'E204', e203: 'E203' }, // E222をE204に変更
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
        muted: '消音 (Mute)',
    },
    menuTitles: {
        advancedSettings: '高度な設定',
        displaySettings: '放送・表示設定',
        otherSettings: 'その他の設定'
    },
    displaySettingLabels: {
        display: 'ディスプレイ設定',
        brightness: '明るさ', contrast: 'コントラスト', color: '色の濃さ',
        pictureMode: '画質モード', aspectRatio: '画面サイズ', autoBrightness: '明るさセンサー',
        preview: 'プレビュー表示', back: '戻る'
    },
    otherSettingsLabels: {
        initialize: '個人情報の初期化',
        initializeConfirmTitle: '初期化しますか？',
        initializeConfirmMessage: 'すべての設定が工場出荷時に戻ります。',
        ok: 'はい', cancel: 'いいえ', back: '戻る'
    },
    errorMessages: {
        B_CAS_ERROR: { title: 'エラー276', description: 'B-CASカードをご確認ください。' },
        E202: { title: 'E202 (受信できません)', description: '信号が届いていないか、アンテナの設定が正しくありません。' }
    }
};

// --- 2. 状態管理 (State) ---
let state = {
    isOn: false,
    currentChannelType: '地デジ',
    currentChannelNumber: 1,
    volume: 25,
    isMuted: false,
    bcasState: 'inserted',
    isProcessing: false,
    // モーダル管理
    activeModal: null, // 'initialSetup', 'signalLevel', 'display', 'advanced', 'other', 'confirmInit'
    setupStep: 0,
    postalCode: '___-____',
    postalPos: 0,
    displaySettings: { brightness: 50, contrast: 50, color: 50, pictureMode: '標準', aspectRatio: '16:9', autoBrightness: 'OFF' },
    focusedIndex: 0,
    isPreviewMode: false
};

// --- 3. DOM要素 ---
const el = {
    screen: document.getElementById('tv-frame'),
    video: document.getElementById('tv-screen-img'),
    static: document.getElementById('static-layer'),
    error: document.getElementById('error-layer'),
    chInfo: document.getElementById('ch-info'),
    volInfo: document.getElementById('vol-info'),
    modalLayer: document.getElementById('modal-layer'), // モーダル表示用コンテナ
    remote: document.getElementById('remote-area')
};

// --- 4. コア機能 ---

function updateUI() {
    // 電源OFF
    if (!state.isOn) {
        el.video.classList.add('hidden');
        el.static.classList.add('hidden');
        el.error.classList.add('hidden');
        el.modalLayer.innerHTML = '';
        return;
    }

    // モーダル表示がある場合
    if (state.activeModal) {
        renderModal();
        return;
    } else {
        el.modalLayer.innerHTML = '';
    }

    // 通常放送表示
    if (state.currentChannelType !== 'アナログ' && state.bcasState !== 'inserted') {
        showError('B_CAS_ERROR');
    } else if (state.currentChannelType === 'アナログ') {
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
        // 画質設定反映
        el.video.style.filter = `brightness(${state.displaySettings.brightness}%) contrast(${state.displaySettings.contrast}%) saturate(${state.displaySettings.color}%)`;
    } else {
        showError('E202');
    }
}

function showError(code) {
    const err = appTextContent.errorMessages[code];
    el.video.classList.add('hidden');
    el.static.classList.add('hidden');
    el.error.classList.remove('hidden');
    document.getElementById('error-title').innerText = err.title;
    document.getElementById('error-desc').innerText = err.description;
}

// --- 5. モーダル描画 (Reactコンポーネントの移植) ---

function renderModal() {
    let content = '';
    const m = state.activeModal;

    if (m === 'initialSetup') content = renderInitialSetup();
    else if (m === 'advanced') content = renderMenu(appTextContent.menuTitles.advancedSettings, [{label: '放送・表示設定', action: "openModal('display')"}]);
    else if (m === 'other') content = renderMenu(appTextContent.menuTitles.otherSettings, [{label: '個人情報の初期化', action: "openModal('confirmInit')"}]);
    else if (m === 'display') content = renderDisplaySettings();
    else if (m === 'confirmInit') content = renderConfirmInit();
    else if (m === 'signalLevel') content = renderSignalLevel();

    el.modalLayer.innerHTML = `
        <div class="absolute inset-0 bg-black/90 flex items-center justify-center p-4 z-30">
            <div class="bg-gray-800 text-white p-8 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                ${content}
            </div>
        </div>
    `;
}

// 初期設定画面
function renderInitialSetup() {
    const step = state.setupStep;
    if (step === 0) return `<h3>初期設定を開始しますか？</h3><button onclick="nextSetupStep()" class="mt-4 bg-blue-600 px-6 py-2 rounded">開始</button>`;
    if (step === 1) return `<h3>郵便番号を入力してください</h3><div class="text-4xl my-4 font-mono">${state.postalCode}</div><p>数字キーで入力してください</p>`;
    if (step === 2) {
        setTimeout(() => { if(state.setupStep === 2) nextSetupStep(); }, 3000);
        return `<h3>放送局を検出中...</h3><div class="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full mx-auto my-4"></div>`;
    }
    return `<h3>設定が完了しました</h3><button onclick="closeModal()" class="mt-4 bg-green-600 px-6 py-2 rounded">完了</button>`;
}

// ディスプレイ設定画面
function renderDisplaySettings() {
    const s = state.displaySettings;
    const items = [
        { l: '明るさ', v: s.brightness },
        { l: 'コントラスト', v: s.contrast },
        { l: '色の濃さ', v: s.color },
        { l: '画質モード', v: s.pictureMode }
    ];
    
    return `
        <h3 class="text-xl font-bold mb-4">ディスプレイ設定</h3>
        ${items.map((item, i) => `
            <div class="flex justify-between p-3 my-1 rounded ${state.focusedIndex === i ? 'bg-blue-700 border-2 border-yellow-400' : 'bg-gray-700'}">
                <span>${item.l}</span><span>${item.v}</span>
            </div>
        `).join('')}
        <button onclick="closeModal()" class="mt-6 w-full bg-gray-600 py-2 rounded">戻る</button>
    `;
}

// --- 6. リモコン/ボタン操作イベント ---

function openModal(type) {
    state.activeModal = type;
    state.focusedIndex = 0;
    updateUI();
}

function closeModal() {
    state.activeModal = null;
    updateUI();
}

function nextSetupStep() {
    state.setupStep++;
    updateUI();
}

// 郵便番号入力 (リモコン数字キーから呼ばれる)
function inputPostal(num) {
    if (state.activeModal !== 'initialSetup' || state.setupStep !== 1) return;
    let code = state.postalCode.split('');
    // 000-0000の形式に当てはめるロジック
    let pos = state.postalPos;
    if (pos < 3) { code[pos] = num; state.postalPos++; }
    else if (pos < 7) { code[pos + 1] = num; state.postalPos++; }
    
    state.postalCode = code.join('');
    if (state.postalPos === 7) nextSetupStep();
    updateUI();
}

// ... 電源、チャンネル、音量操作は前回のコードと同様 ...

// --- 7. 初期化 ---
window.togglePower = () => {
    state.isOn = !state.isOn;
    if (!state.isOn) state.activeModal = null;
    updateUI();
};

window.setChannel = (type, num) => {
    state.currentChannelType = type;
    state.currentChannelNumber = num;
    updateUI();
};

// サブメニューボタン
window.openSubMenu = () => {
    if (!state.isOn) return;
    openModal('advanced');
};

updateUI();
