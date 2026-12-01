import Link from 'next/link'
import DateFormatter from './date-formatter'

type Entry = { slug: string; title: string; date: string; excerpt?: string; tag?: string }

/** Interim list of posts or projects. The card rail (P-ROB-45) replaces it. */
export default function EntryList({ entries, basePath }: { entries: Entry[]; basePath: string }) {
  return (
    <ul className="mt-2">
      {entries.map((e) => (
        <li key={e.slug} className="border-b border-line">
          <Link href={`${basePath}/${e.slug}`} className="group block py-5 no-underline">
            <p className="flex flex-wrap items-center gap-3 font-mono text-[13px] uppercase tracking-[0.1em] text-gold-text">
              <DateFormatter dateString={e.date} />
              {e.tag ? <span className="inline-flex min-h-6 items-center border border-current px-2 text-[12px] tracking-[0.12em] text-sea-text">{e.tag}</span> : null}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold leading-tight [font-stretch:85%] group-hover:text-sea-text">{e.title}</h2>
            {e.excerpt ? <p className="mt-2 max-w-[60ch] text-base leading-snug text-muted">{e.excerpt}</p> : null}
          </Link>
        </li>
      ))}
    </ul>
  )
}
