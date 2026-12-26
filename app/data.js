export const team = [
 ['rozy','Mohammad Fahrur Rozy','Koordinator Desa','Ilmu Hukum',8,51],
 ['imelda','Imelda Khoiriyah','Sekretaris','Ilmu Sejarah',8,46],
 ['sofi','Shofiyatul Mukarromah','Bendahara','Kebidanan',7,50],
 ['fasya','Aridina Fasyani Khairunnisa','Acara','Pendidikan Dokter Gigi',10,50],
 ['tata','Rofita Dewi','Acara','Pendidikan Dokter',8,54],
 ['nuril','Dwi Nuril Qomariyah','Acara','Kebidanan',9,52],
 ['fina','Rafina Ramadhani Setiawan','Humas','Teknologi Hasil Pertanian',7,46],
 ['andin','Andin Naura Ayu','Humas','Biologi',13,53],
 ['ariel','Fiqri Ariel Pradhana','PDD','Teknologi Informasi',17,51],
 ['icang','Saiful Rizal','PDD','Televisi dan Film',8,48],
 ['agum','Agum Aditya Bayu Ramadhan','Perlengkapan','Teknik Elektro',8,51],
 ['alfi','Alfiatus Sa’adah','Perlengkapan','Kebidanan',10,48],
 ['aditya','Aditya','Perlengkapan','Teknik Pertanian',5,50],
 ['dpl','Ns. Akhmad Efrizal Amrullah, S.Kep., M.Si.','Dosen Pembimbing Lapangan','',7,50]
].map(([id,name,role,major,top,mid])=>({id,name,role,major,top,mid,uni:id=='dpl'?'KKN Kolaboratif Kayumas':major=='Kebidanan'?'Universitas dr. Soebandi Jember':'Universitas Jember'}))
export const projects = [
 {title:'Website Potensi UMKM Desa Kayumas',category:'Digitalisasi desa',photo:'p005.webp',result:'Profil desa dan katalog UMKM',detail:'Kami mendatangi pelaku usaha bersama perangkat desa dan kepala dusun. Dari kunjungan itu, kami mengumpulkan cerita usaha, foto produk, dan kontak yang bisa dihubungi pembeli.',body:'Di balai desa, kami memperkenalkan cara menggunakan website dan menyerahkannya kepada perangkat desa. Kini pengunjung bisa mengenal produk seperti keripik pisang, porang, olahan jahe, hingga alat pertanian buatan warga.',desc:'Satu tempat untuk menemukan produk, cerita, dan kontak pelaku usaha di Desa Kayumas.',group:'004.jpg'},
 {title:'Posyandu ILP – SEHATI',category:'Kesehatan',photo:'p067.webp',result:'Sehat dengan ASI Eksklusif dan Kendali Hipertensi',detail:'Kami bersama kader dan tenaga kesehatan membuka dua ruang diskusi di Posyandu ILP Dusun Kayumas. Ibu hamil dan ibu menyusui berbagi pengalaman seputar ASI eksklusif. Para lansia membahas kebiasaan sehari-hari yang berkaitan dengan tekanan darah.',body:'Poster membantu kami membuka percakapan. Setelah sesi tanya jawab, peserta mengikuti kuis singkat untuk mengingat kembali materi yang baru dibahas.',desc:'Bersama kader posyandu, kami mengajak ibu dan lansia berdiskusi tentang ASI eksklusif dan hipertensi.',group:'005.jpg'},
 {title:'Pupuk Organik Cair',category:'Pertanian',photo:'p136.webp',result:'Pemanfaatan limbah kulit kopi',detail:'Setelah panen, kulit kopi sering menumpuk di sekitar tempat pengolahan. Bersama petani Kayumas, kami mencoba mengolah sisa panen itu menjadi pupuk organik cair.',body:'Di balai desa, petani mengikuti demonstrasi dan berdiskusi tentang cara mengenali pupuk yang siap digunakan. Kami juga mendokumentasikan proses pembuatan dan pemantauannya.',desc:'Dari sisa panen di kebun kopi, kami belajar membuat pupuk organik cair bersama kelompok tani.',group:'003.jpg'}
]
export const photos=[
 {"id":"1VGtVq8rKKTiogcsMbtBrkm3HWLRNGcn3","name":"Siluet di bawah Bima Sakti","kind":"photo","position":"50% 74%"},
 {"src":"/img/p008.webp","name":"Perbukitan Kayumas"},
 {"id":"1CEqbYekJr5SuIodkK0EQOPjCZPZURevu","name":"Belajar bersama di kelas","kind":"photo"},
 {"id":"1mSzjfw7mv3sPZkndxc_JzqQeeaIh0DR3","name":"Sesi berbagi di sekolah","kind":"photo","position":"50% 27%"},
 {"id":"1gjAL4cO_KZaVW40ZyurMCDn_D1vYZKYf","name":"Mencatat di sela penyuluhan","kind":"photo"},
 {"id":"1GjrXKEB7tUvrwLI_VeZdjEVhvH84dI3w","name":"Praktik bersama siswa SD","kind":"photo"},
 {"src":"/img/p078.jpg","name":"Pelayanan Posyandu ILP"},
 {"src":"/img/003.jpg","name":"Bersama kelompok tani Kayumas"},
 {"id":"1odvIWEcTrVKCtY3dQKjIYP4tAGA-1-8J","name":"Di balik persiapan pisah kenang","kind":"photo"},
 {"id":"12lMAVJ7PeRytQYee_VDBfzIO5JzMNWqI","name":"Potong tumpeng bersama warga","kind":"photo"},
 {"id":"1cAAiu6u7AjF4tbR5CI28dWemNhKOcHY7","name":"Malam perpisahan Kayumas","kind":"photo"},
 {"id":"10csAK0_VBYaC_5xJAgGhVwswiTJUXzUW","name":"Berdua di bawah bintang Kayumas","kind":"photo","position":"50% 85%"},
 {"name":"Penyerahan tumpeng di malam perpisahan","id":"14PAezICdJbx66IZ2ppu0x1eJ7VC068Ie","kind":"photo"},
 {"name":"Foto bersama di balai desa","id":"1FHGzeVpn6D3Re2Ma3LJjJ4KUbmZzhzWW","kind":"photo"},
 {"name":"Di bawah balon warna-warni","id":"1Wyo_S6dQpaA0BrGxcbg9J_AX272gwcBP","kind":"photo"},
 {"name":"Senyum di penghujung acara","id":"1s8v543h0wx5Jzx3G6DN7ZICRhs62_ngK","kind":"photo"},
 {"name":"Berbagi cerita di depan kelas","id":"1DuwsFnbWMY4FWLkP5uGforViRxoA71Hd","kind":"photo"},
 {"name":"Mendampingi siswa di sekolah","id":"1SBPL3-wGhPPGDQPpSr61z2AW9T515rsP","kind":"photo"},
 {"name":"Di sela kegiatan kelas","id":"1PICOtYdfvQS7sSbAqorbYv5cdkZ4iCHt","kind":"photo"},
 {"name":"Di atas panggung pisah kenang","id":"16yi8moBFKbaUJtoOqdklx6gsBSdNa9Aj","kind":"photo"},
 {"name":"Warga berkumpul untuk pisah kenang","id":"1IXbopfuD-bD4d82iaQ9RpULahl-8SJNt","kind":"photo"},
 {"name":"Bersama anak-anak Kayumas","id":"1-s1Cu-1puZpl0FLrCTcxkGcpaZyP1FYV","kind":"photo"},
 {"name":"Tawa di malam terakhir","id":"1yLSOgC6NZH05ENMWbT45VwWkMfqZQQCs","kind":"photo"},
 {"name":"Berkumpul di halaman sekolah","id":"1ZttAkzyyU5p8_-Rzcn5LE2yVtSExY73e","kind":"photo"},
 {"name":"Pagi yang cerah di sekolah","id":"1CPHoonOzndWrIFImBkEgAnzxgj3wP7M4","kind":"photo"},
 {"name":"Di tengah kerumunan siswa","id":"1ukvKfgN7M-AwfwIzl0O3UinGCgTPvdXa","kind":"photo"},
 {"name":"Satu lingkaran, banyak langkah","id":"1Hf_zEJ7GygkTFpIwMziUhaXZp5zUtabE","kind":"photo"},
 {"src":"/img/004.jpg","name":"Penyerahan website potensi desa"},
 {"src":"/img/005.jpg","name":"Tim SEHATI di Posyandu ILP"},
 {"src":"/img/p005.webp","name":"Dari dapur perajin keripik"},
 {"src":"/img/p081.jpg","name":"Bersama warga di posyandu"},
 {"src":"/img/p139.jpg","name":"Kegiatan di balai desa"},
 {"src":"/img/p143.jpg","name":"Penyerahan pupuk organik cair"}
]
export const videos=[
 ['PCGwKuYRgLU','Tiba di Kayumas','Penerjunan dan pertemuan pertama dengan warga.'],
 ['NHSBx78A3sw','Dari usaha warga ke kebun','Kunjungan UMKM, PTPN, dan rumah kaca desa.'],
 ['u5aJxDlPslk','Belajar bersama','Diskusi perangkat desa, kegiatan di sekolah, dan pemantauan pupuk.'],
 ['Zj6qGBjTobk','Website desa dan SEHATI','Penyerahan website, pelayanan posyandu, dan penyuluhan.'],
 ['4Bhmn1RVW7s','Pisah kenang','Demonstrasi pupuk, perpisahan, dan upacara kemerdekaan.']
]
export const driveId='13eL1uyj-dPugY-AIsGj7HMAbi1B_goBI'
export const folders=[
 {
  "id": "1YkmIqaRRQqZjVNxCzxs8x7NzSogQkTKc",
  "name": "Bareng Bocil",
  "kind": "folder"
 },
 {
  "id": "1XG87YRA6f4I0hnEasXCLj32OyWk6ACyw",
  "name": "Ciwi Ciwi",
  "kind": "folder"
 },
 {
  "id": "1mr0bApHjyRQ_6oDf8eXS_LVlQ4tYepMC",
  "name": "Day 1",
  "kind": "folder"
 },
 {
  "id": "10Ho4BS-SvnmMaznibtN5Ilv8aXWBFFyL",
  "name": "Day 2",
  "kind": "folder"
 },
 {
  "id": "1XTbMQzey6SJZMgMTUTzJzF-pS9Dyd4iW",
  "name": "Day 3",
  "kind": "folder"
 },
 {
  "id": "128ij2aT8GwD79sf67AUxYGh65_G75wWT",
  "name": "Day 4",
  "kind": "folder"
 },
 {
  "id": "1BXI325bhu93KK1mI37k5Sk2SyKA75oPl",
  "name": "Day 5",
  "kind": "folder"
 },
 {
  "id": "1HByP6mqzUa-KS2LtlEH_fN63ldHJkdfb",
  "name": "Day 7",
  "kind": "folder"
 },
 {
  "id": "1AJxe1zgoDJ5UvmMsKatxKV9vS8CRUwx5",
  "name": "Day 8",
  "kind": "folder"
 },
 {
  "id": "1CncOsm4Hy7ZVd4Coz81IRILmK8V6o-Tj",
  "name": "Day 9",
  "kind": "folder"
 },
 {
  "id": "1GOmWyCX1GA-I4oI5a469U_xdInxdTUkN",
  "name": "Day 10",
  "kind": "folder"
 },
 {
  "id": "1hbyr8lGcPhIJfVdsI1CYBGuK4E_2y4YI",
  "name": "Day 11",
  "kind": "folder"
 },
 {
  "id": "1bCABbtOZb6b1Z0nEha8YlIkovfBow3I1",
  "name": "Day 12",
  "kind": "folder"
 },
 {
  "id": "1l5q2zP_BP0nketNpCfVFpIoVVwbaVyzW",
  "name": "Day 14",
  "kind": "folder"
 },
 {
  "id": "1WsHgvsIZ8i-whp_er_y52GuS5_LI9uIV",
  "name": "Day 17",
  "kind": "folder"
 },
 {
  "id": "1EVJ4U-SLQNRgw7Sd4Zm536Hn5lL31zc9",
  "name": "Day 19",
  "kind": "folder"
 },
 {
  "id": "1KGDqo2w72JPVpcDwvJa6sfHTXgjI2dAK",
  "name": "Day 21",
  "kind": "folder"
 },
 {
  "id": "19r8YUCIulHwupAARfKVICksQcHZmQXrr",
  "name": "Day 22",
  "kind": "folder"
 },
 {
  "id": "12PjktL1lEEy9NQtb0DJSP1CTwNtGT8Z9",
  "name": "Day 24",
  "kind": "folder"
 },
 {
  "id": "1iGZ1g_lH1ND8NFKF4QFeC2esmuUPWFnY",
  "name": "Day 26",
  "kind": "folder"
 },
 {
  "id": "1IEu5618T2OULioxRxdaxpY9JxMUwuxF3",
  "name": "Day 29",
  "kind": "folder"
 },
 {
  "id": "1yuj6OYHRhQ_MlUbf8994j3G9IsR8adPD",
  "name": "Day 31",
  "kind": "folder"
 },
 {
  "id": "1LUOzx6kG0gD-CpCGFwrn3qRLctoCWyYj",
  "name": "Day 34",
  "kind": "folder"
 },
 {
  "id": "1hHFNc21wp49lBMUQ9SEUZJuwqm4ERTFH",
  "name": "Dokumentasi Rapat Pertama",
  "kind": "folder"
 },
 {
  "id": "1zKrdTbm1qBgTk-51hXuCHVgd621SiNCJ",
  "name": "Foto Nongsss",
  "kind": "folder"
 },
 {
  "id": "1zcwdJ2wcBEzRLsaeCVmIFFy5XqWiqh3s",
  "name": "Foto Pak Yupi",
  "kind": "folder"
 },
 {
  "id": "1BjB0ZSI0mR-9V7Hi4nMPMg-bO2ryLL20",
  "name": "Karnaval SD",
  "kind": "folder"
 },
 {
  "id": "1R2Qqhkd-zVsXfv2S-JKQBZPmfoW5HVVf",
  "name": "Last Day",
  "kind": "folder"
 },
 {
  "id": "1NsZFPy_1cOQZTtXRBhDXNUGb9ZkcCe8g",
  "name": "Milkyway",
  "kind": "folder"
 },
 {
  "id": "10mUq_VnKznEnsquzBaW0PHWLb8vrP7JJ",
  "name": "PDD",
  "kind": "folder"
 },
 {
  "id": "13WXM5Jckutxa5x3GPyz5GrHtj-bXMg8D",
  "name": "Posyandu",
  "kind": "folder"
 },
 {
  "id": "1ewvWzWd-kTWqk3Cg16lvbToMToVbOlR8",
  "name": "Secret Massage",
  "kind": "folder"
 },
 {
  "id": "1w1W0Nw1a-xDytzKsRm5g9hhwjdDMoEG4",
  "name": "Tebing Anjay Mabar",
  "kind": "folder"
 },
 {
  "id": "1x71w8tI-MudNAvWw0nj0rVEXp8xlbwdb",
  "name": "Vest",
  "kind": "folder"
 },
 {
  "id": "1eHUiBpT9EkhEIrU9RzKsXFM0Nv55vehd",
  "name": "Website",
  "kind": "folder"
 },
 {
  "id": "12voP-zR405xaUAoA78MtRKrjFcFceoPA",
  "name": "Week 5",
  "kind": "folder"
 }
]
export const subalbums={
 "1GOmWyCX1GA-I4oI5a469U_xdInxdTUkN": [
  {
   "id": "1lkhJYDdCtWPX6n4qvXyP5OBo7lCiPCLa",
   "name": "iPhone",
   "kind": "folder"
  },
  {
   "id": "19ICCMxHhCVY3cxH_cdYe6JqKEug286rU",
   "name": "Kamera",
   "kind": "folder"
  }
 ],
 "1hbyr8lGcPhIJfVdsI1CYBGuK4E_2y4YI": [
  {
   "id": "1SCUMepMln72Xgzh__lVLXu-UdGv01xY4",
   "name": "Kamera",
   "kind": "folder"
  }
 ],
 "1WsHgvsIZ8i-whp_er_y52GuS5_LI9uIV": [
  {
   "id": "1keOKN81XpP0ok5LUaKEcYer3nMnmLGnn",
   "name": "Kamera",
   "kind": "folder"
  }
 ],
 "19r8YUCIulHwupAARfKVICksQcHZmQXrr": [
  {
   "id": "1MrgueUjTdAQInnyOMdSIKsNAp8e-BV49",
   "name": "Kamera",
   "kind": "folder"
  }
 ],
 "1IEu5618T2OULioxRxdaxpY9JxMUwuxF3": [
  {
   "id": "1hWJtgqVOYfOlpPf8NoO-py8kcoD_Dcxd",
   "name": "iPhone",
   "kind": "folder"
  }
 ],
 "1LUOzx6kG0gD-CpCGFwrn3qRLctoCWyYj": [
  {
   "id": "1Glb4iL-JVTkHfF9-fhQc5eaHPRmbxiBA",
   "name": "Perpisahan",
   "kind": "folder"
  }
 ],
 "1hHFNc21wp49lBMUQ9SEUZJuwqm4ERTFH": [
  {
   "id": "1MbDCeCpYwkpuetccbLaGwi1Ngx20q8jl",
   "name": "Day 1",
   "kind": "folder"
  }
 ],
 "1BjB0ZSI0mR-9V7Hi4nMPMg-bO2ryLL20": [
  {
   "id": "1KF5e1zE360tg1tiYzZE2HMkvM16xJ0jS",
   "name": "Kamera",
   "kind": "folder"
  }
 ],
 "1NsZFPy_1cOQZTtXRBhDXNUGb9ZkcCe8g": [
  {
   "id": "12kcAlxr_YEjhO5nJFZDpXBrUT0x0UQmb",
   "name": "Milkyway 2",
   "kind": "folder"
  }
 ],
 "1eHUiBpT9EkhEIrU9RzKsXFM0Nv55vehd": [
  {
   "id": "1jLAo7zDw_EZ6gHn9Oy8LDfkm4wHQyDIj",
   "name": "Foto Bapak Leocel",
   "kind": "folder"
  }
 ]
}

