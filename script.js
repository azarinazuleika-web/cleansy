const packages = [
  {
    id: 1,
    vehicle: "Mobil",
    name: "Car Basic Wash",
    price: 45000,
    description: "Cuci bagian eksterior, bilas, dan pengeringan kendaraan.",
    emoji: "🚗",
    duration: "30 menit",
  },
  {
    id: 2,
    vehicle: "Mobil",
    name: "Car Premium Wash",
    price: 75000,
    description: "Cuci eksterior, vakum interior, dan pembersihan dashboard.",
    emoji: "✨",
    duration: "50 menit",
  },
  {
    id: 3,
    vehicle: "Mobil",
    name: "Car Complete Care",
    price: 120000,
    description:
      "Paket lengkap dengan pembersihan detail interior dan eksterior.",
    emoji: "💎",
    duration: "75 menit",
  },
  {
    id: 4,
    vehicle: "Motor",
    name: "Bike Basic Wash",
    price: 15000,
    description: "Pembersihan bodi motor, roda, dan pengeringan.",
    emoji: "🏍️",
    duration: "20 menit",
  },
  {
    id: 5,
    vehicle: "Motor",
    name: "Bike Premium Wash",
    price: 25000,
    description: "Cuci menyeluruh, pembersihan sela, dan finishing kilap.",
    emoji: "🫧",
    duration: "35 menit",
  },
  {
    id: 6,
    vehicle: "Motor",
    name: "Bike Complete Care",
    price: 40000,
    description: "Pembersihan menyeluruh dengan perawatan ekstra.",
    emoji: "⭐",
    duration: "45 menit",
  },
];

const rupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
const getBookings = () =>
  JSON.parse(localStorage.getItem("cleansyBookings") || "[]");
const saveBookings = (data) =>
  localStorage.setItem("cleansyBookings", JSON.stringify(data));

// Menu navigasi mobile: DOM dan EventListener.
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  if (toggle && nav)
    toggle.addEventListener("click", () => nav.classList.toggle("open"));
  renderPackages();
  setupBookingForm();
  renderHistory();
  setupHistoryActions();
});

// Selection dan looping untuk menampilkan paket berdasarkan kategori.
function renderPackages(filter = "all") {
  const grid = document.getElementById("package-grid");
  if (!grid) return;
  const filtered = packages.filter(
    (item) => filter === "all" || item.vehicle === filter,
  );
  grid.innerHTML = filtered
    .map(
      (item) => `
    <article class="package-card">
      <div class="package-emoji">${item.emoji}</div>
      <span class="card-kicker">${item.vehicle.toUpperCase()} • ${item.duration.toUpperCase()}</span>
      <h3>${item.name}</h3><p>${item.description}</p>
      <div class="package-price">${rupiah(item.price)} <small>/ layanan</small></div>
      <button class="btn" type="button" onclick="choosePackage(${item.id})">Pilih Paket <span>→</span></button>
    </article>`,
    )
    .join("");
  const count = document.getElementById("service-count");
  if (count) count.textContent = `${filtered.length} paket tersedia`;
}

// Event filter menggunakan jQuery pada halaman layanan.
if (window.jQuery) {
  $(document).on("click", ".filter-btn", function () {
    $(".filter-btn").removeClass("active");
    $(this).addClass("active");
    renderPackages($(this).data("filter"));
  });
}

function choosePackage(id) {
  const selected = packages.find((item) => item.id === id);
  sessionStorage.setItem("cleansySelectedPackage", JSON.stringify(selected));
  window.location.href = "booking.html";
}

