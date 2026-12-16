(() => {
  'use strict'

  const LIBRARY = __SLIDES_JSON__
  const PRESENCES = ['subtle', 'standard', 'clear']
  const PREVIEW_ROTATION_MS = 10000
  const body = document.body
  const params = new URLSearchParams(location.search)
  const motionQuery = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null

  const $ = (selector) => document.querySelector(selector)
  const $$ = (selector) => Array.from(document.querySelectorAll(selector))

  const wall = $('[data-hoshino-watch-wall]')
  const layerA = $('[data-hoshino-watch-layer="a"]')
  const layerB = $('[data-hoshino-watch-layer="b"]')
  const shell = $('#pv-shell')
  const quickSwitch = $('#pv-quick-switch')
  const modeSwitch = $('#pv-mode-switch')
  const modeState = $('#pv-mode-state')
  const descOn = $('#pv-desc-on')
  const descOff = $('#pv-desc-off')
  const controls = $('#pv-controls')
  const intervalSelect = $('#pv-interval')
  const presenceButtons = $$('[data-presence]')
  const schemeButtons = $$('[data-scheme-choice]')
  const thumb = $('#pv-thumb')
  const slideName = $('#pv-slide-name')
  const nextButton = $('#pv-next')
  const autoNote = $('#pv-auto-note')
  const autoNoteText = $('#pv-auto-note-text')
  const schemeToggle = $('#pv-scheme-toggle')
  const settingsToggle = $('#pv-settings-toggle')
  const sidebarSettings = $('#pv-sidebar-settings')
  const settingsClose = $('#pv-settings-close')
  const newSessionButton = $('#pv-new-session')
  const sampleSessionButton = $('#pv-sample-session')

  const initialTheme = params.get('theme') === 'dark' ? 'dark' : 'light'
  const state = {
    anime: params.get('mode') !== 'pro',
    scheme: initialTheme,
    presence: PRESENCES.includes(params.get('presence')) ? params.get('presence') : 'standard',
    intervalMs: 300000,
    panelOpen: params.get('panel') === '1',
    view: params.get('view') === 'hero' ? 'hero' : 'chat',
    indices: { light: 0, dark: 0 },
    front: 'a',
    shownId: null,
  }
  let timer = 0

  function pool(scheme = state.scheme) {
    return LIBRARY[scheme]
  }

  function slide(scheme = state.scheme) {
    const list = pool(scheme)
    return list[state.indices[scheme] % list.length]
  }

  function setLayerImage(layer, item) {
    layer.style.setProperty('--how-image', `url("${item.data}")`)
  }

  function syncWallpaper() {
    const item = slide()
    if (state.shownId === null) {
      setLayerImage(layerA, item)
      setLayerImage(layerB, item)
      state.front = 'a'
      wall.setAttribute('data-front', 'a')
    } else if (state.shownId !== item.id) {
      const incoming = state.front === 'a' ? 'b' : 'a'
      setLayerImage(incoming === 'a' ? layerA : layerB, item)
      state.front = incoming
      wall.setAttribute('data-front', incoming)
    }
    state.shownId = item.id
  }

  function clearTimer() {
    if (timer !== 0) {
      window.clearTimeout(timer)
      timer = 0
    }
  }

  function reducedMotion() {
    return motionQuery !== null && motionQuery.matches === true
  }

  function schedule() {
    clearTimer()
    if (!state.anime || state.intervalMs === 0 || reducedMotion()) return
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
    timer = window.setTimeout(() => {
      timer = 0
      if (!state.anime || state.intervalMs === 0) return
      advanceSlide()
      schedule()
    }, PREVIEW_ROTATION_MS)
  }

  function advanceSlide() {
    if (!state.anime) return
    const list = pool()
    state.indices[state.scheme] = (state.indices[state.scheme] + 1) % list.length
    syncWallpaper()
    updateUi()
  }

  function updateNote() {
    const visible = state.anime && state.intervalMs !== 0
    autoNote.hidden = !visible
    if (!visible) return
    autoNoteText.textContent = reducedMotion()
      ? '系统已开启「减少动态效果」，预览中的自动轮播已暂停。'
      : '预览自动轮播已加速，每 10 秒换一张；实际插件按上方所选间隔运行。'
  }

  function updateUi() {
    body.setAttribute('data-hoshino-watch-mode', state.anime ? 'anime' : 'pro')
    body.setAttribute('data-hoshino-watch-presence', state.presence)
    if (state.scheme === 'dark') body.setAttribute('data-ds-dark-theme', '')
    else body.removeAttribute('data-ds-dark-theme')

    for (const control of [quickSwitch, modeSwitch]) {
      control.setAttribute('aria-checked', state.anime ? 'true' : 'false')
    }
    descOn.hidden = !state.anime
    descOff.hidden = state.anime
    modeState.textContent = state.anime ? '当前：值班中' : '当前：下班后 · 墨与沙'
    controls.hidden = !state.anime
    intervalSelect.value = String(state.intervalMs)

    for (const button of presenceButtons) {
      button.setAttribute('aria-checked', button.dataset.presence === state.presence ? 'true' : 'false')
    }
    for (const button of schemeButtons) {
      button.setAttribute('aria-checked', button.dataset.schemeChoice === state.scheme ? 'true' : 'false')
    }

    shell.setAttribute('data-settings', state.panelOpen ? 'open' : 'closed')
    shell.setAttribute('data-view', state.view)
    sampleSessionButton.classList.toggle('is-active', state.view === 'chat')
    if (state.view === 'chat') sampleSessionButton.setAttribute('aria-current', 'true')
    else sampleSessionButton.removeAttribute('aria-current')
    settingsToggle.setAttribute('aria-expanded', state.panelOpen ? 'true' : 'false')
    const settingsLabel = state.panelOpen ? '关闭设置预览' : '打开设置预览'
    settingsToggle.setAttribute('aria-label', settingsLabel)
    settingsToggle.title = settingsLabel

    const schemeLabel = state.scheme === 'dark' ? '切换到浅色外观（预览）' : '切换到深色外观（预览）'
    schemeToggle.setAttribute('aria-label', schemeLabel)
    schemeToggle.title = schemeLabel

    const item = slide()
    thumb.src = item.data
    slideName.textContent = item.label
    updateNote()
  }

  function setAnime(anime) {
    if (state.anime === anime) return
    state.anime = anime
    if (anime) syncWallpaper()
    updateUi()
    schedule()
  }

  function setScheme(scheme) {
    if (state.scheme === scheme) return
    state.scheme = scheme
    syncWallpaper()
    updateUi()
    schedule()
  }

  function setPresence(presence) {
    if (!PRESENCES.includes(presence) || state.presence === presence) return
    state.presence = presence
    updateUi()
  }

  function setIntervalMs(value) {
    const intervalMs = Number(value)
    if (![0, 300000, 900000, 1800000].includes(intervalMs) || state.intervalMs === intervalMs) return
    state.intervalMs = intervalMs
    updateUi()
    schedule()
  }

  function setPanel(open, focusTarget) {
    state.panelOpen = open
    updateUi()
    if (focusTarget === 'panel') {
      window.requestAnimationFrame(() => settingsClose.focus())
    } else if (focusTarget === 'gear') {
      window.requestAnimationFrame(() => settingsToggle.focus())
    }
  }

  function setView(view) {
    state.view = view === 'hero' ? 'hero' : 'chat'
    updateUi()
  }

  // Switches and segmented controls -----------------------------------------
  quickSwitch.addEventListener('click', () => setAnime(!state.anime))
  modeSwitch.addEventListener('click', () => setAnime(!state.anime))
  intervalSelect.addEventListener('change', (event) => setIntervalMs(event.target.value))
  for (const button of presenceButtons) {
    button.addEventListener('click', () => setPresence(button.dataset.presence))
  }
  for (const button of schemeButtons) {
    button.addEventListener('click', () => setScheme(button.dataset.schemeChoice))
  }
  schemeToggle.addEventListener('click', () => setScheme(state.scheme === 'dark' ? 'light' : 'dark'))
  nextButton.addEventListener('click', () => {
    advanceSlide()
    schedule()
  })

  // Settings preview sheet ---------------------------------------------------
  settingsToggle.addEventListener('click', () => {
    if (state.panelOpen) setPanel(false, 'none')
    else setPanel(true, 'panel')
  })
  sidebarSettings.addEventListener('click', () => {
    if (state.panelOpen) settingsClose.focus()
    else setPanel(true, 'panel')
  })
  newSessionButton.addEventListener('click', () => setView('hero'))
  sampleSessionButton.addEventListener('click', () => setView('chat'))
  settingsClose.addEventListener('click', () => setPanel(false, 'gear'))
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.panelOpen) {
      event.preventDefault()
      setPanel(false, 'gear')
    }
  })

  // Visibility + reduced-motion behaviour mirrors the real plugin.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') clearTimer()
    else schedule()
  })
  if (motionQuery !== null && typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', () => {
      updateNote()
      schedule()
    })
  }

  // Copy button in the sample code block.
  for (const button of $$('.pv-code-copy')) {
    button.addEventListener('click', async () => {
      const block = button.closest('.pv-code')
      const code = block === null ? null : block.querySelector('code')
      const text = code === null ? '' : code.textContent
      let copied = false
      try {
        await navigator.clipboard.writeText(text)
        copied = true
      } catch (_error) {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        try { copied = document.execCommand('copy') } catch (_fallbackError) { copied = false }
        area.remove()
      }
      const label = button.querySelector('.pv-code-copy-label')
      if (label !== null) {
        const previous = label.textContent
        label.textContent = copied ? '已复制' : '无法复制'
        window.setTimeout(() => { label.textContent = previous }, 1400)
      }
    })
  }

  // Initial paint ------------------------------------------------------------
  updateUi()
  syncWallpaper()
  updateUi()
  schedule()
})()
