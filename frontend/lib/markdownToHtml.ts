import remarkGfm from 'remark-gfm'
import remarkHtml from 'remark-html'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
// Styles for HTML that posts embed directly (tables, details, bot cards, prompt blocks, Mermaid).
// They use the Noir seafoam tokens from styles/tokens.css, so they follow the dark and light themes.
const markdownStyles = `
  .markdown-content a {
    color: var(--sea-text);
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 3px;
  }
  .markdown-content a:hover {
    text-decoration-thickness: 2px;
  }
  .markdown-content .table-scroll {
    overflow-x: auto;
    max-width: 100%;
    margin: 1.5em 0;
    -webkit-overflow-scrolling: touch;
  }
  .markdown-content table {
    width: 100%;
    min-width: 32rem;
    margin: 0;
    border-collapse: collapse;
    background: var(--surface);
    color: var(--text);
    font-size: 0.95em;
  }
  .markdown-content th,
  .markdown-content td {
    padding: 12px 14px;
    border: 1px solid var(--line);
    text-align: left;
    vertical-align: top;
    overflow-wrap: break-word;
  }
  .markdown-content th {
    background: var(--raise);
    font-weight: 700;
  }
  @media (max-width: 480px) {
    .markdown-content th,
    .markdown-content td {
      padding: 10px 12px;
    }
  }
  .markdown-content details {
    margin: 0;
    padding: 0.6em 0;
    border-bottom: 1px solid var(--line);
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .markdown-content details:first-of-type {
    border-top: 1px solid var(--line);
  }
  .markdown-content summary {
    display: flex;
    align-items: center;
    gap: 0.5em;
    min-height: 44px;
    cursor: pointer;
    font-weight: 700;
    line-height: 1.4;
  }
  .markdown-content summary::marker,
  .markdown-content summary::-webkit-details-marker {
    color: var(--sea-text);
  }
  .markdown-content summary:hover {
    color: var(--sea-text);
  }
  .markdown-content details p {
    margin: 0.55em 0 0.2em;
  }
  .markdown-content details h1 { font-size: 1.6rem; margin: 1.2em 0 0.45em; line-height: 1.25; }
  .markdown-content details h2 { font-size: 1.35rem; margin: 1.15em 0 0.4em; line-height: 1.3; }
  .markdown-content details h3 { font-size: 1.15rem; margin: 0.95em 0 0.35em; line-height: 1.35; }
  .markdown-content details ul,
  .markdown-content details ol,
  .markdown-content details blockquote {
    margin: 0.5em 0;
  }
  .markdown-content details code {
    overflow-wrap: anywhere;
  }
  .markdown-content .diagram-scroll {
    overflow-x: auto;
    max-width: 100%;
    margin: 0.75em 0 1em;
    -webkit-overflow-scrolling: touch;
  }
  .markdown-content .diagram-scroll img {
    display: block;
    width: 1100px;
    max-width: none;
    height: auto;
  }
  .markdown-content a.bot-card {
    display: block;
    max-width: 100%;
    margin: 1.5em 0;
    overflow: hidden;
    background: var(--surface);
    border: 1px solid var(--line-strong);
    color: var(--text);
    text-decoration: none;
    clip-path: polygon(0 0, calc(100% - var(--chamfer)) 0, 100% var(--chamfer), 100% 100%, 0 100%);
  }
  .markdown-content a.bot-card:hover {
    border-color: var(--sea-text);
  }
  .markdown-content a.bot-card:focus-visible {
    outline: 3px solid var(--focus);
    outline-offset: -3px;
  }
  .markdown-content a.bot-card img {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 1200 / 630;
    object-fit: cover;
    margin: 0;
  }
  .markdown-content a.bot-card .bot-card-body {
    display: block;
    padding: 16px 18px 18px;
  }
  .markdown-content a.bot-card .bot-card-title {
    display: block;
    margin-bottom: 0.35em;
    font-weight: 800;
    font-size: 1.15rem;
    line-height: 1.3;
  }
  .markdown-content a.bot-card .bot-card-desc {
    display: block;
    color: var(--muted);
    font-size: 0.95rem;
    line-height: 1.5;
  }
  .markdown-content a.bot-card .bot-card-cta {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    margin-top: 0.9em;
    padding: 0 16px;
    background: var(--sea);
    color: var(--sea-ink);
    font-weight: 700;
    font-size: 0.95rem;
    clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%);
  }
  .markdown-content #starter-kit {
    scroll-margin-top: 1.25rem;
  }
  .markdown-content .prompt-block {
    position: relative;
    margin: 0.75em 0 1.5em;
    overflow: hidden;
    background: var(--inset);
    border: 1px solid var(--line);
  }
  .markdown-content .prompt-block pre {
    margin: 0;
    padding: 1em 1.15em;
    padding-right: 6em;
    overflow-x: auto;
    white-space: pre-wrap;
    overflow-wrap: break-word;
    user-select: all;
    -webkit-user-select: all;
    font-size: 0.9rem;
    line-height: 1.55;
    color: var(--text);
    background: transparent;
    border: 0;
  }
  .markdown-content .prompt-block code {
    font-size: inherit;
    color: inherit;
    background: transparent;
    padding: 0;
    overflow-wrap: break-word;
  }
  .markdown-content .prompt-copy {
    position: absolute;
    top: 6px;
    right: 6px;
    min-width: 44px;
    min-height: 44px;
    padding: 0 14px;
    cursor: pointer;
    border: 1px solid var(--line-strong);
    background: var(--raise);
    color: var(--text);
    font: 700 0.85rem/1 var(--font-text), sans-serif;
  }
  .markdown-content .prompt-copy:hover {
    border-color: var(--sea-text);
    color: var(--sea-text);
  }
  @media (max-width: 480px) {
    .markdown-content .prompt-block pre {
      padding: 3.6em 0.9rem 0.9rem;
      font-size: 0.85rem;
    }
  }
  .markdown-content .mermaid {
    margin: 1.5em 0;
    padding: 16px 12px;
    overflow-x: auto;
    background: var(--surface);
    border: 1px solid var(--line);
  }
  .markdown-content .mermaid svg {
    display: block;
    max-width: 100%;
    height: auto;
    margin: 0 auto;
  }
  /* On phones keep diagram text readable: the diagram scrolls inside its box instead of shrinking. */
  @media (max-width: 699px) {
    .markdown-content .mermaid svg {
      min-width: 620px;
    }
  }
`

function mermaidBlocksToDivs(html: string): string {
  return html.replace(
    /<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g,
    (_match, source: string) => `<div class="mermaid">${source.trim()}</div>`
  )
}

export default async function markdownToHtml(markdown: string) {
  
  const styles = `
    <style>
      ${markdownStyles}
    </style>
  `

  // Create a new processor with explicit configuration
  const processor = unified()
    .use(remarkParse) // Add parser first
    .use(remarkGfm)   // Then GFM support
    .use(remarkHtml, {
      sanitize: false,
    })

const processedContent = await processor.process(markdown)
  const html = processedContent
    .toString()
    .replace(/<table>/g, '<div class="table-scroll"><table>')
    .replace(/<\/table>/g, '</table></div>')
  // Code blocks scroll sideways on narrow screens; tabindex lets keyboard users focus and scroll them.
  const withDiagrams = mermaidBlocksToDivs(html).replace(/<pre>/g, '<pre tabindex="0">')

  // Wrap the content in a div with our class and add styles
  return `${styles}<div class="markdown-content">${withDiagrams}</div>`
}
