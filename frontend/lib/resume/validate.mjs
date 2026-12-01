// Validates content/resume/resume.json. Shared by the page (lib/resume/load.ts, run at build time)
// and the CLI check (scripts/check-resume.mjs). Returns a list of problems; empty means valid.

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/
const YEAR = /^\d{4}$/
const MARKS = /\*\*[^*]+\*\*|\{\{[^{}]+\}\}/g

const isStr = (v) => typeof v === 'string' && v.trim().length > 0

function strings(errors, obj, path, keys) {
  for (const k of keys) if (!isStr(obj?.[k])) errors.push(`${path}.${k} must be a non-empty string`)
}

/** Unbalanced marks: anything left over after removing well-formed **bold** and {{figure}} spans. */
function checkMarks(errors, text, path) {
  const rest = text.replace(MARKS, '')
  if (/\*\*|\{\{|\}\}/.test(rest)) errors.push(`${path} has an unbalanced ** or {{ }} mark`)
}

export function validateResume(data) {
  const errors = []
  if (!data || typeof data !== 'object') return ['résumé data must be an object']

  strings(errors, data, 'resume', ['name', 'role', 'summary', 'intro', 'outside'])
  strings(errors, data.photo, 'resume.photo', ['src', 'alt'])
  for (const k of ['width', 'height']) {
    if (!Number.isInteger(data.photo?.[k]) || data.photo[k] <= 0) errors.push(`resume.photo.${k} must be a positive integer`)
  }

  strings(errors, data.links, 'resume.links', ['email', 'linkedin', 'github', 'pdf', 'vcard'])
  if (isStr(data.links?.email) && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(data.links.email)) errors.push('resume.links.email is not an email address')
  for (const k of ['linkedin', 'github']) {
    if (isStr(data.links?.[k]) && !data.links[k].startsWith('https://')) errors.push(`resume.links.${k} must be an https URL`)
  }
  for (const k of ['pdf', 'vcard']) {
    if (isStr(data.links?.[k]) && !data.links[k].startsWith('/')) errors.push(`resume.links.${k} must be a site path starting with /`)
  }

  if (!Array.isArray(data.experience) || data.experience.length === 0) {
    errors.push('resume.experience must be a non-empty array')
  } else {
    let prevStart = null
    data.experience.forEach((job, i) => {
      const p = `resume.experience[${i}]`
      strings(errors, job, p, ['role', 'company', 'context'])
      if (!MONTH.test(job?.start ?? '')) errors.push(`${p}.start must be YYYY-MM`)
      if (job?.end !== null && !MONTH.test(job?.end ?? '')) errors.push(`${p}.end must be YYYY-MM or null (current role)`)
      if (MONTH.test(job?.start ?? '') && MONTH.test(job?.end ?? '') && job.end < job.start) errors.push(`${p} ends before it starts`)
      if (job?.end === null && i !== 0) errors.push(`${p} is marked current (end: null) but is not the first job`)
      if (prevStart && job?.start > prevStart) errors.push(`${p} is out of order (newest job first)`)
      prevStart = job?.start ?? prevStart
      if (!Array.isArray(job?.bullets) || job.bullets.length === 0) {
        errors.push(`${p}.bullets must be a non-empty array`)
      } else {
        job.bullets.forEach((b, j) => {
          if (!isStr(b)) errors.push(`${p}.bullets[${j}] must be a non-empty string`)
          else checkMarks(errors, b, `${p}.bullets[${j}]`)
        })
      }
    })
  }

  if (!Array.isArray(data.skills) || data.skills.length === 0) errors.push('resume.skills must be a non-empty array')
  else
    data.skills.forEach((s, i) => {
      strings(errors, s, `resume.skills[${i}]`, ['group'])
      if (!Array.isArray(s?.items) || s.items.length === 0 || !s.items.every(isStr)) errors.push(`resume.skills[${i}].items must be non-empty strings`)
    })

  if (!Array.isArray(data.education)) errors.push('resume.education must be an array')
  else
    data.education.forEach((e, i) => {
      strings(errors, e, `resume.education[${i}]`, ['degree', 'school'])
      if (!YEAR.test(e?.year ?? '')) errors.push(`resume.education[${i}].year must be YYYY`)
    })

  if (!Array.isArray(data.publications)) errors.push('resume.publications must be an array')
  else
    data.publications.forEach((pub, i) => {
      strings(errors, pub, `resume.publications[${i}]`, ['title', 'venue', 'url'])
      if (!MONTH.test(pub?.date ?? '')) errors.push(`resume.publications[${i}].date must be YYYY-MM`)
      if (isStr(pub?.url) && !pub.url.startsWith('https://')) errors.push(`resume.publications[${i}].url must be an https URL`)
    })

  return errors
}
