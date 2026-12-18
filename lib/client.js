window.__ModuleLoader__.load({
  id: '@local/dsh-client-ui-skin-hoshino-on-watch',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useId, useSyncExternalStore, useState, useEffect, useLayoutEffect, useRef } = React

    const SKIN_ID = 'hoshino-on-watch'
    const NS = 'hoshinoOnWatch'
    const STORAGE_KEY = 'dsh.hoshino-on-watch.settings.v1'
    const ATTR = 'data-hoshino-watch'
    const MODE_ATTR = 'data-hoshino-watch-mode'
    const PRESENCE_ATTR = 'data-hoshino-watch-presence'
    const BALANCE_ATTR = 'data-hoshino-watch-balance'
    const DEFAULT_SETTINGS = Object.freeze({
      animeMode: true,
      petEnabled: true,
      balanceWidgetEnabled: true,
      intervalMs: 300000,
      presence: 'standard',
    })
    const INTERVALS = Object.freeze([0, 300000, 900000, 1800000])
    const PRESENCES = Object.freeze(['subtle', 'standard', 'clear'])
    const POOLS = Object.freeze({
      light: Object.freeze([
        Object.freeze({ id: 'light-desert', file: 'light-desert.webp', labelKey: 'slideDesert' }),
        Object.freeze({ id: 'light-desk', file: 'light-desk.webp', labelKey: 'slideDesk' }),
        Object.freeze({ id: 'light-rooftop', file: 'light-rooftop.webp', labelKey: 'slideRooftop' }),
      ]),
      dark: Object.freeze([
        Object.freeze({ id: 'dark-city', file: 'dark-city.webp', labelKey: 'slideCity' }),
        Object.freeze({ id: 'dark-shore', file: 'dark-shore.webp', labelKey: 'slideShore' }),
        Object.freeze({ id: 'dark-festival', file: 'dark-festival.webp', labelKey: 'slideFestival' }),
      ]),
    })
    const ALL_SLIDES = Object.freeze([...POOLS.light, ...POOLS.dark])

    const PET_POSITION_KEY = 'dsh.hoshino-on-watch.pet.position.v1'
    const PET_WIDTH = 200
    const PET_HEIGHT = 250
    const PET_MARGIN = 12
    const PET_CHAT_LIMIT = 40
    const PET_CHANNEL = 'hoshino-pet'

    // Click actions cycle through these, each with its own face, CSS motion and
    // line.  Faces are from the user's Live2D model, with the school uniform
    // baked in so the outfit never drops while a facial expression fades.
    const PET_ACTIONS = [
      {
        id: 'headpat',
        expression: 'happy',
        effect: 'bounce',
        fx: '♥',
        lines: [
          '诶嘿嘿……再多摸一会儿也可以哦。',
          '老师的摸头最舒服了……',
        ],
      },
      {
        id: 'poke',
        expression: 'surprised',
        effect: 'shake',
        fx: '!',
        lines: [
          '唔？老师在戳我哪里呀？',
          '再戳的话，我可要躲开啰。',
        ],
      },
      {
        id: 'cheer',
        expression: 'starry',
        effect: 'hop',
        fx: '✦',
        lines: [
          '今天也要打起精神来哦，老师！',
          '嘿嘿，有老师在，感觉什么都能做到呢。',
        ],
      },
      {
        id: 'doze',
        expression: 'sleepy',
        effect: 'droop',
        fx: 'Zzz',
        hold: 4600,
        lines: [
          '呼……再让我睡五分钟……就五分钟……',
          '唔……稍微有点困了……',
        ],
      },
      {
        id: 'tease',
        expression: 'tease',
        effect: 'sway',
        fx: '♪',
        lines: [
          '嘿嘿，老师是不是在偷偷看我？',
          '值班的时候偷懒，可是会被我发现的哦。',
        ],
      },
      {
        id: 'shy',
        expression: 'wince',
        effect: 'wobble',
        fx: '///',
        lines: [
          '突、突然这样……会害羞的啦。',
          '别、别一直盯着我看啦。',
        ],
      },
      {
        id: 'egg',
        expression: 'egg',
        effect: 'bounce',
        fx: '✦',
        hold: 3600,
        lines: [
          '荷包蛋……嘿嘿，老师的早餐要分我一份吗？',
          '唔……现在的我，看起来像荷包蛋吗？',
        ],
      },
    ]

    const PET_DRAG_REACTION = {
      expression: 'dizzy',
      effect: 'wobble',
      fx: '✦',
      hold: 2800,
      lines: [
        '呜哇……突然被拎起来，有点晕乎乎的……',
        '老师，轻一点啦，我又不会跑掉。',
      ],
    }

    const PET_REPLY_INTENTS = [
      {
        id: 'sad',
        pattern: /难过|伤心|委屈|想哭|哭哭|失败|焦虑|心情不好|不开心|不舒服|低落|压力好大/,
        replies: [
          { text: '老师，怎么了？如果愿意的话，可以把烦恼说给我听。', expression: 'sad', effect: 'wobble' },
          { text: '别一个人扛着啦。我虽然不太聪明，但陪着你还是做得到的。', expression: 'happy', effect: 'bounce' },
          { text: '呜……看到老师难过，我也有点想哭了。', expression: 'tears', effect: 'wobble', fx: '…' },
        ],
      },
      {
        id: 'food',
        pattern: /吃|饿|饭|早餐|午餐|晚餐|夜宵|零食|荷包蛋|咖啡/,
        replies: [
          { text: '说到吃的！老师，我们去买点零食吧～', expression: 'starry', effect: 'hop', fx: '✦' },
          { text: '荷包蛋……嘿嘿，老师的早餐要分我一半吗？', expression: 'egg', effect: 'bounce', fx: '♪' },
          { text: '我、我不挑食的……不过如果是老师喜欢的，我也会很开心。', expression: 'wince', effect: 'wobble' },
        ],
      },
      {
        id: 'work',
        pattern: /加班|上班|工作|学习|考试|累|辛苦|忙|报告|论文|任务|值班|开会/,
        replies: [
          { text: '辛苦了，老师。工作做不完的话，就先休息一会儿吧。', expression: 'happy', effect: 'bounce' },
          { text: '累了就靠过来吧，我借你靠一会儿……就一会儿哦。', expression: 'wince', effect: 'wobble', fx: '♥' },
          { text: '别忘了喝水。值班的时候偷懒，可是会被我发现的？', expression: 'tease', effect: 'sway', fx: '♪' },
        ],
      },
      {
        id: 'night',
        pattern: /晚安|睡觉|困了|好困|熬夜|休息|睡了|要睡/,
        replies: [
          { text: '晚安，老师。今天也辛苦了，做个好梦。', expression: 'sleepy', effect: 'droop', fx: 'Zzz', hold: 5000 },
          { text: '呼……那我也要睡了。明天见哦。', expression: 'sleepy', effect: 'droop', fx: 'Zzz', hold: 5200 },
          { text: '已经这么晚了吗……老师也别熬太晚，身体要紧。', expression: 'sad', effect: 'wobble' },
        ],
      },
      {
        id: 'happy',
        pattern: /开心|高兴|好耶|成功|通过了|放假|周末|太好了|舒服/,
        replies: [
          { text: '太好了！老师开心的话，我也跟着高兴起来了。', expression: 'starry', effect: 'hop', fx: '✦' },
          { text: '嘿嘿，那今天要多陪我聊一会儿哦。', expression: 'tease', effect: 'sway', fx: '♪' },
        ],
      },
      {
        id: 'annoyed',
        pattern: /讨厌|笨蛋|坏蛋|欺负|别烦|走开|滚开|滚蛋|打你|不理你/,
        replies: [
          { text: '哼，老师真过分。再这样的话，我可要生气了哦。', expression: 'sad', effect: 'droop' },
          { text: '不理你了……才怪。老师别这样啦。', expression: 'tease', effect: 'sway' },
          { text: '唔……就算生气，我也不会真的走开的。', expression: 'sad', effect: 'wobble' },
        ],
      },
      {
        id: 'thanks',
        pattern: /谢谢|感谢|多谢/,
        replies: [
          { text: '不客气哦，老师的事就是我的事。', expression: 'happy', effect: 'bounce' },
          { text: '不用谢。能帮上老师，我很高兴。', expression: 'happy', effect: 'bounce', fx: '♥' },
        ],
      },
      {
        id: 'bye',
        pattern: /再见|拜拜|走了|下线|回头见|明天见/,
        replies: [
          { text: '路上小心。我会在这里等你回来的。', expression: 'happy', effect: 'sway' },
          { text: '嗯，明天见。别太想我哦。', expression: 'tease', effect: 'sway', fx: '♪' },
        ],
      },
      {
        id: 'name',
        pattern: /你是谁|你叫什么|名字|自我介绍|谁啊/,
        replies: [
          { text: '我是星野呀，阿拜多斯的值班担当……虽然现在有点想偷懒。', expression: 'tease', effect: 'sway' },
          { text: '小鸟游星野。老师，请多指教。', expression: 'happy', effect: 'bounce' },
        ],
      },
      {
        id: 'poke',
        pattern: /戳|碰你|点你/,
        replies: [
          { text: '唔？老师在戳我哪里呀？', expression: 'surprised', effect: 'shake' },
          { text: '再戳的话，我可要躲开了哦。', expression: 'tease', effect: 'sway' },
        ],
      },
      {
        id: 'affection',
        pattern: /摸摸|摸头|抱抱|贴贴|蹭蹭|亲亲|喜欢你|爱你|rua/i,
        replies: [
          { text: '诶嘿嘿……再多摸一会儿也可以哦。', expression: 'happy', effect: 'bounce', fx: '♥' },
          { text: '呜……突然这样，我会害羞的啦。', expression: 'wince', effect: 'wobble', fx: '♥' },
          { text: '老师真是的……不过，我不讨厌哦。', expression: 'wince', effect: 'bounce', fx: '♪' },
        ],
      },
      {
        id: 'praise',
        pattern: /可爱|漂亮|好看|真棒|厉害|聪明|帅气|好乖|最棒/,
        replies: [
          { text: '诶？真、真的吗？那……我就勉强相信了哦。', expression: 'wince', effect: 'wobble', fx: '///' },
          { text: '嘿嘿，老师眼光不错嘛。', expression: 'tease', effect: 'sway' },
        ],
      },
      {
        id: 'greeting',
        pattern: /你好|嗨|哈喽|在吗|早上好|早安|午安|下午好|晚上好|\bhello\b|\bhi\b|\bhey\b/i,
        replies: [
          { text: '嗯，我在哦。老师今天想聊点什么？', expression: 'happy', effect: 'bounce' },
          { text: '哟，老师。今天也辛苦了，要不要先休息一会儿？', expression: 'tease', effect: 'sway' },
          { text: '在的。因为知道老师会来找我，所以没有睡得太沉哦。', expression: 'tease', effect: 'sway', fx: '♪' },
        ],
      },
    ]

    const PET_FALLBACK_INTENT = {
      id: 'fallback',
      replies: [
        { text: '嗯……老师说的这个，我还在慢慢想呢。可以再多说一点吗？', expression: 'blank', effect: 'sway' },
        { text: '唔……有点深奥呢。不过，我会认真听着的。', expression: 'happy', effect: 'bounce' },
        { text: '嘿嘿，虽然没完全听懂，但我记住老师说的话了。', expression: 'tease', effect: 'sway', fx: '♪' },
        { text: '是这样呀。那老师现在感觉怎么样？', expression: 'happy', effect: 'bounce' },
      ],
    }

    // Web Animations API keyframes: applied to the pet stage so the iframe is
    // never remounted by an interaction.  A click can interrupt a previous
    // motion by cancelling it and starting the next one.
    const PET_EFFECTS = {
      bounce: {
        duration: 650,
        easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)',
        frames: [
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-10px) scale(1.02)' },
          { transform: 'translateY(0) scale(1)' },
        ],
      },
      hop: {
        duration: 720,
        easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)',
        frames: [
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-16px) scale(1.02)' },
          { transform: 'translateY(0) scale(0.99)' },
          { transform: 'translateY(0) scale(1)' },
        ],
      },
      shake: {
        duration: 480,
        easing: 'ease-out',
        frames: [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-5px)' },
          { transform: 'translateX(5px)' },
          { transform: 'translateX(-3px)' },
          { transform: 'translateX(0)' },
        ],
      },
      sway: {
        duration: 800,
        easing: 'ease-in-out',
        frames: [
          { transform: 'rotate(0deg)' },
          { transform: 'rotate(4deg)' },
          { transform: 'rotate(-4deg)' },
          { transform: 'rotate(0deg)' },
        ],
      },
      droop: {
        duration: 1000,
        easing: 'ease-in-out',
        frames: [
          { transform: 'rotate(0deg) translateY(0)' },
          { transform: 'rotate(5deg) translateY(3px)' },
          { transform: 'rotate(2deg) translateY(1px)' },
          { transform: 'rotate(0deg) translateY(0)' },
        ],
      },
      wobble: {
        duration: 620,
        easing: 'ease-out',
        frames: [
          { transform: 'rotate(0deg) scale(1)' },
          { transform: 'rotate(-5deg) scale(0.985)' },
          { transform: 'rotate(5deg) scale(0.985)' },
          { transform: 'rotate(0deg) scale(1)' },
        ],
      },
    }

    const zh = {
      settingsTitle: '星野 · 值班中',
      animeMode: '二次元模式',
      stateOn: '当前：值班中',
      stateOff: '当前：下班后 · 墨与沙',
      descOn: '开启：全窗口轮播星野壁纸，界面使用黄昏玫瑰配色。',
      descOff: '关闭：隐藏皮肤自带的角色图片、Q 版装饰与桌宠，切换为「墨与沙」配色；余额挂件由下方单独控制。',
      petTitle: 'Live2D 桌宠',
      petToggle: '显示 Live2D 桌宠',
      petDesc: '皮肤自带的星野 Live2D 桌宠；它跟随二次元模式，关闭二次元模式时会自动隐藏。',
      petStateOn: '当前：已显示',
      petStateOff: '当前：已隐藏',
      petNeedsAnime: '当前：需开启二次元模式',
      balanceTitle: '余额挂件',
      balanceDesc: '在窗口右下角显示 DeepSeek 余额挂件（星野 Live2D）。它使用独立开关，不受二次元模式影响。',
      balanceSwitch: '显示余额挂件',
      balanceStateOn: '当前：已显示',
      balanceStateOff: '当前：已隐藏',
      motionPaused: '系统已开启「减少动态效果」，自动轮播已暂停；仍可用「下一张」手动切换。',
      rotation: '轮播频率',
      presence: '壁纸存在感',
      intervalManual: '手动',
      interval5: '每 5 分钟',
      interval15: '每 15 分钟',
      interval30: '每 30 分钟',
      presenceSubtle: '克制',
      presenceStandard: '标准',
      presenceClear: '清透',
      currentWallpaper: '当前壁纸',
      next: '下一张',
      slideDesert: '阿拜多斯夕阳',
      slideDesk: '课桌午睡',
      slideRooftop: '天台黄昏',
      slideCity: '星夜城市',
      slideShore: '星海',
      slideFestival: '祭典灯火',
      petName: '星野',
      petStatus: '值班中',
      petChatOpen: '和星野聊天',
      petChatClose: '收起对话',
      petPlaceholder: '和星野说点什么…',
      petSend: '发送',
      petTyping: '星野正在回复…',
      petGrab: '星野：点击或回车互动，拖动或方向键移动',
      petGreeting: '老师，今天也辛苦了。点我看看，或者把我拖到一边也可以哦。',
      petLoadError: '星野暂时没能出现，稍后再试试。',
      petLoadTimeout: '星野加载得有点慢，点一下重试再叫醒她吧。',
      petLoadModelError: '星野的模型没能加载出来，点一下重试再试试看。',
      petLoadFrameError: '星野的页面没能打开，点一下重试再试试看。',
      petLoading: '正在叫醒星野…',
      petRetry: '重试',
      petLogLabel: '与星野的对话',
    }
    const en = {
      settingsTitle: 'Hoshino · On Watch',
      animeMode: 'Anime mode',
      stateOn: 'Now: On watch',
      stateOff: 'Now: After hours · Ink & Sand',
      descOn: 'On: Hoshino wallpapers rotate across the whole window and the interface uses the warm rose palette.',
      descOff: 'Off: the skin stays active; its own character artwork, Q-version accents and pet are hidden, and the palette switches to Ink & Sand. The balance widget is controlled separately below.',
      petTitle: 'Live2D pet',
      petToggle: 'Show Live2D pet',
      petDesc: 'The skin’s own Hoshino Live2D pet. It follows anime mode and is hidden when anime mode is off.',
      petStateOn: 'Now: shown',
      petStateOff: 'Now: hidden',
      petNeedsAnime: 'Now: needs anime mode',
      balanceTitle: 'Balance widget',
      balanceDesc: 'Shows the DeepSeek balance widget (Hoshino Live2D) in the bottom-right corner. It has its own switch and stays visible when anime mode is off.',
      balanceSwitch: 'Show balance widget',
      balanceStateOn: 'Now: shown',
      balanceStateOff: 'Now: hidden',
      motionPaused: 'Reduced motion is on, so automatic rotation is paused. You can still switch manually with Next.',
      rotation: 'Rotation',
      presence: 'Wallpaper presence',
      intervalManual: 'Manual',
      interval5: 'Every 5 minutes',
      interval15: 'Every 15 minutes',
      interval30: 'Every 30 minutes',
      presenceSubtle: 'Subtle',
      presenceStandard: 'Standard',
      presenceClear: 'Airy',
      currentWallpaper: 'Current wallpaper',
      next: 'Next',
      slideDesert: 'Abydos sunset',
      slideDesk: 'Desk nap',
      slideRooftop: 'Rooftop dusk',
      slideCity: 'City night',
      slideShore: 'Starry shore',
      slideFestival: 'Festival lights',
      petName: 'Hoshino',
      petStatus: 'On watch',
      petChatOpen: 'Chat with Hoshino',
      petChatClose: 'Close chat',
      petPlaceholder: 'Say something to Hoshino…',
      petSend: 'Send',
      petTyping: 'Hoshino is replying…',
      petGrab: 'Hoshino: click or press Enter to interact, drag or use arrow keys to move',
      petGreeting: "You've worked hard today, Sensei. Click me, or drag me anywhere you like.",
      petLoadError: 'Hoshino could not appear right now. Try again in a moment.',
      petLoadTimeout: 'Hoshino is taking a while to load. Tap retry to wake her.',
      petLoadModelError: 'Hoshino’s model could not load. Tap retry to try again.',
      petLoadFrameError: 'Hoshino’s page could not open. Tap retry to try again.',
      petLoading: 'Waking Hoshino…',
      petRetry: 'Retry',
      petLogLabel: 'Conversation with Hoshino',
    }
    const ja = {
      settingsTitle: 'ホシノ · 当番中',
      animeMode: 'アニメモード',
      stateOn: '現在：当番中',
      stateOff: '現在：退勤後 · 墨と砂',
      descOn: 'オン：ウィンドウ全体にホシノの壁紙が切り替わり、夕暮れローズの配色になります。',
      descOff: 'オフ：スキンは有効のまま、標準のキャラクター画像・Q 版装飾・ペットを隠して「墨と砂」の配色に切り替えます。残高ウィジェットは下の専用スイッチで制御します。',
      petTitle: 'Live2D デスクトップペット',
      petToggle: 'Live2D デスクトップペットを表示',
      petDesc: 'スキン標準のホシノ Live2D デスクトップペット。アニメモードに連動し、オフのときは自動的に非表示になります。',
      petStateOn: '現在：表示中',
      petStateOff: '現在：非表示',
      petNeedsAnime: '現在：アニメモードが必要です',
      balanceTitle: '残高ウィジェット',
      balanceDesc: 'ウィンドウ右下に DeepSeek の残高ウィジェット（ホシノ Live2D）を表示します。専用スイッチで制御し、アニメモードをオフにしても表示できます。',
      balanceSwitch: '残高ウィジェットを表示',
      balanceStateOn: '現在：表示中',
      balanceStateOff: '現在：非表示',
      motionPaused: '「視差効果を減らす」が有効なため、自動切り替えは停止しています。「次へ」で手動切り替えができます。',
      rotation: '切り替え間隔',
      presence: '壁紙の見え方',
      intervalManual: '手動',
      interval5: '5 分ごと',
      interval15: '15 分ごと',
      interval30: '30 分ごと',
      presenceSubtle: '控えめ',
      presenceStandard: '標準',
      presenceClear: 'クリア',
      currentWallpaper: '現在の壁紙',
      next: '次へ',
      slideDesert: 'アビドスの夕焼け',
      slideDesk: '机で昼寝',
      slideRooftop: '屋上の夕暮れ',
      slideCity: '星夜の街',
      slideShore: '星の海',
      slideFestival: '祭りの灯り',
      petName: 'ホシノ',
      petStatus: '当番中',
      petChatOpen: 'ホシノとチャット',
      petChatClose: 'チャットを閉じる',
      petPlaceholder: 'ホシノに話しかける…',
      petSend: '送信',
      petTyping: 'ホシノが返信中…',
      petGrab: 'ホシノ：クリックまたは Enter で触れる、ドラッグまたは矢印キーで移動',
      petGreeting: '先生、今日もお疲れさま。クリックしたり、好きな場所へドラッグしたりしてね。',
      petLoadError: 'ホシノを表示できませんでした。あとでもう一度お試しください。',
      petLoadTimeout: 'ホシノの読み込みに時間がかかっています。再試行してもう一度呼んでみてください。',
      petLoadModelError: 'ホシノのモデルを読み込めませんでした。再試行してもう一度お試しください。',
      petLoadFrameError: 'ホシノの画面を開けませんでした。再試行してもう一度お試しください。',
      petLoading: 'ホシノを呼んでいます…',
      petRetry: '再試行',
      petLogLabel: 'ホシノとの会話',
    }

    const INTERVAL_KEYS = Object.freeze({ 0: 'intervalManual', 300000: 'interval5', 900000: 'interval15', 1800000: 'interval30' })
    const PRESENCE_CHOICES = Object.freeze([
      Object.freeze({ value: 'subtle', key: 'presenceSubtle' }),
      Object.freeze({ value: 'standard', key: 'presenceStandard' }),
      Object.freeze({ value: 'clear', key: 'presenceClear' }),
    ])

    function assetUrl(file) {
      return new URL(`skin-assets/${SKIN_ID}/${file}`, document.baseURI).href
    }

    function readScheme() {
      return typeof document !== 'undefined' && document.body !== null && document.body.hasAttribute('data-ds-dark-theme')
        ? 'dark'
        : 'light'
    }

    function normalizeSettings(value) {
      const source = value !== null && typeof value === 'object' ? value : {}
      return Object.freeze({
        animeMode: typeof source.animeMode === 'boolean' ? source.animeMode : DEFAULT_SETTINGS.animeMode,
        petEnabled: typeof source.petEnabled === 'boolean' ? source.petEnabled : DEFAULT_SETTINGS.petEnabled,
        balanceWidgetEnabled: typeof source.balanceWidgetEnabled === 'boolean'
          ? source.balanceWidgetEnabled
          : DEFAULT_SETTINGS.balanceWidgetEnabled,
        intervalMs: INTERVALS.includes(source.intervalMs) ? source.intervalMs : DEFAULT_SETTINGS.intervalMs,
        presence: PRESENCES.includes(source.presence) ? source.presence : DEFAULT_SETTINGS.presence,
      })
    }

    function readSettings() {
      try {
        const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY)
        return raw === null ? normalizeSettings(null) : normalizeSettings(JSON.parse(raw))
      } catch (_error) {
        return normalizeSettings(null)
      }
    }

    function translate(t, key) {
      if (typeof t === 'function') {
        const value = t(key)
        if (typeof value === 'string' && value !== key) return value
      }
      return zh[key] ?? en[key] ?? key
    }

    /**
     * Single owner of the skin's browser state: persisted preferences, the
     * current scheme's slide cursor, the global wallpaper layer, and its timer.
     * All DOM writes made here are removed by stop(); no host files are touched.
     */
    class SkinController {
      constructor() {
        this.listeners = new Set()
        this.settings = readSettings()
        this.scheme = readScheme()
        this.indices = { light: 0, dark: 0 }
        this.motionQuery = null
        this.state = this.makeState()
        this.started = false
        this.timer = 0
        this.prefetchTimer = 0
        this.prefetched = false
        this.shown = null
        this.front = 'a'
        this.wall = null
        this.layers = null
        this.body = null
        this.styleLink = null
        this.themeObserver = null
        this.bodyWait = null
        this.subscribe = this.subscribe.bind(this)
        this.getSnapshot = this.getSnapshot.bind(this)
        this.onStorage = this.onStorage.bind(this)
        this.onVisibilityChange = this.onVisibilityChange.bind(this)
        this.onMotionChange = this.onMotionChange.bind(this)
        this.onThemeMutation = this.onThemeMutation.bind(this)
      }

      getPool() {
        return POOLS[this.scheme]
      }

      getSlide() {
        const pool = this.getPool()
        return pool[this.indices[this.scheme] % pool.length]
      }

      makeState() {
        const slide = this.getSlide()
        return Object.freeze({
          settings: this.settings,
          scheme: this.scheme,
          slideId: slide.id,
          slideLabelKey: slide.labelKey,
          slideUrl: assetUrl(slide.file),
          slideCount: this.getPool().length,
          reducedMotion: this.prefersReducedMotion(),
        })
      }

      subscribe(listener) {
        this.listeners.add(listener)
        return () => { this.listeners.delete(listener) }
      }

      getSnapshot() {
        return this.state
      }

      notify() {
        this.state = this.makeState()
        for (const listener of [...this.listeners]) listener()
      }

      persist() {
        try {
          if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings))
        } catch (_error) {
          // The skin still works for this page lifetime; persistence is best-effort.
        }
      }

      prefersReducedMotion() {
        return this.motionQuery !== null && this.motionQuery.matches === true
      }

      applyModeAttributes() {
        if (this.body === null) return
        this.body.setAttribute(ATTR, '')
        this.body.setAttribute(MODE_ATTR, this.settings.animeMode ? 'anime' : 'pro')
        this.body.setAttribute(PRESENCE_ATTR, this.settings.presence)
        this.body.setAttribute(BALANCE_ATTR, this.settings.balanceWidgetEnabled ? 'on' : 'off')
      }

      attachStyle() {
        if (this.styleLink !== null || typeof document === 'undefined' || document.head === null) return
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = assetUrl('skin.css')
        link.setAttribute('data-hoshino-watch-style', '')
        document.head.appendChild(link)
        this.styleLink = link
      }

      createWall() {
        if (this.wall !== null) return
        const wall = document.createElement('div')
        wall.setAttribute('data-hoshino-watch-wall', '')
        wall.setAttribute('aria-hidden', 'true')
        const layers = {}
        for (const name of ['a', 'b']) {
          const layer = document.createElement('div')
          layer.setAttribute('data-hoshino-watch-layer', name)
          layer.setAttribute('aria-hidden', 'true')
          layer.style.setProperty('--how-image', `url("${this.state.slideUrl}")`)
          wall.appendChild(layer)
          layers[name] = layer
        }
        const veil = document.createElement('div')
        veil.setAttribute('data-hoshino-watch-veil', '')
        veil.setAttribute('aria-hidden', 'true')
        wall.appendChild(veil)
        this.body.prepend(wall)
        this.wall = wall
        this.layers = layers
        this.front = 'a'
        wall.setAttribute('data-front', 'a')
        this.shown = this.state.slideUrl
      }

      syncWallpaper() {
        if (this.wall === null) return
        const url = assetUrl(this.getSlide().file)
        if (url === this.shown) return
        const next = this.front === 'a' ? 'b' : 'a'
        this.layers[next].style.setProperty('--how-image', `url("${url}")`)
        this.front = next
        this.wall.setAttribute('data-front', next)
        this.shown = url
      }

      clearTimer() {
        if (this.timer !== 0) {
          window.clearTimeout(this.timer)
          this.timer = 0
        }
      }

      schedule() {
        this.clearTimer()
        if (!this.started || !this.settings.animeMode) return
        if (this.settings.intervalMs <= 0 || this.prefersReducedMotion()) return
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
        this.timer = window.setTimeout(() => {
          this.timer = 0
          if (!this.started || !this.settings.animeMode) return
          if (typeof document === 'undefined' || document.visibilityState !== 'hidden') {
            this.advance()
          }
          this.schedule()
        }, this.settings.intervalMs)
      }

      advance() {
        if (!this.settings.animeMode) return
        const pool = this.getPool()
        this.indices[this.scheme] = (this.indices[this.scheme] + 1) % pool.length
        this.syncWallpaper()
        this.notify()
      }

      maybePrefetch() {
        if (this.prefetched || !this.settings.animeMode) return
        if (this.prefetchTimer !== 0) {
          window.clearTimeout(this.prefetchTimer)
          this.prefetchTimer = 0
        }
        this.prefetchTimer = window.setTimeout(() => {
          this.prefetchTimer = 0
          if (!this.started || this.prefetched) return
          this.prefetched = true
          for (const slide of ALL_SLIDES) {
            const image = new Image()
            image.decoding = 'async'
            image.src = assetUrl(slide.file)
          }
        }, 600)
      }

      onThemeMutation() {
        const scheme = readScheme()
        if (scheme === this.scheme) return
        this.scheme = scheme
        this.syncWallpaper()
        this.notify()
      }

      onVisibilityChange() {
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') this.clearTimer()
        else this.schedule()
      }

      onMotionChange() {
        this.schedule()
        this.notify()
      }

      onStorage(event) {
        if (event.key !== STORAGE_KEY) return
        this.adoptSettings(readSettings())
      }

      adoptSettings(next) {
        if (JSON.stringify(next) === JSON.stringify(this.settings)) return
        this.settings = next
        this.applyModeAttributes()
        if (this.settings.animeMode) {
          this.syncWallpaper()
          this.maybePrefetch()
        }
        this.schedule()
        this.notify()
      }

      start() {
        if (this.started) return
        if (typeof document === 'undefined') return
        if (document.body === null) {
          if (this.bodyWait !== null) return
          this.bodyWait = () => { this.bodyWait = null; this.start() }
          document.addEventListener('DOMContentLoaded', this.bodyWait, { once: true })
          return
        }
        this.started = true
        this.body = document.body
        this.scheme = readScheme()
        this.state = this.makeState()
        this.attachStyle()
        this.applyModeAttributes()
        this.createWall()
        this.themeObserver = new MutationObserver(this.onThemeMutation)
        this.themeObserver.observe(this.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
        this.motionQuery = typeof window.matchMedia === 'function'
          ? window.matchMedia('(prefers-reduced-motion: reduce)')
          : null
        if (this.motionQuery !== null && typeof this.motionQuery.addEventListener === 'function') {
          this.motionQuery.addEventListener('change', this.onMotionChange)
        }
        window.addEventListener('storage', this.onStorage)
        document.addEventListener('visibilitychange', this.onVisibilityChange)
        this.maybePrefetch()
        this.schedule()
        this.notify()
      }

      stop() {
        if (this.bodyWait !== null) {
          document.removeEventListener('DOMContentLoaded', this.bodyWait)
          this.bodyWait = null
        }
        if (!this.started) return
        this.started = false
        this.clearTimer()
        if (this.prefetchTimer !== 0) {
          window.clearTimeout(this.prefetchTimer)
          this.prefetchTimer = 0
        }
        if (this.themeObserver !== null) {
          this.themeObserver.disconnect()
          this.themeObserver = null
        }
        if (this.motionQuery !== null && typeof this.motionQuery.removeEventListener === 'function') {
          this.motionQuery.removeEventListener('change', this.onMotionChange)
        }
        window.removeEventListener('storage', this.onStorage)
        document.removeEventListener('visibilitychange', this.onVisibilityChange)
        if (this.wall !== null) {
          this.wall.remove()
          this.wall = null
          this.layers = null
        }
        if (this.styleLink !== null) {
          this.styleLink.remove()
          this.styleLink = null
        }
        if (this.body !== null) {
          this.body.removeAttribute(ATTR)
          this.body.removeAttribute(MODE_ATTR)
          this.body.removeAttribute(PRESENCE_ATTR)
          this.body.removeAttribute(BALANCE_ATTR)
        }
        this.body = null
        this.shown = null
      }

      setAnimeMode(value) {
        const animeMode = value === true
        if (this.settings.animeMode === animeMode) return
        this.settings = Object.freeze({ ...this.settings, animeMode })
        this.persist()
        this.applyModeAttributes()
        if (animeMode) {
          this.syncWallpaper()
          this.maybePrefetch()
        }
        this.schedule()
        this.notify()
      }

      setPetEnabled(value) {
        const petEnabled = value === true
        if (this.settings.petEnabled === petEnabled) return
        this.settings = Object.freeze({ ...this.settings, petEnabled })
        this.persist()
        this.notify()
      }

      setBalanceWidgetEnabled(value) {
        const balanceWidgetEnabled = value === true
        if (this.settings.balanceWidgetEnabled === balanceWidgetEnabled) return
        this.settings = Object.freeze({ ...this.settings, balanceWidgetEnabled })
        this.persist()
        this.applyModeAttributes()
        this.notify()
      }

      setIntervalMs(value) {
        const intervalMs = Number(value)
        if (!INTERVALS.includes(intervalMs) || intervalMs === this.settings.intervalMs) return
        this.settings = Object.freeze({ ...this.settings, intervalMs })
        this.persist()
        this.schedule()
        this.notify()
      }

      setPresence(value) {
        if (!PRESENCES.includes(value) || value === this.settings.presence) return
        this.settings = Object.freeze({ ...this.settings, presence: value })
        this.persist()
        this.applyModeAttributes()
        this.notify()
      }

      nextSlide() {
        this.advance()
        if (this.settings.animeMode) this.schedule()
      }
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en, ja }), 'hoshino-on-watch: dictionaries')
        const controller = new SkinController()
        const tPet = ctx.locale.bind(NS)
        const subscribePetLocale = (listener) => ctx.locale.subscribe(listener)
        const getPetLocale = () => ctx.locale.getSnapshot()
        const petViewerUrl = assetUrl('live2d/viewer.html')

        function Row({ t }) {
          const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot)
          const rawId = useId()
          const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '')
          const descId = `how-desc-${uid}`
          const modeLabelId = `how-mode-${uid}`
          const intervalId = `how-interval-${uid}`
          const presenceLabelId = `how-presence-${uid}`
          const petLabelId = `how-pet-${uid}`
          const petDescId = `how-pet-desc-${uid}`
          const balanceLabelId = `how-balance-${uid}`
          const balanceDescId = `how-balance-desc-${uid}`
          const tr = (key) => translate(t, key)
          const anime = state.settings.animeMode

          return h('div', { className: 'how-settings' },
            h('div', { className: 'how-row' },
              h('div', { className: 'how-copy' },
                h('div', { className: 'how-title' }, tr('settingsTitle')),
                h('div', { className: 'how-desc', id: descId }, tr(anime ? 'descOn' : 'descOff'))
              ),
              h('div', { className: 'how-mode-control' },
                h('div', { className: 'how-mode-line' },
                  h('span', { className: 'how-mode-label', id: modeLabelId }, tr('animeMode')),
                  h('button', {
                    type: 'button',
                    role: 'switch',
                    className: 'how-switch',
                    'aria-checked': String(anime),
                    'aria-labelledby': modeLabelId,
                    'aria-describedby': descId,
                    onClick: () => { controller.setAnimeMode(!anime) },
                  }, h('span', { className: 'how-switch-thumb', 'aria-hidden': 'true' }))
                ),
                h('span', { className: 'how-state', 'aria-live': 'polite' }, tr(anime ? 'stateOn' : 'stateOff'))
              )
            ),
            anime ? h('div', { className: 'how-panel' },
              h('div', { className: 'how-field' },
                h('label', { className: 'how-field-label', htmlFor: intervalId }, tr('rotation')),
                h('div', { className: 'how-select-wrap' },
                  h('select', {
                    id: intervalId,
                    className: 'how-select',
                    value: String(state.settings.intervalMs),
                    onChange: (event) => { controller.setIntervalMs(event.target.value) },
                  }, INTERVALS.map((ms) => h('option', { key: ms, value: String(ms) }, tr(INTERVAL_KEYS[ms])))),
                  h('svg', { className: 'how-chevron', viewBox: '0 0 12 8', 'aria-hidden': 'true' },
                    h('path', { d: 'M1 1.5 6 6.5l5-5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }))
                )
              ),
              h('div', { className: 'how-field' },
                h('span', { className: 'how-field-label', id: presenceLabelId }, tr('presence')),
                h('div', { className: 'how-seg', role: 'radiogroup', 'aria-labelledby': presenceLabelId },
                  PRESENCE_CHOICES.map((choice) => h('button', {
                    key: choice.value,
                    type: 'button',
                    role: 'radio',
                    className: 'how-seg-btn',
                    'aria-checked': String(state.settings.presence === choice.value),
                    onClick: () => { controller.setPresence(choice.value) },
                  }, tr(choice.key)))
                )
              ),
              h('div', { className: 'how-wall-row' },
                h('img', { className: 'how-thumb', src: state.slideUrl, alt: '', draggable: false, decoding: 'async' }),
                h('div', { className: 'how-wall-meta' },
                  h('div', { className: 'how-kicker' }, tr('currentWallpaper')),
                  h('div', { className: 'how-wall-name', 'aria-live': 'polite' }, tr(state.slideLabelKey))
                ),
                h('button', {
                  type: 'button',
                  className: 'how-next',
                  title: tr('next'),
                  onClick: () => { controller.nextSlide() },
                },
                  h('svg', { className: 'how-next-icon', viewBox: '0 0 12 12', 'aria-hidden': 'true' },
                    h('path', { d: 'M1.5 6h8M6.2 2.7 9.5 6l-3.3 3.3', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' })),
                  h('span', null, tr('next'))
                )
              ),
              state.reducedMotion && state.settings.intervalMs > 0
                ? h('div', { className: 'how-motion-note', role: 'status' }, tr('motionPaused'))
                : null
            ) : null,
            h('div', { className: 'how-row' },
              h('div', { className: 'how-copy' },
                h('div', { className: 'how-title' }, tr('petTitle')),
                h('div', { className: 'how-desc', id: petDescId }, tr('petDesc'))
              ),
              h('div', { className: 'how-mode-control' },
                h('div', { className: 'how-mode-line' },
                  h('span', { className: 'how-mode-label', id: petLabelId }, tr('petToggle')),
                  h('button', {
                    type: 'button',
                    role: 'switch',
                    className: 'how-switch',
                    'aria-checked': String(state.settings.petEnabled),
                    'aria-labelledby': petLabelId,
                    'aria-describedby': petDescId,
                    disabled: !anime,
                    onClick: () => { if (anime) controller.setPetEnabled(!state.settings.petEnabled) },
                  }, h('span', { className: 'how-switch-thumb', 'aria-hidden': 'true' }))
                ),
                h('span', { className: 'how-state', 'aria-live': 'polite' },
                  tr(!anime ? 'petNeedsAnime' : state.settings.petEnabled ? 'petStateOn' : 'petStateOff'))
              )
            ),
            h('div', { className: 'how-row' },
              h('div', { className: 'how-copy' },
                h('div', { className: 'how-title' }, tr('balanceTitle')),
                h('div', { className: 'how-desc', id: balanceDescId }, tr('balanceDesc'))
              ),
              h('div', { className: 'how-mode-control' },
                h('div', { className: 'how-mode-line' },
                  h('span', { className: 'how-mode-label', id: balanceLabelId }, tr('balanceSwitch')),
                  h('button', {
                    type: 'button',
                    role: 'switch',
                    className: 'how-switch',
                    'aria-checked': String(state.settings.balanceWidgetEnabled),
                    'aria-labelledby': balanceLabelId,
                    'aria-describedby': balanceDescId,
                    onClick: () => { controller.setBalanceWidgetEnabled(!state.settings.balanceWidgetEnabled) },
                  }, h('span', { className: 'how-switch-thumb', 'aria-hidden': 'true' }))
                ),
                h('span', { className: 'how-state', 'aria-live': 'polite' }, tr(state.settings.balanceWidgetEnabled ? 'balanceStateOn' : 'balanceStateOff'))
              )
            )
          )
        }

        /**
         * The blank-home brand mark.  The 34px slot normally carries the
         * host fish fallback; this theme swaps in a chibi head while anime
         * mode is on and a brass halo emblem while it is off.  Both states
         * are kept in the DOM and switched by the body attribute, so the
         * mode toggle needs no React state here.
         */
        function HeroMark({ size = 34 }) {
          const edge = Number.isFinite(size) && size > 0 ? size : 34
          return h('span', {
            className: 'how-hero-mark',
            'aria-hidden': 'true',
            style: { width: `${edge}px`, height: `${edge}px` },
          },
            h('span', { className: 'how-hero-mark__chibi' }),
            h('span', { className: 'how-hero-mark__halo' },
              h('svg', { viewBox: '0 0 36 36', width: edge, height: edge, fill: 'none', 'aria-hidden': 'true' },
                h('g', {
                  transform: 'rotate(-18 18 18)',
                  stroke: 'currentColor',
                  strokeLinecap: 'round',
                },
                  h('ellipse', { cx: 18, cy: 18, rx: 12.2, ry: 6.1, strokeWidth: 1.35 }),
                  h('ellipse', { cx: 18, cy: 18, rx: 9, ry: 4.4, strokeWidth: 0.9, opacity: 0.72 }),
                  h('ellipse', { cx: 18, cy: 18, rx: 5.6, ry: 2.75, strokeWidth: 1.15 }),
                  h('path', { d: 'M3.2 18h2.4M30.4 18h2.4', strokeWidth: 1.15 })
                ),
                h('path', {
                  d: 'M28.2 6.3l1.2 2.5 2.5 1.2-2.5 1.2-1.2 2.5-1.2-2.5-2.5-1.2 2.5-1.2z',
                  fill: 'currentColor',
                })
              )
            )
          )
        }

        /** Small Q-version companion kept in the composer tool row, away from the context stats. */
        function ComposerChibi() {
          return h('span', { className: 'how-composer-chibi', 'aria-hidden': 'true' },
            h('span', { className: 'how-composer-chibi__art' })
          )
        }

        /**
         * A small halo-and-star accent beside the New Session button.  This
         * is an HOC layer, so the host's own button and tooltip stay intact;
         * the accent is simply appended after them in the row.  The rail
         * (wide: false) gets no accent, keeping its 36px icon geometry.
         */
        function NewSessionAccent({ wide, children }) {
          return h(React.Fragment, null,
            children,
            wide === true ? h('span', {
              className: 'how-new-session-accent',
              'aria-hidden': 'true',
            },
              h('svg', { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', 'aria-hidden': 'true' },
                h('ellipse', {
                  cx: 12,
                  cy: 12,
                  rx: 9,
                  ry: 4.3,
                  transform: 'rotate(-22 12 12)',
                  stroke: 'currentColor',
                  strokeWidth: 1.15,
                  opacity: 0.65,
                }),
                h('path', {
                  d: 'M12 2.8c.7 4.7 2.9 6.9 7.6 7.6-4.7.7-6.9 2.9-7.6 7.6-.7-4.7-2.9-6.9-7.6-7.6 4.7-.7 6.9-2.9 7.6-7.6Z',
                  fill: 'currentColor',
                })
              )
            ) : null
          )
        }

        /**
         * A draggable Live2D companion rendered by the host's overlay slot.
         * The model itself lives in a same-origin iframe (PIXI + Cubism Core),
         * while this component owns the grab surface, popup placement, local
         * rule-based dialogue and the postMessage bridge.  Nothing here calls
         * a model or a network API.
         */
        function PetOverlay({ usePanelInfo }) {
          const petLocale = useSyncExternalStore(subscribePetLocale, getPetLocale)
          const panelActive = usePanelInfo((info) => info.activePanelId === null)
          const skinState = useSyncExternalStore(controller.subscribe, controller.getSnapshot)
          const anime = skinState.settings.animeMode
          const petEnabled = skinState.settings.petEnabled
          const tr = (key) => translate(tPet, key)

          const [viewport, setViewport] = useState(readPetViewport)
          const [position, setPosition] = useState(() => readPetPosition(viewport))
          const [ready, setReady] = useState(false)
          const [error, setError] = useState(null)
          const [viewerNonce, setViewerNonce] = useState(0)
          const [chatOpen, setChatOpen] = useState(false)
          const [messages, setMessages] = useState([])
          const [busy, setBusy] = useState(false)
          const [input, setInput] = useState('')
          const [bubbleText, setBubbleText] = useState(null)
          const [fx, setFx] = useState(null)
          const [boxSize, setBoxSize] = useState(null)

          const iframeRef = useRef(null)
          const stageRef = useRef(null)
          const popoverRef = useRef(null)
          const messageListRef = useRef(null)
          const inputRef = useRef(null)
          const chatButtonRef = useRef(null)
          const actionIndexRef = useRef(0)
          const lastPicksRef = useRef(new Map())
          const nextMessageIdRef = useRef(1)
          const fxKeyRef = useRef(0)
          const animationRef = useRef(null)
          const expressionTimerRef = useRef(0)
          const bubbleTimerRef = useRef(0)
          const replyTimerRef = useRef(0)
          const greetedRef = useRef(false)
          const autoRetriedRef = useRef(false)
          const autoRetryTimerRef = useRef(0)
          const mountedRef = useRef(true)
          const composingRef = useRef(false)
          const dragRef = useRef(null)
          const readyRef = useRef(false)
          const busyRef = useRef(false)
          const chatOpenRef = useRef(false)
          readyRef.current = ready
          busyRef.current = busy
          chatOpenRef.current = chatOpen

          function readPetViewport() {
            if (typeof window === 'undefined') return { width: 1280, height: 800 }
            return {
              width: window.innerWidth > 0 ? window.innerWidth : 320,
              height: window.innerHeight > 0 ? window.innerHeight : 400,
            }
          }

          function clampPetPosition(x, y, width, height) {
            const maxX = Math.max(PET_MARGIN, width - PET_WIDTH - PET_MARGIN)
            const maxY = Math.max(PET_MARGIN, height - PET_HEIGHT - PET_MARGIN)
            return {
              x: Math.round(Math.min(Math.max(PET_MARGIN, x), maxX)),
              y: Math.round(Math.min(Math.max(PET_MARGIN, y), maxY)),
            }
          }

          function readPetPosition(currentViewport) {
            let x = Math.round(currentViewport.width - PET_WIDTH - 56)
            let y = Math.round(currentViewport.height * 0.42)
            try {
              const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(PET_POSITION_KEY)
              if (raw !== null) {
                const parsed = JSON.parse(raw)
                if (Number.isFinite(parsed?.x) && Number.isFinite(parsed?.y)) {
                  x = parsed.x
                  y = parsed.y
                }
              }
            } catch (_error) {
              // Position memory is best-effort; the default remains usable.
            }
            return clampPetPosition(x, y, currentViewport.width, currentViewport.height)
          }

          function writePetPosition(next) {
            try {
              if (typeof localStorage !== 'undefined') localStorage.setItem(PET_POSITION_KEY, JSON.stringify(next))
            } catch (_error) {
              // Position persistence is not required for the pet to work.
            }
          }

          function appendMessage(message) {
            if (!mountedRef.current) return
            setMessages((previous) => {
              const next = [...previous, message]
              return next.length > PET_CHAT_LIMIT ? next.slice(next.length - PET_CHAT_LIMIT) : next
            })
          }

          function pickUnrepeated(items, key) {
            if (!Array.isArray(items) || items.length === 0) return null
            const previous = lastPicksRef.current.get(key)
            let index = Math.floor(Math.random() * items.length)
            if (items.length > 1 && index === previous) {
              index = (index + 1 + Math.floor(Math.random() * (items.length - 1))) % items.length
            }
            lastPicksRef.current.set(key, index)
            return items[index]
          }

          function deriveReply(text) {
            for (const intent of PET_REPLY_INTENTS) {
              if (intent.pattern.test(text)) {
                return pickUnrepeated(intent.replies, `intent:${intent.id}`)
              }
            }
            return pickUnrepeated(PET_FALLBACK_INTENT.replies, 'intent:fallback')
          }

          function sendViewer(command) {
            if (!readyRef.current) return
            const frame = iframeRef.current
            if (!frame?.contentWindow) return
            frame.contentWindow.postMessage({ channel: PET_CHANNEL, type: 'command', ...command }, '*')
          }

          function scheduleIdle(delay) {
            window.clearTimeout(expressionTimerRef.current)
            if (!Number.isFinite(delay) || delay <= 0) {
              expressionTimerRef.current = 0
              return
            }
            expressionTimerRef.current = window.setTimeout(() => {
              expressionTimerRef.current = 0
              if (readyRef.current) sendViewer({ command: 'expression', name: 'idle' })
            }, delay)
          }

          function playEffect(name) {
            if (!name) return
            if (typeof window !== 'undefined'
              && typeof window.matchMedia === 'function'
              && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
            const stage = stageRef.current
            const effect = PET_EFFECTS[name]
            if (!stage || !effect || typeof stage.animate !== 'function') return
            try {
              if (animationRef.current) animationRef.current.cancel()
              animationRef.current = stage.animate(effect.frames, {
                duration: effect.duration,
                easing: effect.easing,
              })
            } catch (_error) {
              // Missing Web Animations support only loses the flourish.
            }
          }

          function sayPet(text, options = {}) {
            if (!mountedRef.current || typeof text !== 'string' || text.length === 0) return
            const message = { id: nextMessageIdRef.current, from: 'pet', text }
            nextMessageIdRef.current += 1
            appendMessage(message)
            if (!chatOpenRef.current) {
              setBubbleText(text)
              window.clearTimeout(bubbleTimerRef.current)
              bubbleTimerRef.current = window.setTimeout(() => {
                bubbleTimerRef.current = 0
                if (mountedRef.current) setBubbleText(null)
              }, 6500)
            }
            if (options.expression) {
              sendViewer({ command: 'expression', name: options.expression })
              scheduleIdle(options.hold ?? 3000)
            }
            if (options.effect) playEffect(options.effect)
            if (options.fx) {
              fxKeyRef.current += 1
              setFx({ text: options.fx, key: fxKeyRef.current })
            }
          }

          function nextPetAction() {
            if (!readyRef.current) return
            const action = PET_ACTIONS[actionIndexRef.current % PET_ACTIONS.length]
            actionIndexRef.current += 1
            const line = pickUnrepeated(action.lines, `action:${action.id}`)
            if (line) sayPet(line, action)
          }

          function triggerDragReaction() {
            const line = pickUnrepeated(PET_DRAG_REACTION.lines, 'action:drag')
            if (line) sayPet(line, PET_DRAG_REACTION)
          }

          function handleGrabPointerDown(event) {
            if (event.button !== 0 || dragRef.current) return
            try {
              event.currentTarget.setPointerCapture(event.pointerId)
            } catch (_error) {
              // Pointer capture is an enhancement for dragging outside the box.
            }
            event.currentTarget.focus({ preventScroll: true })
            dragRef.current = {
              pointerId: event.pointerId,
              startX: event.clientX,
              startY: event.clientY,
              originX: position.x,
              originY: position.y,
              moved: false,
              lastX: event.clientX,
              lastY: event.clientY,
            }
          }

          function handleGrabPointerMove(event) {
            const drag = dragRef.current
            if (!drag || drag.pointerId !== event.pointerId) return
            drag.lastX = event.clientX
            drag.lastY = event.clientY
            const dx = event.clientX - drag.startX
            const dy = event.clientY - drag.startY
            if (!drag.moved && Math.hypot(dx, dy) < 5) return
            drag.moved = true
            setPosition(clampPetPosition(drag.originX + dx, drag.originY + dy, viewport.width, viewport.height))
          }

          function finishDrag(event, cancelled) {
            const drag = dragRef.current
            if (!drag || drag.pointerId !== event.pointerId) return
            dragRef.current = null
            try {
              event.currentTarget.releasePointerCapture(event.pointerId)
            } catch (_error) {
              // The browser may already have released it.
            }
            if (drag.moved) {
              const endX = cancelled ? drag.lastX : event.clientX
              const endY = cancelled ? drag.lastY : event.clientY
              const next = clampPetPosition(
                drag.originX + endX - drag.startX,
                drag.originY + endY - drag.startY,
                viewport.width,
                viewport.height,
              )
              setPosition(next)
              writePetPosition(next)
              if (!cancelled) triggerDragReaction()
              return
            }
            if (!cancelled) nextPetAction()
          }

          function handleGrabPointerUp(event) {
            finishDrag(event, false)
          }

          function handleGrabPointerCancel(event) {
            finishDrag(event, true)
          }

          function handleGrabLostPointerCapture(event) {
            const drag = dragRef.current
            if (drag && drag.pointerId === event.pointerId) dragRef.current = null
          }

          function handleGrabKeyDown(event) {
            if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
              event.preventDefault()
              nextPetAction()
              return
            }
            if (!event.key.startsWith('Arrow')) return
            event.preventDefault()
            const step = event.shiftKey ? 4 : 16
            const dx = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0
            const dy = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0
            const next = clampPetPosition(position.x + dx, position.y + dy, viewport.width, viewport.height)
            if (next.x === position.x && next.y === position.y) return
            setPosition(next)
            writePetPosition(next)
          }

          function openChat() {
            setChatOpen(true)
            setBubbleText(null)
          }

          function closeChat() {
            setChatOpen(false)
          }

          function closeChatAndRestoreFocus() {
            setChatOpen(false)
            window.setTimeout(() => {
              chatButtonRef.current?.focus({ preventScroll: true })
            }, 0)
          }

          function handleCardKeyDown(event) {
            if (event.key !== 'Escape' || composingRef.current) return
            event.preventDefault()
            event.stopPropagation()
            closeChatAndRestoreFocus()
          }

          function toggleChat() {
            if (chatOpenRef.current) closeChat()
            else openChat()
          }

          function handleInput(event) {
            setInput(event.target.value)
          }

          function handleCompositionStart() {
            composingRef.current = true
          }

          function handleCompositionEnd() {
            composingRef.current = false
          }

          function handleSubmit(event) {
            event.preventDefault()
            if (composingRef.current || busyRef.current) return
            const text = input.trim()
            if (text.length === 0) return
            const userMessage = { id: nextMessageIdRef.current, from: 'user', text }
            nextMessageIdRef.current += 1
            appendMessage(userMessage)
            setInput('')
            setBusy(true)
            busyRef.current = true
            window.clearTimeout(replyTimerRef.current)
            replyTimerRef.current = window.setTimeout(() => {
              replyTimerRef.current = 0
              if (!mountedRef.current) return
              const reply = deriveReply(text)
              setBusy(false)
              busyRef.current = false
              if (reply) sayPet(reply.text, reply)
            }, 420 + Math.floor(Math.random() * 280))
          }

          function failPetLoad(reason) {
            if (!mountedRef.current) return
            readyRef.current = false
            setReady(false)
            if (autoRetriedRef.current) {
              if (autoRetryTimerRef.current !== 0) return
              setError(reason)
              return
            }
            // A transient failure (for example the Host reloading the asset
            // route while the viewer is booting) gets one quiet retry.  The
            // error card is reserved for a repeat failure, so the panel does
            // not flash "failed" for a single hiccup.
            autoRetriedRef.current = true
            setError(null)
            window.clearTimeout(autoRetryTimerRef.current)
            autoRetryTimerRef.current = window.setTimeout(() => {
              autoRetryTimerRef.current = 0
              if (!mountedRef.current) return
              retryViewer()
            }, 1500)
          }

          function retryViewer() {
            window.clearTimeout(autoRetryTimerRef.current)
            autoRetryTimerRef.current = 0
            readyRef.current = false
            setReady(false)
            setError(null)
            setBoxSize(null)
            setFx(null)
            setViewerNonce((value) => value + 1)
          }

          function computePopoverStyle(size) {
            if (size === null) return { left: 0, top: 0, visibility: 'hidden' }
            const gap = 10
            let top = position.y - size.height - gap
            if (top < PET_MARGIN) {
              const below = position.y + PET_HEIGHT + gap
              top = below + size.height <= viewport.height - PET_MARGIN ? below : position.y - size.height - gap
            }
            top = Math.min(
              Math.max(PET_MARGIN, top),
              Math.max(PET_MARGIN, viewport.height - PET_MARGIN - size.height),
            )
            const left = Math.min(
              Math.max(PET_MARGIN, position.x + PET_WIDTH / 2 - size.width / 2),
              Math.max(PET_MARGIN, viewport.width - PET_MARGIN - size.width),
            )
            return { left: Math.round(left), top: Math.round(top), visibility: 'visible' }
          }

          const showChatCard = ready && chatOpen
          const showBubble = ready && !chatOpen && typeof bubbleText === 'string'
          const popoverStyle = computePopoverStyle(boxSize)

          useEffect(() => {
            const onMessage = (event) => {
              const frameWindow = iframeRef.current?.contentWindow
              if (!frameWindow || event.source !== frameWindow) return
              const data = event.data
              if (!data || data.channel !== PET_CHANNEL || typeof data.type !== 'string') return
              if (data.type === 'ready') {
                window.clearTimeout(autoRetryTimerRef.current)
                autoRetryTimerRef.current = 0
                autoRetriedRef.current = false
                setError(null)
                setReady(true)
              } else if (data.type === 'error') {
                console.error('[hoshino-on-watch] pet viewer failed:', data.message)
                failPetLoad('viewer')
              } else if (data.type === 'warn') {
                console.warn('[hoshino-on-watch] pet viewer:', data.message)
              }
            }
            window.addEventListener('message', onMessage)
            return () => { window.removeEventListener('message', onMessage) }
          }, [])

          useEffect(() => {
            if (!anime || !petEnabled || ready || error) return undefined
            const ping = () => {
              const frame = iframeRef.current
              if (!frame?.contentWindow) return
              frame.contentWindow.postMessage({ channel: PET_CHANNEL, type: 'command', command: 'ping' }, '*')
            }
            const interval = window.setInterval(ping, 500)
            const timeout = window.setTimeout(() => {
              if (readyRef.current) return
              failPetLoad('timeout')
            }, 8000)
            ping()
            return () => {
              window.clearInterval(interval)
              window.clearTimeout(timeout)
            }
          }, [anime, petEnabled, ready, error, viewerNonce])

          useEffect(() => {
            const onResize = () => { setViewport(readPetViewport()) }
            window.addEventListener('resize', onResize)
            return () => { window.removeEventListener('resize', onResize) }
          }, [])

          useEffect(() => {
            setPosition((previous) => {
              const next = clampPetPosition(previous.x, previous.y, viewport.width, viewport.height)
              return next.x === previous.x && next.y === previous.y ? previous : next
            })
          }, [viewport])

          useEffect(() => {
            if (!petEnabled || !ready) return undefined
            sendViewer({ command: panelActive ? 'resume' : 'pause' })
            return undefined
          }, [petEnabled, ready, panelActive, viewerNonce])

          useEffect(() => {
            if (anime && petEnabled) return undefined
            readyRef.current = false
            setReady(false)
            setError(null)
            autoRetriedRef.current = false
            window.clearTimeout(autoRetryTimerRef.current)
            autoRetryTimerRef.current = 0
            setFx(null)
            window.clearTimeout(expressionTimerRef.current)
            expressionTimerRef.current = 0
            if (animationRef.current) animationRef.current.cancel()
            animationRef.current = null
            return undefined
          }, [anime, petEnabled])

          useEffect(() => {
            if (!ready || !panelActive || greetedRef.current) return undefined
            greetedRef.current = true
            sayPet(tr('petGreeting'))
            return undefined
          }, [ready, panelActive, petLocale.revision])

          useLayoutEffect(() => {
            if (!chatOpen) return
            const list = messageListRef.current
            if (list) list.scrollTop = list.scrollHeight
          }, [chatOpen, messages, busy])

          useEffect(() => {
            if (!chatOpen) return undefined
            const timer = window.setTimeout(() => {
              if (inputRef.current) inputRef.current.focus({ preventScroll: true })
            }, 0)
            return () => { window.clearTimeout(timer) }
          }, [chatOpen])

          useEffect(() => {
            mountedRef.current = true
            return () => {
              mountedRef.current = false
              window.clearTimeout(expressionTimerRef.current)
              window.clearTimeout(bubbleTimerRef.current)
              window.clearTimeout(replyTimerRef.current)
              window.clearTimeout(autoRetryTimerRef.current)
              if (animationRef.current) animationRef.current.cancel()
            }
          }, [])

          useLayoutEffect(() => {
            const node = popoverRef.current
            if (!node) {
              setBoxSize((previous) => (previous === null ? previous : null))
              return
            }
            const rect = node.getBoundingClientRect()
            const width = Math.round(rect.width)
            const height = Math.round(rect.height)
            setBoxSize((previous) => {
              if (previous !== null && previous.width === width && previous.height === height) return previous
              return { width, height }
            })
          }, [
            showChatCard,
            showBubble,
            chatOpen,
            messages,
            busy,
            bubbleText,
            panelActive,
            viewport.width,
            viewport.height,
            petLocale.revision,
          ])

          if (!anime || !petEnabled) return null

          const rootClass = `how-pet-root${panelActive ? '' : ' is-hidden'}`
          const errorLeft = Math.min(
            Math.max(PET_MARGIN, position.x),
            Math.max(PET_MARGIN, viewport.width - 232 - PET_MARGIN),
          )
          const errorTop = Math.min(
            Math.max(PET_MARGIN, position.y),
            Math.max(PET_MARGIN, viewport.height - 132),
          )
          const errorTextKey = error === 'timeout'
            ? 'petLoadTimeout'
            : error === 'viewer'
              ? 'petLoadModelError'
              : error === 'iframe'
                ? 'petLoadFrameError'
                : 'petLoadError'
          const pet = h('div', {
            className: `how-pet${ready ? '' : ' how-pet--loading'}${error ? ' how-pet--error' : ''}`,
            style: {
              left: `${position.x}px`,
              top: `${position.y}px`,
              width: `${PET_WIDTH}px`,
              height: `${PET_HEIGHT}px`,
            },
          },
            h('div', { className: 'how-pet__stage', ref: stageRef },
              h('iframe', {
                key: viewerNonce,
                ref: iframeRef,
                className: 'how-pet__frame',
                src: petViewerUrl,
                title: tr('petName'),
                tabIndex: -1,
                'aria-hidden': 'true',
                scrolling: 'no',
                frameBorder: 0,
                loading: 'eager',
                onError: () => {
                  failPetLoad('iframe')
                },
              }),
              ready ? h('div', {
                className: 'how-pet__grab',
                role: 'button',
                tabIndex: 0,
                'aria-label': tr('petGrab'),
                title: tr('petGrab'),
                onPointerDown: handleGrabPointerDown,
                onPointerMove: handleGrabPointerMove,
                onPointerUp: handleGrabPointerUp,
                onPointerCancel: handleGrabPointerCancel,
                onLostPointerCapture: handleGrabLostPointerCapture,
                onKeyDown: handleGrabKeyDown,
              }) : null
            ),
            !ready && !error ? h('div', {
              className: 'how-pet__loading',
              role: 'status',
            },
              h('span', { className: 'how-pet__loading-star', 'aria-hidden': 'true' }, '✦'),
              h('span', null, tr('petLoading'))
            ) : null,
            ready && fx ? h('span', {
              key: fx.key,
              className: 'how-pet__fx',
              'aria-hidden': 'true',
            }, fx.text) : null,
            ready ? h('button', {
              ref: chatButtonRef,
              type: 'button',
              className: 'how-pet__chat-button',
              'aria-label': tr(chatOpen ? 'petChatClose' : 'petChatOpen'),
              'aria-expanded': chatOpen,
              title: tr(chatOpen ? 'petChatClose' : 'petChatOpen'),
              onClick: toggleChat,
            },
              h('svg', { viewBox: '0 0 20 20', width: 18, height: 18, fill: 'none', 'aria-hidden': 'true' },
                h('path', {
                  d: 'M4 4.5h12v8.6H9.4l-3.3 2.6v-2.6H4z',
                  stroke: 'currentColor',
                  strokeWidth: 1.4,
                  strokeLinejoin: 'round',
                }),
                h('path', {
                  d: 'M7 7.4h6M7 10h4',
                  stroke: 'currentColor',
                  strokeWidth: 1.2,
                  strokeLinecap: 'round',
                })
              )
            ) : null
          )

          const popover = showChatCard
            ? h('div', {
              ref: popoverRef,
              className: 'how-pet__card',
              style: popoverStyle,
              onKeyDown: handleCardKeyDown,
            },
              h('div', { className: 'how-pet__card-head' },
                h('span', { className: 'how-pet__avatar', 'aria-hidden': 'true' }),
                h('span', { className: 'how-pet__heading' },
                  h('span', { className: 'how-pet__title' }, tr('petName')),
                  h('span', { className: 'how-pet__status' }, tr('petStatus'))
                ),
                h('button', {
                  type: 'button',
                  className: 'how-pet__close',
                  'aria-label': tr('petChatClose'),
                  title: tr('petChatClose'),
                  onClick: closeChatAndRestoreFocus,
                },
                  h('svg', { viewBox: '0 0 20 20', width: 16, height: 16, fill: 'none', 'aria-hidden': 'true' },
                    h('path', {
                      d: 'M5 5l10 10M15 5 5 15',
                      stroke: 'currentColor',
                      strokeWidth: 1.4,
                      strokeLinecap: 'round',
                    })
                  )
                )
              ),
              h('div', {
                ref: messageListRef,
                className: 'how-pet__messages',
                role: 'log',
                'aria-label': tr('petLogLabel'),
                'aria-live': 'polite',
              },
                messages.map((message) => h('div', {
                  key: message.id,
                  className: `how-pet__msg how-pet__msg--${message.from}`,
                }, message.text)),
                busy ? h('div', {
                  className: 'how-pet__msg how-pet__msg--pet how-pet__typing',
                  role: 'status',
                  'aria-label': tr('petTyping'),
                }, h('span', { 'aria-hidden': 'true' }), h('span', { 'aria-hidden': 'true' }), h('span', { 'aria-hidden': 'true' })) : null
              ),
              h('form', { className: 'how-pet__form', onSubmit: handleSubmit },
                h('input', {
                  ref: inputRef,
                  className: 'how-pet__input',
                  type: 'text',
                  value: input,
                  onChange: handleInput,
                  placeholder: tr('petPlaceholder'),
                  'aria-label': tr('petPlaceholder'),
                  maxLength: 200,
                  autoComplete: 'off',
                  onCompositionStart: handleCompositionStart,
                  onCompositionEnd: handleCompositionEnd,
                }),
                h('button', {
                  type: 'submit',
                  className: 'how-pet__send',
                  'aria-label': tr('petSend'),
                  title: tr('petSend'),
                  disabled: busy || input.trim().length === 0,
                },
                  h('svg', { viewBox: '0 0 20 20', width: 16, height: 16, fill: 'none', 'aria-hidden': 'true' },
                    h('path', {
                      d: 'M3.5 10 16.5 4l-4 12-3-5.2z',
                      stroke: 'currentColor',
                      strokeWidth: 1.4,
                      strokeLinejoin: 'round',
                    }),
                    h('path', {
                      d: 'M9.5 10.8 16.5 4',
                      stroke: 'currentColor',
                      strokeWidth: 1.2,
                      strokeLinecap: 'round',
                    })
                  )
                )
              )
            )
            : showBubble
              ? h('div', {
                ref: popoverRef,
                className: 'how-pet__bubble',
                style: popoverStyle,
                'aria-hidden': 'true',
              }, bubbleText)
              : null

          return h('div', {
            className: rootClass,
            'aria-hidden': panelActive ? undefined : 'true',
          },
            pet,
            popover,
            h('div', {
              className: 'how-pet__sr',
              role: 'status',
              'aria-live': 'polite',
              'aria-atomic': 'true',
            }, bubbleText ?? ''),
            error ? h('div', {
              className: 'how-pet__error',
              role: 'status',
              style: { left: `${errorLeft}px`, top: `${errorTop}px` },
            },
              h('span', { className: 'how-pet__error-text' }, tr(errorTextKey)),
              h('button', {
                type: 'button',
                className: 'how-pet__retry',
                onClick: retryViewer,
              }, tr('petRetry'))
            ) : null
          )
        }

        ctx.slots.inject('settings.general.item', () => ctx.slots.register({
          name: 'settings.general.item',
          id: SKIN_ID,
          order: 12,
          locale: NS,
        }, Row))

        ctx.slots.inject('conversation.hero.brand.mark', () => ctx.slots.register({
          name: 'conversation.hero.brand.mark',
        }, HeroMark))

        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'hoshino-on-watch-companion',
          order: 20,
        }, ComposerChibi))

        ctx.slots.inject('sidebar.session.action', () => ctx.slots.register({
          name: 'sidebar.session.action',
          id: 'hoshino-on-watch-session-accent',
          order: 10,
        }, NewSessionAccent))

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'hoshino-on-watch-pet',
          order: 40,
        }, PetOverlay))

        ctx.effect(() => {
          controller.start()
          return () => { controller.stop() }
        }, 'hoshino-on-watch: wallpaper, mode and rotation')
      },
    }
  },
})
