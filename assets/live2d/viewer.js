/*
 * Live2D pet viewer.
 *
 * This document is framed by the theme's overlay component.  It only renders
 * the character; the parent handles dragging, speech bubbles and local
 * dialogue.  The channel is one-way by postMessage for expression changes,
 * plus ready/error/status replies.
 */
(() => {
  const CHANNEL = 'hoshino-pet'
  const MODEL_URL = 'model/hoshino.model3.json'
  const DEFAULT_EXPRESSION = 'idle'
  const canvas = document.getElementById('canvas')
  const stage = document.getElementById('stage')

  const notify = (payload) => {
    try {
      window.parent.postMessage({ channel: CHANNEL, ...payload }, '*')
    } catch (_error) {
      // The parent can be gone while the frame is being torn down.
    }
  }

  async function boot() {
    if (!window.PIXI || !window.PIXI.live2d) {
      throw new Error('Live2D renderer is not available')
    }
    if (typeof PIXI.utils?.skipHello === 'function') PIXI.utils.skipHello()

    const app = new PIXI.Application({
      view: canvas,
      width: Math.max(1, window.innerWidth),
      height: Math.max(1, window.innerHeight),
      backgroundAlpha: 0,
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      resizeTo: window,
      powerPreference: 'low-power',
    })
    // A desktop pet does not need 60fps; this keeps laptop fans and the GPU
    // calm while the slow breathing/eye-blink animation still looks smooth.
    app.ticker.maxFPS = 30

    const model = await PIXI.live2d.Live2DModel.from(MODEL_URL, {
      autoInteract: false,
      autoUpdate: true,
    })
    app.stage.addChild(model)
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Keep expressions (discrete state changes) working while suppressing
      // the continuous idle motion for users who requested reduced motion.
      model.internalModel.eyeBlink = undefined
      model.internalModel.breath = undefined
    }

    const baseWidth = model.width
    const baseHeight = model.height
    const fit = () => {
      const scale = Math.min(app.screen.width / baseWidth, app.screen.height / baseHeight) * 0.96
      model.scale.set(scale)
      model.x = (app.screen.width - baseWidth * scale) / 2
      model.y = (app.screen.height - baseHeight * scale) / 2
    }
    fit()
    window.addEventListener('resize', fit)

    const expressionManager = model.internalModel.motionManager.expressionManager
    const indices = new Map(
      (expressionManager?.definitions ?? []).map((definition, index) => [definition.Name, index])
    )
    if (!expressionManager || !indices.has(DEFAULT_EXPRESSION)) {
      throw new Error('default expression is missing')
    }

    const applyExpression = async (name) => {
      const index = indices.get(name)
      if (index === undefined) return false
      await expressionManager.setExpression(index)
      return true
    }
    await applyExpression(DEFAULT_EXPRESSION)
    // Reveal the character only after the default uniform expression has
    // finished fading in; the source model's base outfit is not what we show.
    await new Promise((resolve) => setTimeout(resolve, 650))
    stage.dataset.ready = 'true'

    window.addEventListener('message', (event) => {
      if (event.source !== window.parent) return
      const message = event.data
      if (!message || message.channel !== CHANNEL || message.type !== 'command') return
      if (message.command === 'ping') {
        notify({ type: 'ready' })
        return
      }
      if (message.command === 'pause') {
        app.ticker.stop()
        return
      }
      if (message.command === 'resume') {
        app.ticker.start()
        return
      }
      if (message.command === 'expression') {
        const name = typeof message.name === 'string' ? message.name : DEFAULT_EXPRESSION
        applyExpression(name).then((ok) => {
          if (!ok) notify({ type: 'warn', message: `unknown expression: ${name}` })
        }).catch((error) => {
          notify({ type: 'warn', message: String(error?.message || error) })
        })
        return
      }
      if (message.command === 'reset') {
        applyExpression(DEFAULT_EXPRESSION).catch(() => {})
      }
    })

    // Let the parent know the model, textures and default expression are
    // ready.  A ping from the frame's load handler also receives this state,
    // so a fast startup cannot miss the one-time ready message.
    notify({ type: 'ready' })
  }

  boot().catch((error) => {
    console.error(error)
    notify({ type: 'error', message: String(error?.stack || error?.message || error) })
  })
})()
