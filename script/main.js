(function () {
    const root = document.documentElement;

    // =========================================================
    // 1. THEME TOGGLE (Default: Dark Mode)
    // =========================================================
    const themeBtn = document.getElementById("theme-toggle");
    const iconMoon = document.getElementById("theme-icon-moon");
    const iconSun = document.getElementById("theme-icon-sun");

    function applyTheme(theme) {
        root.setAttribute("data-theme", theme);
        const isDark = theme === "dark";
        iconMoon.style.display = isDark ? "none" : "block";
        iconSun.style.display = isDark ? "block" : "none";
        try {
            localStorage.setItem("ss-theme", theme);
        } catch (e) {}
    }

    const savedTheme = (() => {
        try { return localStorage.getItem("ss-theme"); } catch (e) { return null; }
    })();
    applyTheme(savedTheme === "light" ? "light" : "dark");

    themeBtn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
    });

    // =========================================================
    // 2. SLIDE-OUT <aside> DRAWER
    // =========================================================
    const drawer = document.getElementById("side-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const openBtn = document.getElementById("drawer-open-btn");
    const closeBtn = document.getElementById("drawer-close-btn");

    function setDrawer(isOpen) {
        drawer.classList.toggle("open", isOpen);
        backdrop.classList.toggle("open", isOpen);
        drawer.setAttribute("aria-hidden", String(!isOpen));
        openBtn.setAttribute("aria-expanded", String(isOpen));
    }

    openBtn.addEventListener("click", () => setDrawer(true));
    closeBtn.addEventListener("click", () => setDrawer(false));
    backdrop.addEventListener("click", () => setDrawer(false));
    drawer.querySelectorAll(".drawer-nav a").forEach((link) => {
        link.addEventListener("click", () => setDrawer(false));
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("open")) {
            setDrawer(false);
        }
    });

    // =========================================================
    // 3. ENDLESS PROGRAM MARQUEE (Auto-scroll + Hover Wheel / Drag)
    // =========================================================
    const marquee = document.getElementById("tool-marquee");
    const track = document.getElementById("tool-track");
    const firstGroup = track ? track.firstElementChild : null;

    if (marquee && track && firstGroup) {
        let offset = 0;
        let isHovering = false;
        let isDragging = false;
        let dragStartX = 0;
        let dragStartOffset = 0;
        const autoSpeed = 0.65; // px ต่อเฟรมตอนไม่ได้ชี้เมาส์

        function wrapOffset(val) {
            const groupWidth = firstGroup.offsetWidth;
            if (!groupWidth) return 0;
            return ((val % groupWidth) + groupWidth) % groupWidth;
        }

        function animateMarquee() {
            if (!isHovering && !isDragging) {
                offset = wrapOffset(offset + autoSpeed);
            }
            track.style.transform = `translate3d(${-offset}px, 0, 0)`;
            requestAnimationFrame(animateMarquee);
        }

        marquee.addEventListener("mouseenter", () => {
            isHovering = true;
        });

        marquee.addEventListener("mouseleave", () => {
            isHovering = false;
            isDragging = false;
            marquee.classList.remove("is-dragging");
        });

        // หมุนลูกกลิ้งเมาส์ตอนชี้เพื่อเลื่อนซ้าย-ขวาแบบ Endless
        marquee.addEventListener("wheel", (e) => {
            e.preventDefault();
            const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            offset = wrapOffset(offset + delta * 0.85);
        }, { passive: false });

        // รองรับคลิกลากซ้าย-ขวา (Mouse / Touch Pointer)
        marquee.addEventListener("pointerdown", (e) => {
            isDragging = true;
            dragStartX = e.clientX;
            dragStartOffset = offset;
            marquee.classList.add("is-dragging");
            marquee.setPointerCapture(e.pointerId);
        });

        marquee.addEventListener("pointermove", (e) => {
            if (!isDragging) return;
            const dx = dragStartX - e.clientX;
            offset = wrapOffset(dragStartOffset + dx);
        });

        marquee.addEventListener("pointerup", () => {
            isDragging = false;
            marquee.classList.remove("is-dragging");
        });

        requestAnimationFrame(animateMarquee);
    }

    // =========================================================
    // 4. WORKS FILTER TABS (All / Art / Dev)
    // =========================================================
    const tabBtns = document.querySelectorAll(".tab-btn");
    const worksSplit = document.getElementById("works-split");
    const colArt = document.getElementById("col-art");
    const colDev = document.getElementById("col-dev");

    tabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const filter = btn.dataset.filter;
            tabBtns.forEach((b) => {
                const active = b === btn;
                b.classList.toggle("active", active);
                b.setAttribute("aria-selected", String(active));
            });

            if (filter === "all") {
                worksSplit.classList.remove("single-mode");
                colArt.classList.remove("hidden");
                colDev.classList.remove("hidden");
            } else if (filter === "art") {
                worksSplit.classList.add("single-mode");
                colArt.classList.remove("hidden");
                colDev.classList.add("hidden");
            } else {
                worksSplit.classList.add("single-mode");
                colArt.classList.add("hidden");
                colDev.classList.remove("hidden");
            }
        });
    });

    // =========================================================
    // 5. LANGUAGE SWITCHER (TH / EN)
    // =========================================================
    const translations = {
        th: {
            nav_works: "ผลงาน",
            nav_about: "ประวัติ",
            nav_skills: "ทักษะ",
            nav_hire: "จ้างงาน",
            nav_contact: "ติดต่อ",
            search_placeholder: "ค้นหา...",
            drawer_works: "Works — ผลงาน 2 ฝั่ง",
            drawer_about: "About me — ประวัติ",
            drawer_skills: "Skills — ทักษะ",
            drawer_hire: "Hire me — ติดต่อจ้างงาน",
            drawer_contact: "Contact — ช่องทางติดต่อ",
            login_legend: "เข้าสู่ระบบ / ลงทะเบียน",
            login_email: "อีเมล",
            login_email_ph: "กรอก email ที่นี่",
            login_pass: "รหัสผ่าน",
            login_consent: "อนุญาตให้เข้าถึงข้อมูลส่วนตัวตามนโยบายเว็บไซต์",
            login_btn: "เข้าสู่ระบบ",
            hero_badge: "พร้อมรับงานโปรเจกต์คัดสรร · หาดใหญ่, ประเทศไทย",
            hero_title: "Creative Manager, <span>3D Artist</span> &amp; Software Developer",
            hero_intro: "<strong>นายศุภกร สิทธิยานนท์ (เจฟฟ์)</strong> — ผสานทักษะด้านศิลปะ 2D/3D และงาน Multimedia เข้ากับโลก Software Engineering (C#, SQL, Web) เพื่อสร้างงานที่ทั้งสวยและใช้งานได้จริงในยุค AI",
            hero_cta_hire: "ติดต่อจ้างงาน",
            hero_cta_works: "ดูผลงาน",
            hero_caption_sub: "พอร์ตโฟลิโองาน Art & Dev",
            marquee_hint: "ชี้เมาส์บนแถบแล้วหมุนลูกกลิ้งเมาส์หรือลาก เพื่อเลื่อนดูโปรแกรมได้ไม่จำกัด",
            works_eyebrow: "Works & Case Studies",
            works_title: "ผลงานที่ผ่านมา",
            works_sub: "เทียบงาน 2 ฝั่งพร้อมกัน หรือกดสลับดูเฉพาะสาย Art Life / Dev Life",
            tab_all: "ทั้งหมด",
            tab_art: "Art Life (2D/3D)",
            tab_dev: "Dev Life (Software)",
            art_col_title: "Art Life (2D / 3D / VFX)",
            dev_col_title: "Dev Life (Software / API)",
            p1_title: "3D Sculpting & LookDev",
            p1_desc: "งานปั้นโมเดลตัวละคร, Hard Surface และทำ Texture PBR ด้วย Blender, ZBrush และ Substance Painter",
            p2_title: "Multimedia & Motion Graphics",
            p2_desc: "ดูแลทิศทาง Brand Identity, สื่อโปรโมต และงานตัดต่อ/VFX สำหรับองค์กรและสินค้าจริง",
            p3_title: "Matchmaking & Web API",
            p3_desc: "มินิโปรเจกต์ REST API ด้วย C# / ASP.NET Core จัดโครงสร้าง Controllers, DTOs, Models และเชื่อมต่อฐานข้อมูล",
            p4_title: "Factory 4.0 & Web UI",
            p4_desc: "แนวคิดและต้นแบบระบบจัดการข้อมูล/แดชบอร์ด รวมถึงโปรเจกต์เว็บพอร์ตโฟลิโอและ UI สมัยใหม่",
            profile_eyebrow: "Experience & Background",
            profile_title: "ประวัติและเส้นทางการทำงาน",
            bio_title: "ประวัติโดยย่อ",
            bio_short: "<abbr title=\"AKA Jeffrey\"><strong>นายศุภกร สิทธิยานนท์</strong></abbr> หรือ <strong>เจฟฟ์</strong> — Senior &amp; Creative Manager ด้าน Multimedia ที่กำลังต่อยอดสู่สาย Software Engineering อย่างเต็มตัว",
            bio_more: "อ่านประวัติฉบับเต็ม (show more)",
            bio_full: "อดีตผู้บริหารสาขาการจัดการที่มีความสามารถด้านศิลปะ เคยเปิดกิจการเลเซอร์คัตติ้งและ UV Printing ขนาดเล็กทั้ง offline และ online ก่อนปิดตัวลงในช่วงน้ำท่วมใหญ่ที่หาดใหญ่ปี 2025 เคยร่วมก่อตั้ง Vertex Agri Plus co.,ltd ในฐานะกรรมการบริษัทและบอร์ดบริหาร ดูแลสื่อและควบคุม Multi-Media Project ทั้งหมดให้อยู่ใน Scope ของ Brand Identity และ Corporate Identity ปัจจุบันมุ่งมั่นพัฒนาตัวเองด้าน Software Development, Math, และระบบฐานข้อมูล เพื่อขับเคลื่อนงานสร้างสรรค์และเทคโนโลยีไปด้วยกันในยุคแห่ง AI",
            exp_title: "ประวัติการทำงาน",
            exp1_role: "Creative Multimedia Manager",
            exp2_role: "Co-Founder, Board Director & Multimedia Manager",
            exp3_role: "Multimedia and Content Creator",
            exp4_role: "2D & 3D Artist",
            edu_title: "ประวัติการศึกษา",
            edu1_year: "เรียนรู้ด้วยตนเอง",
            edu1_title: "Software Engineering & Game Development",
            edu1_desc: "พัฒนาทักษะอย่างต่อเนื่อง",
            edu2_year: "ปริญญาโท",
            edu2_title: "มหาวิทยาลัยรามคำแหง",
            edu3_year: "ปริญญาตรี",
            edu3_title: "มหาวิทยาลัยรังสิต",
            edu4_year: "มัธยม / ประถม",
            edu4_title: "โรงเรียนหาดใหญ่วิทยาลัย / โรงเรียนแสงทองวิทยา",
            skills_eyebrow: "Capabilities",
            skills_title: "ทักษะและความชำนาญ",
            skills_have: "ทักษะที่มีอยู่",
            skills_learning: "ทักษะที่กำลังฝึกฝน",
            skill_soft: "การบริหารจัดการ, ควบคุมงบประมาณ",
            skill_soft2: "สื่อสารภาษาอังกฤษระดับธุรกิจ",
            skill_lang: "Python",
            skill_lang2: "ภาษาฝรั่งเศส",
            skill_roadmap: "เป้าหมายถัดไป",
            hire_eyebrow: "Let's Talk",
            hire_title: "ติดต่อจ้างงาน",
            hire_sub: "โปรดกรอกรายละเอียดโปรเจกต์และงบประมาณโดยประมาณ เพื่อให้ประเมินขอบเขตงานได้เร็วขึ้น",
            hire_name: "ชื่อของลูกค้า",
            hire_name_ph: "กรุณากรอกชื่อของลูกค้า",
            hire_email: "อีเมลติดต่อกลับ",
            hire_type: "เลือกประเภทงาน",
            opt_art: "งานสาย Art 2D/3D",
            opt_dev: "งานสาย Software Development",
            opt_web: "งานสร้างเว็บไซต์",
            hire_deadline: "เริ่มงาน",
            hire_brief: "บรีฟงาน",
            hire_brief_ph: "กรุณาระบุรายละเอียดเกี่ยวกับงานโดยละเอียด...",
            hire_budget: "เสนอเงินเดือน",
            currency: "บาท",
            hire_submit: "ส่งรายละเอียด",
            contact_eyebrow: "Contact",
            contact_title: "ติดต่อได้ที่",
            contact_phone: "เบอร์โทร",
            contact_email: "อีเมล",
            footer_built: "พัฒนาด้วย Semantic HTML5, Modern CSS และ Vanilla JS",
            toast_hire: (name) => `ขอบคุณครับ ${name}! ระบบรับข้อมูลบรีฟงานเรียบร้อยแล้ว (ตัวอย่าง UI)`,
            toast_login: "ส่งข้อมูลเข้าสู่ระบบเรียบร้อย (ตัวอย่าง UI)"
        },
        en: {
            nav_works: "Works",
            nav_about: "About me",
            nav_skills: "Skills",
            nav_hire: "Hire me",
            nav_contact: "Contact",
            search_placeholder: "Search...",
            drawer_works: "Works — Art & Dev Split",
            drawer_about: "About me — Background",
            drawer_skills: "Skills — Capabilities",
            drawer_hire: "Hire me — Job Inquiry",
            drawer_contact: "Contact — Direct Channels",
            login_legend: "Sign in / Register",
            login_email: "Email",
            login_email_ph: "Enter your email",
            login_pass: "Password",
            login_consent: "Allow access to personal data per site policy",
            login_btn: "Sign in",
            hero_badge: "Available for Select Projects · Hat Yai, Thailand",
            hero_title: "Creative Manager, <span>3D Artist</span> &amp; Software Developer",
            hero_intro: "<strong>Suppakorn Sittiyanon (Jeff)</strong> — Bridging 2D/3D art and multimedia direction with Software Engineering (C#, SQL, Web) to build work that is both visually sharp and engineered for the AI era.",
            hero_cta_hire: "Hire me",
            hero_cta_works: "Explore Works",
            hero_caption_sub: "Art & Dev Portfolio",
            marquee_hint: "Hover and use your mouse wheel or drag to scroll endlessly",
            works_eyebrow: "Works & Case Studies",
            works_title: "Featured Works",
            works_sub: "Compare Art Life and Dev Life side-by-side, or switch tabs to focus on one discipline.",
            tab_all: "All",
            tab_art: "Art Life (2D/3D)",
            tab_dev: "Dev Life (Software)",
            art_col_title: "Art Life (2D / 3D / VFX)",
            dev_col_title: "Dev Life (Software / API)",
            p1_title: "3D Sculpting & LookDev",
            p1_desc: "Character sculpting, hard-surface assets, and PBR texturing with Blender, ZBrush, and Substance Painter.",
            p2_title: "Multimedia & Motion Graphics",
            p2_desc: "Brand identity direction, promotional media, and video/VFX production for commercial products.",
            p3_title: "Matchmaking & Web API",
            p3_desc: "REST API projects in C# / ASP.NET Core featuring clean Controllers, DTOs, Models, and SQL database integration.",
            p4_title: "Factory 4.0 & Web UI",
            p4_desc: "Data dashboard concepts, modern editorial portfolio layouts, and responsive front-end architecture.",
            profile_eyebrow: "Experience & Background",
            profile_title: "Professional Milestones",
            bio_title: "Profile Summary",
            bio_short: "<abbr title=\"AKA Jeffrey\"><strong>Suppakorn Sittiyanon</strong></abbr> (<strong>Jeff</strong>) — Senior Multimedia Manager transitioning deeper into full-scale Software Engineering.",
            bio_more: "Read full biography (show more)",
            bio_full: "Multimedia Manager with strong foundations in digital art and entrepreneurship. Previously operated a laser cutting and UV printing business before the 2025 Hat Yai floods, and co-founded Vertex Agri Plus Co., Ltd. as a Board Director overseeing Brand Identity and Multimedia projects. Currently dedicated to continuous self-directed study in Software Development, Mathematics, and Database systems for the AI era.",
            exp_title: "Work Experience",
            exp1_role: "Creative Multimedia Manager",
            exp2_role: "Co-Founder, Board Director & Multimedia Manager",
            exp3_role: "Multimedia and Content Creator",
            exp4_role: "Freelance 2D & 3D Artist",
            edu_title: "Education",
            edu1_year: "Self-Directed",
            edu1_title: "Software Engineering & Game Development",
            edu1_desc: "Continuous independent study",
            edu2_year: "Master's Degree",
            edu2_title: "Ramkhamhaeng University",
            edu3_year: "Bachelor's Degree",
            edu3_title: "Rangsit University",
            edu4_year: "High School / Primary",
            edu4_title: "Hatyaiwittayalai School / Saengthong Vitthaya School",
            skills_eyebrow: "Capabilities",
            skills_title: "Skills & Expertise",
            skills_have: "Core Skills",
            skills_learning: "Currently Training",
            skill_soft: "Management, Budget Control",
            skill_soft2: "English for Business",
            skill_lang: "Python",
            skill_lang2: "French",
            skill_roadmap: "Roadmap",
            hire_eyebrow: "Hire me",
            hire_title: "Job Inquiry",
            hire_sub: "Share your project brief and estimated budget for a faster scope assessment.",
            hire_name: "Your Name",
            hire_name_ph: "Enter your name",
            hire_email: "Reply Email",
            hire_type: "Project Type",
            opt_art: "2D / 3D Art & Multimedia",
            opt_dev: "Software Development",
            opt_web: "Website Creation",
            hire_deadline: "Start Date",
            hire_brief: "Project Brief",
            hire_brief_ph: "Describe your goals, deliverables, and timeline...",
            hire_budget: "Estimated Salary",
            currency: "THB",
            hire_submit: "Send Inquiry",
            contact_eyebrow: "Contact",
            contact_title: "Get in Touch",
            contact_phone: "Phone",
            contact_email: "Email",
            footer_built: "Built with Semantic HTML5, Modern CSS & Vanilla JS",
            toast_hire: (name) => `Thank you, ${name}! Your project brief has been received (UI Preview).`,
            toast_login: "Sign-in request submitted (UI Preview)."
        }
    };

    const langSelect = document.getElementById("lang-select");
    let currentLang = "th";

    function applyLanguage(lang) {
        currentLang = translations[lang] ? lang : "th";
        const dict = translations[currentLang];
        root.setAttribute("lang", currentLang);
        langSelect.value = currentLang;

        document.querySelectorAll("[data-i18n]").forEach((el) => {
            const key = el.dataset.i18n;
            if (dict[key] !== undefined) el.textContent = dict[key];
        });

        document.querySelectorAll("[data-i18n-html]").forEach((el) => {
            const key = el.dataset.i18nHtml;
            if (dict[key] !== undefined) el.innerHTML = dict[key];
        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
            const key = el.dataset.i18nPlaceholder;
            if (dict[key] !== undefined) el.setAttribute("placeholder", dict[key]);
        });

        try {
            localStorage.setItem("ss-lang", currentLang);
        } catch (e) {}
    }

    const savedLang = (() => {
        try { return localStorage.getItem("ss-lang"); } catch (e) { return null; }
    })();
    applyLanguage(savedLang === "en" ? "en" : "th");

    langSelect.addEventListener("change", (e) => {
        applyLanguage(e.target.value);
    });

    // =========================================================
    // 6. BUDGET RANGE -> DYNAMIC <output>
    // =========================================================
    const budgetRange = document.getElementById("customer-budget");
    const budgetDisplay = document.getElementById("budget-display");

    function updateBudget() {
        budgetDisplay.value = Number(budgetRange.value).toLocaleString("en-US");
    }
    budgetRange.addEventListener("input", updateBudget);
    updateBudget();

    // =========================================================
    // 7. FORMS & SEARCH PREVENT DEFAULT
    // =========================================================
    document.getElementById("search-form").addEventListener("submit", (e) => {
        e.preventDefault();
    });

