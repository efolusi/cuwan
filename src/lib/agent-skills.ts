import { RELEASE_VERSION } from './copy'

/**
 * /.well-known/agent-skills/index.json (Agent Skills discovery 0.2.0): the agent skill the command line ships, as
 * the release the site describes holds it. The file is skills/cuwan/SKILL.md of sgnd/cuwan at tag v<RELEASE_VERSION>.
 * Its description and digest move with that tag: the test in agent-skills.test.ts reads the file from the checkout
 * of the command line (CUWAN_CLI_DIR, the same commit as the tag) and fails when they differ.
 */
export const SKILL_URL = `https://raw.githubusercontent.com/sgnd/cuwan/v${RELEASE_VERSION}/skills/cuwan/SKILL.md`

/** The `description` line of that SKILL.md. */
export const SKILL_DESCRIPTION =
  'Local grid trading CLI for crypto exchanges (live on Binance; Hyperliquid on testnet). Use when running or configuring cuwan bots, secrets, or exchanges from an agent.'

/** sha256 of that SKILL.md, lowercase hex. */
export const SKILL_SHA256 = '38f640e0b0c7b7d791d0cca2135e8718b5594c7eae9e976e7ff3f8807d5409cc'

export function agentSkillsIndex() {
  return {
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [{ name: 'cuwan', type: 'skill-md', description: SKILL_DESCRIPTION, url: SKILL_URL, digest: `sha256:${SKILL_SHA256}` }],
  }
}
