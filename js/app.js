/**
 * ClinicCare — Hệ thống Quản lý Đặt lịch Khám bệnh & Tra cứu (EG01)
 * Công nghệ: Vanilla JavaScript (ES6+), DOM Manipulation, LocalStorage
 */

const STORAGE_KEY = "cliniccare_appointments_v1";
const DEPARTMENTS = ["Nội", "Ngoại", "Nhi", "Răng Hàm Mặt"];
const STATUSES = ["Chờ xác nhận", "Đã xác nhận", "Đã hủy"];

// Danh sách bác sĩ cho Giao diện 3
const DOCTORS = [
  {
    id: "doc-1",
    name: "BS.CKII Nguyễn Minh Quân",
    department: "Nội",
    experience: "15 năm kinh nghiệm — Nội tổng quát & Tim mạch",
    schedule: "Thứ 2 – Thứ 6 (Sáng & Chiều)",
    avatar: "images/doctor-1.svg",
  },
  {
    id: "doc-2",
    name: "ThS.BS Trần Thị Thu Hà",
    department: "Ngoại",
    experience: "12 năm kinh nghiệm — Ngoại tổng hợp & Chấn thương",
    schedule: "Thứ 2 – Thứ 7 (Sáng)",
    avatar: "images/doctor-2.svg",
  },
  {
    id: "doc-3",
    name: "BS.CKI Lê Hoàng Nam",
    department: "Nhi",
    experience: "10 năm kinh nghiệm — Nhi khoa & Dinh dưỡng",
    schedule: "Thứ 2 – Chủ Nhật (Sáng & Chiều)",
    avatar: "images/doctor-3.svg",
  },
  {
    id: "doc-4",
    name: "BS Phạm Ngọc Lan",
    department: "Răng Hàm Mặt",
    experience: "9 năm kinh nghiệm — Nha khoa thẩm mỹ & Phục hình",
    schedule: "Thứ 3 – Chủ Nhật (Chiều)",
    avatar: "images/doctor-4.svg",
  },
];

// State ứng dụng
const state = {
  appointments: [],
  sortOrder: "asc", // 'asc' | 'desc'
  doctorFilter: "all",
  lastCreatedCode: "",
};

/* ==========================================================================
   TIỆN ÍCH NGÀY THÁNG & LOCALSTORAGE
   ========================================================================== */

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDaysISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDateVN(isoDate) {
  if (!isoDate || !isoDate.includes("-")) return isoDate || "";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

function formatDateCompact(isoDate) {
  const [y, m, d] = isoDate.split("-");
  return `${d}${m}${y}`;
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Tạo mã lịch hẹn tự động theo cấu trúc: CC-[4 chữ số ngẫu nhiên]-[NgàyThángNăm]
 */
function generateAppointmentCode(isoDate) {
  const existingCodes = new Set(state.appointments.map((item) => item.code));
  const datePart = formatDateCompact(isoDate);
  let code = "";
  do {
    const random4 = Math.floor(1000 + Math.random() * 9000);
    code = `CC-${random4}-${datePart}`;
  } while (existingCodes.has(code));
  return code;
}

function getSeedData() {
  const d0 = addDaysISO(1);
  const d1 = addDaysISO(2);
  const d2 = addDaysISO(4);
  const d3 = addDaysISO(5);

  return [
    {
      code: `CC-4821-${formatDateCompact(d0)}`,
      fullName: "Nguyễn Văn Minh",
      phone: "0912345678",
      email: "minh.nguyen@example.com",
      department: "Nội",
      date: d0,
      timeSlot: "Sáng (08:00 - 11:30)",
      symptoms: "Đau đầu nhẹ, kiểm tra huyết áp định kỳ.",
      status: "Đã xác nhận",
      createdAt: new Date().toISOString(),
    },
    {
      code: `CC-7394-${formatDateCompact(d1)}`,
      fullName: "Trần Thị Lan Anh",
      phone: "0987654321",
      email: "lananh.tran@example.com",
      department: "Nhi",
      date: d1,
      timeSlot: "Chiều (13:30 - 17:00)",
      symptoms: "Bé 5 tuổi ho nhẹ, kiểm tra họng và tư vấn dinh dưỡng.",
      status: "Chờ xác nhận",
      createdAt: new Date().toISOString(),
    },
    {
      code: `CC-2510-${formatDateCompact(d2)}`,
      fullName: "Lê Quốc Bảo",
      phone: "0368123456",
      email: "bao.le@example.com",
      department: "Răng Hàm Mặt",
      date: d2,
      timeSlot: "Sáng (08:00 - 11:30)",
      symptoms: "Lấy cao răng định kỳ và kiểm tra răng khôn hàm dưới.",
      status: "Chờ xác nhận",
      createdAt: new Date().toISOString(),
    },
    {
      code: `CC-6105-${formatDateCompact(d3)}`,
      fullName: "Phạm Thùy Dung",
      phone: "0709112233",
      email: "dung.pham@example.com",
      department: "Ngoại",
      date: d3,
      timeSlot: "Chiều (13:30 - 17:00)",
      symptoms: "Tái khám vết thương phần mềm cổ tay phải.",
      status: "Đã hủy",
      createdAt: new Date().toISOString(),
    },
  ];
}

function loadAppointments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = getSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Lỗi đọc LocalStorage:", err);
    return [];
  }
}

