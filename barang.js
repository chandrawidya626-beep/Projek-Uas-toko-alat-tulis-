/* ===== barang.js : CRUD data barang + cari (jQuery) + filter kategori ===== */
document.addEventListener('DOMContentLoaded', function () {
  let produk = getData(KEY_P);
  const form = document.getElementById('formBarang');
  const tbody = document.getElementById('tbodyBarang');
  const filterKat = document.getElementById('filterKategori');

  // Membuat ID otomatis: P011, P012, ...
  function buatId() {
    let max = 0;
    produk.forEach(p => { const n = parseInt(p.id.slice(1)); if (n > max) max = n; });
    return 'P' + String(max + 1).padStart(3, '0');
  }

  // Menampilkan tabel (looping forEach) sesuai filter kategori
  function tampil() {
    const kat = filterKat.value;
    const list = produk.filter(p => kat === 'semua' || p.kategori === kat);
    let html = '';
    list.forEach(p => {
      const badge = p.stok <= STOK_MIN ? 'badge low' : 'badge';
      html += `<tr><td>${p.id}</td><td>${esc(p.nama)}</td><td>${esc(p.kategori)}</td>
        <td>${rupiah(p.harga)}</td><td><span class="${badge}">${p.stok}</span></td>
        <td><div class="actions"><button class="btn btn-edit btn-sm" data-aksi="edit" data-id="${p.id}">✏️ Edit</button>
        <button class="btn btn-danger btn-sm" data-aksi="hapus" data-id="${p.id}">🗑️ Hapus</button></div></td></tr>`;
    });
    tbody.innerHTML = html || '<tr><td colspan="6" class="empty">Belum ada barang. Tambahkan lewat formulir di atas.</td></tr>';
    cari();
  }

  // PENCARIAN MENGGUNAKAN jQuery: sembunyikan baris yang tidak cocok
  function cari() {
    const q = $('#cari').val().toLowerCase();
    $('#tbodyBarang tr').each(function () {
      $(this).toggle($(this).text().toLowerCase().indexOf(q) > -1);
    });
  }
  $('#cari').on('input', cari);
  filterKat.addEventListener('change', tampil);

  // Validasi form
  function setErr(id, pesan) { document.getElementById(id).textContent = pesan; return pesan === ''; }
  function validasi() {
    const nama = form.nama.value.trim(), harga = Number(form.harga.value), stok = form.stok.value;
    let ok = true;
    ok = setErr('errNama', nama.length < 3 ? 'Nama barang minimal 3 karakter.' : '') && ok;
    ok = setErr('errKategori', form.kategori.value === '' ? 'Pilih kategori.' : '') && ok;
    ok = setErr('errHarga', (!form.harga.value || harga <= 0) ? 'Harga harus lebih dari 0.' : '') && ok;
    ok = setErr('errStok', (stok === '' || Number(stok) < 0 || !Number.isInteger(Number(stok))) ? 'Stok harus angka bulat 0 atau lebih.' : '') && ok;
    return ok;
  }

  function resetForm() {
    form.reset(); form.idBarang.value = '';
    document.getElementById('judulForm').textContent = 'Tambah Barang Baru';
    document.getElementById('btnSimpan').textContent = '💾 Simpan';
    ['errNama','errKategori','errHarga','errStok'].forEach(id => setErr(id, ''));
  }

  // Simpan (tambah / edit)
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validasi()) return;
    const data = {nama: form.nama.value.trim(), kategori: form.kategori.value, harga: Number(form.harga.value), stok: Number(form.stok.value)};
    const id = form.idBarang.value;
    if (id) {   // mode edit
      const p = produk.find(x => x.id === id);
      Object.assign(p, data);
      toast('Barang berhasil diperbarui.');
    } else {    // mode tambah
      data.id = buatId();
      produk.push(data);
      toast('Barang berhasil ditambahkan.');
    }
    setData(KEY_P, produk);
    resetForm(); tampil();
  });
  document.getElementById('btnBatal').addEventListener('click', resetForm);

  // Tombol Edit / Hapus (event delegation)
  tbody.addEventListener('click', function (e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.aksi === 'edit') {
      const p = produk.find(x => x.id === id);
      form.idBarang.value = p.id; form.nama.value = p.nama; form.kategori.value = p.kategori;
      form.harga.value = p.harga; form.stok.value = p.stok;
      document.getElementById('judulForm').textContent = 'Edit Barang ' + p.id;
      document.getElementById('btnSimpan').textContent = '💾 Simpan Perubahan';
      form.nama.focus(); window.scrollTo({top: 0, behavior: 'smooth'});
    } else if (btn.dataset.aksi === 'hapus') {
      if (confirm('Yakin ingin menghapus barang ini?')) {
        produk = produk.filter(x => x.id !== id);
        setData(KEY_P, produk); tampil(); toast('Barang dihapus.', 'err');
      }
    }
  });

  tampil();
});
