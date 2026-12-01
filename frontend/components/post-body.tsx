import { useEffect } from 'react'
import { useTheme } from 'next-themes'
import markdownStyles from './markdown-styles.module.css'

type Props = {
  content: string
}

const PostBody = ({ content }: Props) => {
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    if (!document.querySelector('.markdown-content .mermaid')) return
    // Mermaid is large, so load it only when a post contains a diagram. Re-render when the theme
    // changes so the diagram picks up the new colours (after next-themes has set data-theme).
    const frame = window.requestAnimationFrame(() => {
      void import('../lib/renderMermaid').then(({ renderMermaid }) => renderMermaid())
    })
    return () => window.cancelAnimationFrame(frame)
  }, [content, resolvedTheme])

  return <div className={markdownStyles.markdown} dangerouslySetInnerHTML={{ __html: content }} />
}

export default PostBody
