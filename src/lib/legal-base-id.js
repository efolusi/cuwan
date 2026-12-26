/*
 * SPDX-License-Identifier: LicenseRef-Efolusi-Reference-License
 * Copied from efolusi/efolusi at 36a5e1210f00e1951cd7ae3181dc38491539212c. Copyright (c) 2026 PT Efolusi Dunia Teknologi.
 * Licensed under the Efolusi Reference License, https://github.com/efolusi/efolusi/blob/36a5e1210f00e1951cd7ae3181dc38491539212c/LICENSE,
 * not under the license of this repository. It may stay, unchanged, in this repository and its forks;
 * it may not be used for another product, site or service.
 */
/*
 * Ketentuan layanan dan Pemberitahuan privasi dasar PT Efolusi Dunia Teknologi, Bahasa Indonesia.
 * Isinya harus sama dengan legal-base-en.js: id bagian yang sama, fakta yang sama. Lihat komentar di sana.
 */

import { ADDRESS, EMAIL, ENTITY, LEGAL_UPDATED, LEGAL_VERSION, SECURITY_EMAIL } from './legal-base-en.js';

const DATE = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const metaLine = (updated) => `${ENTITY} · Versi ${LEGAL_VERSION} · Terakhir diperbarui ${DATE.format(new Date(`${updated}T00:00:00Z`))}`;

const SECURITY_REPORT = `Untuk melaporkan masalah keamanan, kirim email ke ${SECURITY_EMAIL} secara pribadi beserta rinciannya. Jangan melaporkannya di issue publik atau forum.`;

const language =
  'Teks ini diterbitkan dalam Bahasa Indonesia dan Bahasa Inggris. Bila keduanya berbeda, versi Bahasa Indonesia yang berlaku bagi orang di Indonesia dan versi Bahasa Inggris bagi orang lainnya.';

export const webAnalytics =
  '**Statistik kunjungan:** Web Analytics milik Cloudflare berjalan di situs ini. Untuk setiap kunjungan halaman, sebuah skrip di browser Anda melaporkan kepada Cloudflare berapa lama halaman itu dimuat. Cloudflare mencatat alamat halaman tanpa bagian setelah tanda tanya (query string), halaman yang menautkannya, serta negara, browser, sistem operasi, dan jenis perangkat Anda. Web Analytics tidak memasang cookie dan tidak menyimpan apa pun di penyimpanan browser Anda. Cloudflare tidak memakainya untuk mengikuti Anda dari satu situs web ke situs web lain. Cloudflare menyimpan setiap kunjungan halaman selama 7 hari, lalu hanya sampel sekitar 10 persen. Cloudflare menampilkan kepada kami statistik enam bulan terakhir. Dasar pemrosesan: kepentingan yang sah, untuk melihat cara situs dipakai dan seberapa cepat situs dimuat.';

export const googleAnalytics =
  '**Google Analytics, hanya jika Anda setuju:** sebuah bilah di situs menanyakan apakah Google Analytics boleh berjalan. Sebelum Anda setuju, situs ini tidak memuat apa pun dari Google. Jika Anda setuju, tag Google di browser Anda mengirim ke Google, yang memproses data itu untuk kami, alamat dan judul setiap halaman yang Anda buka, halaman asal Anda, dan berapa lama halaman itu terbuka di depan Anda; saat Anda menggulir sampai akhir halaman, membuka tautan ke situs web lain, mengunduh file, mulai mengisi atau mengirim formulir, atau mencari di situs; serta browser, sistem operasi, jenis perangkat, ukuran layar, dan bahasa Anda. Google memakai alamat IP Anda untuk memperkirakan lokasi Anda (negara, wilayah, dan kota), lalu membuangnya; Google tidak menyimpan alamat IP itu. Tag ini memasang dua cookie di situs, _ga dan _ga_<id>, yang menyimpan pengenal acak untuk membedakan kunjungan, paling lama dua tahun. Fitur iklan dan Google signals dimatikan, sehingga data ini tidak dipakai untuk iklan dan tidak digabungkan dengan akun Google. Google menyimpan data ini selama **2 bulan**; angka total dalam laporan disimpan lebih lama. Dasar pemrosesan: persetujuan. Anda bisa menariknya kapan saja lewat **Pengaturan cookie** di bagian bawah setiap halaman: situs lalu menghapus cookie Google Analytics dan tidak memuat Google Analytics lagi. [Add-on browser](https://tools.google.com/dlpage/gaoptout) dari Google memblokir Google Analytics di semua situs web.';

