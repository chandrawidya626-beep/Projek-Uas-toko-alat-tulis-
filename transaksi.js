/* ===== transaksi.js : keranjang, hitung total & kembalian, simpan, kurangi stok ===== */
document.addEventListener('DOMContentLoaded', function () {
  let keranjang = [];   // Array of Object: {id, nama, harga, qty, subtotal}
  const sel = document.getElementById('pilihBarang');
  const inQty = document.getElementById('qty');
  const inBayar = document.getElementById('bayar');

  function total() { let t = 0; keranjang.forEach(k => { t += k.subtotal; }); return t; }

  // Isi dropdown barang (hanya yang stoknya ada)
  function isiPilihan() {
    let html = '<option value="">-- Pilih barang --</option>';
    getData(KEY_P).forEach(p => {
      if (p.stok > 0) html += `<option value="${p.id}">${esc(p.nama)} - ${rupiah(p.harga)} (stok ${p.stok})</option>`;
    });
    sel.innerHTML = html;
  }

  // Tampilkan isi keranjang + total
  function tampilKeranjang() {
    let html = '';
    keranjang.forEach((k, i) => {
      html += `<tr><td>${esc(k.nama)}</td><td>${rupiah(k.harga)}</td><td>${k.qty}</td><td>${rupiah(k.subtotal)}</td>
        <td><button class="btn btn-danger btn-sm" data-i="${i}">✖</button></td></tr>`;
    });
    document.getElementById('tbKeranjang').innerHTML = html || '<tr><td colspan="5" class="empty">Keranjang kosong. Pilih barang lalu klik Tambah.</td></tr>';
    document.getElementById('totalBayar').textContent = rupiah(total());
    hitungKembalian();
  }

  // Hitung kembalian otomatis
  function hitungKembalian() {
    const t = total(), bayar = Number(inBayar.value) || 0;
    const el = document.getElementById('kembalian');
    if (t === 0 || inBayar.value === '') el.textContent = 'Kembalian: Rp0';
    else if (bayar < t) el.textContent = 'Uang kurang ' + rupiah(t - bayar);
    else el.textContent = 'Kembalian: ' + rupiah(bayar - t);
    document.getElementById('errBayar').textContent = '';
  }

  // Tambah ke keranjang (dengan validasi stok)
  document.getElementById('btnTambah').addEventListener('click', function () {
    const qty = Number(inQty.value);
    const err = document.getElementById('errBarang');
    err.textContent = '';
    if (sel.value === '') { err.textContent = 'Pilih barang terlebih dahulu.'; return; }
    if (!Number.isInteger(qty) || qty < 1) { err.textContent = 'Jumlah minimal 1 (angka bulat).'; return; }
    const p = getData(KEY_P).find(x => x.id === sel.value);
    const ada = keranjang.find(k => k.id === p.id);
    const sudah = ada ? ada.qty : 0;
    if (sudah + qty > p.stok) { err.textContent = `Stok tidak mencukupi! Stok ${p.nama} hanya ${p.stok}.`; return; }
    if (ada) { ada.qty += qty; ada.subtotal = ada.qty * ada.harga; }
    else keranjang.push({id: p.id, nama: p.nama, harga: p.harga, qty: qty, subtotal: qty * p.harga});
    sel.value = ''; inQty.value = 1;
    tampilKeranjang();
  });

  // Hapus item dari keranjang
  document.getElementById('tbKeranjang').addEventListener('click', function (e) {
    const btn = e.target.closest('button');
    if (btn) { keranjang.splice(Number(btn.dataset.i), 1); tampilKeranjang(); }
  });
  inBayar.addEventListener('input', hitungKembalian);

  function kosongkan() { keranjang = []; inBayar.value = ''; tampilKeranjang(); }
  document.getElementById('btnKosongkan').addEventListener('click', kosongkan);

  // Simpan transaksi: validasi -> kurangi stok -> simpan ke LocalStorage
  document.getElementById('btnSimpanTrx').addEventListener('click', function () {
    const t = total(), bayar = Number(inBayar.value);
    const errBayar = document.getElementById('errBayar');
    if (keranjang.length === 0) { toast('Keranjang masih kosong!', 'err'); return; }
    if (inBayar.value === '' || isNaN(bayar)) { errBayar.textContent = 'Masukkan jumlah uang pelanggan.'; return; }
    if (bayar < t) { errBayar.textContent = 'Pembayaran kurang dari total belanja.'; return; }

    const produk = getData(KEY_P);
    for (const k of keranjang) {            // cek stok sekali lagi
      const p = produk.find(x => x.id === k.id);
      if (!p || p.stok < k.qty) { toast('Stok ' + k.nama + ' tidak mencukupi!', 'err'); return; }
    }
    keranjang.forEach(k => { produk.find(x => x.id === k.id).stok -= k.qty; });   // kurangi stok
    setData(KEY_P, produk);

    const daftar = getData(KEY_T);
    daftar.push({
      id: 'TRX-' + String(daftar.length + 1).padStart(4, '0'),
      tanggal: today(), waktu: new Date().toTimeString().slice(0, 5),
      items: keranjang, total: t, bayar: bayar, kembali: bayar - t
    });
    setData(KEY_T, daftar);
    toast('Transaksi berhasil disimpan. Kembalian ' + rupiah(bayar - t));
    kosongkan(); isiPilihan(); riwayat();
  });

  // Riwayat 10 transaksi terakhir
  function riwayat() {
    let html = '';
    getData(KEY_T).slice(-10).reverse().forEach(t => {
      const item = t.items.map(i => esc(i.nama) + ' x' + i.qty).join(', ');
      html += `<tr><td>${t.id}</td><td>${t.tanggal} ${t.waktu}</td><td>${item}</td><td class="num">${rupiah(t.total)}</td></tr>`;
    });
    document.getElementById('tbRiwayat').innerHTML = html || '<tr><td colspan="4" class="empty">Belum ada transaksi.</td></tr>';
  }

  isiPilihan(); tampilKeranjang(); riwayat();
});