function saveAppointments() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.appointments));
}

/* ==========================================================================
   TOAST & ĐIỀU HƯỚNG SPA
   ========================================================================== */

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2600);
}

function switchTab(tabName) {
  const sections = document.querySelectorAll(".view-section");
  const navBtns = document.querySelectorAll(".nav-btn");

  sections.forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${tabName}`);
  });

  navBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  // Đóng menu mobile sau khi chọn
  const mainNav = document.getElementById("mainNav");
  const navToggle = document.getElementById("navToggle");
  if (mainNav && navToggle) {
    mainNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  // Cập nhật dữ liệu khi chuyển sang tab tương ứng
  if (tabName === "admin") {
    renderAppointmentsTable();
  } else if (tabName === "doctors") {
    renderAnalytics();
    renderDoctors();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ==========================================================================
   GIAO DIỆN 1: VALIDATION & ĐẶT LỊCH
   ========================================================================== */

function setFieldError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const errorEl = document.getElementById(`${fieldId}Error`);
  const group = input ? input.closest(".form-group") : null;

  if (group) {
    group.classList.toggle("invalid", Boolean(message));
  }
  if (errorEl) {
    errorEl.textContent = message || "";
  }
}

function clearAllErrors() {
  const fields = [
    "fullName",
    "phone",
    "email",
    "department",
    "appointmentDate",
    "timeSlot",
    "symptoms",
  ];
  fields.forEach((id) => setFieldError(id, ""));
}

function validateBookingForm() {
  const fullName = document.getElementById("fullName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const department = document.getElementById("department").value;
  const appointmentDate = document.getElementById("appointmentDate").value;
  const timeSlot = document.getElementById("timeSlot").value;
  const symptoms = document.getElementById("symptoms").value.trim();

  let isValid = true;
  clearAllErrors();

  if (fullName.length < 2) {
    setFieldError("fullName", "Vui lòng nhập họ và tên bệnh nhân (tối thiểu 2 ký tự).");
    isValid = false;
  }

  // Regex số điện thoại Việt Nam: 10 chữ số, bắt đầu bằng 0 (02, 03, 05, 07, 08, 09)
  const vnPhoneRegex = /^0[235789]\d{8}$/;
  if (!phone) {
    setFieldError("phone", "Vui lòng nhập số điện thoại.");
    isValid = false;
  } else if (!vnPhoneRegex.test(phone)) {
    setFieldError(
      "phone",
      "Số điện thoại phải gồm đúng 10 chữ số và đúng đầu số Việt Nam (VD: 0912345678)."
    );
    isValid = false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    setFieldError("email", "Vui lòng nhập địa chỉ email.");
    isValid = false;
  } else if (!emailRegex.test(email)) {
    setFieldError("email", "Địa chỉ email không đúng định dạng.");
    isValid = false;
  }

  if (!department) {
    setFieldError("department", "Vui lòng chọn chuyên khoa khám.");
    isValid = false;
  }

  const today = getTodayISO();
  if (!appointmentDate) {
    setFieldError("appointmentDate", "Vui lòng chọn ngày khám.");
    isValid = false;
  } else if (appointmentDate < today) {
    setFieldError("appointmentDate", "Không được chọn ngày trong quá khứ.");
    isValid = false;
  }

  if (!timeSlot) {
    setFieldError("timeSlot", "Vui lòng chọn khung giờ khám.");
    isValid = false;
  }

  if (!symptoms) {
    setFieldError("symptoms", "Vui lòng mô tả ngắn gọn triệu chứng bệnh.");
    isValid = false;
  }

  return isValid
    ? {
        fullName,
        phone,
        email,
        department,
        date: appointmentDate,
        timeSlot,
        symptoms,
      }
    : null;
}

function openSuccessModal(appointment) {
  const modal = document.getElementById("successModal");
  const modalCode = document.getElementById("modalCode");
  const modalSummary = document.getElementById("modalSummary");

  state.lastCreatedCode = appointment.code;
  modalCode.textContent = appointment.code;
  modalSummary.innerHTML = `
    <div><strong>Bệnh nhân:</strong> ${escapeHTML(appointment.fullName)}</div>
    <div><strong>Số điện thoại:</strong> ${escapeHTML(appointment.phone)}</div>
    <div><strong>Chuyên khoa:</strong> ${escapeHTML(appointment.department)}</div>
    <div><strong>Thời gian:</strong> ${formatDateVN(appointment.date)} — ${escapeHTML(appointment.timeSlot)}</div>
    <div><strong>Trạng thái:</strong> ${escapeHTML(appointment.status)}</div>
  `;

  modal.classList.remove("hidden");
}

function closeSuccessModal() {
  document.getElementById("successModal").classList.add("hidden");
}

function handleBookingSubmit(event) {
  event.preventDefault();
  const formData = validateBookingForm();
  if (!formData) {
    showToast("Vui lòng kiểm tra lại các thông tin còn thiếu hoặc chưa hợp lệ.");
    return;
  }

  const newAppointment = {
    code: generateAppointmentCode(formData.date),
    ...formData,
    status: "Chờ xác nhận",
    createdAt: new Date().toISOString(),
  };

  state.appointments.unshift(newAppointment);
  saveAppointments();
  updateNavBadge();
  renderAppointmentsTable();
  renderAnalytics();

  event.target.reset();
  document.getElementById("appointmentDate").min = getTodayISO();
  openSuccessModal(newAppointment);
}

/* ==========================================================================
   GIAO DIỆN 2: BẢNG TRA CỨU, LỌC, SẮP XẾP & CẬP NHẬT TRẠNG THÁI
   ========================================================================== */

function getStatusClass(status) {
  if (status === "Đã xác nhận") return "status-confirmed";
  if (status === "Đã hủy") return "status-cancelled";
  return "status-pending";
}

function getFilteredAppointments() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const dept = document.getElementById("filterDept").value;
  const status = document.getElementById("filterStatus").value;

  const filtered = state.appointments.filter((item) => {
    const matchQuery =
      !query ||
      item.code.toLowerCase().includes(query) ||
      item.phone.toLowerCase().includes(query) ||
      item.fullName.toLowerCase().includes(query);

    const matchDept = dept === "all" || item.department === dept;
    const matchStatus = status === "all" || item.status === status;

    return matchQuery && matchDept && matchStatus;
  });

  filtered.sort((a, b) => {
    const cmp = a.date.localeCompare(b.date);
    return state.sortOrder === "asc" ? cmp : -cmp;
  });

  return filtered;
}

function renderAppointmentsTable() {
  const tbody = document.getElementById("appointmentsTbody");
  const emptyState = document.getElementById("emptyState");
  const resultCount = document.getElementById("resultCount");
  if (!tbody) return;

  const list = getFilteredAppointments();
  resultCount.textContent = `Hiển thị ${list.length} / ${state.appointments.length} lịch hẹn`;

  if (list.length === 0) {
    tbody.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  tbody.innerHTML = list
    .map((item) => {
      const optionsHtml = STATUSES.map(
        (st) =>
          `<option value="${st}" ${item.status === st ? "selected" : ""}>${st}</option>`
      ).join("");

      return `
        <tr>
          <td><span class="code-pill">${escapeHTML(item.code)}</span></td>
          <td>
            <strong>${escapeHTML(item.fullName)}</strong><br />
            <small class="muted-text">${escapeHTML(item.email)}</small>
          </td>
          <td>${escapeHTML(item.phone)}</td>
          <td>${escapeHTML(item.department)}</td>
          <td>
            <strong>${formatDateVN(item.date)}</strong><br />
            <small class="muted-text">${escapeHTML(item.timeSlot)}</small>
          </td>
          <td>
            <span class="status-badge ${getStatusClass(item.status)}">
              ${escapeHTML(item.status)}
            </span>
          </td>
          <td>
            <select
              class="status-select"
              data-code="${escapeHTML(item.code)}"
              aria-label="Đổi trạng thái cho ${escapeHTML(item.code)}"
            >
              ${optionsHtml}
            </select>
          </td>
        </tr>
      `;
    })
    .join("");
}

function handleStatusChange(event) {
  const select = event.target.closest(".status-select");
  if (!select) return;

  const code = select.dataset.code;
  const newStatus = select.value;

  const target = state.appointments.find((item) => item.code === code);
  if (!target) return;

  target.status = newStatus;
  saveAppointments();
  renderAppointmentsTable();
  renderAnalytics();
  showToast(`Đã cập nhật ${code} sang "${newStatus}".`);
}

function exportAppointmentsCSV() {
  const list = getFilteredAppointments();
  if (list.length === 0) {
    showToast("Không có dữ liệu để xuất CSV.");
    return;
  }

  const headers = [
    "Mã lịch hẹn",
    "Họ tên",
    "Số điện thoại",
    "Email",
    "Khoa",
    "Ngày khám",
    "Khung giờ",
    "Trạng thái",
    "Triệu chứng",
  ];

  const rows = list.map((item) => [
    item.code,
    item.fullName,
    item.phone,
    item.email,
    item.department,
    formatDateVN(item.date),
    item.timeSlot,
    item.status,
    item.symptoms,
  ]);

  const csvContent =
    "\uFEFF" +
    [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ClinicCare_LichHen_${getTodayISO()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("Đã xuất danh sách lịch hẹn ra file CSV.");
}

/* ==========================================================================
   GIAO DIỆN 3: THỐNG KÊ, BIỂU ĐỒ, PHIẾU KHÁM & ĐỘI NGŨ BÁC SĨ
   ========================================================================== */

function updateNavBadge() {
  const badge = document.getElementById("navTotalBadge");
  if (badge) {
    badge.textContent = state.appointments.length;
  }
}

function renderAnalytics() {
  const total = state.appointments.length;
  const pending = state.appointments.filter((a) => a.status === "Chờ xác nhận").length;
  const confirmed = state.appointments.filter((a) => a.status === "Đã xác nhận").length;
  const cancelled = state.appointments.filter((a) => a.status === "Đã hủy").length;

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statPending").textContent = pending;
  document.getElementById("statConfirmed").textContent = confirmed;
  document.getElementById("statCancelled").textContent = cancelled;

  // Biểu đồ thanh theo chuyên khoa
  const chartContainer = document.getElementById("deptChart");
  if (!chartContainer) return;

  const maxCount = Math.max(
    1,
    ...DEPARTMENTS.map(
      (dept) => state.appointments.filter((a) => a.department === dept).length
    )
  );

  chartContainer.innerHTML = DEPARTMENTS.map((dept) => {
    const count = state.appointments.filter((a) => a.department === dept).length;
    const pct = Math.round((count / maxCount) * 100);
    return `
      <div class="chart-row">
        <div class="chart-row-head">
          <span>Khoa ${escapeHTML(dept)}</span>
          <span>${count} lịch hẹn</span>
        </div>
        <div class="chart-track">
          <div class="chart-fill" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join("");
}

