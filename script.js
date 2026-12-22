// Tabs: the URL hash (#story, #log, ...) picks the open sheet
const tabs = [...document.querySelectorAll('[role="tab"]')];

function show(tab, remember) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.setAttribute("aria-pressed", on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  if (remember)
    history.replaceState(null, "", "#" + tab.getAttribute("aria-controls"));
}
const fromHash = () =>
  tabs.find((t) => "#" + t.getAttribute("aria-controls") === location.hash) ||
  tabs[0];

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => {
    show(tab, true);
    // While the bar floats, start the new tab from its top
    if (tab.parentElement.classList.contains("floating"))
      document
        .getElementById(tab.getAttribute("aria-controls"))
        .scrollIntoView();
  });
  tab.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    show(next, true);
    next.focus();
  });
});
addEventListener("hashchange", () => show(fromHash()));
show(fromHash());

// The form opens the visitor's email app with the message filled in
document.getElementById("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const body = `${data.get("message")}\n\nFrom ${data.get("name")}`;
  location.href =
    "mailto:ayushrathour.dev@gmail.com?subject=" +
    encodeURIComponent(data.get("subject")) +
    "&body=" +
    encodeURIComponent(body);
});

document.getElementById("copy").addEventListener("click", async (e) => {
  const button = e.currentTarget;
  try {
    await navigator.clipboard.writeText("ayushrathour.dev@gmail.com");
    button.textContent = "Email copied";
  } catch {
    button.textContent = "Couldn't copy, select the address";
  }
});

// Tab bar floats once it reaches the top of the screen
const bar = document.querySelector(".tabs");
const float = () =>
  bar.classList.toggle("floating", bar.getBoundingClientRect().top <= 12);
addEventListener("scroll", float, { passive: true });
float();
