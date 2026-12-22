/*
 * Cuwan's part of the terms of service and the privacy notice, Indonesian, placed in the base text of
 * legal-base-id.js. Keep it in step with legal-en.ts: the same section ids, the same facts. The source of
 * each fact is named at the top of legal-en.ts.
 */

import { privacy as basePrivacy, terms as baseTerms } from './legal-base-id.js'
import { composeLegal } from './legal-compose.js'
import type { LegalDocument, LegalPart } from './legal'

const LINKS = { terms: '/{lang}/terms', privacy: '/{lang}/privacy' }

export const termsPart: LegalPart = {
  links: LINKS,
  meta: {
    title: 'Ketentuan layanan',
    description:
      'Ketentuan untuk Cuwan dari PT Efolusi Dunia Teknologi: teks dasar untuk setiap produk Efolusi, serta bagian untuk baris perintah Cuwan dan situs ini.',
  },
  title: 'Ketentuan layanan Cuwan',
  scope: [
    {
      ul: [
        '**Cuwan**, baris perintah yang menjalankan bot grid trading di bursa kripto dari komputer Anda sendiri. Lihat [Cuwan](#cuwan) dan [Trading dengan Cuwan](#trading).',
        '**cuwan.efolusi.com**, situs ini. Lihat [Situs ini](#site).',
      ],
    },
  ],
  sections: [
    {
      id: 'cuwan',
      head: 'Cuwan',
      blocks: [
        'Cuwan adalah baris perintah yang menjalankan bot grid trading, spot dan futures, di bursa kripto yang Anda tambahkan. Anda, atau agen AI yang Anda jalankan, memakainya di komputer Anda sendiri, jadi bagian [Perangkat lunak yang berjalan di perangkat Anda](#device) berlaku untuknya. Kami tidak menjalankan Cuwan untuk siapa pun, dan Cuwan tidak punya akun untuk masuk.',
        'Cuwan dirilis di GitHub untuk macOS dan Linux, dengan checksum yang ditandatangani, dan Anda juga bisa membangunnya dari kode sumbernya. Kode itu diterbitkan di [github.com/sgnd/cuwan](https://github.com/sgnd/cuwan) di bawah GNU Affero General Public License versi 3 (AGPL-3.0), dan lisensi itulah yang mengatur cara Anda memakai, menyalin, mengubah, dan membagikannya. AGPL-3.0 hanya berlaku untuk baris perintah. Situs ini punya lisensinya sendiri (lihat [Situs ini](#site)).',
        'Cuwan hanya terhubung ke bursa yang Anda tambahkan, dengan kunci yang Anda berikan. Bot, kunci bursa, dan riwayatnya tetap berada di komputer Anda. Kami tidak menerima order, transaksi, saldo, atau kunci apa pun dari Cuwan, dan kami tidak pernah memegang dana Anda.',
      ],
    },
    {
      id: 'trading',
      head: 'Trading dengan Cuwan',
      blocks: [
        'Cuwan adalah alat. Cuwan menempatkan dan mengisi ulang order dari grid yang Anda tentukan, dalam rentang harga yang Anda pilih, serta order penutupan dari mode keluar yang Anda atur dan dari pengaman yang selalu berlaku (lihat [halaman risiko](/{lang}/risk)). Cuwan tidak memberi sinyal atau nasihat trading, dan tidak menjanjikan keuntungan.',
        'Seluruh uang yang dipakai bisa hilang. Di futures, leverage mengubah pergerakan harga yang kecil menjadi kerugian besar, dan bursa dapat melikuidasi posisi serta mengambil seluruh margin. Pengaman Cuwan tidak mencegah kerugian: tiap pengaman hanya bertindak dalam keadaan yang dijelaskan [halaman risiko](/{lang}/risk), dan bot bisa merugi tanpa ada pengaman yang bertindak. Baca halaman risiko sebelum trading dengan uang sungguhan.',
        'Gunakan kunci bursa yang bisa dipakai untuk trading, tetapi tidak bisa menarik atau memindahkan dana. Di Binance, Cuwan memeriksa kunci itu dan menolak kunci yang bisa menarik atau memindahkan dana.',
        'Anda bertanggung jawab atas setiap order yang ditempatkan dengan kunci Anda, juga saat agen AI yang Anda jalankan memulai atau mengendalikan bot. Anda juga bertanggung jawab untuk:',
        {
          ul: [
            'mematuhi ketentuan bursa itu sendiri, termasuk aturannya tentang trading lewat API;',
            'memastikan bahwa trading otomatis, dan jenis trading yang Anda lakukan, diizinkan di tempat tinggal Anda;',
            'membayar pajak yang berlaku atas trading Anda.',
          ],
        },
      ],
    },
    {
      id: 'site',
      head: 'Situs ini',
      blocks: [
        'Situs cuwan.efolusi.com menjelaskan Cuwan. Di situs ini Anda tidak bisa masuk ke akun atau mengirim formulir. Situs ini tidak menjalankan bot dan tidak pernah menerima kunci bursa. Kami berupaya menjaga informasinya tetap akurat, tetapi tidak menjaminnya.',
        'Kode sumbernya diterbitkan di [github.com/efolusi/cuwan](https://github.com/efolusi/cuwan) di bawah Efolusi Reference License dalam berkas LICENSE-nya. Lisensi itu mengizinkan Anda membaca kode dan menjalankan situs di komputer Anda sendiri. Lisensi itu tidak mengizinkan Anda menyalin situs, atau bagian substansial darinya, ke situs atau produk lain, dan tidak mencakup nama Cuwan, logo, maupun teksnya. Meridian, design system yang dipakai situs ini, tetap berada di bawah Apache License 2.0.',
      ],
    },
  ],
}

