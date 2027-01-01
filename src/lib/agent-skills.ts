import { RELEASE_VERSION } from './copy'
import { SKILL_MD } from './skill-md'

/**
 * /.well-known/agent-skills/index.json (Agent Skills discovery 0.2.0): the agent skill the command line ships, served
 * by the site at SKILL_PATH. The file is skills/cuwan/SKILL.md of sgnd/cuwan at tag v<RELEASE_VERSION> (skill-md.ts).
 * agent-readiness.test.ts holds its digest and description to the file of the command line checkout.
 */
export const SKILL_PATH = '/.well-known/agent-skills/cuwan/SKILL.md'

/** The release tag the served file comes from. */
export const SKILL_TAG = `v${RELEASE_VERSION}`

/** The `description` line of that SKILL.md. */
export const SKILL_DESCRIPTION = /^description: (.*)$/m.exec(SKILL_MD)?.[1] ?? ''

/** sha256 of that SKILL.md, lowercase hex. */
export const SKILL_SHA256 = '30312a8a37d950ae067f492d347c32d066d003545a90b5b3aee14899e76952ec'

export function agentSkillsIndex() {
  return {
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [{ name: 'cuwan', type: 'skill-md', description: SKILL_DESCRIPTION, url: SKILL_PATH, digest: `sha256:${SKILL_SHA256}` }],
  }
}
