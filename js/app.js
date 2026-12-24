{
  const k = KONTAK;
  const EN = document.documentElement.lang === 'en'; // halaman versi Inggris
  const tautan = [
    k.whatsapp && ['WhatsApp +' + k.whatsapp, 'https://wa.me/' + k.whatsapp],
    k.email && [k.email, 'mailto:' + k.email],
    k.linkedin && ['LinkedIn', k.linkedin],
    k.github && ['GitHub', k.github],
    k.instagram && ['Instagram', k.instagram]
  ].filter(Boolean);

  // Daftar kontak, dipakai di beranda dan halaman resume
  const wadah = document.getElementById('daftar-kontak');
  if (wadah) for (const [teks, url] of tautan) {
    const a = document.createElement('a');
    a.href = url; a.textContent = teks;
    if (url.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
    if (wadah.tagName === 'UL') { const li = document.createElement('li'); li.append(a); wadah.append(li); }
    else wadah.append(a);
  }

  // Formulir: pesan dibuka di WhatsApp, atau di aplikasi email bila WhatsApp kosong
  const form = document.getElementById('form-kontak');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const nama = form.nama.value.trim(), balas = form.balas.value.trim(), pesan = form.pesan.value.trim();
    const isi = EN ? `Hello Mr. Ifrah, I am ${nama}.\n\n${pesan}\n\nMy contact: ${balas}`
      : `Halo Pak Ifrah, saya ${nama}.\n\n${pesan}\n\nKontak saya: ${balas}`;
    const status = document.getElementById('status-form');
    const url = k.whatsapp ? `https://wa.me/${k.whatsapp}?text=${encodeURIComponent(isi)}`
      : k.email ? `mailto:${k.email}?subject=${encodeURIComponent((EN ? 'Message from ' : 'Pesan dari ') + nama)}&body=${encodeURIComponent(isi)}` : '';
    if (!url) { status.textContent = EN ? 'Add a WhatsApp number or email in js/config.js to make this form work.' : 'Isi nomor WhatsApp atau email di js/config.js agar formulir berfungsi.'; return; }
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.append(a); a.click(); a.remove();
    status.textContent = EN
      ? (k.whatsapp ? 'WhatsApp opened in a new tab. Press send there.' : 'Your email app opened. Press send there.')
      : (k.whatsapp ? 'WhatsApp dibuka di tab baru. Tekan kirim di sana.' : 'Aplikasi email dibuka. Tekan kirim di sana.');
  });

  // Tandai menu sesuai bagian yang sedang dibaca
  const menu = [...document.querySelectorAll('.samping a[href^="#"]')];
  if (menu.length) {
    const bahasa = document.querySelector('.bahasa a'), alamat = bahasa.getAttribute('href');
    const tandai = () => {
      let aktif = menu[0];
      for (const a of menu) if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * .45) aktif = a;
      if (innerHeight + scrollY >= document.body.scrollHeight - 80) aktif = menu[menu.length - 1];
      for (const a of menu) a === aktif ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
      bahasa.setAttribute('href', alamat + (aktif === menu[0] ? '' : aktif.hash)); // ganti bahasa tanpa kehilangan posisi
    };
    addEventListener('scroll', tandai, { passive: true }); tandai();
  }

  // Orang di balik papan: sembunyi saat digulir ke bawah, mengintip lagi saat berhenti atau digulir ke atas
  const orang = document.getElementById('orang');
  if (orang && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const JEDA = 500; // lama berhenti menggulir sebelum ia mengintip lagi (milidetik)
    const panggung = orang.parentNode;
    let akhir = scrollY, tunggu;
    const intip = () => panggung.classList.remove('sembunyi');
    addEventListener('scroll', () => {
      const beda = scrollY - akhir;
      if (Math.abs(beda) < 4) return;
      akhir = scrollY;
      clearTimeout(tunggu);
      if (beda > 0) { panggung.classList.add('sembunyi'); tunggu = setTimeout(intip, JEDA); }
      else intip();
    }, { passive: true });
    if (document.readyState === 'complete') setTimeout(intip, 300);
    else addEventListener('load', () => setTimeout(intip, 300));

    // Kursor di atas foto: kepala condong ke arahnya dan mata berkedip. Kursor pergi: kembali tenang
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      const ikut = orang.querySelector('.ikut');
      const atur = (x, y) => { ikut.style.setProperty('--gx', x.toFixed(2)); ikut.style.setProperty('--gy', y.toFixed(2)); };
      const lepas = () => { atur(0, 0); panggung.classList.remove('disapa'); };
      panggung.addEventListener('pointermove', e => {
        const r = orang.getBoundingClientRect();
        if (e.clientY > r.bottom) return lepas();
        panggung.classList.add('disapa');
        const batas = n => Math.max(-1, Math.min(1, n));
        atur(batas((e.clientX - r.left) / r.width * 2 - 1), batas((e.clientY - r.top) / r.height * 2 - 1));
      }, { passive: true });
      panggung.addEventListener('pointerleave', lepas);
    } else {
      // HP tidak punya kursor: sentuh foto untuk mendapat satu kali kedipan
      let henti;
      panggung.addEventListener('click', e => {
        if (e.clientY > orang.getBoundingClientRect().bottom) return;
        clearTimeout(henti);
        panggung.classList.remove('disapa'); void panggung.offsetWidth; panggung.classList.add('disapa');
        henti = setTimeout(() => panggung.classList.remove('disapa'), 1500);
      });
    }

    // Hentikan gerakan saat foto tidak terlihat
    new IntersectionObserver(([e]) => panggung.classList.toggle('diam', !e.isIntersecting)).observe(orang);
  }

  // Saat dicetak, semua uraian tugas ikut tampil
  addEventListener('beforeprint', () => document.querySelectorAll('details').forEach(d => d.open = true));
}
