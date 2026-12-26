// Opening one of these runs it instead of showing it. Reply text can echo
// untrusted content, so a click must never be able to start a program.
const RUNNABLE = new Set(
  ('exe com bat cmd ps1 psm1 psd1 ps1xml vbs vbe vb js jse ws wsf wsh wsc msc msi msp mst scr pif cpl hta ' +
    'reg inf lnk url scf sct jar jnlp chm hlp py pyw pyz pyc rb pl sh application appref-ms gadget ' +
    'msix msixbundle appx appxbundle appinstaller settingcontent-ms library-ms search-ms diagcab ' +
    'xll xlam xla ppam docm xlsm pptm dotm xltm iso img vhd vhdx rdp ade adp theme themepack website dll ocx sys').split(' '),
)

const LINE_SUFFIX = /:\d+(?::\d+|-\d+)?$/
const WHOLE_PATH = /^[A-Za-z]:[\\/](?![\\/])[^<>:"|?*\n]+$/

// In order: code span, markdown link or image, autolink, URL, bare path.
// The first four are matched so that a path inside them is never taken as bare.
const TOKEN =
  /(?<!`)(`+)(?!`)([^\n]+?)(?<!`)\1(?!`)|!?\[[^\]\n]*\]\([^)\n]*\)|<[^>\n]+>|\b[A-Za-z][\w+.-]+:\/\/\S+|(?<![\w/\\:.])([A-Za-z]:[\\/](?![\\/])[^\s<>:"|?*`()[\]…]+(?::\d+(?::\d+|-\d+)?)?)/g

function hrefFor(path: string): string | null {
  if (!WHOLE_PATH.test(path) || /\.\.\.|…/.test(path)) return null

  // Windows ignores trailing dots and spaces, so "a.exe." still runs a.exe.
  const name = path.replace(/[. ]+$/, '').split(/[\\/]/).pop() ?? ''
  const dot = name.lastIndexOf('.')
  if (dot >= 0 && RUNNABLE.has(name.slice(dot + 1).toLowerCase())) return null

  const [drive, ...rest] = path.split(/[\\/]/)
  const encoded = rest.map(s =>
    encodeURIComponent(s).replace(/[()!'*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()),
  )
  return `file:///${[drive, ...encoded].join('/')}`
}

function linkCode(whole: string, code: string): string {
  const href = hrefFor(code.trim().replace(LINE_SUFFIX, ''))
  return href ? `[${whole}](${href})` : whole
}

function linkBare(raw: string, after: string): string {
  const shown = raw.replace(/[.,;!'_~]+$/, '')
  const path = shown.replace(LINE_SUFFIX, '')
  // "C:\Program Files\x" outside backticks: where it ends is a guess, so leave it.
  const isCutAtSpace = !/\.[^\\/.]+$/.test(path) && /^(?: [\w.()&+-]+)+[\\/]/.test(after)
  const href = isCutAtSpace ? null : hrefFor(path)
  if (!href) return raw
  return `[${shown.replace(/[\\_*~]/g, '\\$&')}](${href})${raw.slice(shown.length)}`
}

function linkLine(line: string): string {
  return line.replace(TOKEN, (whole, _ticks, code, bare, offset: number) => {
    if (code !== undefined) return linkCode(whole, code)
    if (bare !== undefined) return linkBare(bare, line.slice(offset + whole.length))
    return whole
  })
}

/** Links each full Windows path in markdown `text`; fenced code is left alone. */
export function linkPaths(text: string): string {
  let fence = ''
  return text
    .split('\n')
    .map(line => {
      const mark = /^[\s>]*(?:(?:[-*+]|\d+[.)])\s+)?(`{3,}|~{3,})(.*)$/.exec(line)
      const [, ticks = '', info = ''] = mark ?? []
      if (fence) {
        if (ticks.startsWith(fence) && !info.trim()) fence = ''
        return line
      }
      // A backtick fence's info string has no backtick; with one it is a code span.
      if (ticks && !(ticks.startsWith('`') && info.includes('`'))) {
        fence = ticks
        return line
      }
      return linkLine(line)
    })
    .join('\n')
}
