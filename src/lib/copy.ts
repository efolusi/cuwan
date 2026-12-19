/**
 * Product-site copy for Cuwan in English and Indonesian.
 *
 * The landing page (`home`) is the one screen of a product that has no release yet. It says what Cuwan
 * will be, under a line that says it is not available. Its goal sentences say so in their verbs
 * ("will", "is being built", "planned"); the rest says only what holds today. The risk, privacy and
 * terms pages are unchanged texts that a lawyer still has to read; the risk page describes the open-source
 * command line `cuwan` at its main branch (CHECKED_COMMIT). Nothing here names a gain, a return or
 * safety of funds. Words inside backticks are rendered as inline code.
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

/** The commit of the command line the risk page was written from (`git log -1` on main, 2026-12-19). */
export const CHECKED_COMMIT = '7581201'

/*
 * The numbers the risk page states, each from the command line at CHECKED_COMMIT. The test of this
 * file pins every one to its line in the Go source, so a number cannot drift in the text alone.
 */
/** `live.MaxLeverage` (internal/live/engine.go): the futures leverage cap, with no switch. */
export const LEVERAGE_CAP = 20
/** `runEvery` (internal/cli/run.go): the seconds between two steps of a running bot, and between two looks of the guard. */
export const STEP_SECONDS = 5
/** `spotDrop` (internal/live/guard.go) as a percentage: a spot bot stops this far below its range. */
export const SPOT_DROP_PERCENT = 5

/** Where each language's page lives. */
export const PATHS: Record<Locale, string> = { en: '/en', id: '/id' }

export type Section = { title: string; body: string }
export type LegalDocument = { title: string; lede: string; sections: Section[] }

