/**
 * Product-site copy for Cuwan in English and Indonesian.
 *
 * Everything here describes the open-source command line `cuwan` as it is on
 * its main branch (CHECKED_COMMIT). Say only what that code does. The text
 * holds no gain, return or safety claim, and no number that is not in the code.
 * Words inside backticks are rendered as inline code.
 */

export const LOCALES = ['en', 'id'] as const
export type Locale = (typeof LOCALES)[number]

export function isLocale(value: string | undefined | null): value is Locale {
  return value === 'en' || value === 'id'
}

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cuwan.efolusi.com'
// The one contact address for every product.
export const CONTACT_EMAIL = 'hi@efolusi.com'
export const REPO_URL = 'https://github.com/sgnd/cuwan'

/** The commit of the command line this page was checked against (`git log -1` on main, 2026-12-19). */
export const CHECKED_COMMIT = '7581201'

export const LEVERAGE_CAP = 20

/** The three lines that build the command line today. There is no release to download yet. */
export const BUILD_COMMANDS = [
  'git clone https://github.com/sgnd/cuwan.git',
  'cd cuwan && make build',
  './bin/cuwan version',
] as const

/** Where each language's page lives. */
export const PATHS: Record<Locale, string> = { en: '/en', id: '/id' }

export type Row = { title: string; body: string; commands: string[] }
export type Section = { title: string; body: string }
export type LegalDocument = { title: string; lede: string; sections: Section[] }

export type Dictionary = {
  lang: Locale
  ogLocale: string
  brand: string
  meta: { title: string; description: string; card: string }
  skip: string
  nav: { what: string; install: string; risk: string; github: string; privacy: string; terms: string }
  switchLang: { label: string; lang: Locale }
  hero: {
    eyebrow: string
    titleBefore: string
    titleAccent: string
    titleAfter: string
    lede: string
    cta: string
    secondary: string
    proof: string
    board: { label: string; command: string; output: string; note: string }
  }
  facts: Array<{ k: string; v: string }>
  factsLabel: string
  what: { eyebrow: string; title: string; items: Row[] }
  install: { eyebrow: string; title: string; lede: string; after: string; agents: string }
  risk: { eyebrow: string; title: string; body: string; cta: string }
  closing: { title: string; lede: string; cta: string }
  footer: { product: string; legal: string; note: string }
  legalNote: string
  notFound: { title: string; body: string; cta: string }
  privacy: LegalDocument
  terms: LegalDocument
  riskPage: LegalDocument
}