function renderDoctors() {
  const grid = document.getElementById("doctorsGrid");
  if (!grid) return;

  const filtered =
    state.doctorFilter === "all"
      ? DOCTORS
      : DOCTORS.filter((d) => d.department === state.doctorFilter);

  grid.innerHTML = filtered
    .map(
      (doc) => `
      <article class="card doctor-card">
        <div class="doctor-top">
          <img
            src="${doc.avatar}"
            alt="${escapeHTML(doc.name)}"
            class="doctor-avatar"
            width="64"
            height="64"
          />
          <div>
            <span class="doctor-dept">Khoa ${escapeHTML(doc.department)}</span>
            <h3>${escapeHTML(doc.name)}</h3>
          </div>
        </div>
        <p class="doctor-meta">
          ${escapeHTML(doc.experience)}<br />
          <strong>Lịch trực:</strong> ${escapeHTML(doc.schedule)}
        </p>
        <button
          type="button"
          class="btn btn-outline btn-sm book-doctor-btn"
          data-dept="${escapeHTML(doc.department)}"
          data-doctor="${escapeHTML(doc.name)}"
        >
          Đặt lịch với bác sĩ này
        </button>
      </article>
    `
    )
    .join("");
}

function handleTicketLookup(event) {
  event.preventDefault();
  const code = document.getElementById("ticketCodeInput").value.trim().toLowerCase();
  const container = document.getElementById("ticketResult");

  const found = state.appointments.find((a) => a.code.toLowerCase() === code);
  if (!found) {
    container.innerHTML = `<p class="error-msg">Không tìm thấy lịch hẹn với mã "${escapeHTML(
      code.toUpperCase()
    )}".</p>`;
    return;
  }

  container.innerHTML = `
    <div class="ticket-card-preview">
      <h3>PHIẾU KHÁM BỆNH ĐIỆN TỬ — CLINICCARE</h3>
      <div><strong>Mã lịch hẹn:</strong> <span class="code-pill">${escapeHTML(found.code)}</span></div>
      <div><strong>Bệnh nhân:</strong> ${escapeHTML(found.fullName)} (${escapeHTML(found.phone)})</div>
      <div><strong>Chuyên khoa:</strong> Khoa ${escapeHTML(found.department)}</div>
      <div><strong>Ngày giờ khám:</strong> ${formatDateVN(found.date)} — ${escapeHTML(found.timeSlot)}</div>
      <div><strong>Triệu chứng:</strong> ${escapeHTML(found.symptoms)}</div>
      <div>
        <strong>Trạng thái:</strong>
        <span class="status-badge ${getStatusClass(found.status)}">${escapeHTML(found.status)}</span>
      </div>
      <div style="margin-top: 8px;">
        <button type="button" class="btn btn-primary btn-sm" id="printTicketBtn">
          In phiếu khám
        </button>
      </div>
    </div>
  `;

  document.getElementById("printTicketBtn").addEventListener("click", () => {
    window.print();
  });
}