const hireForm = document.getElementById("hire-form");
const hireToast = document.getElementById("hire-toast");

    hireForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = document.getElementById("contact-name").value.trim();
        const replyEmail = document.getElementById("contact-email").value.trim();
        const jobSelect = document.getElementById("job-select");
        const jobType = jobSelect.options[jobSelect.selectedIndex].text;
        const deadline = document.getElementById("customer-deadline").value || "-";
        const brief = document.getElementById("long-brief").value.trim() || "-";
        const budget = Number(budgetRange.value).toLocaleString("en-US");
        const currency = currentLang === "en" ? "THB" : "บาท";

        const subject = currentLang === "en"
            ? `[Hiring] ${jobType} - ${name}`
            : `[ติดต่อจ้างงาน] ${jobType} - ${name}`;

        const body = currentLang === "en"
            ? `Name: ${name}\nReply Email: ${replyEmail}\nProject Type: ${jobType}\nDeadline: ${deadline}\nEstimated Budget: ${budget} ${currency}\n\nBrief:\n${brief}`
            : `ชื่อผู้ติดต่อ: ${name}\nอีเมลติดต่อกลับ: ${replyEmail}\nประเภทงาน: ${jobType}\nกำหนดส่ง: ${deadline}\nงบประมาณโดยประมาณ: ${budget} ${currency}\n\nรายละเอียดงาน:\n${brief}`;

        const mailtoUrl = `mailto:s.sittiyanon@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailtoUrl;

        hireToast.textContent = currentLang === "en"
            ? "Opening your email app to send the message to s.sittiyanon@gmail.com."
            : "กำลังเปิดแอปอีเมลเพื่อส่งข้อความถึง s.sittiyanon@gmail.com ครับ";
        hireToast.classList.add("show");
    });
})();