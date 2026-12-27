import { agentSkillsIndex } from '@/lib/agent-skills'

// Written once at build time, from the release the site describes.
export const dynamic = 'force-static'

export function GET() {
  return new Response(JSON.stringify(agentSkillsIndex()), { headers: { 'Content-Type': 'application/json' } })
}