/* ==========================================================================
   KHỞI TẠO SỰ KIỆN
   ========================================================================== */

function init() {
  state.appointments = loadAppointments();
  updateNavBadge();

  // Thiết lập ngày tối thiểu là hôm nay
  const dateInput = document.getElementById("appointmentDate");
  if (dateInput) {
    dateInput.min = getTodayISO();
  }

  // Điều hướng SPA
  document.addEventListener("click", (event) => {
    const tabTrigger = event.target.closest("[data-tab]");
    if (tabTrigger) {
      event.preventDefault();
      switchTab(tabTrigger.dataset.tab);
    }
  });

  // Mobile nav toggle
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Form đặt lịch
  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", handleBookingSubmit);
    bookingForm.addEventListener("reset", () => {
      setTimeout(clearAllErrors, 0);
    });
  }

  // Modal đặt lịch thành công
  document.getElementById("closeModalBtn").addEventListener("click", closeSuccessModal);
  document.getElementById("modalDoneBtn").addEventListener("click", closeSuccessModal);
  document.getElementById("modalGoAdminBtn").addEventListener("click", () => {
    closeSuccessModal();
    document.getElementById("searchInput").value = state.lastCreatedCode;
    switchTab("admin");
  });

  document.getElementById("successModal").addEventListener("click", (event) => {
    if (event.target.id === "successModal") closeSuccessModal();
  });

  document.getElementById("copyCodeBtn").addEventListener("click", () => {
    if (!state.lastCreatedCode) return;
    navigator.clipboard
      ?.writeText(state.lastCreatedCode)
      .then(() => showToast(`Đã sao chép mã ${state.lastCreatedCode}`))
      .catch(() => showToast(`Mã lịch hẹn: ${state.lastCreatedCode}`));
  });

  // Tìm kiếm, lọc, sắp xếp (Giao diện 2)
  document.getElementById("searchInput").addEventListener("input", renderAppointmentsTable);
  document.getElementById("filterDept").addEventListener("change", renderAppointmentsTable);
  document.getElementById("filterStatus").addEventListener("change", renderAppointmentsTable);

  const sortDateBtn = document.getElementById("sortDateBtn");
  sortDateBtn.addEventListener("click", () => {
    state.sortOrder = state.sortOrder === "asc" ? "desc" : "asc";
    sortDateBtn.dataset.order = state.sortOrder;
    sortDateBtn.textContent =
      state.sortOrder === "asc" ? "Ngày khám: Tăng dần ↑" : "Ngày khám: Giảm dần ↓";
    renderAppointmentsTable();
  });

  document.getElementById("clearFiltersBtn").addEventListener("click", () => {
    document.getElementById("searchInput").value = "";
    document.getElementById("filterDept").value = "all";
    document.getElementById("filterStatus").value = "all";
    renderAppointmentsTable();
  });

  document
    .getElementById("appointmentsTbody")
    .addEventListener("change", handleStatusChange);

  document.getElementById("exportCsvBtn").addEventListener("click", exportAppointmentsCSV);

  // Giao diện 3: Lọc bác sĩ & đặt lịch nhanh
  document.getElementById("doctorFilterPills").addEventListener("click", (event) => {
    const btn = event.target.closest(".pill-btn");
    if (!btn) return;
    state.doctorFilter = btn.dataset.dept;
    document
      .querySelectorAll("#doctorFilterPills .pill-btn")
      .forEach((b) => b.classList.toggle("active", b === btn));
    renderDoctors();
  });

  document.getElementById("doctorsGrid").addEventListener("click", (event) => {
    const btn = event.target.closest(".book-doctor-btn");
    if (!btn) return;
    document.getElementById("department").value = btn.dataset.dept;
    const symptomsEl = document.getElementById("symptoms");
    symptomsEl.value = `Đăng ký khám cùng ${btn.dataset.doctor}. Triệu chứng: `;
    switchTab("booking");
    symptomsEl.focus();
    showToast(`Đã chọn Khoa ${btn.dataset.dept} (${btn.dataset.doctor}).`);
  });

  document
    .getElementById("ticketLookupForm")
    .addEventListener("submit", handleTicketLookup);

  // Render lần đầu
  renderAppointmentsTable();
  renderAnalytics();
  renderDoctors();
}

document.addEventListener("DOMContentLoaded", init);