export const privacyPart: LegalPart = {
  links: LINKS,
  meta: {
    title: 'Pemberitahuan privasi',
    description:
      'Cara PT Efolusi Dunia Teknologi menangani data pribadi untuk Cuwan: teks dasar untuk setiap produk Efolusi, serta bagian untuk baris perintah Cuwan dan situs ini.',
  },
  title: 'Pemberitahuan privasi Cuwan',
  scope: [
    {
      ul: ['**Cuwan**, baris perintah. Lihat [Cuwan](#cuwan).', '**cuwan.efolusi.com**, situs ini. Lihat [cuwan.efolusi.com](#site).'],
    },
  ],
  sections: [
    {
      id: 'cuwan',
      head: 'Cuwan',
      blocks: [
        'Cuwan berjalan di komputer Anda sendiri, jadi bagian [Perangkat lunak di perangkat Anda](#device) berlaku untuknya. Bot, kunci bursa, dan riwayatnya, termasuk log tentang apa yang dilakukannya dan siapa yang memintanya, disimpan di `~/.cuwan`, atau di map yang ditunjuk `CUWAN_HOME`, di komputer itu. Kunci bursa dienkripsi di sana dengan kunci yang dipegang rantai kunci macOS atau Secret Service Linux.',
        'Cuwan hanya terhubung ke bursa yang Anda tambahkan, untuk menempatkan dan membaca order Anda serta membaca saldo dan posisi Anda. Setiap bursa menangani data itu menurut kebijakan privasinya sendiri. Cuwan tidak mengirim apa pun kepada kami, jadi kami tidak memegang data pribadi apa pun darinya.',
        'Untuk menghapus yang disimpan Cuwan, hapus `~/.cuwan`, atau map yang ditunjuk `CUWAN_HOME`. Kunci yang mengenkripsi kunci bursa Anda tetap berada di rantai kunci atau Secret Service sampai Anda menghapusnya di sana. Hal yang menjadi tanggung jawab Anda saat trading dijelaskan dalam [ketentuan]({terms}#trading).',
      ],
    },
    {
      id: 'site',
      head: 'cuwan.efolusi.com',
      blocks: [
        {
          ul: [
            '**Permintaan dan keamanan:** situs ini disajikan oleh Cloudflare. Cloudflare memproses data permintaan, seperti alamat IP dan peramban Anda, untuk menyajikan dan melindungi situs, serta menyimpan log permintaan yang dijawab situs. Dasar pemrosesan: kepentingan yang sah, untuk menjalankan dan melindungi situs. Log permintaan tersimpan di akun Cloudflare kami paling lama 7 hari, dan kami tidak menyimpan salinan lain.',
            '**Statistik kunjungan:** Web Analytics milik Cloudflare berjalan di situs web ini. Web Analytics melaporkan kunjungan halaman dan waktu muat halaman kepada Cloudflare dan tidak memasang cookie. Dasar pemrosesan: kepentingan yang sah, untuk melihat cara situs web dipakai dan seberapa cepat situs web dimuat.',
            '**Bahasa:** saat Anda membuka cuwan.efolusi.com tanpa bahasa di alamatnya, situs memilih bahasa Inggris atau bahasa Indonesia dari negara yang ditemukan Cloudflare untuk alamat IP Anda, dan tidak menyimpan negara itu. Saat Anda membuka halaman dalam satu bahasa, cookie bernama `lang` mengingat bahasa itu selama satu tahun. Dasar pemrosesan: kepentingan yang sah, untuk menampilkan situs dalam bahasa Anda.',
            '**Tema:** saat Anda memilih terang atau gelap dengan tombol tema di bagian atas halaman, peramban Anda menyimpan pilihan itu di penyimpanannya sendiri, dengan nama `cuwan-theme`. Pilihan itu tetap di peramban Anda dan tidak dikirim kepada kami.',
          ],
        },
        'Situs ini tidak punya formulir, jadi tidak mengumpulkan apa pun yang Anda ketik. Tautan ke GitHub membawa Anda ke GitHub, yang menangani kunjungan Anda menurut kebijakan privasinya sendiri.',
        'Lama penyimpanan:',
        { ul: ['Cookie `lang`: satu tahun.', 'Pilihan tema: sampai Anda menghapus penyimpanan peramban Anda.'] },
        'Penyedia layanan untuk cuwan.efolusi.com: Cloudflare (penyajian, perlindungan, log permintaan, dan statistik kunjungan).',
      ],
    },
  ],
}

export const terms: LegalDocument = composeLegal(baseTerms, termsPart)
export const privacy: LegalDocument = composeLegal(basePrivacy, privacyPart)
