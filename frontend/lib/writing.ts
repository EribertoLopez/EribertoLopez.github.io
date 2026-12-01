import type PostType from '../types/post'

/** The four Writing tags (decision 2026-11-30: Latest and AI merge into one Writing list). */
export const WRITING_TAGS = ['AI', 'Build log', 'How I work', 'Personal'] as const
export type WritingTag = (typeof WRITING_TAGS)[number]

export function isWritingTag(value: unknown): value is WritingTag {
  return typeof value === 'string' && (WRITING_TAGS as readonly string[]).includes(value)
}

/**
 * Fails the build when a published post has no tag, or a tag outside the list,
 * so a new post cannot slip onto /writing untagged.
 */
export function assertTagged(posts: Pick<PostType, 'slug' | 'tag'>[]) {
  const bad = posts.filter((p) => !isWritingTag(p.tag))
  if (bad.length) {
    throw new Error(
      `Published posts need a tag (${WRITING_TAGS.join(', ')}) in their front matter: ${bad.map((p) => `${p.slug} (${p.tag ?? 'none'})`).join(', ')}`
    )
  }
}
