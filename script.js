/* ==========================================================================
   Teriak (ترياق) - Interactive Home Page Logic
   ========================================================================== */

const PHARMACIES = [
  {
    id: 'hayat',
    name: 'صيدلية الحياة',
    distance: '1.2 كم',
    status: 'available',
    statusLabel: 'متوفر',
    address: 'شارع التحرير، الدقي، الجيزة',
    phone: '+20 100 234 5678',
    hours: 'مفتوح 24 ساعة',
    pinPos: { top: '48%', left: '54%' },
    medicines: ['باراسيتامول', 'فيتامين د', 'مضاد حيوي', 'أدوية الضغط', 'أدوية السكر']
  },
  {
    id: 'noor',
    name: 'صيدلية نور',
    distance: '2.4 كم',
    status: 'available',
    statusLabel: 'متوفر',
    address: 'شارع جامعة الدول العربية، المهندسين',
    phone: '+20 101 876 5432',
    hours: '8:00 ص - 12:00 ص',
    pinPos: { top: '44%', left: '19%' },
    medicines: ['باراسيتامول', 'فيتامين د', 'أدوية الضغط']
  },
  {
    id: 'rahma',
    name: 'صيدلية الرحمة',
    distance: '3.1 كم',
    status: 'partial',
    statusLabel: 'صرف جزئي',
    address: 'شارع الهرم الرئيسي، الجيزة',
    phone: '+20 112 345 6789',
    hours: '9:00 ص - 11:00 م',
    pinPos: { top: '65%', left: '36%' },
    medicines: ['باراسيتامول', 'مضاد حيوي', 'أدوية السكر']
  },
  {
    id: 'shifa',
    name: 'صيدلية الشفاء',
    distance: '4.8 كم',
    status: 'unavailable',
    statusLabel: 'غير متوفر',
    address: 'كورنيش النيل، المعادي، القاهرة',
    phone: '+20 122 987 6543',
    hours: '9:00 ص - 10:00 م',
    pinPos: { top: '81%', left: '78%' },
    medicines: ['فيتامين د']
  }
];

