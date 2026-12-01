// Validates content/resume/resume.json (the data behind /resume).
// Usage: node scripts/check-resume.mjs   (exits 1 and lists the problems if the file is invalid)
import { readFileSync } from 'node:fs'
import { validateResume } from '../lib/resume/validate.mjs'

const data = JSON.parse(readFileSync(new URL('../content/resume/resume.json', import.meta.url), 'utf8'))
const errors = validateResume(data)
if (errors.length) {
  console.error(`resume.json: ${errors.length} problem(s)`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}
console.log(`resume.json: valid (${data.experience.length} jobs, ${data.skills.length} skill groups, ${data.education.length} degrees, ${data.publications.length} publications)`)