export const copy: Record<Locale, Dictionary> = {
  en: {
    lang: 'en',
    ogLocale: 'en_US',
    brand: 'Cuwan',
    meta: {
      title: 'Cuwan · Grid trading bots on your own machine',
      description:
        'Cuwan is an open-source command line for grid trading bots on crypto exchanges. It runs on your computer, keeps your exchange keys in one encrypted file, and can show every order before it sends one.',
      card: 'Grid trading bots on your own machine.',
    },
    skip: 'Skip to content',
    nav: {
      what: 'What it does',
      install: 'Install',
      risk: 'Risk',
      github: 'GitHub',
      privacy: 'Privacy',
      terms: 'Terms',
    },
    switchLang: { label: 'Bahasa Indonesia', lang: 'id' },
    hero: {
      eyebrow: 'Open-source command line · macOS and Linux',
      titleBefore: 'Grid bots that run on your ',
      titleAccent: 'own',
      titleAfter: ' machine.',
      lede: 'Cuwan places buy and sell orders at fixed price levels on a crypto exchange and refills each side as the price moves. It runs on your computer, and you or an AI agent can drive it from a terminal.',
      cta: 'Build it from source',
      secondary: 'Read the code on GitHub',
      proof: `No packaged release yet. This page was checked against the main branch at commit ${CHECKED_COMMIT}.`,
      board: {
        label: 'Example · a dry run',
        command: 'cuwan run start btc-grid --dry-run',
        output: 'dry run btc-grid: 10 orders around 100000, nothing sent',
        note: 'Sample values. The price is the one the exchange reports when you run it.',
      },
    },
    facts: [
      { k: 'AGPL-3.0', v: 'Open source, code on GitHub' },
      { k: 'Binance', v: 'Spot and USD-M futures, live' },
      { k: 'Hyperliquid', v: 'Testnet only for now' },
      { k: `${LEVERAGE_CAP}x`, v: 'Leverage cap, with no switch' },
    ],
    factsLabel: 'At a glance',
    what: {
      eyebrow: 'Commands',
      title: 'What it does today.',
      items: [
        {
          title: 'Keeps your keys in one encrypted file',
          body: 'The key is read from standard input, so it never sits on a command line or in the output. The file lives under `~/.cuwan`, sealed with a key from the macOS keychain or the Linux Secret Service.',
          commands: [`printf '%s' "$API_KEY:$API_SECRET" | cuwan secret set binance-main`],
        },
        {
          title: 'Checks that the key cannot withdraw',
          body: 'Add the exchange with its key, then test it. Cuwan refuses to run a live bot with a key that can withdraw or transfer funds, and refuses when it cannot tell.',
          commands: [
            'cuwan exchange add binance --venue binance --market usdm --secret binance-main --live',
            'cuwan exchange test binance',
          ],
        },
        {
          title: 'Describes a grid',
          body: 'A bot is a price range, a number of levels and an order size. On futures you also set leverage, a whole number from 1 to 20.',
          commands: [
            'cuwan bot add btc-grid --exchange binance --symbol BTCUSDT --lower 90000 --upper 110000 --levels 10 --order-size 0.001 --leverage 3',
          ],
        },
        {
          title: 'Shows the orders before it sends any',
          body: 'A dry run lists every order the grid would place and sends nothing.',
          commands: ['cuwan run start btc-grid --dry-run'],
        },
        {
          title: 'Runs the grid, and stops it when you say',
          body: 'A live start asks you to type yes at your terminal; an AI agent cannot answer for you. Each filled order gets one counter order. The bot runs in the foreground, so it works only while the terminal and the computer stay on. `run stop` cancels the grid, and `--flatten` also closes the bot\'s own position.',
          commands: ['cuwan run start btc-grid', 'cuwan run stop btc-grid --flatten'],
        },
      ],
    },
    install: {
      eyebrow: 'Install',
      title: 'Build it from source.',
      lede: 'There is no packaged release yet, so the install script has nothing to download. You need Go; the version is in `go.mod`. Cuwan runs on macOS and Linux. Windows waits for a key store backend.',
      after: 'Then run `cuwan doctor` to check the folder and the key store.',
      agents:
        'For AI agents: set `CUWAN_AGENT=1` for JSON output and no prompts, and run `cuwan guide install --project` to add the Cuwan skill for Claude Code, Codex, Cursor and Gemini CLI.',
    },
    risk: {
      eyebrow: 'Before you trade',
      title: 'Software, not advice.',
      body: 'Trading can lose all the money you put in. Cuwan caps leverage at 20x and closes a futures position before it nears liquidation, but it checks only every 5 seconds and only while it runs on your machine. The risk page says what it does and what it cannot do.',
      cta: 'Read the risk page',
    },
    closing: {
      title: 'Start with a dry run.',
      lede: 'A dry run sends nothing. Read the risk page before the first live order, and read the code if you want to know what runs with your keys.',
      cta: 'Read the code on GitHub',
    },
    footer: {
      product: 'Product of Efolusi',
      legal: 'Legal',
      note: 'Cuwan is released under AGPL-3.0. This site holds no keys and runs no bots.',
    },
    legalNote: `The hosted Cuwan service these pages mention, with sign-in and a web app, is not available. Cuwan is an open-source command line that runs on your computer and has no account. Questions: ${CONTACT_EMAIL}.`,
    notFound: {
      title: 'This page is not here.',
      body: 'The link may be old, or the page may have moved.',
      cta: 'Go to Cuwan',
    },
    privacy: {
      title: 'Privacy',
      lede: 'How Cuwan handles personal data on this product site and in the linked app.',
      sections: [
        {
          title: 'What this site collects',
          body: 'This product site is static marketing. It does not run bots or hold exchange keys. Cloudflare may process request metadata to serve the Worker. Optional Cloudflare Web Analytics is cookieless and does not collect personal data.',
        },
        {
          title: 'Accounts and the app',
          body: 'Sign-in uses Efolusi SSO. Account data, exchange API keys, and trading activity live in the Cuwan app and API (cuwan-cloud), under their own privacy terms once you sign in.',
        },
        {
          title: 'Contact',
          body: `Privacy questions: ${CONTACT_EMAIL}.`,
        },
      ],
    },
    terms: {
      title: 'Terms',
      lede: 'Terms for using the Cuwan product site and the linked Cuwan service.',
      sections: [
        {
          title: 'The product',
          body: 'Cuwan provides grid-trading tools with enforced leverage and stop-out guardrails. Crypto trading is risky; you can lose money. Cuwan does not give investment advice.',
        },
        {
          title: 'This site vs the app',
          body: 'Pages on this host are informational. Bot control, keys, and orders happen only in the Cuwan app after you sign in with Efolusi.',
        },
        {
          title: 'Acceptable use',
          body: 'Do not abuse the service, attempt to bypass guardrails, or use Cuwan for unlawful activity.',
        },
        {
          title: 'Contact',
          body: `Legal questions: ${CONTACT_EMAIL}.`,
        },
      ],
    },
    riskPage: {
      title: 'Risk',
      lede: `Cuwan is software that places orders on an exchange for you. Read this before you run it with real money. It is written from the code of the command line at commit ${CHECKED_COMMIT}.`,
      sections: [
        {
          title: 'What Cuwan is, and what it is not',
          body: 'Cuwan is a program on your computer. It places buy and sell orders on an exchange with the keys you give it, following the grid you set. It is software, not investment advice, and not a broker, a fund or a managed account. It does not choose a price range or a time to trade for you: the numbers you enter decide what it does.',
        },
        {
          title: 'You can lose all the money you put in',
          body: 'A grid buys as the price falls through its levels and sells as it rises. If the price falls and does not come back, you are left holding what you bought, at a loss. On futures, leverage turns a small move into a large loss, and the exchange can liquidate the position and take the whole margin. Cuwan makes no promise of profit and no promise to limit a loss.',
        },
        {
          title: 'What the guard does',
          body: 'On futures, Cuwan caps leverage at 20x. Its preventive close reads the exchange\'s mark price and flattens the bot\'s own position before the price reaches the liquidation price, which is the exchange\'s own or an estimate when it gives none. No setting, flag or environment variable turns it off. A spot bot stops and sells back what it bought when the price falls 5% below its range. For example, a long position entered at 100 with 20x leverage and a liquidation price of 96 closes when the mark price reaches 96.2.',
        },
        {
          title: 'What the guard cannot do',
          body: 'It looks at the price every 5 seconds, so a move faster than that can pass the trigger before the next look. It trusts the prices the exchange reports, so if the exchange is down, slow or wrong, the guard is too. It is not a limit on losses: a bot can lose a large part of its money without nearing liquidation. And it works only while Cuwan is running.',
        },
        {
          title: 'The bot runs in your terminal',
          body: 'A live bot runs in the foreground, in the terminal where you started it. If you close the terminal, stop the process, or the computer sleeps, loses power or loses its network, the orders stay on the exchange and nothing is watching them. Cuwan tells you so in the terminal when it can, and when you start it again it picks up the same run. It sends no alert to your phone and has no always-on service.',
        },
        {
          title: 'The keys it needs',
          body: 'Cuwan needs an API key and secret from your exchange, and a wallet key for Hyperliquid (testnet only for now). Make a key that can trade and cannot withdraw. On Binance, Cuwan checks this, and it refuses to start a live bot if the key can withdraw or transfer funds, or if it cannot check.',
        },
        {
          title: 'Where the keys stay',
          body: 'Keys are read from standard input, shown as `[hidden]` in output, and kept in one encrypted file under `~/.cuwan`, sealed with a key held by the macOS keychain or the Linux Secret Service. The only servers Cuwan talks to are the exchange\'s own API hosts, and this website never sees a key. Anyone who can act as you on your computer can use them too: on Linux, any program running as you can read the store key while the keyring is unlocked.',
        },
        {
          title: 'When the exchange or the network fails',
          body: 'A failed step is written to the audit log and tried again at the next check. After six failed steps in a row the bot halts: it cancels what it can, marks itself halted and prints an alert in your terminal. Cancelling can fail too, and then orders stay open. If an order request times out, Cuwan keeps it as pending and looks for it again by its client order ID. After any failure, open the exchange and check your open orders and positions yourself.',
        },
        {
          title: 'You are responsible',
          body: 'You are responsible for every order placed with your keys, for your exchange account, and for the tax and trading rules that apply to you where you live. Some places limit or forbid some kinds of trading, and some exchanges do not serve every country. Check before you trade.',
        },
        {
          title: 'Before the first live order',
          body: 'Run a dry run and read every order. Use the exchange\'s testnet first where it has one. Use only money you can afford to lose completely. Then start the bot yourself: a live start asks you to type yes.',
        },
      ],
    },
  },
  id: {
    lang: 'id',
    ogLocale: 'id_ID',
    brand: 'Cuwan',
    meta: {
      title: 'Cuwan · Bot grid trading di komputer sendiri',
      description:
        'Cuwan adalah baris perintah sumber terbuka untuk bot grid trading di bursa kripto. Cuwan berjalan di komputer sendiri, menyimpan kunci bursa dalam satu berkas terenkripsi, dan bisa menampilkan setiap order sebelum mengirimnya.',
      card: 'Bot grid trading di komputer sendiri.',
    },
    skip: 'Lompat ke konten',
    nav: {
      what: 'Fungsinya',
      install: 'Pasang',
      risk: 'Risiko',
      github: 'GitHub',
      privacy: 'Privasi',
      terms: 'Ketentuan',
    },
    switchLang: { label: 'English', lang: 'en' },
    hero: {
      eyebrow: 'Baris perintah sumber terbuka · macOS dan Linux',
      titleBefore: 'Bot grid yang berjalan di komputer ',
      titleAccent: 'sendiri',
      titleAfter: '.',
      lede: 'Cuwan menempatkan order beli dan jual pada level harga tetap di bursa kripto, lalu mengisi ulang tiap sisi saat harga bergerak. Cuwan berjalan di komputer sendiri dan bisa dijalankan dari terminal, oleh orang maupun agen AI.',
      cta: 'Bangun dari kode sumber',
      secondary: 'Baca kodenya di GitHub',
      proof: `Belum ada rilis berpaket. Halaman ini dicek terhadap cabang utama pada commit ${CHECKED_COMMIT}.`,
      board: {
        label: 'Contoh · simulasi (dry run)',
        command: 'cuwan run start btc-grid --dry-run',
        output: 'dry run btc-grid: 10 orders around 100000, nothing sent',
        note: 'Nilai contoh. Harganya adalah harga yang dilaporkan bursa saat perintah dijalankan.',
      },
    },
    facts: [
      { k: 'AGPL-3.0', v: 'Sumber terbuka, kode di GitHub' },
      { k: 'Binance', v: 'Spot dan futures USD-M, mode live' },
      { k: 'Hyperliquid', v: 'Baru testnet' },
      { k: `${LEVERAGE_CAP}x`, v: 'Batas leverage, tidak bisa dimatikan' },
    ],
    factsLabel: 'Sekilas',
    what: {
      eyebrow: 'Perintah',
      title: 'Yang bisa dilakukan hari ini.',
      items: [
        {
          title: 'Menyimpan kunci dalam satu berkas terenkripsi',
          body: 'Kunci dibaca dari input standar, sehingga tidak pernah muncul di baris perintah atau keluaran. Berkasnya ada di `~/.cuwan`, disegel dengan kunci dari keychain macOS atau Secret Service Linux.',
          commands: [`printf '%s' "$API_KEY:$API_SECRET" | cuwan secret set binance-main`],
        },
        {
          title: 'Memeriksa bahwa kunci tidak bisa menarik dana',
          body: 'Tambahkan bursa beserta kuncinya, lalu uji. Cuwan menolak menjalankan bot live dengan kunci yang bisa menarik atau memindahkan dana, dan menolak juga saat tidak bisa memastikannya.',
          commands: [
            'cuwan exchange add binance --venue binance --market usdm --secret binance-main --live',
            'cuwan exchange test binance',
          ],
        },
        {
          title: 'Menggambarkan sebuah grid',
          body: 'Bot terdiri dari rentang harga, jumlah level, dan ukuran order. Di futures, leverage juga wajib ditentukan: bilangan bulat dari 1 sampai 20.',
          commands: [
            'cuwan bot add btc-grid --exchange binance --symbol BTCUSDT --lower 90000 --upper 110000 --levels 10 --order-size 0.001 --leverage 3',
          ],
        },
        {
          title: 'Menampilkan order sebelum mengirim satu pun',
          body: 'Simulasi (dry run) mencantumkan setiap order yang akan dipasang grid dan tidak mengirim apa pun.',
          commands: ['cuwan run start btc-grid --dry-run'],
        },
        {
          title: 'Menjalankan grid, dan menghentikannya atas perintah',
          body: 'Memulai bot live meminta yes yang diketik di terminal sendiri; agen AI tidak bisa menjawabnya. Setiap order yang terisi mendapat satu order pasangan. Bot berjalan di terminal tempat bot dimulai, jadi hanya bekerja selama terminal dan komputer menyala. `run stop` membatalkan grid, dan `--flatten` juga menutup posisi milik bot itu.',
          commands: ['cuwan run start btc-grid', 'cuwan run stop btc-grid --flatten'],
        },
      ],
    },
    install: {
      eyebrow: 'Pasang',
      title: 'Bangun dari kode sumber.',
      lede: 'Belum ada rilis berpaket, jadi skrip pemasang belum punya berkas untuk diunduh. Go diperlukan; versinya tercantum di `go.mod`. Cuwan berjalan di macOS dan Linux. Windows menunggu backend penyimpanan kunci.',
      after: 'Lalu jalankan `cuwan doctor` untuk memeriksa folder dan penyimpanan kunci.',
      agents:
        'Untuk agen AI: atur `CUWAN_AGENT=1` agar keluaran berupa JSON tanpa pertanyaan, lalu jalankan `cuwan guide install --project` untuk menambahkan skill Cuwan bagi Claude Code, Codex, Cursor, dan Gemini CLI.',
    },
    risk: {
      eyebrow: 'Sebelum trading',
      title: 'Perangkat lunak, bukan nasihat.',
      body: 'Trading bisa menghabiskan seluruh uang yang dipakai. Cuwan membatasi leverage 20x dan menutup posisi futures sebelum mendekati likuidasi, tetapi pemeriksaannya hanya tiap 5 detik dan hanya saat Cuwan berjalan di komputer sendiri. Halaman risiko menjelaskan apa yang bisa dan tidak bisa dilakukannya.',
      cta: 'Baca halaman risiko',
    },
    closing: {
      title: 'Mulai dengan simulasi.',
      lede: 'Simulasi tidak mengirim apa pun. Baca halaman risiko sebelum order live pertama, dan baca kodenya untuk tahu apa yang berjalan dengan kunci Anda.',
      cta: 'Baca kodenya di GitHub',
    },
    footer: {
      product: 'Produk Efolusi',
      legal: 'Legal',
      note: 'Cuwan dirilis dengan lisensi AGPL-3.0. Situs ini tidak menyimpan kunci dan tidak menjalankan bot.',
    },
    legalNote: `Layanan Cuwan yang dihosting dan disebut di halaman ini, dengan masuk akun dan aplikasi web, tidak tersedia. Cuwan adalah baris perintah sumber terbuka yang berjalan di komputer sendiri dan tidak punya akun. Pertanyaan: ${CONTACT_EMAIL}.`,
    notFound: {
      title: 'Halaman ini tidak ada.',
      body: 'Tautannya mungkin sudah lama, atau halamannya sudah pindah.',
      cta: 'Ke Cuwan',
    },
    privacy: {
      title: 'Privasi',
      lede: 'Bagaimana Cuwan menangani data pribadi di situs produk ini dan di aplikasi terkait.',
      sections: [
        {
          title: 'Apa yang dikumpulkan situs ini',
          body: 'Situs produk ini bersifat pemasaran statis. Tidak menjalankan bot atau menyimpan kunci bursa. Cloudflare dapat memproses metadata permintaan untuk menyajikan Worker. Cloudflare Web Analytics opsional tanpa cookie dan tanpa data pribadi.',
        },
        {
          title: 'Akun dan aplikasi',
          body: 'Masuk memakai Efolusi SSO. Data akun, kunci API bursa, dan aktivitas trading ada di aplikasi dan API Cuwan (cuwan-cloud), dengan ketentuan privasi mereka sendiri setelah Anda masuk.',
        },
        {
          title: 'Kontak',
          body: `Pertanyaan privasi: ${CONTACT_EMAIL}.`,
        },
      ],
    },
    terms: {
      title: 'Ketentuan',
      lede: 'Ketentuan memakai situs produk Cuwan dan layanan Cuwan terkait.',
      sections: [
        {
          title: 'Produk',
          body: 'Cuwan menyediakan alat trading grid dengan batas leverage dan penutupan preventif. Trading kripto berisiko; Anda bisa kehilangan uang. Cuwan tidak memberi nasihat investasi.',
        },
        {
          title: 'Situs vs aplikasi',
          body: 'Halaman di host ini bersifat informasi. Kontrol bot, kunci, dan order hanya terjadi di aplikasi Cuwan setelah masuk dengan Efolusi.',
        },
        {
          title: 'Penggunaan yang diterima',
          body: 'Jangan menyalahgunakan layanan, mencoba melewati pengaman, atau memakai Cuwan untuk kegiatan melanggar hukum.',
        },
        {
          title: 'Kontak',
          body: `Pertanyaan legal: ${CONTACT_EMAIL}.`,
        },
      ],
    },
    riskPage: {
      title: 'Risiko',
      lede: `Cuwan adalah perangkat lunak yang menempatkan order di bursa. Baca halaman ini sebelum menjalankannya dengan uang sungguhan. Isinya ditulis dari kode baris perintah pada commit ${CHECKED_COMMIT}.`,
      sections: [
        {
          title: 'Apa itu Cuwan, dan apa yang bukan',
          body: 'Cuwan adalah program di komputer sendiri. Cuwan menempatkan order beli dan jual di bursa dengan kunci yang diberikan, mengikuti grid yang ditentukan. Cuwan adalah perangkat lunak, bukan nasihat investasi, bukan pialang, bukan dana investasi, dan bukan akun yang dikelola pihak lain. Cuwan tidak memilih rentang harga atau waktu trading: angka yang dimasukkan menentukan apa yang dilakukannya.',
        },
        {
          title: 'Seluruh uang yang dipakai bisa hilang',
          body: 'Grid membeli saat harga turun melewati levelnya dan menjual saat harga naik. Jika harga turun dan tidak kembali, yang tersisa adalah aset yang dibeli, dengan kerugian. Di futures, leverage mengubah pergerakan kecil menjadi kerugian besar, dan bursa dapat melikuidasi posisi serta mengambil seluruh margin. Cuwan tidak menjanjikan keuntungan dan tidak menjanjikan batas kerugian.',
        },
        {
          title: 'Yang dikerjakan pengaman',
          body: 'Di futures, Cuwan membatasi leverage sampai 20x. Penutupan preventifnya membaca harga tanda (mark price) dari bursa dan menutup posisi milik bot sebelum harga mencapai harga likuidasi. Harga likuidasi itu berasal dari bursa, atau perkiraan jika bursa tidak memberikannya. Tidak ada pengaturan, flag, atau variabel lingkungan yang mematikannya. Bot spot berhenti dan menjual kembali yang dibelinya saat harga turun 5% di bawah rentangnya. Contoh: posisi long dengan harga masuk 100, leverage 20x, dan harga likuidasi 96 ditutup saat harga tanda mencapai 96,2.',
        },
        {
          title: 'Yang tidak bisa dilakukan pengaman',
          body: 'Pengaman melihat harga tiap 5 detik, sehingga pergerakan yang lebih cepat bisa melewati pemicu sebelum pemeriksaan berikutnya. Pengaman memercayai harga yang dilaporkan bursa, jadi jika bursa mati, lambat, atau keliru, pengaman ikut keliru. Pengaman bukan batas kerugian: bot bisa kehilangan sebagian besar uangnya tanpa mendekati likuidasi. Dan pengaman hanya bekerja selama Cuwan berjalan.',
        },
        {
          title: 'Bot berjalan di terminal sendiri',
          body: 'Bot live berjalan di terminal tempat bot dimulai. Jika terminal ditutup, proses dihentikan, atau komputer tidur, mati listrik, atau kehilangan jaringan, order tetap ada di bursa dan tidak ada yang mengawasinya. Cuwan memberi tahu di terminal bila bisa, dan saat dijalankan lagi Cuwan melanjutkan jalannya bot yang sama. Cuwan tidak mengirim peringatan ke ponsel dan tidak punya layanan yang menyala terus.',
        },
        {
          title: 'Kunci yang dibutuhkan',
          body: 'Cuwan membutuhkan kunci API dan secret dari bursa, dan kunci dompet untuk Hyperliquid (baru testnet). Buat kunci yang bisa trading tetapi tidak bisa menarik dana. Di Binance, Cuwan memeriksanya, dan menolak memulai bot live jika kunci bisa menarik atau memindahkan dana, atau jika pemeriksaan tidak bisa dilakukan.',
        },
        {
          title: 'Tempat kunci disimpan',
          body: 'Kunci dibaca dari input standar, tampil sebagai `[hidden]` di keluaran, dan disimpan dalam satu berkas terenkripsi di `~/.cuwan`, disegel dengan kunci yang dipegang keychain macOS atau Secret Service Linux. Server yang dihubungi Cuwan hanya host API milik bursa, dan situs ini tidak pernah melihat kunci. Siapa pun yang bisa bertindak sebagai pengguna di komputer itu juga bisa memakainya: di Linux, program apa pun yang berjalan sebagai pengguna bisa membaca kunci penyimpanan selama keyring terbuka.',
        },
        {
          title: 'Saat bursa atau jaringan gagal',
          body: 'Langkah yang gagal dicatat di log audit dan dicoba lagi pada pemeriksaan berikutnya. Setelah enam langkah gagal berturut-turut, bot berhenti: membatalkan yang bisa dibatalkan, menandai dirinya terhenti, dan mencetak peringatan di terminal. Pembatalan juga bisa gagal, dan order tetap terbuka. Jika permintaan order kehabisan waktu, Cuwan menyimpannya sebagai tertunda dan mencarinya lagi lewat client order ID. Setelah kegagalan apa pun, buka bursa dan periksa sendiri order terbuka dan posisi.',
        },
        {
          title: 'Tanggung jawab ada pada pengguna',
          body: 'Pengguna bertanggung jawab atas setiap order yang dipasang dengan kuncinya, atas akun bursanya, dan atas aturan pajak serta aturan trading yang berlaku di tempat tinggalnya. Sebagian tempat membatasi atau melarang jenis trading tertentu, dan sebagian bursa tidak melayani semua negara. Periksa sebelum trading.',
        },
        {
          title: 'Sebelum order live pertama',
          body: 'Jalankan simulasi dan baca setiap order. Pakai testnet bursa lebih dulu bila ada. Pakai hanya uang yang siap hilang seluruhnya. Lalu mulai bot sendiri: memulai bot live meminta yes yang diketik.',
        },
      ],
    },
  },
}
