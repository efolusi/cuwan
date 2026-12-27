import { spawn } from 'node:child_process'
import { chmod, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, expect, it } from 'vitest'

// The CI look job passed while Chrome crashed at start (killed by a signal, so exitCode was null). The script
// must exit non-zero whenever Chrome dies, however it dies. No real Chrome runs here: a stand-in kills itself.
let server: Server
let site = ''
let dir = ''

beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'look-check-test-'))
  server = createServer((_, res) => res.end('ok'))
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
  site = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})
afterAll(async () => {
  await new Promise((ok) => server.close(ok))
  await rm(dir, { recursive: true, force: true })
})

async function run(chromeBody: string) {
  const chrome = join(dir, `chrome-${Math.random().toString(36).slice(2)}.sh`)
  await writeFile(chrome, `#!/bin/sh\n${chromeBody}\n`)
  await chmod(chrome, 0o700)
  const child = spawn(process.execPath, ['scripts/check-look.mjs', site], { env: { ...process.env, CHROME: chrome }, stdio: 'ignore' })
  return new Promise<number | null>((ok) => child.on('exit', (code) => ok(code)))
}

it('exits 1 when Chrome is killed by a signal at start', async () => {
  expect(await run('kill -KILL $$')).toBe(1)
}, 20_000)

it('exits 1 when Chrome exits with an error code at start', async () => {
  expect(await run('exit 3')).toBe(1)
}, 20_000)

// A stand-in Chrome that starts like the real one (prints its DevTools address, answers /json/new, accepts the
// WebSocket), then dies while the script waits on its first DevTools answer.
const midRunChrome = `exec "${process.execPath}" -e '
const http = require("node:http"), crypto = require("node:crypto")
const s = http.createServer((req, res) => res.end(JSON.stringify({ webSocketDebuggerUrl: "ws://127.0.0.1:" + s.address().port + "/page" })))
s.on("upgrade", (req, sock) => {
  const key = crypto.createHash("sha1").update(req.headers["sec-websocket-key"] + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64")
  sock.write("HTTP/1.1 101 Switching Protocols\\r\\nUpgrade: websocket\\r\\nConnection: Upgrade\\r\\nSec-WebSocket-Accept: " + key + "\\r\\n\\r\\n")
  setTimeout(() => process.kill(process.pid, "SIGKILL"), 300)
})
s.listen(0, "127.0.0.1", () => console.error("DevTools listening on ws://127.0.0.1:" + s.address().port + "/browser"))
'`

it('exits 1 when Chrome dies after startup, mid-run', async () => {
  expect(await run(midRunChrome)).toBe(1)
}, 20_000)
