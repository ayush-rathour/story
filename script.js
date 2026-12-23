"use strict";

/* ---------- Tabs ---------- */
const tabList = document.querySelector(".tabs");
const tabs = [...tabList.querySelectorAll('[role="tab"]')];
const panels = tabs.map((tab) =>
  document.getElementById(tab.getAttribute("aria-controls")),
);

// Slides the blue marker (.tabs::before) under the open tab
function moveMarker() {
  const tab = tabs.find((t) => t.getAttribute("aria-selected") === "true");
  tabList.style.setProperty("--w", `${tab.offsetWidth}px`);
  tabList.style.setProperty("--x", `${tab.offsetLeft}px`);
}

function selectTab(id) {
  tabs.forEach((tab, i) => {
    const active = panels[i].id === id;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[i].hidden = !active;
  });
  moveMarker();
}

const isPanel = (id) => panels.some((panel) => panel.id === id);

function scrollToPanel(id) {
  // The panels' scroll-margin-top keeps them clear of the tab bar.
  // Smoothness is skipped for people who prefer reduced motion.
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id).scrollIntoView({
    behavior: calm ? "auto" : "smooth",
    block: "start",
  });
}

// A tab picked from the bar: update the address without adding history entries
function openFromBar(id) {
  selectTab(id);
  history.replaceState(null, "", `#${id}`);
  // Every tab switch starts at the top of the new section
  scrollToPanel(id);
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => openFromBar(panels[i].id));
});

// Arrow keys, Home and End move between tabs
tabList.addEventListener("keydown", (event) => {
  const current = tabs.indexOf(event.target);
  if (current < 0) return;

  const next = {
    ArrowRight: (current + 1) % tabs.length,
    ArrowLeft: (current - 1 + tabs.length) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  }[event.key];
  if (next === undefined) return;

  event.preventDefault();
  tabs[next].focus();
  openFromBar(panels[next].id);
});

// In-page links such as "Let's talk" open the matching tab
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;

  const id = link.getAttribute("href").slice(1);
  if (!isPanel(id)) return;

  event.preventDefault();
  if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
  selectTab(id);
  scrollToPanel(id);
});

// Back, forward and hand-typed addresses
function showFromAddress() {
  const id = location.hash.slice(1);
  selectTab(isPanel(id) ? id : panels[0].id);
}
addEventListener("popstate", showFromAddress);
addEventListener("hashchange", showFromAddress);
showFromAddress();

// Keep the marker aligned when fonts load or the screen size changes
const resizeWatcher = new ResizeObserver(moveMarker);
[tabList, ...tabs].forEach((el) => resizeWatcher.observe(el));

/* ---------- Copy email ---------- */
const copyButton = document.getElementById("copy");
const email = document
  .querySelector('.address a[href^="mailto:"]')
  .getAttribute("href")
  .replace("mailto:", "");
const copyLabel = copyButton.textContent.trim();
let copyTimer;

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(email);
    copyButton.textContent = "Email copied";
  } catch {
    copyButton.textContent = "Couldn't copy. Select the address above.";
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => (copyButton.textContent = copyLabel), 2500);
});

/* ---------- Contact form ---------- */
const form = document.getElementById("form");
const statusLine = document.getElementById("form-status");
const sendButton = form.querySelector("button.btn");
const sendLabel = sendButton.textContent.trim();

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  sendButton.disabled = true;
  sendButton.textContent = "Sending…";
  statusLine.textContent = "";

  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message);

    form.reset();
    statusLine.textContent = "Message sent. I usually reply within a day.";
  } catch {
    // The typed message stays in the form so nothing is lost
    statusLine.textContent = `Message not sent. Try again, or email ${email}.`;
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = sendLabel;
  }
});

/* ---------- Case studies ---------- */
document.querySelectorAll("[data-case]").forEach((card) => {
  const box = document.getElementById(card.dataset.case);
  card.addEventListener("click", () => {
    box.showModal();
    box.scrollTop = 0;
  });
  // A click on the dimmed backdrop closes it; Esc works on its own
  box.addEventListener("click", (event) => {
    if (event.target !== box) return;
    const r = box.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      box.close();
  });
});