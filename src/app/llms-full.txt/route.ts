import { llmsFullTxt } from '@/lib/llms-full'

// Written once at build time, from the same components as the pages.
export const dynamic = 'force-static'

export function GET() {
  return new Response(llmsFullTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
