/* ==========================================================================
   1. GLOBAL STATE & CONFIGURATION
   ========================================================================== */
let activeView = 'calc-view';       // Halaman aktif: 'calc-view' | 'history-view' | 'favorite-view'
let activeCalcMode = 'financial';   // Mode kalkulator: 'financial' | 'zakat' | 'fitrah'
let activeHistTab = 'financial';    // Tab Riwayat: 'financial' | 'zakat'
let activeFavTab = 'financial';     // Tab Favorit: 'financial' | 'zakat'

document.addEventListener('DOMContentLoaded', () => {
    initThemeSystem();
    initPwaStatusDetector();
    setupInputListeners();
    renderAllLists();
});

/* ==========================================================================
   2. HUMAN-COMPUTER INTERACTION: FORMAT RUPIAH OTOMATIS
   ========================================================================== */
function formatRupiahInput(inputElement) {
    let value = inputElement.value.replace(/[^0-9]/g, ''); // Hapus semua karakter non-angka
    if (value === "") {
        inputElement.value = "";
        cekDanResetHasilOtomatis();
        return;
    }
    // Tambahkan titik setiap 3 digit angka
    inputElement.value = new Intl.NumberFormat('id-ID').format(parseInt(value));
}

// Mengonversi string berformat titik (contoh: "3.500.000") menjadi angka murni (3500000)
function dapatkanAngkaMurni(stringNominal) {
    if (!stringNominal) return 0;
    return parseFloat(stringNominal.replace(/\./g, ''));
}

// Reset hasil jika semua input dikosongkan oleh user (sesuai request)
function cekDanResetHasilOtomatis() {
    const finAmt = document.getElementById('fin-amount').value;
    const zakHar = document.getElementById('zak-harta').value;
    const fitBer = document.getElementById('fit-beras').value;
    const fitJiw = document.getElementById('fit-jiwa').value;

    if (activeCalcMode === 'financial' && finAmt === "") {
        document.getElementById('result-box').classList.add('hidden');
    } else if (activeCalcMode === 'zakat' && zakHar === "") {
        document.getElementById('result-box').classList.add('hidden');
    } else if (activeCalcMode === 'fitrah' && fitBer === "" && fitJiw === "") {
        document.getElementById('result-box').classList.add('hidden');
    }
}

function setupInputListeners() {
    // Listener tambahan untuk mendeteksi pembersihan input angka jiwa
    document.getElementById('fit-jiwa').addEventListener('input', cekDanResetHasilOtomatis);
}

/* ==========================================================================
   3. SPA NAVIGATION SYSTEM (Pindah Halaman Terpisah)
   ========================================================================== */
function navigateTo(viewId) {
    activeView = viewId;
    
    // Sembunyikan semua halaman
    document.querySelectorAll('.view-section').forEach(view => {
        view.classList.add('hidden');
    });
    
    // Tampilkan halaman target
    document.getElementById(viewId).classList.remove('hidden');

    // Bereskan status aktif tombol navigasi atas
    document.getElementById('nav-history').classList.remove('active-nav');
    document.getElementById('nav-favorite').classList.remove('active-nav');
    
    if (viewId === 'history-view') {
        document.getElementById('nav-history').classList.add('active-nav');
        renderHistoryList(activeHistTab);
    } else if (viewId === 'favorite-view') {
        document.getElementById('nav-favorite').classList.add('active-nav');
        renderFavoriteList(activeFavTab);
    }
}

function switchMode(mode) {
    activeCalcMode = mode;
    
    // Update active tab buttons
    document.getElementById('tab-financial').classList.remove('active');
    document.getElementById('tab-zakat').classList.remove('active');
    document.getElementById('tab-fitrah').classList.remove('active');
    document.getElementById(`tab-${mode}`).classList.add('active');

    // Update form visibility
    document.getElementById('form-financial').classList.add('hidden');
    document.getElementById('form-zakat').classList.add('hidden');
    document.getElementById('form-fitrah').classList.add('hidden');
    document.getElementById(`form-${mode}`).classList.remove('hidden');
    
    // Catatan: Sesuai request, result-box TIDAK DIHAPUS/DISEMBUNYIKAN di sini 
    // agar data perhitungan terakhir tetap melekat di layar saat beralih mode.
}

function switchHistoryTab(tabMode) {
    activeHistTab = tabMode;
    document.getElementById('hist-tab-financial').classList.remove('active');
    document.getElementById('hist-tab-zakat').classList.remove('active');
    document.getElementById(`hist-tab-${tabMode}`).classList.add('active');

    document.getElementById('history-list-financial').classList.add('hidden');
    document.getElementById('history-list-zakat').classList.add('hidden');
    document.getElementById(`history-list-${tabMode}`).classList.remove('hidden');
    
    renderHistoryList(tabMode);
}

