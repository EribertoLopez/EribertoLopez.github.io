import mermaid from 'mermaid'

/** Reads a Noir seafoam token (a hex colour) from the root element. */
function token(styles: CSSStyleDeclaration, name: string) {
  return styles.getPropertyValue(`--${name}`).trim()
}

/**
 * Renders every Mermaid block in the post with the current theme's tokens.
 * Safe to call again after a theme change: each block keeps its source in data-src
 * and is re-rendered from it.
 */
export async function renderMermaid(): Promise<void> {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('.markdown-content .mermaid'))
  if (nodes.length === 0) return

  const s = getComputedStyle(document.documentElement)
  const font = s.getPropertyValue('--font-text').trim() || 'ui-sans-serif, system-ui, sans-serif'
  mermaid.initialize({
    startOnLoad: false,
    theme: 'base',
    securityLevel: 'strict',
    htmlLabels: false,
    fontFamily: font,
    flowchart: { htmlLabels: false },
    themeVariables: {
      darkMode: s.getPropertyValue('color-scheme').trim() === 'dark',
      fontFamily: font,
      fontSize: '15px',
      background: token(s, 'surface'),
      primaryColor: token(s, 'raise'),
      primaryTextColor: token(s, 'text'),
      primaryBorderColor: token(s, 'sea-text'),
      secondaryColor: token(s, 'inset'),
      secondaryTextColor: token(s, 'text'),
      secondaryBorderColor: token(s, 'line-strong'),
      tertiaryColor: token(s, 'surface'),
      tertiaryTextColor: token(s, 'text'),
      tertiaryBorderColor: token(s, 'line-strong'),
      lineColor: token(s, 'muted'),
      textColor: token(s, 'text'),
      mainBkg: token(s, 'raise'),
      nodeBorder: token(s, 'sea-text'),
      clusterBkg: token(s, 'inset'),
      clusterBorder: token(s, 'line-strong'),
      edgeLabelBackground: token(s, 'surface'),
      titleColor: token(s, 'text'),
    },
  })

  for (const n of nodes) {
    if (n.dataset.src === undefined) n.dataset.src = n.textContent ?? ''
    n.removeAttribute('data-processed')
    n.textContent = n.dataset.src
  }
  await mermaid.run({ nodes, suppressErrors: true })
}
