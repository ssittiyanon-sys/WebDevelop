(() => {
    "use strict";

    const CONTACT_EMAIL = "s.sittiyanon@gmail.com";
    const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;
    const THEME_KEY = "portfolio_theme";

    // =====================================================
    // 1. THEME TOGGLE (LIGHT / DARK)
    // =====================================================
    const root = document.documentElement;
    const themeBtn = document.getElementById("theme-toggle");
    const moonIcon = document.getElementById("theme-icon-moon");
    const sunIcon = document.getElementById("theme-icon-sun");

    function applyTheme(theme) {
        const next = theme === "light" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        try { localStorage.setItem(THEME_KEY, next); } catch {}
        if (moonIcon) moonIcon.style.display = next === "light" ? "block" : "none";
        if (sunIcon) sunIcon.style.display = next === "dark" ? "block" : "none";
    }

    let savedTheme = "dark";
    try { savedTheme = localStorage.getItem(THEME_KEY) || "dark"; } catch {}
    applyTheme(savedTheme);

    themeBtn?.addEventListener("click", () => {
        const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
        applyTheme(current === "dark" ? "light" : "dark");
    });

    // =====================================================
    // 2. SIDE DRAWER
    // =====================================================
    const drawer = document.getElementById("side-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const openBtn = document.getElementById("drawer-open-btn");
    const closeBtn = document.getElementById("drawer-close-btn");

    function setDrawer(open) {
        drawer?.classList.toggle("is-open", open);
        backdrop?.classList.toggle("is-open", open);
        drawer?.setAttribute("aria-hidden", String(!open));
        openBtn?.setAttribute("aria-expanded", String(open));
    }

    openBtn?.addEventListener("click", () => setDrawer(true));
    closeBtn?.addEventListener("click", () => setDrawer(false));
    backdrop?.addEventListener("click", () => setDrawer(false));
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setDrawer(false);
    });
    drawer?.querySelectorAll("a[href^='#']").forEach((a) => {
        a.addEventListener("click", () => setDrawer(false));
    });

    // =====================================================
    // 3. WORKS EXTRA ITEMS (ART / DEV) + FILTER TABS
    // =====================================================
    const EXTRA_WORKS = {
        ART: [
            // เพิ่มงาน ART ใหม่ตรงนี้ เช่น:
            // { badge: "3D Render", title: "ชื่อผลงาน ART", desc: "คำอธิบาย", tags: ["Blender"], url: "https://canva.link/mudo9tjjtcio7wn" }
        ],
        DEV: [
            // เพิ่มงาน DEV ใหม่ตรงนี้ เช่น:
            // { badge: "Web App", title: "ชื่อผลงาน DEV", desc: "คำอธิบาย", tags: ["C#", "SQL"], url: "https://github.com/ssittiyanon-sys" }
        ]
    };

    function appendExtraCards(columnId, items) {
        const grid = document.querySelector(`#${columnId} .cards-grid`);
        if (!grid || !Array.isArray(items) || items.length === 0) return;

        for (const item of items) {
            const card = document.createElement("article");
            card.className = "project-card";
            const tagsHtml = (item.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
            card.innerHTML = `
                <div class="project-visual"><span class="visual-badge">${escapeHtml(item.badge || "Work")}</span></div>
                <div class="project-body">
                    <div class="project-top">
                        <h4>${escapeHtml(item.title || "Untitled")}</h4>
                        <a href="${escapeSafeUrl(item.url)}" target="_blank" rel="noopener" class="arrow-btn">↗</a>
                    </div>
                    <p>${escapeHtml(item.desc || "")}</p>
                    <div class="tag-row">${tagsHtml}</div>
                </div>
            `;
            grid.appendChild(card);
        }
    }

    appendExtraCards("col-art", EXTRA_WORKS.ART);
    appendExtraCards("col-dev", EXTRA_WORKS.DEV);

    const tabs = Array.from(document.querySelectorAll(".tab-btn[data-filter]"));
    const colArt = document.getElementById("col-art");
    const colDev = document.getElementById("col-dev");

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            const filter = tab.dataset.filter || "all";
            tabs.forEach((t) => {
                const active = t === tab;
                t.classList.toggle("active", active);
                t.setAttribute("aria-selected", String(active));
            });
            if (colArt) colArt.hidden = filter === "dev";
            if (colDev) colDev.hidden = filter === "art";
        });
    });

    // =====================================================
    // 4. SEARCH FILTER
    // =====================================================
    const searchForm = document.getElementById("search-form");
    const searchInput = searchForm?.querySelector("input[type='search']");

    searchInput?.addEventListener("input", () => {
        const q = searchInput.value.trim().toLowerCase();
        document.querySelectorAll(".project-card").forEach((card) => {
            card.style.display = !q || card.textContent.toLowerCase().includes(q) ? "" : "none";
        });
    });

    searchForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        document.getElementById("Works")?.scrollIntoView({ behavior: "smooth" });
    });

    // =====================================================
    // 5. ENDLESS TOOL MARQUEE
    // =====================================================
    const marquee = document.getElementById("tool-marquee");
    const track = document.getElementById("tool-track");
    const firstGroup = track?.querySelector(".tool-group");

    if (marquee && track && firstGroup) {
        let offset = 0;
        let isHovering = false;
        let isDragging = false;
        let dragStartX = 0;
        let dragStartOffset = 0;

        const getLoopWidth = () => firstGroup.getBoundingClientRect().width || 1;
        const normalize = () => {
            const w = getLoopWidth();
            offset = ((offset % w) + w) % w;
            track.style.transform = `translate3d(${-offset}px, 0, 0)`;
        };

        marquee.addEventListener("pointerenter", () => { isHovering = true; });
        marquee.addEventListener("pointerleave", () => { isHovering = false; isDragging = false; marquee.classList.remove("is-dragging"); });
        marquee.addEventListener("pointerdown", (e) => {
            isDragging = true;
            dragStartX = e.clientX;
            dragStartOffset = offset;
            marquee.classList.add("is-dragging");
        });
        window.addEventListener("pointermove", (e) => {
            if (!isDragging) return;
            offset = dragStartOffset - (e.clientX - dragStartX);
            normalize();
        });
        window.addEventListener("pointerup", () => {
            if (!isDragging) return;
            isDragging = false;
            marquee.classList.remove("is-dragging");
        });
        marquee.addEventListener("wheel", (e) => {
            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.preventDefault();
                offset += e.deltaY;
                normalize();
            }
        }, { passive: false });

        let lastTime = performance.now();
        function tick(now) {
            const dt = (now - lastTime) / 1000;
            lastTime = now;
            if (!isHovering && !isDragging) {
                offset += 36 * dt;
                normalize();
            }
            requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    // =====================================================
    // 6. HIRE FORM -> s.sittiyanon@gmail.com (NO CURRENCY / DATETIME)
    // =====================================================
    const hireForm = document.getElementById("hire-form");
    const hireToast = document.getElementById("hire-toast");

    hireForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(hireForm);
        const payload = {
            name: String(fd.get("contact_name") || "").trim(),
            email: String(fd.get("contact_email") || "").trim(),
            category: String(fd.get("job_select") || "").trim(),
            brief: String(fd.get("long_brief") || "").trim(),
            _subject: `New Hire Inquiry — ${CONTACT_EMAIL}`
        };

        if (hireToast) hireToast.textContent = "กำลังส่งอีเมล...";
        try {
            const res = await fetch(FORMSUBMIT_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            hireForm.reset();
            if (hireToast) hireToast.textContent = `ส่งข้อความไปยัง ${CONTACT_EMAIL} เรียบร้อยแล้ว`;
        } catch {
            const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(payload._subject)}&body=${encodeURIComponent(
                `Name: ${payload.name}\nEmail: ${payload.email}\nCategory: ${payload.category}\n\n${payload.brief}`
            )}`;
            window.location.href = mailto;
            if (hireToast) hireToast.textContent = `เปิดโปรแกรมอีเมลเพื่อส่งไปยัง ${CONTACT_EMAIL}`;
        }
    });

    // =====================================================
    // 7. DRAWER LOGIN DEMO TOAST + LANGUAGE SWITCH
    // =====================================================
    const loginForm = document.getElementById("login-form");
    const loginToast = document.getElementById("login-toast");
    loginForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        if (loginToast) loginToast.textContent = "บันทึกสถานะคำขอเข้าสู่ระบบแล้ว";
    });

    const I18N = {
        en: {
            nav_works: "Works", nav_about: "About me", nav_skills: "Skills", nav_hire: "Hire me", nav_contact: "Contact",
            hero_cta_hire: "Hire me", hero_cta_works: "View works",
            works_title: "Selected Works", tab_all: "All", tab_art: "Art Life (2D/3D)", tab_dev: "Dev Life (Software)",
            hire_title: "Hire Me", hire_submit: "Send Project Brief", contact_title: "Contact"
        }
    };

    const langSelect = document.getElementById("lang-select");
    langSelect?.addEventListener("change", () => {
        const lang = langSelect.value;
        root.lang = lang;
        document.querySelectorAll("[data-i18n]").forEach((el) => {
            const key = el.getAttribute("data-i18n");
            if (!el.dataset.thDefault) el.dataset.thDefault = el.textContent;
            el.textContent = lang === "en" && I18N.en[key] ? I18N.en[key] : el.dataset.thDefault;
        });
    });

    function escapeHtml(str) {
        return String(str ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#39;");
    }

    function escapeSafeUrl(url) {
        const s = String(url || "#").trim();
        return /^(https?:\/\/|#|images\/|picture\/|pictures\/)/i.test(s) ? escapeHtml(s) : "#";
    }
})();
