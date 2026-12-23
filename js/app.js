{
  const k = KONTAK;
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
    const isi = `Halo Pak Ifrah, saya ${nama}.\n\n${pesan}\n\nKontak saya: ${balas}`;
    const status = document.getElementById('status-form');
    const url = k.whatsapp ? `https://wa.me/${k.whatsapp}?text=${encodeURIComponent(isi)}`
      : k.email ? `mailto:${k.email}?subject=${encodeURIComponent('Pesan dari ' + nama)}&body=${encodeURIComponent(isi)}` : '';
    if (!url) { status.textContent = 'Isi nomor WhatsApp atau email di js/config.js agar formulir berfungsi.'; return; }
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.append(a); a.click(); a.remove();
    status.textContent = k.whatsapp ? 'WhatsApp dibuka di tab baru. Tekan kirim di sana.' : 'Aplikasi email dibuka. Tekan kirim di sana.';
  });

  // Tandai menu sesuai bagian yang sedang dibaca
  const menu = [...document.querySelectorAll('.samping a[href^="#"]')];
  if (menu.length) {
    const tandai = () => {
      let aktif = menu[0];
      for (const a of menu) if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * .45) aktif = a;
      if (innerHeight + scrollY >= document.body.scrollHeight - 80) aktif = menu[menu.length - 1];
      for (const a of menu) a === aktif ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    };
    addEventListener('scroll', tandai, { passive: true }); tandai();
  }

  // Saat dicetak, semua uraian tugas ikut tampil
  addEventListener('beforeprint', () => document.querySelectorAll('details').forEach(d => d.open = true));
}
