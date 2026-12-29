const filters = document.querySelector(".filters");
const search = filters.querySelector("input");
const diet = filters.querySelector("select");
const categories = [...filters.querySelectorAll("button")];
const summary = document.querySelector(".summary");
const reset = summary.querySelector(".reset");
const courses = [...document.querySelectorAll(".course")].map(section => ({
  section,
  category: section.querySelector("h2").textContent,
  dishes: [...section.querySelectorAll("article")].map(element => ({
    element,
    name: element.querySelector("h3").textContent.toLowerCase(),
    description: element.querySelector("p").textContent.toLowerCase()
  }))
}));

const params = new URLSearchParams(location.search);
let category = categories.find(button => button.textContent === params.get("category")) || categories[0];
search.value = params.get("q") || "";
diet.value = params.get("diet") || "";

function filterMenu() {
  // Return to the first match when someone changes a sticky filter mid-list.
  if (filters.parentElement.getBoundingClientRect().top < 0) {
    filters.parentElement.scrollIntoView({ behavior: "instant" });
  }
  const query = search.value.trim().toLowerCase();
  let count = 0;
  for (const button of categories) button.setAttribute("aria-pressed", String(button === category));
  for (const course of courses) {
    const matchesCategory = category === categories[0] || category.textContent === course.category;
    let visible = 0;
    for (const dish of course.dishes) {
      const matches = matchesCategory && (!diet.value || dish.element.classList.contains(diet.value))
        && (dish.name.includes(query) || dish.description.includes(query));
      dish.element.hidden = !matches;
      if (matches) visible++;
    }
    course.section.hidden = !visible;
    count += visible;
  }
  summary.querySelector("[role=status]").textContent = count === 1 ? "1 dish" : count + " dishes";
  document.querySelector(".empty").hidden = count !== 0;
  reset.hidden = !query && !diet.value && category === categories[0];

  // Keep filtered menus shareable on hosts that support URL updates.
  if (location.protocol !== "file:") {
    const url = new URL(location.href);
    url.search = "";
    if (query) url.searchParams.set("q", search.value.trim());
    if (diet.value) url.searchParams.set("diet", diet.value);
    if (category !== categories[0]) url.searchParams.set("category", category.textContent);
    history.replaceState(null, "", url);
  }
}

categories.forEach(button => button.addEventListener("click", () => {
  category = button;
  filterMenu();
}));
search.addEventListener("input", filterMenu);
diet.addEventListener("change", filterMenu);
reset.addEventListener("click", () => {
  category = categories[0];
  search.value = "";
  diet.value = "";
  filterMenu();
  search.focus();
});

filterMenu();
filters.hidden = false;
summary.hidden = false;

// Only dish names are saved. Guests can still use this list if storage is disabled.
const storageKey = "vgaardan.saved";
const savedDialog = document.querySelector("#saved");
const savedTrigger = document.querySelector(".saved-trigger");
const list = savedDialog.querySelector("ul");
const feedback = savedDialog.querySelector("[role=status]");
const saveButtons = new Map();
const saved = new Set();

function displaySaved() {
  savedTrigger.hidden = saved.size === 0;
  savedTrigger.querySelector("span").textContent = saved.size;
  feedback.textContent = "";
  list.replaceChildren();
  for (const [name, button] of saveButtons) {
    button.setAttribute("aria-pressed", String(saved.has(name)));
    button.title = saved.has(name) ? "Remove from saved dishes" : "Save this dish";
  }
  for (const name of saved) {
    const row = document.createElement("li");
    const remove = document.createElement("button");
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Remove " + name);
    remove.addEventListener("click", () => {
      const index = [...saved].indexOf(name);
      toggleDish(name);
      if (saved.size) list.children[Math.min(index, saved.size - 1)].querySelector("button").focus();
      else savedDialog.close();
    });
    row.append(name, remove);
    list.append(row);
  }
}

function toggleDish(name) {
  if (saved.has(name)) saved.delete(name);
  else saved.add(name);
  displaySaved();
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    // Keep the current page's in-memory list.
  }
}

for (const { dishes } of courses) {
  for (const { element } of dishes) {
    const name = element.querySelector("h3").textContent;
    const button = document.querySelector("#save-button").content.firstElementChild.cloneNode(true);
    button.setAttribute("aria-label", "Save " + name);
    button.addEventListener("click", () => toggleDish(name));
    const photo = document.createElement("div");
    photo.className = "dish-photo";
    photo.append(element.querySelector("img"), button);
    element.prepend(photo);
    saveButtons.set(name, button);
  }
}

function loadSaved() {
  try {
    const names = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(names)) return;
    saved.clear();
    for (const name of names) if (saveButtons.has(name)) saved.add(name);
    if (!saved.size && savedDialog.open) savedDialog.close();
  } catch {
    // Storage may be blocked or contain invalid data.
  }
  displaySaved();
}

loadSaved();
window.addEventListener("storage", event => {
  if (event.key === storageKey || event.key === null) loadSaved();
});
window.addEventListener("pageshow", event => {
  if (event.persisted) loadSaved();
});
connectDialog(".saved-trigger", savedDialog);
savedDialog.addEventListener("close", () => { feedback.textContent = ""; });
savedDialog.querySelector(".copy-list").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(["V Gaardan", ...saved].join("\n"));
    feedback.textContent = "List copied";
  } catch {
    feedback.textContent = "Select the dish names to copy them manually.";
  }
});