const MEDICINES_CATALOG = [
  { name: 'باراسيتامول 500 مجم', category: 'مسكن وخافض حرارة', availableCount: 12 },
  { name: 'فيتامين د3 (10000 وحدة)', category: 'فيتامينات ومكملات', availableCount: 9 },
  { name: 'مضاد حيوي واسع المجال', category: 'مضادات حيوية', availableCount: 7 },
  { name: 'أدوية الضغط (كونكور 5 مجم)', category: 'أمراض مزمنة', availableCount: 14 },
  { name: 'أدوية السكر (جلوكوفاج 1000)', category: 'أمراض مزمنة', availableCount: 11 },
  { name: 'أوجمنتين 1 جم', category: 'مضادات حيوية', availableCount: 6 },
  { name: 'أوميبرازول 20 مجم', category: 'الجهاز الهضمي', availableCount: 15 }
];

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('medicineSearchInput');
  const searchDropdown = document.getElementById('searchResultsDropdown');
  const medChips = document.querySelectorAll('.med-chip');
  const pharmacyCards = document.querySelectorAll('.pharmacy-card');
  const mapPins = document.querySelectorAll('.map-pin');
  const mapPopover = document.getElementById('mapPopover');
  const popoverName = document.getElementById('popoverName');
  const popoverDist = document.getElementById('popoverDist');
  const popoverStatus = document.getElementById('popoverStatus');
  const mapCanvas = document.getElementById('mapCanvas');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const locateBtn = document.getElementById('locateBtn');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navbar = document.getElementById('navbar');
  const toastEl = document.getElementById('toast');

  let currentZoom = 1;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3000);
  }

  /* --------------------------------------------------------------------------
     1. Pharmacy Selection & Interactive Map Popover
     -------------------------------------------------------------------------- */
  function selectPharmacy(pharmacyId) {
    const pharmacy = PHARMACIES.find((p) => p.id === pharmacyId);
    if (!pharmacy) return;

    pharmacyCards.forEach((card) => {
      card.classList.toggle('active', card.dataset.id === pharmacyId);
    });

    mapPins.forEach((pin) => {
      pin.classList.toggle('active', pin.dataset.id === pharmacyId);
    });

    popoverName.textContent = pharmacy.name;
    popoverDist.textContent = pharmacy.distance;
    popoverStatus.textContent = pharmacy.statusLabel;
    popoverStatus.className = `status-badge ${pharmacy.status}`;

    mapPopover.style.top = pharmacy.pinPos.top;
    mapPopover.style.left = pharmacy.pinPos.left;
  }

  pharmacyCards.forEach((card) => {
    card.addEventListener('click', () => {
      selectPharmacy(card.dataset.id);
    });
  });

  mapPins.forEach((pin) => {
    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = pin.dataset.id;
      if (id) {
        selectPharmacy(id);
      } else {
        showToast('صيدلية شريكة ضمن شبكة ترياق القريبة منك');
      }
    });
  });

  /* --------------------------------------------------------------------------
     2. Map Zoom & Locate Controls
     -------------------------------------------------------------------------- */
  zoomInBtn.addEventListener('click', () => {
    currentZoom = Math.min(1.45, +(currentZoom + 0.15).toFixed(2));
    mapCanvas.style.transform = `scale(${currentZoom})`;
  });

  zoomOutBtn.addEventListener('click', () => {
    currentZoom = Math.max(0.95, +(currentZoom - 0.15).toFixed(2));
    mapCanvas.style.transform = `scale(${currentZoom})`;
  });

  locateBtn.addEventListener('click', () => {
    currentZoom = 1;
    mapCanvas.style.transform = 'scale(1)';
    selectPharmacy('hayat');
    showToast('تم تحديد موقعك وعرض أقرب صيدلية متوفرة (صيدلية الحياة)');
  });

  /* --------------------------------------------------------------------------
     3. Medicine Search & Popular Chips
     -------------------------------------------------------------------------- */
  function renderSearchDropdown(query) {
    const clean = query.trim();
    if (!clean) {
      searchDropdown.classList.remove('visible');
      searchDropdown.innerHTML = '';
      return;
    }

    const matches = MEDICINES_CATALOG.filter(
      (item) => item.name.includes(clean) || item.category.includes(clean)
    );

    if (matches.length === 0) {
      searchDropdown.innerHTML = `
        <div class="search-result-item" data-missing="true">
          <div>
            <div class="search-result-name">لم يتم العثور على "${clean}" مباشرة</div>
            <div class="search-result-meta">اضغط لإرسال طلب بحث عن الدواء الناقص</div>
          </div>
          <span class="status-badge partial">طلب بحث</span>
        </div>`;
    } else {
      searchDropdown.innerHTML = matches
        .map(
          (m) => `
          <div class="search-result-item" data-med="${m.name}">
            <div>
              <div class="search-result-name">${m.name}</div>
              <div class="search-result-meta">${m.category}</div>
            </div>
            <span class="status-badge available">متوفر في ${m.availableCount} صيدلية</span>
          </div>`
        )
        .join('');
    }

    searchDropdown.classList.add('visible');

    searchDropdown.querySelectorAll('.search-result-item').forEach((item) => {
      item.addEventListener('click', () => {
        if (item.dataset.missing) {
          openModal('missingMedModal');
          document.getElementById('missingMedName').value = clean;
        } else {
          searchInput.value = item.dataset.med;
          searchDropdown.classList.remove('visible');
          document.getElementById('nearby').scrollIntoView({ behavior: 'smooth' });
          selectPharmacy('hayat');
          showToast(`تم عرض الصيدليات التي يتوفر بها: ${item.dataset.med}`);
        }
      });
    });
  }

  searchInput.addEventListener('input', (e) => {
    renderSearchDropdown(e.target.value);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrapper')) {
      searchDropdown.classList.remove('visible');
    }
  });

  medChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      medChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const medName = chip.textContent.trim();
      searchInput.value = medName;
      renderSearchDropdown(medName);
    });
  });

  /* --------------------------------------------------------------------------
     4. Modals & Mobile Menu
     -------------------------------------------------------------------------- */
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('open');
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.remove('open'));
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(btn.dataset.openModal);
    });
  });

  document.querySelectorAll('.modal-close, .modal-backdrop').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target === el || el.classList.contains('modal-close')) {
        closeAllModals();
      }
    });
  });

  const missingMedForm = document.getElementById('missingMedForm');
  if (missingMedForm) {
    missingMedForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('missingMedName').value.trim();
      closeAllModals();
      missingMedForm.reset();
      showToast(`تم تسجيل طلب البحث عن "${name || 'الدواء'}" وسنتواصل معك فوراً`);
    });
  }

  const advSearchForm = document.getElementById('advSearchForm');
  if (advSearchForm) {
    advSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      closeAllModals();
      document.getElementById('nearby').scrollIntoView({ behavior: 'smooth' });
      showToast('تم تطبيق فلاتر البحث المتقدم على الصيدليات القريبة');
    });
  }

  const authForm = document.getElementById('authForm');
  if (authForm) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      closeAllModals();
      authForm.reset();
      showToast('مرحباً بك في ترياق! تم تسجيل الدخول بنجاح');
    });
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      navbar.classList.toggle('menu-open');
    });
  }

  // Initialize default active pharmacy
  selectPharmacy('hayat');
});
