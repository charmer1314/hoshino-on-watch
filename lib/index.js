/**
 * Host half of the Hoshino · On Watch skin.
 *
 * The browser half is a client plugin that renders the wallpaper theme plus a
 * local Live2D pet.  This half only serves the package's own assets under a
 * same-origin prefix: the six wallpapers, the stylesheet, and the
 * viewer/model files used by the pet iframe.  The pet's dialogue is local; no
 * tools, model API requests, or session state live here.
 */
import { readFile } from 'node:fs/promises'
import { extname, isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import whaleBalanceWidget from '../vendor/dsh-whale-widget/lib/index.js'

const SKIN_ID = 'hoshino-on-watch'
const PREFIX = `/skin-assets/${SKIN_ID}`
const ASSET_DIRECTORY = new URL('../assets/runtime/', import.meta.url)
const LIVE2D_PREFIX = `${PREFIX}/live2d/`
const LIVE2D_DIRECTORY = fileURLToPath(new URL('../assets/live2d/', import.meta.url))
const LIVE2D_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.moc3': 'application/octet-stream',
}

/** Public presentation files only.  Paths never come from disk traversal. */
const CONTENT_TYPES = {
  'skin.css': 'text/css; charset=utf-8',
  'light-desert.webp': 'image/webp',
  'light-desk.webp': 'image/webp',
  'light-rooftop.webp': 'image/webp',
  'dark-city.webp': 'image/webp',
  'dark-shore.webp': 'image/webp',
  'dark-festival.webp': 'image/webp',
}

/**
 * Resolve a request below the Live2D directory without allowing traversal or
 * unexpected file types.  The catalogue holds only our viewer, the vendored
 * MIT/Live2D libraries, and the generated model assets.
 * @param {string} encodedPath - path relative to the live2d directory, still URL-encoded.
 * @returns {{ file: string, contentType: string } | null}
 */
function resolveLive2DFile(encodedPath) {
  let decoded
  try {
    decoded = decodeURIComponent(encodedPath)
  } catch (_error) {
    return null
  }
  if (decoded.includes('\0') || decoded.includes('\\')) return null
  const file = resolve(LIVE2D_DIRECTORY, decoded)
  const relativeFile = relative(LIVE2D_DIRECTORY, file)
  if (relativeFile === '' || relativeFile.startsWith('..') || isAbsolute(relativeFile)) return null
  const contentType = LIVE2D_TYPES[extname(file).toLowerCase()]
  return contentType === undefined ? null : { file, contentType }
}

/**
 * Serve the skin's packaged artwork while the bundle is active.
 * @param {import('@deepseek-ai/cordis').Context} ctx - owning Host context.
 */
export function apply(ctx) {
  // Hoshino On Watch 1.1.0 embeds the Hoshino balance widget in the same bundle.
  // It registers its own /dsh-whale/* routes, desktop injection row and index
  // tap; keeping it on this context means disabling/removing the skin removes
  // the widget too. Do not enable the standalone dsh-whale-widget at the same
  // time: its named routes would collide and fail to activate.
  whaleBalanceWidget.apply(ctx)
  ctx.inject(['webServer'], (webCtx) => {
    const server = webCtx.get('webServer')
    webCtx.effect(() => server.register({
      kind: 'prefix',
      path: PREFIX,
      handler: async (req, res) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(405, { Allow: 'GET, HEAD' }).end()
          return
        }
        const pathname = new URL(req.url ?? '/', 'http://localhost').pathname
        const file = pathname.slice(PREFIX.length + 1)
        const live2d = pathname.startsWith(LIVE2D_PREFIX)
          ? resolveLive2DFile(pathname.slice(LIVE2D_PREFIX.length))
          : null
        const contentType = Object.hasOwn(CONTENT_TYPES, file)
          ? CONTENT_TYPES[file]
          : live2d?.contentType
        if (!pathname.startsWith(`${PREFIX}/`) || (contentType === undefined && live2d === null)) {
          res.writeHead(404).end()
          return
        }
        let bytes
        try {
          bytes = await readFile(live2d === null ? new URL(file, ASSET_DIRECTORY) : live2d.file)
        } catch (error) {
          if (error?.code !== 'ENOENT') throw error
          res.writeHead(404).end()
          return
        }
        const headers = {
          'Content-Type': contentType,
          // Artwork can be refined while the skin is being tuned; local files
          // are small enough that revalidation on every page load is cheap.
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          'Content-Length': bytes.length,
        }
        res.writeHead(200, headers)
        res.end(req.method === 'HEAD' ? undefined : bytes)
      },
    }), `${SKIN_ID}: packaged presentation assets`)
  })
}