function switchFavoriteTab(tabMode) {
    activeFavTab = tabMode;
    document.getElementById('fav-tab-financial').classList.remove('active');
    document.getElementById('fav-tab-zakat').classList.remove('active');
    document.getElementById(`fav-tab-${tabMode}`).classList.add('active');

    document.getElementById('favorite-list-financial').classList.add('hidden');
    document.getElementById('favorite-list-zakat').classList.add('hidden');
    document.getElementById(`favorite-list-${tabMode}`).classList.remove('hidden');
    
    renderFavoriteList(tabMode);
}

/* ==========================================================================
   4. CORE CALCULATION & LOCALSTORAGE LOGIC (Bahan Whitebox Testing)
   ========================================================================== */

function hitungFinansial() {
    const rawAmount = document.getElementById('fin-amount').value;
    const discountInput = document.getElementById('fin-discount').value || 0;
    const taxInput = document.getElementById('fin-tax').value || 0;

    if (rawAmount === "" || dapatkanAngkaMurni(rawAmount) <= 0) {
        alert("Mohon masukkan harga asal yang valid!");
        return;
    }

    const hargaAsal = dapatkanAngkaMurni(rawAmount);
    const diskon = parseFloat(discountInput);
    const pajak = parseFloat(taxInput);

    const nilaiDiskon = hargaAsal * (diskon / 100);
    const hargaSetelahDiskon = hargaAsal - nilaiDiskon;
    const nilaiPajak = hargaSetelahDiskon * (pajak / 100);
    const totalAkhir = hargaSetelahDiskon + nilaiPajak;

    const htmlHasil = `
        <div class="result-row"><span>Harga Asal:</span> <span>Rp ${hargaAsal.toLocaleString('id-ID')}</span></div>
        <div class="result-row"><span>Potongan Diskon (${diskon}%):</span> <span>- Rp ${nilaiDiskon.toLocaleString('id-ID')}</span></div>
        <div class="result-row"><span>Pertambahan Pajak (${pajak}%):</span> <span>+ Rp ${nilaiPajak.toLocaleString('id-ID')}</span></div>
        <div class="result-row result-total"><span>Total Bayar:</span> <span>Rp ${totalAkhir.toLocaleString('id-ID')}</span></div>
    `;

    tampilkanKeKotakHasil(htmlHasil, 'style-financial');
    
    const teksHist = `Hitung Belanja: Rp ${hargaAsal.toLocaleString('id-ID')} (Diskon ${diskon}%)`;
    saveToLocalStorage('financial', teksHist, htmlHasil);
}

function hitungZakat() {
    const rawHarta = document.getElementById('zak-harta').value;
    const rawEmas = document.getElementById('zak-emas').value;

    if (rawHarta === "" || dapatkanAngkaMurni(rawHarta) <= 0 || rawEmas === "" || dapatkanAngkaMurni(rawEmas) <= 0) {
        alert("Mohon masukkan nominal harta dan harga emas murni!");
        return;
    }

    const totalHarta = dapatkanAngkaMurni(rawHarta);
    const hargaEmas = dapatkanAngkaMurni(rawEmas);
    const batasNisab = 85 * hargaEmas;
    
    let htmlHasil = `<div class="result-row"><span>Batas Nisab (85g Emas):</span> <span>Rp ${batasNisab.toLocaleString('id-ID')}</span></div>`;
    
    if (totalHarta >= batasNisab) {
        const nominalZakat = totalHarta * 0.025;
        htmlHasil += `
            <div class="result-row"><span>Status Kelayakan:</span> <span style="color:#38a169; font-weight:600;">Wajib Zakat</span></div>
            <div class="result-row result-total"><span>Zakat Maal (2.5%):</span> <span>Rp ${nominalZakat.toLocaleString('id-ID')}</span></div>
        `;
    } else {
        htmlHasil += `
            <div class="result-row"><span>Status Kelayakan:</span> <span style="color:#e53e3e; font-weight:600;">Belum Wajib Zakat</span></div>
            <div class="result-row text-muted" style="font-size:0.8rem; margin-top:4px;">*Simpanan belum mencapai kuota minimum nisab harta.</div>
        `;
    }

    tampilkanKeKotakHasil(htmlHasil, 'style-zakat');
    
    const teksHist = `Zakat Maal: Total Harta Rp ${totalHarta.toLocaleString('id-ID')}`;
    saveToLocalStorage('zakat', teksHist, htmlHasil);
}