export const cards=['rozy','imelda','andin','aditya','agum','alfi','sofi','fina','tata','nuril','fasya','ariel','icang'].map((id,i)=>({
 ...team.find(t=>t.id===id),nick:['Rozy','Imel','Andin','Adit','Agum','Alfi','Shofiya','Fina','Tata','Nuril','Fasya','Ariel','Rizal'][i],src:'/cards/'+(i+1)+'.webp'
}))


export const journal=[
 ['Pelepasan di Alun-Alun Situbondo dan rapat pertama tim.', 'Penerimaan di Kecamatan Arjasa dan silaturahmi di Dusun Krajan.', 'Kunjungan ke usaha keripik pisang dan talas serta kegiatan posyandu.', 'Mengenal pengolahan porang dan jahe di Dusun Pelle.', 'Kunjungan ke perajin alat tani di Tanah Merah dan usaha keripik di Tunggul Gunung.', 'Berkeliling untuk mengenal wilayah desa.', 'Pendataan desil warga dan kunjungan ke Cottok.'],
 ['Melihat proses pengolahan kopi dan berkunjung ke PTPN.', 'Bertemu ketua RT dan pelaku usaha keripik.', 'Penyuluhan bahaya narkoba di SMP Negeri 3 Arjasa.', 'Bertemu kepala dusun dan mengikuti selawat bersama warga.', 'Kerja bakti memperbaiki jalan di Dusun Kayumas.', 'Menyiapkan wadah pupuk organik cair dan bermain voli.', 'Membuat pupuk dari kulit kopi dan menghubungi SDN 5 Kayumas.'],
 ['Merencanakan kegiatan SDN 4 dan menyiapkan diskusi desa.', 'Diskusi kelompok bersama perangkat desa.', 'Praktik cuci tangan dan pencegahan perundungan di SDN 5.', 'Praktik menyikat gigi dan pencegahan perundungan di SDN 4.', 'Memantau proses pembuatan pupuk organik cair.', 'Koordinasi pengembangan website desa.', 'Menyiapkan undangan untuk pelaku UMKM.'],
 ['Membagi tugas untuk peluncuran website.', 'Sosialisasi website potensi desa dan UMKM.', 'Kegiatan kesehatan di Tanah Merah dan posyandu di Pelle.', 'Verifikasi data warga dan karnaval SDN 5.', 'Penyuluhan SEHATI tentang ASI eksklusif dan hipertensi.', 'Gladi karnaval dan verifikasi data di Tunggul Gunung.', 'Skrining kesehatan siswa dan pembagian undangan demonstrasi pupuk.'],
 ['Pengajian bersama warga di Dusun Krajan.', 'Persiapan demonstrasi pupuk organik cair.', 'Demonstrasi pengolahan kulit kopi bersama petani.', 'Penyusunan laporan akhir tim.', 'Persiapan acara pisah kenang.', 'Malam perpisahan bersama warga Kayumas.', 'Upacara Hari Kemerdekaan Republik Indonesia.']
]

