// The install box's tabs for Windows and Linux, opened on the visitor's own system, the copy buttons on commands, and the docs' page list.
const agent = navigator.userAgent;
if (/Android|iPhone|iPad/.test(agent)) document.documentElement.dataset.device = "phone";

for (const box of document.querySelectorAll(".install")) {
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  const panels = [...box.querySelectorAll('[role="tabpanel"]')];

  tabs.forEach((tab, i) => {
    tab.id = `install-tab-${tab.dataset.os}`;
    panels[i].id = `install-${tab.dataset.os}`;
    tab.setAttribute("aria-controls", panels[i].id);
    panels[i].setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => select(i));
    tab.addEventListener("keydown", (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      const next = (i + step + tabs.length) % tabs.length;
      select(next);
      tabs[next].focus();
    });
  });

  function select(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }

  const mine = /Windows/.test(agent) ? "windows" : "linux";
  select(tabs.findIndex((tab) => tab.dataset.os === mine));
}

for (const button of document.querySelectorAll(".copy")) {
  button.addEventListener("click", async () => {
    const code = button.parentElement.querySelector("code");
    try {
      await navigator.clipboard.writeText(code.textContent);
    } catch {
      getSelection().selectAllChildren(code); // no clipboard here: select it for the visitor to copy
      return;
    }
    button.dataset.copied = "";
    button.setAttribute("aria-label", "Copied");
    setTimeout(() => {
      delete button.dataset.copied;
      button.setAttribute("aria-label", "Copy the command");
    }, 1500);
  });
}

// On a phone the docs' page list is one row that scrolls sideways: bring the page being read into view.
const current = document.querySelector('.pages [aria-current="page"]');
const row = current?.parentElement;
if (row && row.scrollWidth > row.clientWidth) row.scrollLeft = current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2;