function setupBookingForm() {
  const form = document.getElementById("booking-form");
  if (!form) return;
  const vehicle = document.getElementById("vehicle-type");
  const packageSelect = document.getElementById("package-select");
  const dateInput = document.getElementById("booking-date");
  dateInput.min = new Date().toISOString().split("T")[0];

  vehicle.addEventListener("change", () => {
    const options = packages.filter((item) => item.vehicle === vehicle.value);
    packageSelect.innerHTML =
      '<option value="">Pilih paket layanan</option>' +
      options
        .map(
          (item) =>
            `<option value="${item.id}">${item.name} — ${rupiah(item.price)}</option>`,
        )
        .join("");
    updateSummary();
  });
  packageSelect.addEventListener("change", updateSummary);

  const preselected = JSON.parse(
    sessionStorage.getItem("cleansySelectedPackage") || "null",
  );
  if (preselected) {
    vehicle.value = preselected.vehicle;
    vehicle.dispatchEvent(new Event("change"));
    packageSelect.value = String(preselected.id);
    updateSummary();
    sessionStorage.removeItem("cleansySelectedPackage");
  }

  function updateSummary() {
    const item = packages.find((p) => p.id === Number(packageSelect.value));
    document.getElementById("summary-vehicle").textContent =
      vehicle.value || "—";
    document.getElementById("summary-package").textContent = item
      ? item.name
      : "—";
    document.getElementById("summary-price").textContent = item
      ? rupiah(item.price)
      : "Rp0";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const plate = document.getElementById("plate-number").value.trim();
    const item = packages.find((p) => p.id === Number(packageSelect.value));
    const date = dateInput.value;
    const time = document.getElementById("booking-time").value;
    const error = document.getElementById("form-error");
    if (
      !name ||
      !phone ||
      !vehicle.value ||
      !plate ||
      !item ||
      !date ||
      !time
    ) {
      error.textContent =
        "Mohon lengkapi semua kolom wajib sebelum mengirim pemesanan.";
      return;
    }
    if (!/^[0-9+\-\s]{9,15}$/.test(phone)) {
      error.textContent = "Nomor WhatsApp harus berisi 9–15 angka.";
      return;
    }
    if (new Date(date + "T00:00:00") < new Date(new Date().toDateString())) {
      error.textContent = "Tanggal booking tidak boleh sebelum hari ini.";
      return;
    }
    const booking = {
      id: "CLN" + Date.now().toString().slice(-7),
      name,
      phone,
      vehicle: vehicle.value,
      plate: plate.toUpperCase(),
      packageName: item.name,
      price: item.price,
      date,
      time,
      note: document.getElementById("booking-note").value.trim(),
      status: "Booking tercatat",
      createdAt: new Date().toISOString(),
    };
    const all = getBookings();
    all.unshift(booking);
    saveBookings(all);
    window.location.href = "riwayat.html?success=1";
  });
}

function renderHistory() {
  const list = document.getElementById("history-list");
  if (!list) return;
  const bookings = getBookings();
  if (bookings.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">🧾</div><h3>Belum ada pemesanan</h3><p>Pesanan yang kamu buat akan muncul di halaman ini.</p><a class="btn" href="booking.html">Buat Booking <span>→</span></a></div>`;
    return;
  }
  // Looping object pesanan untuk membentuk daftar riwayat.
  list.innerHTML = bookings
    .map(
      (item) => `
    <article class="history-card">
      <div><span class="status">${item.status}</span><h3>${item.packageName} · ${item.vehicle}</h3>
      <p><strong>${item.name}</strong> · ${item.plate} · ${item.phone}</p>
      <p>Booking: ${formatDate(item.date)} · ${item.time} · Kode: ${item.id}</p>
      ${item.note ? `<p>Catatan: ${escapeHTML(item.note)}</p>` : ""}
      </div><div class="history-price">${rupiah(item.price)}</div>
    </article>`,
    )
    .join("");
}
function formatDate(value) {
  return new Date(value + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
function escapeHTML(value) {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[char],
  );
}
function setupHistoryActions() {
  const clear = document.getElementById("clear-history");
  if (clear)
    clear.addEventListener("click", () => {
      if (
        getBookings().length &&
        confirm("Yakin ingin menghapus semua riwayat booking?")
      ) {
        localStorage.removeItem("cleansyBookings");
        renderHistory();
      }
    });
  if (new URLSearchParams(window.location.search).get("success") === "1") {
    const heading = document.querySelector(".page-intro");
    if (heading) {
      const notice = document.createElement("div");
      notice.className = "note-panel";
      notice.innerHTML =
        "<span>✓</span><p>Booking berhasil dicatat! Detail pesananmu sudah tersimpan di riwayat.</p>";
      heading.after(notice);
    }
  }
}
