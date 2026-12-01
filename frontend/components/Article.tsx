import Link from 'next/link'
import { ReactNode } from 'react'
import DateFormatter from './date-formatter'
import KeepHyphens from './KeepHyphens'
import PostBody from './post-body'
import ThemeToggle from './shell/ThemeToggle'
import View from './shell/View'

type Props = {
  title: string
  date: string
  tag?: string
  /** Short lede under the title (the post's excerpt). */
  lede?: string
  coverImage?: string
  content: string
  back: { href: string; label: string }
  /** Link-preview image; defaults to the cover. */
  ogImage?: string
  children?: ReactNode
}

/** Post and project page: back link, date and tag, title, lede, cover, then the markdown body. */
export default function Article({ title, date, tag, lede, coverImage, ogImage, content, back, children }: Props) {
  const image = ogImage || coverImage
  return (
    <View title={title} description={lede} image={image} type="article">
      <article className="mx-auto max-w-[46rem]">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={back.href}
            className="-ml-2 inline-flex min-h-tap items-center gap-2 px-2 font-mono text-[13px] uppercase tracking-[0.12em] text-muted no-underline hover:text-text"
          >
            <span aria-hidden="true">←</span> {back.label}
          </Link>
          <div className="lg:hidden">
            <ThemeToggle />
          </div>
        </div>
        <header className="mt-4 border-b-[3px] border-text pb-5 lg:mt-6">
          <p className="flex flex-wrap items-center gap-3 font-mono text-[13px] uppercase tracking-[0.1em] text-gold-text">
            <DateFormatter dateString={date} />
            {tag ? (
              <span className="inline-flex min-h-6 items-center border border-current px-2 text-[12px] tracking-[0.12em] text-sea-text">{tag}</span>
            ) : null}
          </p>
          <h1
            tabIndex={-1}
            data-view-heading
            className="display mt-3 text-[40px] [overflow-wrap:break-word] [text-wrap:balance] focus:outline-none focus-visible:outline sm:text-[52px] lg:text-[64px]"
          >
            <KeepHyphens text={title} />
          </h1>
          {lede ? <p className="mt-4 max-w-[60ch] text-[18px] leading-snug text-muted lg:text-[19px]">{lede}</p> : null}
        </header>
        {coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverImage} alt="" className="chamfer-lg mt-6 aspect-[16/9] w-full bg-surface object-cover" />
        ) : null}
        <div className="mt-8 lg:mt-10">
          <PostBody content={content} />
        </div>
        {children}
      </article>
    </View>
  )
}
