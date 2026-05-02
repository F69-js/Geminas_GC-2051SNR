/**
 * Geminas GC-2051SNR - High-End Virtual TV Engine
 * ベースデータ: ユーザー指定の Data & appTextContent を完全適用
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

// アプリケーション全体で使用するテキストコンテンツをまとめたオブジェクト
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
    errorE204: 'E204: 信号が不安定です。アンテナを確認してください。', // E222をE204に変更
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
    E204: { title: 'E204 (信号が不安定です)', description: '信号が不安定です。アンテナを確認してください。', solution: 'テレビの初期設定を行ってください。初期設定を行うことで、お住まいの地域の放送局を自動で設定します。', type: 'fullscreen', opacity: 'bg-opacity-100' }, // E222をE204に変更
    E203: { title: 'E203 (受信レベルが低すぎます)', description: '受信レベルが低すぎます。アンテナの接続を確認してください。', solution: 'アンテナの接続を確認してください。アンテナの方向がずれている可能性があります。悪天候の場合、一時的なものかもしれません。', type: 'fullscreen', opacity: 'bg-opacity-100' },
    E426: { title: 'E426 (番組表を取得できませんでした)', description: '番組表を取得できませんでした。', solution: 'アナログ放送は2011年に終了しました。', type: 'fullscreen', opacity: 'bg-opacity-100' },
    E427: { title: 'E427 (放送局が指定されていません)', description: '番組表を取得できませんでした。まずは放送局を取得する必要があります。', solution: '初期設定を行い、放送局を検出してください。', type: 'fullscreen', opacity: 'bg-opacity-100' }
  },
  helpContents: {
    main: ['まず初めにお読みください', '索引', 'テレビがおかしい', 'やりたいことから探す'],
    troubleshoot_symptoms: {
      '共通': { 'ノイズが出る': { solution: 'アンテナの接続を確認してください。📖33', page: '33', simplifiedName: 'ノイズが出る' }, '音が消える': { solution: '音量設定を確認してください。ミュートになっていませんか？📖35', page: '35', simplifiedName: '音が消える' }, '画面が映らない': { solution: '入力切替を確認してください。電源コードを抜き差ししてください。📖40', page: '40', simplifiedName: '画面が映らない' }, '異音がする': { solution: '通気口を塞いでいないか確認してください。📖50', page: '50', simplifiedName: '異音がする' }, '画面が焼き付く': { solution: '画面維持機能をご利用ください。静止画の長時間表示は避けてください。�55', page: '55', simplifiedName: '画面が焼き付く' }, '近くのFAXが誤作動する': { solution: 'テレビとFAX機の距離を離してください。電源コンセントを変えてください。📖60', page: '60', simplifiedName: 'FAX誤作動' }, '時々ピシっと音が鳴る': { solution: '映像や音声に異常がない場合、キャビネットが温度差でわずかに伸縮する音です、故障ではありません。', page: '61', simplifiedName: '本体からピシっと' }, '接続されている電話機やファクシミリにノイズが乗る': { solution: '市販の回線フィルター(別売り)を試してみてください。', page: '62', simplifiedName: 'ノイズが乗る' }, '接続されている電話機やファクシミリの呼出音が鳴る': { solution: '市販の回線フィルター(別売り)を試してみてください。', page: '63', simplifiedName: '呼び出し音' }, '時々内部からカチってなる': { solution: '内部の電源回路に使わっているリレーという部品が切り替わっている音です。', page: '64', simplifiedName: '内部からカチ' }, '本機から風切音が聞こえる': { solution: '本機は静音ファンを搭載していますが、周りの環境が静かのときなどは、ファンの音が聞こえる可能性があります。', page: '65', simplifiedName: 'ファン音' }, 'ダウンロードを行ったら、テレビが映らなくなった': { solution: 'ダウンロードの内容によっては、工場出荷時の設定に戻る場合があります。再度設定をし直してください。', page: '66', simplifiedName: 'ダウンロード' }, },
      '地上デジタル': { '映像が映らない': { solution: 'アンテナ線(同軸ケーブル)はしっかりつながっていますか。\nアンテナ線が短絡(ショート)、断線などしていませんか\nアンテナレベルを確認してみてください。', page: '70', simplifiedName: '映らない' }, '音声が鳴らない': { solution: 'アンテナ線(同軸ケーブル)はしっかりつながっていますか。\nアンテナ線が短絡(ショート)、断線などしていませんか\nアンテナレベルを確認してみてください。消音になっていたり、音量が0になっていませんか。イヤホンが接続されているとき、イヤホンの音量が0または消音になっていませんか。イヤホンが接続されていると、本機のスピーカーは動作しません。', page: '71', simplifiedName: '鳴らない' }, '映像にノイズが出る': { solution: 'アンテナが傾いていませんか？\nアンテナに雪が積もっていませんか？\n詳しくは\nhttps://help.XXXX.com/troubleshooting/antenna/ts.html\nをご覧ください。(QRコードが表示されている)', page: '72', simplifiedName: 'ノイズが乗る' }, },
      '地上アナログ': { '映像が映らない': { solution: 'アンテナ線(同軸ケーブル)はしっかりつながっていますか。\nアンテナ線が短絡(ショート)、断線などしていませんか。(地上アナログは、2011年に終了しました。砂嵐が表示され、受信されることはありません(2025年現在))', page: '80', simplifiedName: '映らない' }, '音声が鳴らない': { solution: 'アンテナ線(同軸ケーブル)はしっかりつながっていますか。\nアンテナ線が短絡(ショート)、断線などしていませんか。(地上アナログは、2011年に終了しました。砂嵐が表示され、受信されることはありません(2025年現在))', page: '81', simplifiedName: '鳴らない' }, '画面が二重三重に見える': { solution: 'ビルなどの反射光を受けていませんか？(地上アナログは、2011年に終了しました。砂嵐が表示され、受信されることはありません(2025年現在))', page: '82', simplifiedName: '二十三十' }, },
      '110度CSなど': { 'BS/CSが映らない': { solution: 'BS/CSアンテナの方向を確認してください。📖90', page: '90', simplifiedName: 'BS/CS映らない' }, }
    },
    display_symptoms_for_category: {},
    troubleshoot_error_index_groups: {
      'さ行~た行': ['E202 (受信できません)', 'S001 (システムエラー)', 'エラー276'],
      'な行~は行': ['E203 (受信レベルが低すぎます)', 'E204 (信号が不安定です)', 'E426 (番組表を取得できませんでした)', 'E427 (番組表を取得できませんでした)'], // E222をE204に変更
      '英数字': ['E100 (B-CASエラー)']
    },
    how_to_do_list: ['予約', '番組表', '入力切替', 'チャンネル設定', 'ネットワーク設定'],
    how_to_do_details: {
      '予約': { solution: 'リモコンの「録画」ボタンを押し、番組を選択して決定してください。📖100\n\n7日分の時間割が表示されない場合：\n・コンセントを抜いて1週間以上たった場合\n・本機を購入してすぐ\n・アナログ放送の時間割を見ようとしている場合\n3番目以外は、電源「切」(通電)時や番組視聴時は時間割が取得されます(テレビが受信できていれば)', simplifiedName: '7日分の時間割' },
      '番組表': { solution: 'リモコンの「番組表」ボタンを押すと表示されます。📖105', simplifiedName: '番組表' },
      '入力切替': { solution: 'リモコンの「入力切替」ボタンを押して、希望の入力を選択してください。📖110', simplifiedName: '入力切替' },
      'チャンネル設定': { solution: 'メニューから「設定」→「チャンネル設定」を選んでください。📖115', simplifiedName: 'チャンネル設定' },
      'ネットワーク設定': { solution: 'メニューから「設定」→「ネットワーク設定」を選んでください。📖120', simplifiedName: 'ネットワーク設定' }
    },
    how_to_do_index_groups: {
      'あ行~か行': [], 'さ行~た行': ['チャンネル設定'], 'な行~は行': ['入力切替', 'ネットワーク設定', '番組表'],
      'ま行~や行': ['予約'], 'ら行~わ行、英数字など': []
    },
    index_placeholder: '索引機能は、現在準備中です。'
  },
  readFirst: {
    buttonLabel: 'まず初めにお読みください',
    cautionMessage: '注意:上下左右ボタンと決定、戻る、へルプ以外押さないでください。 万が一バグってしまった場合は、ヘルプを押してください。',
    testButtonLabel: 'テストする'
  },
  menuTitles: { advancedSettings: '高度な設定', displaySettings: 'ディスプレイ設定', otherSettings: 'その他のメニュー', },
  subMenuLabels: { back: '戻る', },
  displaySettingLabels: {
    display: 'ディスプレイ設定', brightness: '明るさ', contrast: 'コントラスト',
    color: '色の濃さ', pictureMode: '画面モード', aspectRatio: 'アスペクト比',
    autoBrightness: '明るさ自動補正', autoBrightnessDescription: '周りの暗いと、画面も暗くなり、周りが明るいと、液晶が明るくなります',
    back: '戻る', preview: 'プレビュー',
  },
  otherSettingsLabels: {
    initialize: '初期化', back: '戻る',
    initializeConfirmTitle: 'テレビを初期化しますか？',
    initializeConfirmMessage: 'すべての設定が工場出荷時の状態に戻ります。この操作は取り消せません。',
    cancel: 'キャンセル', ok: 'OK',
  }
};

// チャンネルリスト構築
const channels = [
    { type: '地デジ', number: 1, name: 'Geminas総合' },
    { type: '地デジ', number: 2, name: 'Geminas教育' },
    { type: 'BS', number: 1, name: 'BS-Geminas' },
    { type: 'アナログ', number: 1, name: 'アナログ1ch' }
];

// --- 2. 状態管理 (State) ---
let state = {
    isOn: false,
    currentChannelIdx: 0,
    volume: 25,
    isMuted: false,
    bcasState: 'inserted', // 'inserted', 'removed'
    isRoomLightOn: true,
    signalLevel: 85,
    currentMenu: null, // 'help', 'submenu', 'settings'
    helpPath: ['main'], // ヘルプのパンくずリスト
    osdTimer: null
};

// --- 3. DOMアクセサ ---
const dom = {
    screen: document.getElementById('tv-frame'),
    videoImg: document.getElementById('tv-screen-img'),
    staticLayer: document.getElementById('static-layer'),
    errorLayer: document.getElementById('error-layer'),
    modalLayer: document.getElementById('modal-layer'),
    osdCh: document.getElementById('ch-info'),
    osdVol: document.getElementById('vol-info'),
    ledPower: document.getElementById('led-power'),
    room: document.getElementById('room-bg'),
    bcasPhysical: document.getElementById('bcas-card-physical')
};

// --- 4. コア機能 ---

// 電源操作
function togglePower() {
    state.isOn = !state.isOn;
    if (!state.isOn) closeAllMenus();
    render();
}

// チャンネル変更
function changeChannel(dir) {
    if (!state.isOn) return;
    if (dir === 'up') {
        state.currentChannelIdx = (state.currentChannelIdx + 1) % channels.length;
    } else {
        state.currentChannelIdx = (state.currentChannelIdx - 1 + channels.length) % channels.length;
    }
    showOSD('ch');
    render();
}

// 信号レベルのランダム変動
setInterval(() => {
    if (state.isOn) {
        let delta = (Math.random() - 0.5) * 5;
        state.signalLevel = Math.max(0, Math.min(100, state.signalLevel + delta));
        // 信号レベル画面が開いていれば再描画（オプション）
        render(); 
    }
}, 2000);

// --- 5. OSD (画面表示) 表示制御 ---
function showOSD(type) {
    if (state.osdTimer) clearTimeout(state.osdTimer);
    
    const ch = channels[state.currentChannelIdx];
    if (type === 'ch') {
        dom.osdCh.innerText = `${ch.type} ${ch.number}`;
        dom.osdCh.classList.remove('hidden');
    } else {
        document.getElementById('vol-value').innerText = state.isMuted ? "消音" : state.volume;
        dom.osdVol.classList.remove('hidden');
    }

    state.osdTimer = setTimeout(() => {
        dom.osdCh.classList.add('hidden');
        dom.osdVol.classList.add('hidden');
    }, 2000);
}

// --- 6. メインレンダリング関数 ---
function render() {
    // 1. 環境とランプ
    dom.room.style.backgroundColor = state.isRoomLightOn ? "#111827" : "#000000";
    dom.ledPower.className = `w-2 h-2 rounded-full ${state.isOn ? 'bg-green-500 shadow-[0_0_10px_green]' : 'bg-red-900'}`;

    if (!state.isOn) {
        document.getElementById('power-off-screen').classList.remove('hidden');
        dom.videoImg.classList.add('hidden');
        dom.staticLayer.classList.add('hidden');
        dom.errorLayer.classList.add('hidden');
        return;
    }

    document.getElementById('power-off-screen').classList.add('hidden');
    const ch = channels[state.currentChannelIdx];

    // 2. エラー判定ロジック (BCAS -> 信号レベル)
    if (state.bcasState === 'removed' && ch.type !== 'アナログ') {
        displayError('B_CAS_ERROR');
    } else if (state.signalLevel < 20 && ch.type !== 'アナログ') {
        displayError('E203');
    } else if (ch.type === 'アナログ') {
        dom.videoImg.classList.add('hidden');
        dom.staticLayer.classList.remove('hidden');
        dom.errorLayer.classList.add('hidden');
    } else {
        // 正常表示
        dom.videoImg.src = `https://picsum.photos/seed/${ch.number}${ch.type}/1280/720`;
        dom.videoImg.classList.remove('hidden');
        dom.staticLayer.classList.add('hidden');
        dom.errorLayer.classList.add('hidden');
    }
}

function displayError(code) {
    const info = appTextContent.errorMessages[code];
    document.getElementById('error-title').innerText = info.title;
    document.getElementById('error-desc').innerText = info.description;
    dom.errorLayer.classList.remove('hidden');
    dom.videoImg.classList.add('hidden');
    dom.staticLayer.classList.add('hidden');
}

// --- 7. ヘルプ・メニューシステム ---

function openHelp() {
    if (!state.isOn) return;
    state.currentMenu = 'help';
    state.helpPath = ['main'];
    renderHelpContent();
}

function renderHelpContent() {
    const currentKey = state.helpPath[state.helpPath.length - 1];
    let html = `<div class="p-8 text-white h-full overflow-y-auto bg-sky-900 bg-opacity-95">`;
    html += `<div class="flex justify-between items-center mb-6">
                <h2 class="text-2xl font-bold">📖 電子説明書</h2>
                <button onclick="closeAllMenus()" class="text-2xl">&times;</button>
             </div>`;

    if (currentKey === 'main') {
        html += `<div class="grid grid-cols-2 gap-4">`;
        appTextContent.helpContents.main.forEach(item => {
            html += `<button onclick="navigateHelp('${item}')" class="bg-blue-700 p-6 rounded-xl hover:bg-blue-600 font-bold">${item}</button>`;
        });
        html += `</div>`;
    } else if (currentKey === 'テレビがおかしい') {
        html += `<h3 class="text-xl mb-4">症状を選択してください</h3><div class="space-y-2">`;
        Object.keys(appTextContent.helpContents.troubleshoot_symptoms).forEach(cat => {
            html += `<button onclick="navigateHelp('${cat}')" class="w-full text-left bg-gray-800 p-3 rounded">${cat} ＞</button>`;
        });
        html += `</div>`;
    } else if (appTextContent.helpContents.troubleshoot_symptoms[currentKey]) {
        // 症状一覧表示
        const symptoms = appTextContent.helpContents.troubleshoot_symptoms[currentKey];
        html += `<h3 class="text-xl mb-4">${currentKey}</h3><div class="space-y-3">`;
        Object.entries(symptoms).forEach(([title, data]) => {
            html += `<div class="bg-white text-black p-4 rounded-lg shadow">
                        <div class="font-bold border-b mb-2">${title}</div>
                        <div class="text-sm whitespace-pre-wrap">${data.solution}</div>
                     </div>`;
        });
        html += `</div>`;
    }

    if (state.helpPath.length > 1) {
        html += `<button onclick="backHelp()" class="mt-8 text-yellow-400 font-bold">← 戻る</button>`;
    }
    
    html += `</div>`;
    dom.modalLayer.innerHTML = html;
    dom.modalLayer.classList.remove('hidden');
}

function navigateHelp(key) {
    state.helpPath.push(key);
    renderHelpContent();
}

function backHelp() {
    state.helpPath.pop();
    renderHelpContent();
}

function closeAllMenus() {
    state.currentMenu = null;
    dom.modalLayer.classList.add('hidden');
}

// --- 8. リモコン描画とイベント ---

function setupRemote() {
    const area = document.getElementById('remote-area');
    area.innerHTML = `
        <div class="bg-zinc-800 p-5 rounded-[2.5rem] border-4 border-zinc-600 shadow-2xl space-y-6 select-none">
            <div class="flex justify-between items-center">
                <button onclick="togglePower()" class="w-14 h-14 bg-red-600 rounded-full border-b-4 border-red-900 active:border-0 active:translate-y-1 flex items-center justify-center text-white text-xl">
                    <i class="fas fa-power-off"></i>
                </button>
                <div class="text-[10px] text-zinc-500 font-black">Geminas GC-2051</div>
            </div>
            
            <div class="grid grid-cols-3 gap-3">
                ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0, 12].map(num => `
                    <button onclick="handleNum(${num})" class="bg-zinc-700 h-12 rounded-lg text-white font-bold text-lg hover:bg-zinc-600 active:bg-zinc-900 transition-colors shadow-md">${num === 10 ? '10' : num === 0 ? '11' : num === 12 ? '12' : num}</button>
                `).join('')}
            </div>

            <div class="flex justify-between items-center bg-zinc-900 p-3 rounded-2xl">
                <div class="flex flex-col items-center">
                    <button onclick="changeChannel('up')" class="bg-zinc-600 w-12 h-12 rounded-full mb-1">∧</button>
                    <button onclick="changeChannel('down')" class="bg-zinc-600 w-12 h-12 rounded-full">∨</button>
                    <span class="text-[10px] text-zinc-400 mt-1">選局</span>
                </div>
                <div class="flex flex-col items-center">
                    <button onclick="openHelp()" class="bg-blue-600 w-16 h-10 rounded text-[10px] text-white font-bold mb-2">ヘルプ</button>
                    <button onclick="alert('サブメニュー')" class="bg-zinc-600 w-16 h-10 rounded text-[10px] text-white font-bold">メニュー</button>
                </div>
                <div class="flex flex-col items-center">
                    <button onclick="handleVol(5)" class="bg-zinc-600 w-12 h-12 rounded-full mb-1">+</button>
                    <button onclick="handleVol(-5)" class="bg-zinc-600 w-12 h-12 rounded-full">－</button>
                    <span class="text-[10px] text-zinc-400 mt-1">音量</span>
                </div>
            </div>
        </div>
    `;
}

function handleNum(n) {
    if (!state.isOn) return;
    // 簡易的に数字に対応するインデックスを探す
    const idx = channels.findIndex(c => c.number === n);
    if (idx !== -1) {
        state.currentChannelIdx = idx;
        showOSD('ch');
        render();
    }
}

function handleVol(delta) {
    if (!state.isOn) return;
    state.volume = Math.max(0, Math.min(100, state.volume + delta));
    state.isMuted = false;
    showOSD('vol');
}

// --- 9. 初期化 ---
document.getElementById('btn-room-light').onclick = () => {
    state.isRoomLightOn = !state.isRoomLightOn;
    render();
};

document.getElementById('side-panel-trigger').onclick = () => {
    state.bcasState = (state.bcasState === 'inserted') ? 'removed' : 'inserted';
    dom.bcasPhysical.classList.toggle('hidden');
    render();
};

setupRemote();
render();