// --- FITUR BARU: HITUNG ZAKAT FITRAH ---
function hitungZakatFitrah() {
    const jiwaInput = document.getElementById('fit-jiwa').value;
    const rawBeras = document.getElementById('fit-beras').value;

    if (jiwaInput === "" || parseInt(jiwaInput) <= 0 || rawBeras === "" || dapatkanAngkaMurni(rawBeras) <= 0) {
        alert("Mohon masukkan jumlah jiwa dan harga bahan pokok dengan benar!");
        return;
    }

    const jumlahJiwa = parseInt(jiwaInput);
    const hargaBeras = dapatkanAngkaMurni(rawBeras);
    
    // Aturan Hukum Islam: 2.5 Kilogram Beras per Jiwa
    const totalBerasWajib = jumlahJiwa * 2.5;
    const totalUangWajib = totalBerasWajib * hargaBeras;

    const htmlHasil = `
        <div class="result-row"><span>Jumlah Anggota:</span> <span>${jumlahJiwa} Jiwa</span></div>
        <div class="result-row"><span>Beras yang Dikeluarkan:</span> <span>${totalBerasWajib.toFixed(1)} Kg</span></div>
        <div class="result-row"><span>Harga Beras Standar:</span> <span>Rp ${hargaBeras.toLocaleString('id-ID')}/Kg</span></div>
        <div class="result-row result-total"><span>Total Equivalen Uang:</span> <span>Rp ${totalUangWajib.toLocaleString('id-ID')}</span></div>
    `;

    tampilkanKeKotakHasil(htmlHasil, 'style-zakat');
    
    const teksHist = `Zakat Fitrah: ${jumlahJiwa} Jiwa (${totalBerasWajib.toFixed(1)} Kg Beras)`;
    // Zakat Fitrah dilemparkan ke kategori kelompok data 'zakat' di localstorage agar menyatu secara ringkas
    saveToLocalStorage('zakat', teksHist, htmlHasil);
}

function tampilkanKeKotakHasil(contentHtml, borderStyleClass) {
    const resultBox = document.getElementById('result-box');
    const resultContent = document.getElementById('result-content');
    
    resultBox.className = `result-card ${borderStyleClass}`;
    resultContent.innerHTML = contentHtml;
    resultBox.classList.remove('hidden');
}

/* ==========================================================================
   5. HISTORY & FAVORITE DATA MANAGEMENT WITH ACCORDION SYSTEM
   ========================================================================== */
function saveToLocalStorage(category, titleText, fullResultHtml) {
    const key = `fz_pro_hist_${category}`;
    let currentData = JSON.parse(localStorage.getItem(key)) || [];

    const itemBaru = {
        id: Date.now(),
        title: titleText,
        details: fullResultHtml,
        date: new Date().toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' }),
        isFavorite: false
    };

    currentData.unshift(itemBaru);
    localStorage.setItem(key, JSON.stringify(currentData));
    renderAllLists();
}

function renderHistoryList(category) {
    const listElement = document.getElementById(`history-list-${category}`);
    const data = JSON.parse(localStorage.getItem(`fz_pro_hist_${category}`)) || [];
    
    listElement.innerHTML = '';
    if(data.length === 0) {
        listElement.innerHTML = `<div class="empty-history">Tidak ada riwayat aktivitas.</div>`;
        return;
    }

    data.forEach(item => {
        const wrapper = document.createElement('div');
        wrapper.className = `history-item-container ${item.isFavorite ? 'favorit-active' : ''}`;
        wrapper.id = `hist-item-${item.id}`;
        
        wrapper.innerHTML = `
            <div class="history-header-clickable" onclick="toggleAccordion('${wrapper.id}')">
                <div class="hist-content">
                    <p class="hist-text">${item.title}</p>
                    <span class="hist-meta"><i class="fa-regular fa-clock"></i> ${item.date}</span>
                </div>
                <div class="hist-actions" onclick="event.stopPropagation();">
                    <button class="btn-action btn-fav ${item.isFavorite ? 'active' : ''}" onclick="toggleFavoriteStatus('${category}', ${item.id})">
                        <i class="fa-${item.isFavorite ? 'solid' : 'regular'} fa-star"></i>
                    </button>
                    <button class="btn-action btn-del" onclick="deleteHistoryItem('${category}', ${item.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="history-body-dropdown">
                <div class="dropdown-inner-padding">
                    <strong style="font-size:0.8rem; display:block; margin-bottom:6px; color:var(--text-muted);">RINCIAN KALKULASI:</strong>
                    ${item.details}
                </div>
            </div>
        `;
        listElement.appendChild(wrapper);
    });
}

