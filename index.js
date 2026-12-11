/* Radha Tech and Services — site behaviour */

/* ===== EDIT THESE BEFORE LAUNCH =====
   Anything left empty stays hidden on the site. */
const CONFIG = {
  // Every form message is emailed to this inbox through FormSubmit (formsubmit.co).
  formEndpoint: "https://formsubmit.co/ajax/aashish33lamsal@gmail.com",
  email: "",
  phone: "",
  location: "",
  social: [],         // e.g. [{ label: "LinkedIn", url: "https://..." }]
  privacyUrl: "",
  termsUrl: "",
  // Real, approved projects only:
  // { name, category, summary, image, alt, link }
  projects: [],
  showProjectPlaceholders: true // set to false before publishing
};

// Added early so scroll-reveal styles apply only when this script runs.
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

  /* ---------- Navigation ---------- */
  const header = $(".header");
  const toggle = $(".menu-toggle");
  const menu = $("#menu");

  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    header.classList.toggle("menu-open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header.classList.contains("menu-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia("(min-width: 861px)").addEventListener("change", () => setMenu(false));

  /* ---------- Scroll reveal ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    reveals.forEach((node) => observer.observe(node));
  } else {
    reveals.forEach((node) => node.classList.add("visible"));
  }

  /* ---------- "Ask about this" preselects the service ---------- */
  $$("[data-service]").forEach((link) => {
    link.addEventListener("click", () => { $("#service").value = link.dataset.service; });
  });

  /* ---------- Portfolio ---------- */
  const grid = $("#project-grid");
  if (CONFIG.projects.length) {
    CONFIG.projects.forEach((p) => {
      const card = el("article", { className: "card project" });
      if (p.image) card.append(el("img", { src: p.image, alt: p.alt || p.name, loading: "lazy", width: 640, height: 400 }));
      card.append(
        el("p", { className: "tag", textContent: p.category }),
        el("h3", { textContent: p.name }),
        el("p", { textContent: p.summary })
      );
      if (p.link) card.append(el("a", { className: "more", href: p.link, textContent: "View project →" }));
      grid.append(card);
    });
  } else if (CONFIG.showProjectPlaceholders) {
    for (let i = 1; i <= 3; i++) {
      const card = el("article", { className: "card project placeholder" });
      card.append(
        el("div", { className: "shot", textContent: "Screenshot placeholder" }),
        el("p", { className: "tag", textContent: "Development placeholder" }),
        el("h3", { textContent: `Project ${i}` }),
        el("p", { textContent: "Add an approved project name, platform and summary." })
      );
      grid.append(card);
    }
  } else {
    $("#work").hidden = true;
  }

  /* ---------- Contact details, social and legal links ---------- */
  const details = [
    ["Email", CONFIG.email, `mailto:${CONFIG.email}`],
    ["Phone", CONFIG.phone, `tel:${CONFIG.phone.replace(/[^\d+]/g, "")}`],
    ["Location", CONFIG.location, ""]
  ].filter(([, value]) => value);

  $$("[data-contact-list]").forEach((list) => {
    details.forEach(([label, value, href]) => {
      const item = el("li");
      item.append(el("span", { textContent: `${label}: ` }));
      item.append(href ? el("a", { href, textContent: value }) : value);
      list.append(item);
    });
    CONFIG.social.forEach((s) => {
      const item = el("li");
      item.append(el("a", { href: s.url, textContent: s.label, target: "_blank", rel: "noopener noreferrer" }));
      list.append(item);
    });
  });

  [["Privacy Policy", CONFIG.privacyUrl], ["Terms", CONFIG.termsUrl]].forEach(([label, url]) => {
    if (url) $("#legal").append(el("a", { href: url, textContent: label }));
  });

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Contact form ---------- */
  const form = $("#contact-form");
  const status = $("#form-status");
  const button = $("button[type=submit]", form);
  const openedAt = Date.now();

  const rules = {
    name: (v) => (v ? "" : "Please enter your name."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please enter a valid email address."),
    service: (v) => (v ? "" : "Please choose a service."),
    message: (v) => (v.length >= 10 ? "" : "Please tell us a little more (at least 10 characters).")
  };

  const validate = (field) => {
    const message = rules[field.name](field.value.trim());
    field.setAttribute("aria-invalid", String(Boolean(message)));
    $(`#${field.id}-error`).textContent = message;
    return !message;
  };

  const setStatus = (type, text) => {
    status.className = `form-status ${type}`;
    status.textContent = text;
  };

  Object.keys(rules).forEach((name) => {
    const field = form.elements[name];
    field.addEventListener("blur", () => { if (field.value) validate(field); });
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validate(field);
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setStatus("", "");

    const invalid = Object.keys(rules).map((n) => form.elements[n]).filter((f) => !validate(f));
    if (invalid.length) { invalid[0].focus(); return; }

    if (!CONFIG.formEndpoint) {
      setStatus("error", "Your message was not sent: this form isn't connected yet.");
      return;
    }

    // Basic bot checks. The form service must also filter spam and rate-limit.
    if (form.elements.website.value || Date.now() - openedAt < 3000) {
      setStatus("error", "Your message was not sent. Please wait a moment and try again.");
      return;
    }

    button.disabled = true;
    button.textContent = "Sending…";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const data = Object.fromEntries(new FormData(form));
      delete data.website;
      data._subject = `New website enquiry: ${data.service}`;
      data._template = "table";
      const response = await fetch(CONFIG.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
        signal: controller.signal
      });
      // FormSubmit can answer HTTP 200 and still refuse, so check its success flag.
      const result = await response.json();
      if (!response.ok || String(result.success) !== "true") {
        throw new Error(result.message || `HTTP ${response.status}`);
      }
      form.reset();
      setStatus("success", "Thank you. Your message has been sent.");
    } catch (error) {
      console.error(error);
      setStatus("error", "We couldn't send your message. Your details are still here, so please try again.");
    } finally {
      clearTimeout(timer);
      button.disabled = false;
      button.textContent = "Send Message";
    }
  });
});