export const terms = {
  updated: LEGAL_UPDATED,
  metaLine,
  contentsHead: 'Daftar isi',
  intro: [
    `Ketentuan ini adalah perjanjian antara Anda dan ${ENTITY} ("Efolusi", "kami"), sebuah perusahaan di Indonesia. Ketentuan ini berlaku saat Anda memakai perangkat lunak, situs web, dan layanan daring Efolusi ("produk"), termasuk command line open source yang diterbitkan pembuatnya. Cara kami menangani data pribadi dijelaskan dalam [pemberitahuan privasi]({privacy}) kami, yang merupakan bagian dari ketentuan ini.`,
    'Dengan memakai sebuah produk, Anda menerima ketentuan ini. Bila Anda memakai produk untuk sebuah organisasi, Anda menerimanya atas nama organisasi itu dan menyatakan bahwa Anda berwenang melakukannya.'
  ],
  before: [
    {
      id: 'scope',
      head: 'Cakupan ketentuan ini',
      blocks: [
        'Ketentuan ini punya dua lapis. Teks dasar ini berlaku untuk setiap produk. Bagian produk, di halaman yang sama, menjelaskan apa produk itu, data apa yang ditanganinya, dan aturan yang hanya berlaku untuk produk itu. Bila bagian produk berbeda dengan teks dasar untuk urusan produk tersebut, bagian produk yang diutamakan untuk produk itu.',
        'Halaman ini mencakup:'
      ]
    },
    {
      id: 'device',
      head: 'Perangkat lunak yang berjalan di perangkat Anda',
      blocks: [
        'Sebagian produk adalah program yang Anda pasang dan jalankan di komputer Anda sendiri. Bila bagian produk menyebut bahwa sebuah produk berjalan di perangkat Anda, kami tidak menjalankan produk itu untuk Anda dan kami tidak menerima data apa pun yang ditanganinya. Program itu membaca, menyimpan, dan mengirim data di perangkat Anda dan ke layanan yang Anda tuju, di bawah kendali Anda.',
        'Anda bertanggung jawab atas perangkat Anda, atas keamanan salinan, kunci, dan kata sandi Anda, serta atas apa yang dilakukan program itu atas perintah Anda. Untuk menghapus data yang disimpan program semacam itu, hapus data itu di perangkat Anda.'
      ]
    },
    {
      id: 'licences',
      head: 'Lisensi open source',
      blocks: [
        'Bila kode sumber sebuah produk diterbitkan di bawah lisensi open source, bagian produk menyebut lisensi itu dan lisensi itulah yang mengatur cara Anda memakai, menyalin, mengubah, dan membagikan kode tersebut. Tidak ada isi ketentuan ini yang membatasi hak yang diberikan lisensi open source kepada Anda.',
        `Command line open source diterbitkan oleh Sugeng Agung Suganda, pemegang hak ciptanya, kecuali kode buatan pihak lain yang disertakan di dalamnya. Aplikasi, layanan daring, dan situs web dibuat oleh ${ENTITY}, pemegang hak atasnya, yang menjalankan layanan daring itu dan memakai command line itu dengan izin pemegang hak ciptanya.`,
        `Nama Efolusi dan logo burung hantu adalah milik ${ENTITY}.`,
        'Bila sebuah produk menjalankan atau menyertakan program buatan pihak lain, program itu tunduk pada lisensinya sendiri.'
      ]
    },
    {
      id: 'third-party',
      head: 'Layanan perusahaan lain',
      blocks: [
        'Atas perintah Anda, sebuah produk bisa terhubung ke layanan yang dijalankan perusahaan lain, misalnya bursa, jejaring sosial, atau penyedia cloud. Anda memakai layanan itu berdasarkan ketentuannya sendiri, dengan akun, kunci, dan token Anda sendiri. Kami bukan pihak dalam perjanjian Anda dengan mereka, kami tidak mengendalikan mereka, dan kami tidak bertanggung jawab atas apa yang mereka lakukan.',
        'Patuhi aturan setiap layanan itu untuk apa yang Anda lakukan di sana, termasuk aturannya tentang pemakaian otomatis.'
      ]
    },
    {
      id: 'use',
      head: 'Memakai produk secara wajar',
      blocks: [
        'Anda dilarang memakai produk untuk:',
        {
          ul: [
            'melanggar hukum, atau membantu orang lain melanggarnya;',
            'membuat, menyimpan, atau membagikan konten yang melanggar hukum, melanggar hak orang lain, mengandung eksploitasi seksual anak, atau mengancam, melecehkan, maupun menghasut kebencian terhadap siapa pun;',
            'menyamar sebagai orang lain, atau menipu dan mencurangi orang;',
            'mengirim spam atau pesan massal yang tidak diminta;',
            'mengakali batas laju, kuota, atau kontrol keamanan, atau menjangkau data yang bukan milik Anda;',
            'menguji, memindai, atau menyerang sistem kami maupun sistem orang lain tanpa izin;',
            'menyimpan atau menyebarkan malware.'
          ]
        },
        'Anda bertanggung jawab mematuhi hukum yang berlaku bagi Anda di tempat Anda memakai produk, termasuk aturan tentang pajak, perdagangan, dan posting otomatis.',
        'Bila Anda melanggar aturan ini, kami bisa menghentikan pemakaian Anda atas layanan daring yang kami jalankan dan kami bisa melaporkan kegiatan yang melanggar hukum kepada pihak berwenang. Bila wajar, kami menjelaskan alasannya lebih dulu dan memberi Anda kesempatan menanggapi.'
      ]
    },
    {
      id: 'content',
      head: 'Konten Anda',
      blocks: [
        'Apa yang Anda masukkan ke sebuah produk dan apa yang dibuat produk untuk Anda tetap milik Anda, sejauh diizinkan hukum. Konten yang tetap berada di perangkat Anda tidak pernah sampai ke kami.',
        'Bila layanan daring kami menyimpan konten Anda, Anda mengizinkan kami menyimpan, menyalin, memproses, dan menampilkannya hanya sejauh diperlukan untuk menjalankan layanan itu bagi Anda, menjaga keamanannya, dan memenuhi kewajiban hukum kami. Izin ini berakhir saat konten dihapus, kecuali salinan di backup sampai backup itu kedaluwarsa.',
        'Anda menyatakan berhak memakai konten yang Anda masukkan ke sebuah produk, termasuk apa yang Anda rekam, dan konten itu tidak memuat data pribadi orang lain kecuali Anda memang boleh membagikannya.',
        'Bila Anda mengirim ide atau masukan, kami boleh memakainya tanpa kewajiban apa pun kepada Anda.'
      ]
    },
    {
      id: 'marks',
      head: 'Nama dan merek',
      blocks: [
        `Nama Efolusi, logo burung hantu, nama design system, dan nama produk yang hanya berupa aplikasi tanpa command line di baliknya adalah milik ${ENTITY}, juga bila nama Efolusi menjadi bagian dari nama produk. Nama command line dan nama produk yang dibangun di atas command line adalah milik Sugeng Agung Suganda. Kami memakainya dengan izin pemiliknya. Lisensi open source mencakup kode, bukan nama-nama ini atau logo itu. Di luar apa yang diterbitkan di bawah lisensi open source, aplikasi, layanan daring, dan situs web beserta desainnya tetap milik kami.`
      ]
    },
    {
      id: 'output',
      head: 'Hasil produk dan nasihat',
      blocks: [
        'Sebuah produk bisa menghasilkan keluaran yang salah, tidak lengkap, atau usang, termasuk keluaran dari model pemelajaran mesin. Periksa dulu sebelum Anda mengandalkan, menerbitkan, atau menindaklanjutinya.',
        'Tidak ada yang ditampilkan produk atau situs web kami yang merupakan nasihat keuangan, investasi, hukum, pajak, atau nasihat profesional lain. Bagian produk bisa menambahkan pemberitahuan risikonya sendiri. Bacalah sebelum Anda memakai produk itu.'
      ]
    }
  ],
  after: [
    {
      id: 'availability',
      head: 'Perubahan produk',
      blocks: [
        'Kami bisa mengubah, membatasi, atau menghentikan sebuah produk atau fitur. Layanan daring yang kami jalankan sesekali bisa tidak tersedia, termasuk untuk pemeliharaan. Simpan sendiri salinan apa pun yang penting.'
      ]
    },
    {
      id: 'warranty',
      head: 'Tanpa jaminan',
      blocks: [
        'Produk dan situs web kami disediakan "sebagaimana adanya" dan "sebagaimana tersedia". Sejauh diizinkan hukum, kami tidak memberikan jaminan apa pun, tersurat maupun tersirat, termasuk bahwa sebuah produk cocok untuk tujuan tertentu, berjalan tanpa kesalahan atau gangguan, atau tidak akan kehilangan data. Perangkat lunak open source juga tunduk pada ketentuan jaminan dalam lisensinya sendiri.'
      ]
    },
    {
      id: 'liability',
      head: 'Batas tanggung jawab kami',
      blocks: [
        'Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak langsung atau kerugian lanjutan, atas hilangnya laba, pendapatan, penghematan, atau data, atas kerugian dari perdagangan atau keputusan keuangan lain, maupun atas kerugian akibat layanan perusahaan lain yang dihubungi produk untuk Anda.',
        'Sejauh diizinkan hukum, total tanggung jawab kami atas semua klaim dalam periode 12 bulan mana pun dibatasi sebesar jumlah yang Anda bayarkan kepada kami untuk produk terkait dalam 12 bulan sebelum klaim atau USD 100, mana yang lebih besar.',
        'Tidak ada isi ketentuan ini yang membatasi tanggung jawab yang menurut hukum tidak boleh dibatasi, seperti tanggung jawab atas penipuan, kesengajaan, atau kelalaian berat, ataupun menghilangkan hak Anda sebagai konsumen menurut hukum yang berlaku bagi Anda.'
      ]
    },
    {
      id: 'ending',
      head: 'Berakhirnya ketentuan',
      blocks: [
        'Anda bisa berhenti memakai produk kapan saja dan Anda bisa menghapus perangkat lunak yang berjalan di perangkat Anda kapan saja.',
        'Kami bisa berhenti menyediakan layanan daring kepada Anda bila Anda melanggar ketentuan ini, bila hukum mewajibkannya, atau bila pemakaian Anda membahayakan layanan atau orang lain. Kecuali dalam keadaan mendesak atau bila dilarang hukum, kami memberi tahu Anda lebih dulu.',
        'Bagian tentang konten Anda, nama dan merek, tanpa jaminan, batas tanggung jawab kami, dan hukum yang berlaku tetap berlaku setelah Anda berhenti.'
      ]
    },
    {
      id: 'law',
      head: 'Hukum yang berlaku dan sengketa',
      blocks: [
        'Ketentuan ini tunduk pada hukum Negara Republik Indonesia.',
        `Bila Anda punya keluhan atau sengketa, tulis dulu ke ${EMAIL}. Kami akan berusaha menyelesaikannya bersama Anda dalam 30 hari.`,
        'Sengketa yang bukan sengketa konsumen diselesaikan di pengadilan negeri yang berwenang atas tempat kedudukan kami.',
        'Tidak ada isi ketentuan ini yang menghilangkan pelindungan yang diberikan hukum konsumen yang bersifat memaksa di negara tempat Anda tinggal, atau hak Anda untuk memakai jalur penyelesaian sengketa yang disediakan hukum itu, seperti Badan Penyelesaian Sengketa Konsumen (BPSK) di Indonesia.'
      ]
    },
    {
      id: 'changes',
      head: 'Perubahan ketentuan ini',
      blocks: [
        'Kami memperbarui ketentuan ini seiring perubahan produk. Tiap versi memuat nomor versi dan tanggal yang tertera di bagian atas halaman. Tiap versi berlaku sejak hari versi itu diterbitkan di halaman ini.',
        'Bila Anda punya akun pada kami dan versi baru mengubah hak atau kewajiban Anda, kami meminta Anda membaca dan menyetujuinya di halaman akun Anda. Sampai Anda menyetujuinya, versi yang sudah Anda setujui sebelumnya tetap berlaku untuk akun Anda.',
        language
      ]
    },
    {
      id: 'contact',
      head: 'Kontak',
      blocks: [`${ENTITY}, ${ADDRESS}.`, `Pertanyaan soal ketentuan ini, serta keluhan: ${EMAIL}.`, SECURITY_REPORT]
    }
  ]
};