export type Dictionary = {
  lang: Locale
  ogLocale: string
  brand: string
  meta: { title: string; description: string; card: string }
  skip: string
  nav: { label: string; home: string; risk: string; github: string; privacy: string; terms: string; theme: string }
  switchLang: { label: string; lang: Locale }
  home: {
    /** Today: the product is not available. It stands above the headline and labels everything under it as a goal. */
    status: string
    /** Goal: the headline. */
    title: string
    /** Goal: who it is for, what it will do, why it should exist. */
    lede: string
    /** Goal: what the paid plan will add, with no price, date or sign-up. */
    later: string
    /** Today: the code is public, under its licence. */
    open: string
    /** Today: the one way to hear when it ships, which collects nothing. */
    watch: { cta: string; how: string }
    /** Today: what trading can cost, next to the action. */
    risk: { body: string; cta: string }
    /** The drawing of a grid: its name for a screen reader and its three labels. */
    ladder: { label: string; sell: string; buy: string; price: string }
  }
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
      title: 'Cuwan, grid trading bots you run yourself',
      description:
        'Cuwan will run grid trading bots on any crypto exchange from your own computer, for you and your AI agent, with the exchange keys kept there. It is in development and not available yet.',
      card: 'Grid trading bots you run yourself, on any exchange.',
    },
    skip: 'Skip to content',
    nav: {
      label: 'Primary',
      home: 'Cuwan home',
      risk: 'Risk',
      github: 'GitHub',
      privacy: 'Privacy',
      terms: 'Terms',
      theme: 'Dark theme',
    },
    switchLang: { label: 'Bahasa Indonesia', lang: 'id' },
    home: {
      status: 'In development. Not available yet.',
      title: 'Grid trading bots you run yourself, on any exchange.',
      lede: 'Hosted grid-bot services run your bots on their servers and hold your exchange keys. Cuwan is being built to run spot and futures grid bots from your own computer instead, with the keys kept there, driven by you or your AI agent.',
      later: 'Planned after the first release: paid apps for the phone and the web, and a hosted service that keeps a bot running while your computer is off.',
      open: 'The code is already public on GitHub under AGPL-3.0, so you can read every line that will place an order with your keys.',
      watch: {
        cta: 'Watch releases on GitHub',
        how: 'On GitHub, choose Watch, then Custom, then Releases, and GitHub tells you when the first version is out. This site asks for no email.',
      },
      risk: {
        body: 'Trading can lose all the money you put in. Cuwan will place real orders with your keys, only after a person approves the start, and it is software, not investment advice.',
        cta: 'Read the risk page',
      },
      ladder: {
        label: 'A grid: sell orders on the price levels above the price, buy orders on the levels below it.',
        sell: 'sell',
        buy: 'buy',
        price: 'price',
      },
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
          body: `A grid buys as the price falls through its levels and sells as it rises. If the price falls and does not come back, you hold what you bought, at a loss, until the bot sells it. By default a spot bot sells once the price is more than ${SPOT_DROP_PERCENT}% below its range; the exit modes below change that. On futures, leverage turns a small move into a large loss, and the exchange can liquidate the position and take the whole margin. Cuwan makes no promise of profit and no promise to limit a loss.`,
        },
        {
          title: 'What the guard does',
          body: `On futures, Cuwan caps leverage at ${LEVERAGE_CAP}x. Its preventive close reads the exchange's mark price and flattens the bot's own position before the price reaches the liquidation price, which is the exchange's own or an estimate when it gives none. No setting, flag or environment variable turns it off, and no exit mode skips it. On spot, the guard stops the bot and sells what it bought once the price is more than ${SPOT_DROP_PERCENT}% below its range. For example, a long position entered at 100 with 20x leverage and a liquidation price of 96 closes when the mark price reaches 96.2.`,
        },
        {
          title: 'What a bot does when the price leaves its range',
          body: `The exit mode, set with \`--on-exit\`, decides what a bot does when the price leaves its range. With \`pause\`, the default, it cancels its grid, keeps what it holds and places the grid again when the price is back. With \`stop\`, it sells or closes what it holds and stops as soon as the price leaves its range. With \`trail\`, the range moves with the price in whole grid steps and the bot places a new grid there, so it keeps buying as the price falls. The guard's ${SPOT_DROP_PERCENT}% is then counted from the range as it has moved, so a price that falls a little at a time does not trip it. A spot bot on \`trail\` sells and stops when the price falls more than one range width below the range you set (below 70000 for a range of 90000 to 110000), unless the ${SPOT_DROP_PERCENT}% guard trips first.`,
        },
        {
          title: 'What the guard cannot do',
          body: `It looks at the price every ${STEP_SECONDS} seconds, so a move faster than that can pass the trigger before the next look. It trusts the prices the exchange reports, so if the exchange is down, slow or wrong, the guard is too. It is not a limit on losses: a bot can lose a large part of its money without nearing liquidation. And it works only while Cuwan is running: after \`cuwan run stop btc-grid\` without \`--flatten\`, a futures position stays open and nothing is watching it. \`--flatten\` closes the bot's own position.`,
        },
        {
          title: 'The bot runs in your terminal',
          body: 'A live bot runs in the foreground, in the terminal where you started it. If you close the terminal, stop the process, or the computer sleeps, loses power or loses its network, the orders stay on the exchange and nothing is watching them. Cuwan tells you so in the terminal when it can. If the bot was still running when it ended, starting it again picks up the same run. A bot that halted does not resume: run `cuwan run stop btc-grid` first. Cuwan sends no alert to your phone and has no always-on service.',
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
          body: 'Run a dry run first: it prints how many orders the grid would place and sends nothing. To read each order, run `CUWAN_AGENT=1 cuwan run start btc-grid --dry-run`; those prices and sizes are before Cuwan rounds them to the exchange\'s price and size steps. Use the exchange\'s testnet first where it has one. Do not trade with money you cannot afford to lose completely. Then start the bot yourself: a live start asks a question at your terminal, and `y` or `yes` starts it. Cuwan tells an AI agent from a person only by `CUWAN_AGENT=1` or by output that is not a terminal, so a tool that gives a program a real terminal, and does not set the variable, looks like a person to it.',
        },
      ],
    },
  },
  id: {
    lang: 'id',
    ogLocale: 'id_ID',
    brand: 'Cuwan',
    meta: {
      title: 'Cuwan, bot grid trading yang dijalankan sendiri',
      description:
        'Cuwan akan menjalankan bot grid trading di bursa kripto mana pun dari komputer sendiri, untuk Anda dan agen AI Anda, dengan kunci bursa tetap di komputer itu. Cuwan masih dikembangkan dan belum tersedia.',
      card: 'Bot grid trading yang dijalankan sendiri, di bursa mana pun.',
    },
    skip: 'Lompat ke konten',
    nav: {
      label: 'Utama',
      home: 'Beranda Cuwan',
      risk: 'Risiko',
      github: 'GitHub',
      privacy: 'Privasi',
      terms: 'Ketentuan',
      theme: 'Tema gelap',
    },
    switchLang: { label: 'English', lang: 'en' },
    home: {
      status: 'Masih dikembangkan. Belum tersedia.',
      title: 'Bot grid trading yang dijalankan sendiri, di bursa mana pun.',
      lede: 'Layanan bot grid yang dihosting menjalankan bot di peladen mereka dan memegang kunci bursa Anda. Cuwan dibangun untuk menjalankan bot grid spot dan futures dari komputer sendiri, dengan kunci tetap di sana, dikendalikan oleh Anda atau agen AI Anda.',
      later: 'Direncanakan setelah rilis pertama: aplikasi ponsel dan web berbayar, serta layanan terhosting yang tetap menjalankan bot saat komputer mati.',
      open: 'Kodenya sudah terbuka di GitHub dengan lisensi AGPL-3.0, jadi setiap baris yang nanti menempatkan order dengan kunci Anda bisa dibaca.',
      watch: {
        cta: 'Pantau rilis di GitHub',
        how: 'Di GitHub, pilih Watch, lalu Custom, lalu Releases, dan GitHub memberi tahu saat versi pertama keluar. Situs ini tidak meminta email.',
      },
      risk: {
        body: 'Trading bisa menghabiskan seluruh uang yang dipakai. Cuwan akan menempatkan order sungguhan dengan kunci Anda, hanya setelah orang menyetujui saat bot dimulai, dan Cuwan adalah perangkat lunak, bukan nasihat investasi.',
        cta: 'Baca halaman risiko',
      },
      ladder: {
        label: 'Sebuah grid: order jual di level harga di atas harga saat ini, order beli di level di bawahnya.',
        sell: 'jual',
        buy: 'beli',
        price: 'harga',
      },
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
          body: `Grid membeli saat harga turun melewati levelnya dan menjual saat harga naik. Jika harga turun dan tidak kembali, aset yang dibeli tetap dipegang, dengan kerugian, sampai bot menjualnya. Jika \`--on-exit\` tidak diatur, bot spot menjual setelah harga turun lebih dari ${SPOT_DROP_PERCENT}% di bawah rentangnya; mode keluar di bawah mengubah hal itu. Di futures, leverage mengubah pergerakan kecil menjadi kerugian besar, dan bursa dapat melikuidasi posisi serta mengambil seluruh margin. Cuwan tidak menjanjikan keuntungan dan tidak menjanjikan batas kerugian.`,
        },
        {
          title: 'Yang dikerjakan pengaman',
          body: `Di futures, Cuwan membatasi leverage sampai ${LEVERAGE_CAP}x. Penutupan preventifnya membaca harga tanda (mark price) dari bursa dan menutup posisi milik bot sebelum harga mencapai harga likuidasi. Harga likuidasi itu berasal dari bursa, atau perkiraan jika bursa tidak memberikannya. Tidak ada pengaturan, flag, atau variabel lingkungan yang mematikannya, dan tidak ada mode keluar yang melewatinya. Di spot, pengaman menghentikan bot dan menjual yang dibelinya setelah harga turun lebih dari ${SPOT_DROP_PERCENT}% di bawah rentangnya. Contoh: posisi long dengan harga masuk 100, leverage 20x, dan harga likuidasi 96 ditutup saat harga tanda mencapai 96,2.`,
        },
        {
          title: 'Yang dilakukan bot saat harga keluar dari rentang',
          body: `Mode keluar, yang diatur dengan \`--on-exit\`, menentukan apa yang dilakukan bot saat harga keluar dari rentangnya. Dengan \`pause\`, yang berlaku jika \`--on-exit\` tidak diatur, bot membatalkan grid, tetap memegang yang dimilikinya, dan menempatkan grid lagi saat harga kembali. Dengan \`stop\`, bot menjual atau menutup yang dipegangnya dan berhenti segera setelah harga keluar dari rentangnya. Dengan \`trail\`, rentang bergerak mengikuti harga dalam langkah grid utuh dan bot menempatkan grid baru di sana, sehingga bot terus membeli saat harga turun. Angka ${SPOT_DROP_PERCENT}% pada pengaman lalu dihitung dari rentang yang sudah bergeser, jadi harga yang turun sedikit demi sedikit tidak memicunya. Bot spot dengan \`trail\` menjual dan berhenti saat harga turun lebih dari satu lebar rentang di bawah rentang yang ditentukan (di bawah 70000 untuk rentang 90000 sampai 110000), kecuali pengaman ${SPOT_DROP_PERCENT}% bertindak lebih dulu.`,
        },
        {
          title: 'Yang tidak bisa dilakukan pengaman',
          body: `Pengaman melihat harga tiap ${STEP_SECONDS} detik, sehingga pergerakan yang lebih cepat bisa melewati pemicu sebelum pemeriksaan berikutnya. Pengaman memercayai harga yang dilaporkan bursa, jadi jika bursa mati, lambat, atau keliru, pengaman ikut keliru. Pengaman bukan batas kerugian: bot bisa kehilangan sebagian besar uangnya tanpa mendekati likuidasi. Dan pengaman hanya bekerja selama Cuwan berjalan: setelah \`cuwan run stop btc-grid\` tanpa \`--flatten\`, posisi futures tetap terbuka dan tidak ada yang mengawasinya. \`--flatten\` menutup posisi milik bot itu.`,
        },
        {
          title: 'Bot berjalan di terminal sendiri',
          body: 'Bot live berjalan di terminal tempat bot dimulai. Jika terminal ditutup, proses dihentikan, atau komputer tidur, mati listrik, atau kehilangan jaringan, order tetap ada di bursa dan tidak ada yang mengawasinya. Cuwan memberi tahu di terminal bila bisa. Jika proses berakhir saat bot masih berjalan, memulai bot itu lagi melanjutkan jalannya bot yang sama. Bot yang terhenti tidak melanjutkan: jalankan `cuwan run stop btc-grid` lebih dulu. Cuwan tidak mengirim peringatan ke ponsel dan tidak punya layanan yang menyala terus.',
        },
        {
          title: 'Kunci yang dibutuhkan',
          body: 'Cuwan membutuhkan kunci API dan secret dari bursa, dan kunci dompet untuk Hyperliquid (hanya testnet untuk saat ini). Buat kunci yang bisa trading tetapi tidak bisa menarik dana. Di Binance, Cuwan memeriksanya, dan menolak memulai bot live jika kunci bisa menarik atau memindahkan dana, atau jika pemeriksaan tidak bisa dilakukan.',
        },
        {
          title: 'Tempat kunci disimpan',
          body: 'Kunci dibaca dari input standar, tampil sebagai `[hidden]` di keluaran, dan disimpan dalam satu berkas terenkripsi di `~/.cuwan`, disegel dengan kunci yang dipegang rantai kunci macOS atau Secret Service Linux. Peladen yang dihubungi Cuwan hanya host API milik bursa, dan situs ini tidak pernah melihat kunci. Siapa pun yang bisa bertindak sebagai pengguna di komputer itu juga bisa memakainya: di Linux, program apa pun yang berjalan sebagai pengguna bisa membaca kunci penyimpanan selama Secret Service tidak terkunci.',
        },
        {
          title: 'Saat bursa atau jaringan gagal',
          body: 'Langkah yang gagal dicatat di log audit dan dicoba lagi pada pemeriksaan berikutnya. Setelah enam langkah gagal berturut-turut, bot berhenti: membatalkan yang bisa dibatalkan, menandai dirinya terhenti, dan mencetak peringatan di terminal. Pembatalan juga bisa gagal, dan order tetap terbuka. Jika permintaan order kehabisan waktu, Cuwan menyimpannya sebagai tertunda dan mencarinya lagi lewat client order ID. Setelah kegagalan apa pun, buka bursa dan periksa sendiri order terbuka dan posisi.',
        },
        {
          title: 'Tanggung jawab ada pada pengguna',
          body: 'Pengguna bertanggung jawab atas setiap order yang ditempatkan dengan kuncinya, atas akun bursanya, dan atas aturan pajak serta aturan trading yang berlaku di tempat tinggalnya. Sebagian tempat membatasi atau melarang jenis trading tertentu, dan sebagian bursa tidak melayani semua negara. Periksa sebelum trading.',
        },
        {
          title: 'Sebelum order live pertama',
          body: 'Jalankan simulasi lebih dulu: simulasi mencetak jumlah order yang akan ditempatkan grid dan tidak mengirim apa pun. Untuk membaca tiap order, jalankan `CUWAN_AGENT=1 cuwan run start btc-grid --dry-run`; harga dan ukuran di sana belum dibulatkan Cuwan ke langkah harga dan ukuran milik bursa. Pakai testnet bursa lebih dulu bila ada. Jangan trading dengan uang yang tidak sanggup Anda relakan hilang seluruhnya. Lalu mulai bot sendiri: memulai bot live diawali pertanyaan di terminal, dan `y` atau `yes` memulainya. Cuwan hanya membedakan agen AI dari orang lewat `CUWAN_AGENT=1` atau keluaran yang bukan terminal, sehingga alat yang memberi program sebuah terminal sungguhan tanpa mengatur variabel itu tampak seperti orang bagi Cuwan.',
        },
      ],
    },
  },
}
