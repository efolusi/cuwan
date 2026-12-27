import { SKILL_MD } from '@/lib/skill-md'

// Written once at build time: the skill of the release the site describes.
export const dynamic = 'force-static'

export function GET() {
  return new Response(SKILL_MD, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}