export const privacy = {
  updated: LEGAL_UPDATED,
  metaLine,
  contentsHead: 'Daftar isi',
  intro: [
    `Pemberitahuan ini menjelaskan data pribadi apa yang dikumpulkan ${ENTITY} ("Efolusi", "kami"), untuk apa, dengan dasar pemrosesan apa, dengan siapa kami membagikannya, berapa lama kami menyimpannya, dan apa hak Anda. Kami adalah pengendali data pribadi itu. Kami tidak menjual data pribadi dan tidak memakainya untuk iklan.`
  ],
  before: [
    {
      id: 'scope',
      head: 'Cakupan pemberitahuan ini',
      blocks: [
        'Pemberitahuan ini punya dua lapis. Teks dasar ini berlaku untuk setiap produk. Bagian produk, di halaman yang sama, menjelaskan untuk tiap layanan data pribadi apa yang diprosesnya, untuk apa, dengan dasar pemrosesan apa, penyedia layanan mana yang membantu kami, dan berapa lama data disimpan.',
        'Halaman ini mencakup:'
      ]
    },
    {
      id: 'device',
      head: 'Perangkat lunak di perangkat Anda',
      blocks: [
        'Bila bagian produk menyebut bahwa sebuah produk berjalan di perangkat Anda, data yang ditangani produk itu tetap berada di perangkat Anda atau langsung dikirim ke layanan yang Anda tuju. Kami tidak menerimanya. Untuk melihat, memperbaiki, atau menghapus data itu, pakai programnya atau hapus file-nya di perangkat Anda.',
        'Data yang Anda kirim sendiri kepada kami, misalnya saat Anda menulis kepada kami, dicakup pemberitahuan ini.'
      ]
    },
    {
      id: 'bases',
      head: 'Dasar pemrosesan',
      blocks: [
        'Kami memproses data pribadi hanya bila hukum memberi kami dasar untuk itu. Untuk tiap tujuan, bagian produk menyebut salah satu dasar berikut:',
        {
          ul: [
            '**Kontrak:** untuk menyediakan layanan yang Anda minta, atau untuk menjalankan langkah yang Anda minta sebelum Anda memakainya.',
            '**Kepentingan yang sah:** untuk menjalankan, mengamankan, dan memperbaiki situs web dan layanan kami, selama kepentingan kami tidak dikalahkan oleh hak Anda. Anda bisa menolak pemrosesan ini.',
            '**Persetujuan:** bila Anda menyetujuinya, misalnya untuk menerima email langganan kami. Anda bisa menarik persetujuan kapan saja. Penarikan itu tidak memengaruhi apa yang sudah kami lakukan sebelumnya.',
            '**Kewajiban hukum:** untuk memenuhi kewajiban yang dibebankan hukum kepada kami, seperti menyimpan catatan keuangan.'
          ]
        },
        'Dasar-dasar ini diakui oleh General Data Protection Regulation Uni Eropa dan Britania Raya (GDPR, Pasal 6 ayat (1)) serta Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.'
      ]
    }
  ],
  after: [
    {
      id: 'sharing',
      head: 'Dengan siapa kami berbagi data',
      blocks: [
        'Kami membagikan data pribadi hanya sejauh diperlukan untuk tujuan dalam pemberitahuan ini:',
        {
          ul: [
            '**Penyedia layanan** yang memproses data untuk kami, atas perintah kami. Bagian produk menyebut nama mereka.',
            '**Layanan yang Anda pilih sendiri**, seperti penyedia masuk atau layanan yang Anda tuju lewat produk. Mereka menerima apa yang diperlukan untuk permintaan Anda. Mereka menanganinya berdasarkan kebijakan privasi mereka sendiri.',
            '**Pihak berwenang**, bila diwajibkan hukum, dan pihak lain bila kami perlu menetapkan, menjalankan, atau membela klaim hukum.',
            '**Pembeli atau penerus**, bila seluruh atau sebagian usaha kami dijual atau digabungkan. Pemberitahuan ini tetap berlaku untuk data Anda.'
          ]
        }
      ]
    },
    {
      id: 'transfers',
      head: 'Transfer ke negara lain',
      blocks: [
        'Sebagian penyedia layanan kami berada di luar Indonesia, termasuk di Amerika Serikat.',
        'Bila data pribadi orang yang berada di Kawasan Ekonomi Eropa (EEA) atau Britania Raya dikirim ke negara yang belum dinyatakan Komisi Eropa atau Britania Raya melindungi data pribadi secara memadai, GDPR mewajibkan adanya pelindungan, seperti klausul kontrak standar (standard contractual clauses) dari Komisi Eropa. Anda bisa menanyakan kepada kami pelindungan mana yang berlaku untuk sebuah penyedia.',
        'Bila kami mengirim data pribadi ke luar Indonesia, kami melakukannya sejauh diizinkan Undang-Undang Nomor 27 Tahun 2022.'
      ]
    },
    {
      id: 'retention',
      head: 'Berapa lama kami menyimpan data',
      blocks: [
        'Kami menyimpan data pribadi hanya selama kami memerlukannya untuk tujuan pengumpulannya, lalu menghapusnya, kecuali hukum mewajibkan kami menyimpannya lebih lama. Bila bagian produk menyebut jangka waktu, jangka waktu itulah yang berlaku. Data yang sudah dihapus bisa tetap ada di backup sampai backup itu kedaluwarsa.'
      ]
    },
    {
      id: 'rights',
      head: 'Hak Anda',
      blocks: [
        'Anda bisa meminta kami untuk:',
        {
          ul: [
            'memberi tahu apakah kami menyimpan data pribadi tentang Anda, dan memberikan salinannya;',
            'memperbaikinya;',
            'menghapusnya;',
            'membatasi cara kami memakainya;',
            'memberikannya kepada Anda dalam format yang bisa dipindahkan, atau mengirimkannya ke organisasi lain;',
            'menghentikan pemrosesannya bila kami bersandar pada kepentingan kami yang sah.'
          ]
        },
        'Bila kami bersandar pada persetujuan Anda, Anda bisa menariknya kapan saja.',
        'Bila Anda berada di EEA atau Britania Raya, hak-hak ini berasal dari GDPR. Bila Anda berada di Indonesia, hak-hak ini berasal dari Undang-Undang Nomor 27 Tahun 2022. Sebagian hak punya batas yang ditetapkan hukum.',
        `Untuk memakai sebuah hak, tulis ke ${EMAIL}. Bila Anda punya akun pada kami, tulislah dari alamat email akun itu. Kami mungkin meminta Anda membuktikan bahwa itu memang Anda. Kami membalas dalam jangka waktu yang diwajibkan hukum.`,
        'Bila menurut Anda kami belum menangani data Anda dengan benar, beri tahu kami lebih dulu supaya bisa kami perbaiki. Anda juga bisa mengadu ke otoritas pelindungan data: di EEA atau Britania Raya, otoritas di tempat Anda tinggal atau bekerja; di Indonesia, lembaga yang berwenang di bidang pelindungan data pribadi.'
      ]
    },
    {
      id: 'security',
      head: 'Keamanan',
      blocks: [
        'Kami melindungi data pribadi dengan langkah teknis dan organisasi yang sesuai dengan risikonya. Tidak ada sistem yang aman sepenuhnya. Bila kebocoran data pribadi membahayakan Anda, kami memberi tahu Anda dan pihak berwenang sesuai ketentuan hukum.',
        SECURITY_REPORT
      ]
    },
    {
      id: 'children',
      head: 'Anak-anak',
      blocks: [
        'Produk kami tidak ditujukan untuk anak-anak. Kami tidak dengan sengaja mengumpulkan data pribadi dari siapa pun yang berusia di bawah 18 tahun. Bila Anda yakin ada anak yang memberikan data pribadi kepada kami, tulis ke kami dan kami akan menghapusnya.'
      ]
    },
    {
      id: 'changes',
      head: 'Perubahan pemberitahuan ini',
      blocks: [
        'Saat kami mengubah pemberitahuan ini, versi barunya kami terbitkan di halaman ini dengan nomor versi dan tanggal baru. Versi itu berlaku sejak hari tersebut. Bila Anda punya akun pada kami dan sebuah perubahan penting bagi Anda, kami meminta Anda membaca dan menyetujuinya di halaman akun Anda.',
        language
      ]
    },
    {
      id: 'contact',
      head: 'Kontak',
      blocks: [`${ENTITY}, ${ADDRESS}.`, `Pertanyaan dan permintaan soal privasi: ${EMAIL}.`]
    }
  ]
};
