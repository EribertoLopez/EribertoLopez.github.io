import Link from 'next/link'
import { ReactNode } from 'react'
import DateFormatter from './date-formatter'
import PostBody from './post-body'
import ThemeToggle from './shell/ThemeToggle'
import View from './shell/View'

type Props = {
  title: string
  date: string
  coverImage?: string
  content: string
  back: { href: string; label: string }
  children?: ReactNode
}

/** Interim article page for posts and projects inside the new shell. Writing and Projects (P-ROB-45) restyle it. */
export default function Article({ title, date, coverImage, content, back, children }: Props) {
  return (
    <View title={title}>
      <article className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4">
          <Link href={back.href} className="inline-flex min-h-tap items-center font-mono text-hint uppercase tracking-[0.12em] text-muted hover:text-text">
            ← {back.label}
          </Link>
          <div className="lg:hidden">
            <ThemeToggle />
          </div>
        </div>
        <header className="mt-4 border-b-[3px] border-text pb-4">
          <p className="font-mono text-[13px] uppercase tracking-[0.1em] text-gold-text">
            <DateFormatter dateString={date} />
          </p>
          <h1 tabIndex={-1} data-view-heading className="display mt-2 text-[44px] focus:outline-none focus-visible:outline lg:text-[64px]">
            {title}
          </h1>
        </header>
        {coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverImage} alt="" className="chamfer-lg mt-6 aspect-[16/9] w-full object-cover" />
        ) : null}
        <div className="mt-2">
          <PostBody content={content} />
        </div>
        {children}
      </article>
    </View>
  )
}