function renderFavoriteList(category) {
    const listElement = document.getElementById(`favorite-list-${category}`);
    const data = JSON.parse(localStorage.getItem(`fz_pro_hist_${category}`)) || [];
    const favoriteItems = data.filter(item => item.isFavorite === true);

    listElement.innerHTML = '';
    if(favoriteItems.length === 0) {
        listElement.innerHTML = `<div class="empty-history">Belum ada item favorit di kategori ini.</div>`;
        return;
    }

    favoriteItems.forEach(item => {
        const wrapper = document.createElement('div');
        wrapper.className = "history-item-container favorit-active";
        wrapper.id = `fav-item-${item.id}`;
        
        wrapper.innerHTML = `
            <div class="history-header-clickable" onclick="toggleAccordion('${wrapper.id}')">
                <div class="hist-content">
                    <p class="hist-text">${item.title}</p>
                    <span class="hist-meta"><i class="fa-solid fa-star" style="color:var(--accent-favorit);"></i> Terpilih Favorit</span>
                </div>
                <div class="hist-actions" onclick="event.stopPropagation();">
                    <button class="btn-action btn-fav active" onclick="toggleFavoriteStatus('${category}', ${item.id})">
                        <i class="fa-solid fa-star"></i>
                    </button>
                </div>
            </div>
            <div class="history-body-dropdown">
                <div class="dropdown-inner-padding">
                    ${item.details}
                </div>
            </div>
        `;
        listElement.appendChild(wrapper);
    });
}

// Fungsi Pemicu Animasi Kotak Bergulir Dropdown (Accordion)
function toggleAccordion(elementId) {
    const element = document.getElementById(elementId);
    const isExpanded = element.classList.contains('expanded');
    
    // Tutup dahulu semua accordion yang sedang terbuka di halaman agar rapi
    document.querySelectorAll('.history-item-container').forEach(item => {
        item.classList.remove('expanded');
    });

    // Jika sebelumnya tidak terbuka, buka sekarang
    if (!isExpanded) {
        element.classList.add('expanded');
    }
}

function deleteHistoryItem(category, id) {
    const key = `fz_pro_hist_${category}`;
    let data = JSON.parse(localStorage.getItem(key)) || [];
    data = data.filter(item => item.id !== id);
    localStorage.setItem(key, JSON.stringify(data));
    renderAllLists();
}

function toggleFavoriteStatus(category, id) {
    const key = `fz_pro_hist_${category}`;
    let data = JSON.parse(localStorage.getItem(key)) || [];
    
    for (let i = 0; i < data.length; i++) {
        if (data[i].id === id) {
            data[i].isFavorite = !data[i].isFavorite;
            break;
        }
    }
    localStorage.setItem(key, JSON.stringify(data));
    renderAllLists();
}

function renderAllLists() {
    renderHistoryList('financial');
    renderHistoryList('zakat');
    renderFavoriteList('financial');
    renderFavoriteList('zakat');
}

/* ==========================================================================
   6. THEME CONFIGURATION (Dark / Light Mode)
   ========================================================================== */
function initThemeSystem() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'light-mode';
    document.body.className = savedTheme;
    updateThemeIcon(savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        if (document.body.classList.contains('light-mode')) {
            document.body.className = 'dark-mode';
            localStorage.setItem('theme', 'dark-mode');
            updateThemeIcon('dark-mode');
        } else {
            document.body.className = 'light-mode';
            localStorage.setItem('theme', 'light-mode');
            updateThemeIcon('light-mode');
        }
    });
}

function updateThemeIcon(theme) {
    const icon = document.querySelector('#theme-toggle i');
    if (theme === 'dark-mode') {
        icon.className = 'fa-solid fa-sun';
    } else {
        icon.className = 'fa-solid fa-moon';
    }
}

/* ==========================================================================
   7. PWA DETECTOR & INSTALL MECHANISM
   ========================================================================== */
function initPwaStatusDetector() {
    const statusLabel = document.getElementById('online-status');
    const updateStatus = () => {
        if (navigator.onLine) {
            statusLabel.textContent = "Online";
            statusLabel.className = "status-online";
        } else {
            statusLabel.textContent = "Offline (PWA Cache Mode Active)";
            statusLabel.className = "status-offline";
        }
    };
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
    updateStatus();
}

// Registrasi Service Worker PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('PWA Service Worker Terpasang Aman pada Scope: ', reg.scope))
            .catch(err => console.error('PWA Service Worker gagal beroperasi: ', err));
    });
}

// Tombol Instalasi Kustom di HP
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const installBtn = document.getElementById('pwa-install-btn');
    if (installBtn) {
        installBtn.classList.remove('hidden');
        installBtn.addEventListener('click', () => {
            installBtn.classList.add('hidden');
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('User menginstal aplikasi FinZakat Pro ke Home Screen');
                }
                deferredPrompt = null;
            });
        });
    }
});