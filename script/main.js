(() => {
  "use strict";

  const CONTACT_EMAIL = "s.sittiyanon@gmail.com";
  const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;
  const HOME_LIMIT = 8;

  // =========================================================================
  // [PORTFOLIO DATA] จุดเพิ่มผลงานหลัก — แยกชัดเจนระหว่าง ART และ DEV
  // หมายเหตุ: ไม่เก็บฟิลด์ค่าเงิน (price/budget/currency) และ datetime ในข้อมูลนี้
  // =========================================================================
  const PORTFOLIO_ITEMS = [
    // -------------------- [ART ITEMS: เริ่มเพิ่มงาน ART ตรงนี้] --------------------
    {
      id: "art-01",
      category: "ART",
      title: "3D Character & Prop Study",
      summary: "ปั้นโมเดลและทำพื้นผิวสำหรับงานเรนเดอร์",
      image: "images/20260302_Profile_w1569_h1044_Professional_V01.jpg",
      tags: ["Blender", "ZBrush", "Substance Painter"],
      url: "#works"
    },
    {
      id: "art-02",
      category: "ART",
      title: "Brand Identity & Visual System",
      summary: "ออกแบบอัตลักษณ์และกราฟิกสื่อสาร",
      image: "images/logo.webp",
      tags: ["Identity", "Art Direction"],
      url: "#works"
    },
    // -------------------- [ART ITEMS: สิ้นสุดงาน ART] -------------------------

    // -------------------- [DEV ITEMS: เริ่มเพิ่มงาน DEV ตรงนี้] --------------------
    {
      id: "dev-01",
      category: "DEV",
      title: "Mindsketch Workspace",
      summary: "เว็บแอปและเครื่องมือจัดระเบียบไอเดีย",
      image: "images/logo.webp",
      tags: ["Frontend", "TypeScript", "Tooling"],
      url: "https://github.com/ssittiyanon-sys/Mindsketch"
    },
    {
      id: "dev-02",
      category: "DEV",
      title: "Portfolio Fullstack Architecture",
      summary: "สถาปัตยกรรมพอร์ตโฟลิโอแบบแยกส่วนและพร้อมต่อยอด",
      image: "images/logo.webp",
      tags: ["HTML/JS", "API", "SQL"],
      url: "https://github.com/ssittiyanon-sys/portfolio-fullstack"
    }
    // -------------------- [DEV ITEMS: สิ้นสุดงาน DEV] -------------------------
  ];

  // ลบค่าเงินและ datetime ออกจากสตริง/อ็อบเจกต์เสมอ
  const FORBIDDEN_KEY_RE = /(price|cost|budget|currency|amount|fee|datetime|timestamp|created_?at|updated_?at|date|time)/i;
  const CURRENCY_RE = /(?:฿|\$|€|£|¥|THB|USD|EUR|GBP|บาท|สตางค์)\s*\d+(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s*(?:฿|\$|€|£|¥|THB|USD|EUR|GBP|บาท|สตางค์)/gi;
  const DATETIME_RE = /\b\d{4}-\d{2}-\d{2}(?:[T\s]\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:?\d{2})?)?\b|\b\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM|น\.)?\b/gi;

  function sanitizeText(value) {
    return String(value ?? "")
      .replace(DATETIME_RE, "")
      .replace(CURRENCY_RE, "")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function sanitizeItem(item) {
    const clean = {};
    for (const [k, v] of Object.entries(item)) {
      if (FORBIDDEN_KEY_RE.test(k)) continue;
      clean[k] = Array.isArray(v) ? v.map(sanitizeText) : sanitizeText(v);
    }
    clean.category = clean.category === "DEV" ? "DEV" : "ART";
    return clean;
  }

  // -------------------- RENDER WORKS (ART / DEV) --------------------
  const worksGrid = document.getElementById("worksGrid");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn[data-filter]"));
  const toggleAllBtn = document.getElementById("toggleAllWorksBtn");

  let activeFilter = "ALL";
  let showAllWorks = false;

  function renderWorks() {
    if (!worksGrid) return;

    const cleanedItems = PORTFOLIO_ITEMS.map(sanitizeItem);
    const filtered = activeFilter === "ALL"
      ? cleanedItems
      : cleanedItems.filter((item) => item.category === activeFilter);

    const visibleItems = showAllWorks ? filtered : filtered.slice(0, HOME_LIMIT);

    worksGrid.innerHTML = "";

    if (visibleItems.length === 0) {
      worksGrid.innerHTML = `<p class="empty-works">ยังไม่มีผลงานในหมวด ${activeFilter}</p>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const item of visibleItems) {
      const card = document.createElement("article");
      card.className = `work-card work-card--${item.category.toLowerCase()}`;
      card.dataset.category = item.category;

      const tagsHtml = (item.tags || [])
        .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
        .join("");

      card.innerHTML = `
        <div class="work-thumb">
          <img src="${escapeAttribute(item.image)}" alt="${escapeAttribute(item.title)}" loading="lazy" />
          <span class="work-badge">${escapeHtml(item.category)}</span>
        </div>
        <div class="work-body">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.summary)}</p>
          <div class="work-tags">${tagsHtml}</div>
          <a class="work-link" href="${escapeAttribute(item.url || "#works")}" target="_blank" rel="noopener noreferrer">ดูรายละเอียด</a>
        </div>
      `;
      fragment.appendChild(card);
    }

    worksGrid.appendChild(fragment);

    if (toggleAllBtn) {
      toggleAllBtn.textContent = showAllWorks ? `Show Top ${HOME_LIMIT}` : `Show All (${filtered.length})`;
      toggleAllBtn.hidden = filtered.length <= HOME_LIMIT;
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "ALL";
      showAllWorks = false;
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderWorks();
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", () => {
      showAllWorks = !showAllWorks;
      renderWorks();
    });
  }

  // -------------------- CONTACT FORM -> s.sittiyanon@gmail.com --------------------
  const contactForm = document.getElementById("contactForm");
  const contactStatus = document.getElementById("contactStatus");

  if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const formData = new FormData(contactForm);
      if (formData.get("_honey")) return;

      const payload = {};
      for (const [key, value] of formData.entries()) {
        if (key === "_honey" || FORBIDDEN_KEY_RE.test(key)) continue;
        payload[key] = sanitizeText(value);
      }

      if (contactStatus) contactStatus.textContent = "กำลังส่งอีเมล...";

      try {
        const res = await fetch(FORMSUBMIT_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        contactForm.reset();
        if (contactStatus) {
          contactStatus.textContent = `ส่งข้อความไปยัง ${CONTACT_EMAIL} เรียบร้อยแล้ว`;
        }
      } catch {
        const subject = encodeURIComponent(payload._subject || "Portfolio Contact");
        const body = encodeURIComponent(
          `Name: ${payload.name || "-"}\nEmail: ${payload.email || "-"}\nCategory: ${payload.interest || "-"}\n\n${payload.message || ""}`
        );
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
        if (contactStatus) {
          contactStatus.textContent = `เปิดโปรแกรมอีเมลเพื่อส่งไปยัง ${CONTACT_EMAIL}`;
        }
      }
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function escapeAttribute(str) {
    const cleaned = escapeHtml(str);
    return /^(https?:\/\/|#|images\/|picture\/|pictures\/)/i.test(cleaned) ? cleaned : "#works";
  }

  renderWorks();
})();
