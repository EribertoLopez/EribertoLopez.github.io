// Build-time loader for the structured résumé. Only import from getStaticProps (uses fs).
import fs from 'fs'
import path from 'path'
import { validateResume } from './validate.mjs'
import type { Resume } from './types'

const FILE = path.join(process.cwd(), 'content', 'resume', 'resume.json')

/** Reads and validates content/resume/resume.json; throws (failing the build) if it is invalid. */
export function loadResume(): Resume {
  const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))
  const errors: string[] = validateResume(data)
  if (errors.length) {
    throw new Error(`content/resume/resume.json is invalid:\n- ${errors.join('\n- ')}`)
  }
  delete data.$comment
  return data as Resume
}
