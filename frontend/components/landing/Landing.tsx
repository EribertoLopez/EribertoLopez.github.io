import Link from 'next/link'
import type { ComponentType, SVGProps } from 'react'
import { DocIcon, SparkIcon } from '../shell/icons'
import { openChat } from '../shell/actions'
import ThemeToggle from '../shell/ThemeToggle'
import { ArrowIcon, DownIcon, GitHubIcon, LinkedInIcon, MailIcon, PersonPlusIcon, UpRightIcon } from './icons'
import s from './Landing.module.css'

// Public contact details (decisions log 2026-11-30).
export const CONTACT = {
  email: 'eribertolopez3@gmail.com',
  linkedin: 'https://www.linkedin.com/in/eribertolopez',
  github: 'https://github.com/EribertoLopez',
  // The vCard file is built in Share mode (ROB-152) and served from public/.
  vcard: '/eriberto-lopez.vcf',
}

type Tile = {
  label: string
  href: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
  external?: boolean
}

const TILES: Tile[] = [
  { label: 'Email', href: `mailto:${CONTACT.email}`, Icon: MailIcon },
  { label: 'LinkedIn', href: CONTACT.linkedin, Icon: LinkedInIcon, external: true },
  { label: 'GitHub', href: CONTACT.github, Icon: GitHubIcon, external: true },
  { label: 'Résumé', href: '/resume', Icon: DocIcon },
]

export type Preview = {
  /** Small mono tag over the title, e.g. "AI" or "Project". */
  tag: string
  title: string
  href: string
  cover: string
}

/**
 * The one-screen landing (P-ROB-44). Desktop: the name on one line across the top, the photo
 * on the left, and the description, Save contact, contact tiles and two previews on the right.
 * Phone: ERIBERTO across the top, LOPEZ in a seafoam band beside the photo, the caption,
 * Save contact and four buttons, with Ask and Share in the bottom bar.
 */
export default function Landing({ previews = [] }: { previews?: Preview[] }) {
  return (
    <section className={s.view} aria-labelledby="h-home">
      <div className={s.home}>
        <h1 id="h-home" className="sr-only" tabIndex={-1} data-view-heading>
          Eriberto Lopez
        </h1>

        <div className={s.name} aria-hidden="true">
          <span className={s.nameA}>
            Eriberto<span className={s.nameLz}> Lopez</span>
          </span>
          {/* phone: LOPEZ runs up the seafoam band beside the photo */}
          <span className={s.nameB}>
            <span>Lopez</span>
          </span>
        </div>
        {/* phone only: the bottom bar has no room for the theme toggle, so it sits at the top of the band */}
        <div className={s.tg}>
          <ThemeToggle />
        </div>

        <figure className={s.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are unoptimized */}
          <img src="/assets/portrait/eri.jpg" alt="Eri smiling at the camera, a close portrait" width={900} height={873} decoding="async" />
        </figure>

        {/* phone caption under the photo (desktop shows the same lines in .intro) */}
        <div className={s.cap}>
          <p className={s.role}>
            Software engineer<span> · AI &amp; cloud</span>
          </p>
          <p className={s.line}>I turn messy processes into systems that just work.</p>
          <p className={s.arc}>
            Biology <i aria-hidden="true">→</i> Lab automation <i aria-hidden="true">→</i> Cloud <i aria-hidden="true">→</i> AI
          </p>
        </div>

        <div className={s.act}>
          <div className={s.intro}>
            <p className={s.role}>
              Software engineer<span> · AI &amp; cloud</span>
            </p>
            <p className={s.line}>I turn messy processes into systems that just work.</p>
          </div>

          <a className={s.save} href={CONTACT.vcard} download="Eriberto Lopez.vcf">
            <span className={s.saveIc}>
              <PersonPlusIcon />
            </span>
            <span className={s.saveT}>
              <b>Save contact</b>
              <small>Adds me to your phone</small>
            </span>
            <span className={s.saveDl}>
              <DownIcon />
            </span>
          </a>

          <ul className={s.quad}>
            {TILES.map(({ label, href, Icon, external }) => {
              const inner = (
                <>
                  <Icon className={s.qIc} />
                  <span>{label}</span>
                  {external ? <UpRightIcon className={s.qAr} /> : <ArrowIcon className={s.qAr} />}
                </>
              )
              return (
                <li key={label}>
                  {href.startsWith('/') ? (
                    <Link className={s.qbtn} href={href}>
                      {inner}
                    </Link>
                  ) : (
                    <a className={s.qbtn} href={href} {...(external ? { rel: 'noopener noreferrer', target: '_blank' } : {})}>
                      {inner}
                      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
                    </a>
                  )}
                </li>
              )
            })}
          </ul>

          {previews.length ? (
            <div className={s.peeks}>
              {previews.map((p) => (
                <Link key={p.href} className={s.peek} href={p.href}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are unoptimized */}
                  <img src={p.cover} alt="" decoding="async" />
                  <span className={s.peekB}>
                    <span className={s.tag}>{p.tag}</span>
                    <b>{p.title}</b>
                  </span>
                  <ArrowIcon className={s.peekAr} />
                </Link>
              ))}
              <button className={s.askpill} type="button" onClick={openChat} aria-haspopup="dialog">
                <SparkIcon width={18} height={18} />
                <span>Ask my AI about my experience</span>
                <ArrowIcon width={18} height={18} />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
