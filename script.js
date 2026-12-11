// ====== UTILITAS ======
const $ = (id) => document.getElementById(id);
const formatDate = (d) => d.toLocaleDateString('id-ID', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});
const formatTime = (d) => d.toLocaleTimeString('id-ID', { hour12: false });
const getKey = (k) => `absensi_${k}`;

// ====== TAMPILKAN TANGGAL ======
$('tanggal').textContent = formatDate(new Date());

// ====== STATE ======
let currentUser = JSON.parse(localStorage.getItem(getKey('user'))) || null;

// ====== LOGIN ======
$('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const nama = $('nama').value.trim();
  const jabatan = $('jabatan').value.trim();
  if (!nama || !jabatan) return;

  currentUser = { nama, jabatan };
  localStorage.setItem(getKey('user'), JSON.stringify(currentUser));
  showDashboard();
});

$('logout-btn').addEventListener('click', () => {
  if (confirm('Yakin ingin keluar?')) {
    currentUser = null;
    localStorage.removeItem(getKey('user'));
    location.reload();
  }
});

// ====== ABSENSI ======
function getRecords() {
  return JSON.parse(localStorage.getItem(getKey('records')) || '[]');
}
function saveRecords(r) {
  localStorage.setItem(getKey('records'), JSON.stringify(r));
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

$('masuk-btn').addEventListener('click', () => {
  const records = getRecords();
  const today = todayKey();
  const existing = records.find(r => r.tanggal === today && r.nama === currentUser.nama);
  if (existing && existing.jamMasuk) {
    alert('Anda sudah absen masuk hari ini!');
    return;
  }
  if (existing) existing.jamMasuk = formatTime(new Date());
  else records.push({
    nama: currentUser.nama,
    jabatan: currentUser.jabatan,
    tanggal: today,
    jamMasuk: formatTime(new Date()),
    jamPulang: null
  });
  saveRecords(records);
  alert('✅ Absen masuk berhasil!');
  render();
});

$('pulang-btn').addEventListener('click', () => {
  const records = getRecords();
  const today = todayKey();
  const rec = records.find(r => r.tanggal === today && r.nama === currentUser.nama);
  if (!rec || !rec.jamMasuk) {
    alert('Anda belum absen masuk hari ini!');
    return;
  }
  if (rec.jamPulang) {
    alert('Anda sudah absen pulang hari ini!');
    return;
  }
  rec.jamPulang = formatTime(new Date());
  saveRecords(records);
  alert('🏠 Absen pulang berhasil!');
  render();
});

$('clear-data').addEventListener('click', () => {
  if (confirm('Hapus SEMUA data absensi? Tindakan ini tidak dapat dibatalkan.')) {
    localStorage.removeItem(getKey('records'));
    render();
  }
});

// ====== EXPORT CSV ======
$('export-csv').addEventListener('click', () => {
  const records = getRecords();
  if (!records.length) return alert('Belum ada data untuk di-export.');
  const header = ['Nama','Jabatan','Tanggal','Jam Masuk','Jam Pulang','Durasi'];
  const rows = records.map(r => [
    r.nama, r.jabatan, r.tanggal, r.jamMasuk || '-', r.jamPulang || '-', hitungDurasi(r)
  ]);
  const csv = [header, ...rows].map(row => row.map(c => `"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `absensi_${todayKey()}.csv`;
  link.click();
});

function hitungDurasi(r) {
  if (!r.jamMasuk || !r.jamPulang) return '-';
  const [h1,m1,s1] = r.jamMasuk.split(':').map(Number);
  const [h2,m2,s2] = r.jamPulang.split(':').map(Number);
  const diff = (h2*3600+m2*60+s2) - (h1*3600+m1*60+s1);
  if (diff < 0) return '-';
  const h = Math.floor(diff/3600), m = Math.floor((diff%3600)/60);
  return `${h}j ${m}m`;
}

// ====== RENDER ======
function showDashboard() {
  $('login-section').classList.add('hidden');
  $('dashboard-section').classList.remove('hidden');
  $('user-nama').textContent = currentUser.nama;
  $('user-jabatan').textContent = currentUser.jabatan;
  render();
}

function render() {
  const records = getRecords().filter(r => r.nama === currentUser.nama)
                              .sort((a,b) => b.tanggal.localeCompare(a.tanggal));
  const tbody = $('riwayat-table').querySelector('tbody');
  tbody.innerHTML = '';

  if (!records.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#888;">Belum ada riwayat absensi.</td></tr>`;
  } else {
    records.forEach(r => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${r.tanggal}</td>
        <td>${r.jamMasuk || '-'}</td>
        <td>${r.jamPulang || '-'}</td>
        <td>${hitungDurasi(r)}</td>
        <td><button class="btn danger" data-tgl="${r.tanggal}" style="padding:5px 10px;font-size:0.85rem;">Hapus</button></td>
      `;
      tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button[data-tgl]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Hapus data absensi tanggal ini?')) {
          const tgl = btn.dataset.tgl;
          saveRecords(getRecords().filter(r => !(r.tanggal === tgl && r.nama === currentUser.nama)));
          render();
        }
      });
    });
  }

  // Status hari ini
  const today = todayKey();
  const rec = records.find(r => r.tanggal === today);
  const statusBox = $('status-hari');
  if (!rec) {
    statusBox.innerHTML = `<p>⏳ Anda belum melakukan absen hari ini.</p>`;
  } else if (!rec.jamPulang) {
    statusBox.innerHTML = `<p>✅ Masuk: <b>${rec.jamMasuk}</b> • Belum absen pulang</p>`;
  } else {
    statusBox.innerHTML = `<p>✅ Masuk: <b>${rec.jamMasuk}</b> • Pulang: <b>${rec.jamPulang}</b> • Durasi: <b>${hitungDurasi(rec)}</b></p>`;
  }
}

// ====== INIT ======
if (currentUser) showDashboard();
