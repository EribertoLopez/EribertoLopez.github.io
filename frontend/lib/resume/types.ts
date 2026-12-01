// Types and display helpers for the structured résumé (content/resume/resume.json).
// Safe to import from components: no Node APIs here.

export type Job = {
  role: string
  company: string
  /** Location or a short descriptor shown after the company, e.g. "Los Angeles" or "Robotic cloud lab". */
  context: string
  /** YYYY-MM */
  start: string
  /** YYYY-MM, or null for the current role */
  end: string | null
  /** Inline marks: **bold** and {{figure}} */
  bullets: string[]
}

export type Resume = {
  name: string
  role: string
  summary: string
  intro: string
  photo: { src: string; alt: string; width: number; height: number }
  links: { email: string; linkedin: string; github: string; pdf: string; vcard: string }
  experience: Job[]
  skills: { group: string; items: string[] }[]
  education: { degree: string; school: string; year: string }[]
  publications: { title: string; venue: string; date: string; url: string }[]
  outside: string
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function monthYear(ym: string): string {
  const [y, m] = ym.split('-')
  return `${MONTHS[Number(m) - 1]} ${y}`
}

/**
 * The date range for a role line. The current role shows its start month ("Jan 2025" to "Now");
 * past roles show years, which keeps the desktop date column narrow.
 */
export function jobRange(job: Job): { from: string; to: string } {
  if (job.end === null) return { from: monthYear(job.start), to: 'Now' }
  return { from: job.start.slice(0, 4), to: job.end.slice(0, 4) }
}

export type Segment = { kind: 'text' | 'bold' | 'figure'; text: string }

/** Splits a bullet into plain text, **bold** and {{figure}} segments. */
export function parseMarks(text: string): Segment[] {
  const out: Segment[] = []
  const re = /\*\*([^*]+)\*\*|\{\{([^{}]+)\}\}/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) })
    out.push(m[1] !== undefined ? { kind: 'bold', text: m[1] } : { kind: 'figure', text: m[2] })
    last = re.lastIndex
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) })
  return out
}
