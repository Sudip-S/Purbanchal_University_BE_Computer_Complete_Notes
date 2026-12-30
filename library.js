"use strict";
const $ = (s) => document.querySelector(s);
const icons = {
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6 6 18",
  moon: "M20 15A9 9 0 0 1 9 3a9.3 9.3 0 1 0 11 12Z",
  sun: "M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  calc: "M5 3h14v18H5zM8 7h8M9 12h.2m5.8 0h.2M9 16h.2m5.8 0h.2",
  library: "M4 4v16M9 4v16M14 5l5 15",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  open: "M13 4h7v7m0-7-10 10M9 5H4v15h15v-5",
  bookmark: "M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z",
  search: "M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6",
  recent: "M3 5v6h6 M3 11a9 9 0 1 1 2 7M12 7v5l3 2",
  calendar: "M4 5h16v16H4zM4 10h16M8 3v4m8-4v4",
  file: "M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4",
  slides: "M3 4h18v13H3zM12 17v4m-4 0h8M7 13V9m5 4V7m5 6v-2",
};
function icon(name) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="' +
    icons[name] +
    '"/></svg>'
  );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
document
  .querySelectorAll("[data-close]")
  .forEach((el) => (el.onclick = () => el.closest("dialog").close()));

const notice = (message) => ($("#notice").textContent = message);
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("puc:" + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem("puc:" + key, JSON.stringify(value));
  } catch {
    notice("Browser storage unavailable. Changes may disappear after reload.");
  }
}
function theme(dark) {
  document.body.classList.toggle("dark", dark);
  $("#theme").innerHTML = icon(dark ? "sun" : "moon");
  $("#theme").ariaLabel = $("#theme").title = dark ? "Light mode" : "Dark mode";
}
theme(read("dark", matchMedia("(prefers-color-scheme: dark)").matches));
$("#theme").onclick = () => {
  const dark = !document.body.classList.contains("dark");
  theme(dark);
  write("dark", dark);
};

let view = "all";
const saved = new Set(read("saved", []));
const positions = new Map();
function lastPage(file) {
  const page = positions.get(file.path) ?? read("page:" + file.path, 1);
  return Number.isInteger(page) && page > 0 && page <= file.pages ? page : 1;
}
const pending = new Set();
let recent = read("recent", []);
const semester = $("#semester"),
  subject = $("#subject"),
  type = $("#type"),
  search = $("#search");
const matchesTerm = (f) =>
  !semester.value || String(f.semester) === semester.value;
function subjects() {
  const previous = subject.value;
  subject.replaceChildren(new Option("All subjects", ""));
  for (const name of new Set(files.filter(matchesTerm).map((f) => f.subject)))
    subject.add(new Option(name, name));
  if ([...subject.options].some((o) => o.value === previous))
    subject.value = previous;
}
function render() {
  const groups = {
    all: files,
    saved: files.filter((f) => saved.has(f.path)),
    recent: recent
      .map((path) => files.find((f) => f.path === path))
      .filter(Boolean),
  };
  for (const link of document.querySelectorAll("[data-view]")) {
    link.setAttribute("aria-pressed", link.dataset.view === view);
    link.querySelector("b").textContent = groups[link.dataset.view].length;
  }
  const words = search.value.toLowerCase().trim().split(/\s+/);
  const shown = groups[view].filter((f) => {
    const terms = [
      f.title,
      f.path,
      f.subject,
      f.type,
      f.format,
      f.subject === design ? "isd" : "",
      f.semester ? "semester " + f.semester : "",
      f.chapter ? "chapter " + f.chapter : "",
    ]
      .join(" ")
      .toLowerCase();
    return (
      matchesTerm(f) &&
      (!subject.value || subject.value === f.subject) &&
      (!type.value || f.type === type.value) &&
      words.every((w) => terms.includes(w))
    );
  });
  $("#heading").textContent = {
    all: "All resources",
    saved: "Bookmarks",
    recent: "Recently viewed",
  }[view];
  $("#total").textContent =
    shown.length + (shown.length === 1 ? " file" : " files");
  $("#reset").disabled = !(
    search.value ||
    semester.value ||
    subject.value ||
    type.value
  );
  const list = $("#list");
  list.replaceChildren();
  if (!shown.length) {
    const empty = document.createElement("p");
    empty.textContent = groups[view].length
      ? "No matches. Try clearing the filters."
      : view === "saved"
        ? "Select a bookmark beside a file to save it for offline study."
        : "Open or download a resource to see it here.";
    list.append(empty);
  }
  for (const f of shown) {
    const item = document.createElement("article");
    const bookmarked = saved.has(f.path);
    const open = f.pages
      ? '<button class="title"></button>'
      : '<a class="title" download></a>';
    item.innerHTML =
      '<div class="format ' +
      f.format +
      '">' +
      icon(f.format === "PPTX" ? "slides" : "file") +
      f.format +
      "</div>" +
      '<div class="info">' +
      open +
      "<small></small></div>" +
      '<button class="save" aria-pressed="' +
      bookmarked +
      '">' +
      icon("bookmark") +
      "</button>" +
      '<a class="download" download>' +
      icon("download") +
      "</a>";
    const title = item.querySelector(".title"),
      save = item.querySelector(".save"),
      download = item.querySelector(".download");
    title.textContent = (f.chapter ? "Ch. " + f.chapter + " · " : "") + f.title;
    item.querySelector("small").textContent = [
      f.semester && "Sem " + f.semester,
      f.subject,
      f.type,
      f.pages && f.pages + " pages",
    ]
      .filter(Boolean)
      .join("  ·  ");
    download.href = f.url;
    download.title = download.ariaLabel = "Download " + f.title;
    download.onclick = () => remember(f);
    if (f.pages) {
      const page = lastPage(f);
      if (page > 1) {
        const hint = document.createElement("div");
        hint.className = "resume";
        hint.textContent = "Resume on page " + page;
        item.querySelector(".info").append(hint);
      }
      title.onclick = () => {
        openPDF(f);
      };
    } else {
      title.href = f.url;
      title.onclick = () => remember(f);
    }
    save.ariaLabel = save.title =
      (bookmarked ? "Remove bookmark for " : "Save offline · ") + f.title;
    save.disabled = pending.has(f.path);
    save.onclick = () => bookmark(f);
    list.append(item);
  }
}
function remember(f) {
  recent = [f.path, ...recent.filter((path) => path !== f.path)].slice(0, 12);
  write("recent", recent);
  document.querySelector('[data-view="recent"] b').textContent = recent.length;
}
async function bookmark(f) {
  pending.add(f.path);
  render();
  const remove = saved.has(f.path);
  notice(remove ? "Removing bookmark…" : "Saving a copy for offline study…");
  try {
    if (!("serviceWorker" in navigator)) throw Error();
    await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((_, reject) => setTimeout(reject, 10000)),
    ]);
    const cache = await caches.open("pu-companion-books");
    if (remove) {
      await cache.delete(f.url);
      saved.delete(f.path);
    } else {
      await cache.add(f.url);
      saved.add(f.path);
    }
    notice(
      remove
        ? "Bookmark removed."
        : "Bookmarked and saved offline on this device.",
    );
    write("saved", [...saved]);
  } catch {
    notice(
      "Couldn’t update offline files. Check your connection and browser storage.",
    );
  } finally {
    pending.delete(f.path);
    render();
  }
}
function clearFilters() {
  search.value = semester.value = type.value = subject.value = "";
  subjects();
  notice("");
  render();
}
$("#reset").onclick = clearFilters;
semester.onchange = () => {
  subjects();
  render();
};
subject.onchange = type.onchange = search.oninput = render;
document.querySelectorAll("[data-view]").forEach(
  (el) =>
    (el.onclick = () => {
      view = el.dataset.view;
      clearFilters();
    }),
);
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !document.querySelector("dialog[open]") &&
    e.target !== search &&
    !e.ctrlKey &&
    !e.metaKey
  ) {
    e.preventDefault();
    search.focus();
  }
});
subjects();
render();

const reader = $("#reader"),
  canvas = $("#sheet canvas"),
  statusText = $("#sheet p");
let activeFile,
  task,
  pdf,
  number,
  scale,
  painting,
  sequence = 0;
async function paint() {
  if (!pdf) return;
  const token = ++sequence;
  painting?.cancel();
  $("#share").disabled = true;
  $("#manualLink").hidden = true;
  $("#progress").textContent = "";
  $("#restart").disabled = number === 1;
  $("#prev").disabled = number === 1;
  $("#next").disabled = number === pdf.numPages;
  $("#less").disabled = scale <= 1;
  $("#more").disabled = scale >= 2.5;
  $("#page").value = number;
  canvas.hidden = true;
  statusText.textContent = "Opening page…";
  try {
    const page = await pdf.getPage(number);
    if (sequence !== token) return;
    const width = ($("#sheet").clientWidth - 28) * scale;
    const size = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({
      scale: Math.min(
        (width * 2) / size.width,
        3600 / Math.max(size.width, size.height),
      ),
    });
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.style.width = width + "px";
    painting = page.render({
      canvasContext: canvas.getContext("2d"),
      viewport,
    });
    await painting.promise;
    if (sequence !== token) return;
    statusText.textContent = "";
    canvas.hidden = false;
    $("#sheet").scrollTo(0, 0);
    // Record only rendered pages, never a failed or superseded request.
    if (lastPage(activeFile) !== number) {
      positions.set(activeFile.path, number);
      write("page:" + activeFile.path, number);
    }
    $("#original").href = activeFile.url + "#page=" + number;
    $("#progress").textContent = "Page " + number + " of " + pdf.numPages;
    $("#share").disabled = false;
  } catch {
    if (token === sequence)
      statusText.textContent =
        "Couldn’t display this page. Open the original PDF using the arrow above.";
  }
}
async function openPDF(f, requestedPage = lastPage(f)) {
  const token = ++sequence;
  activeFile = f;
  $("#progress").textContent = "";
  $("#manualLink").hidden = true;
  $("#restart").disabled = $("#share").disabled = true;
  $("#docTitle").textContent = f.title;
  $("#original").href = $("#download").href = f.url;
  canvas.hidden = true;
  statusText.textContent = "Opening PDF…";
  $("#pages").textContent = "";
  $("#page").value = "";
  for (const el of reader.querySelectorAll(".controls button, input"))
    el.disabled = true;
  reader.showModal();
  try {
    const lib = await import("./vendor/pdf.min.mjs");
    if (sequence !== token) return;
    lib.GlobalWorkerOptions.workerSrc = new URL(
      "./vendor/pdf.worker.min.mjs",
      location.href,
    ).href;
    task = lib.getDocument({
      url: f.url,
      isEvalSupported: false,
      disableRange: true,
      useSystemFonts: true,
    });
    const doc = await task.promise;
    if (sequence !== token) return;
    pdf = doc;
    remember(f);
    number = requestedPage;
    if (!Number.isInteger(number) || number < 1 || number > doc.numPages)
      number = 1;
    scale = 1;
    $("#pages").textContent = "/ " + pdf.numPages;
    $("#page").max = pdf.numPages;
    $("#page").disabled = false;
    paint();
  } catch {
    if (sequence === token)
      statusText.textContent =
        "Couldn’t open this file. Connect to the internet or use a bookmarked PDF.";
  }
}
reader.onclose = () => {
  ++sequence;
  painting?.cancel();
  task?.destroy();
  pdf = task = painting = null;
  canvas.width = 0;
  render();
  const trigger = [...document.querySelectorAll("#list .title")].find(
    (el) => el.closest("article").querySelector(".download").getAttribute("href") === activeFile.url,
  );
  trigger?.focus({ preventScroll: true });
};
$("#restart").onclick = () => {
  number = 1;
  paint();
};
reader.addEventListener("keydown", (event) => {
  if (!pdf || event.target instanceof HTMLInputElement ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    $(event.key === "ArrowLeft" ? "#prev" : "#next").click();
  }
});
$("#share").onclick = async () => {
  const token = sequence;
  const url = new URL(location.pathname, location.origin);
  url.hash = new URLSearchParams({ pdf: activeFile.path, page: number });
  try {
    await navigator.clipboard.writeText(url.href);
    if (token === sequence) $("#progress").textContent = "Link copied";
  } catch {
    if (token !== sequence) return;
    const field = $("#manualLink");
    field.value = url.href;
    field.hidden = false;
    field.select();
    $("#progress").textContent = "Copy below";
  }
};

function followPageLink() {
  const params = new URLSearchParams(location.hash.slice(1));
  if (!params.has("pdf")) return;
  // Resolve only catalog entries. A shared URL cannot supply an arbitrary file.
  const file = files.find((f) => f.pages && f.path === params.get("pdf"));
  const page = Number(params.get("page"));
  history.replaceState(null, "", location.pathname + location.search);
  if (!file || !Number.isInteger(page) || page < 1 || page > file.pages) {
    notice("This page link is invalid. Choose a PDF from the library.");
    return;
  }
  if (reader.open) {
    reader.addEventListener("close", () => openPDF(file, page), { once: true });
    reader.close();
  } else openPDF(file, page);
}
window.addEventListener("hashchange", followPageLink);
followPageLink();
$("#prev").onclick = () => {
  number--;
  paint();
};
$("#next").onclick = () => {
  number++;
  paint();
};
$("#page").onchange = (e) => {
  number = Math.min(pdf.numPages, Math.max(1, Math.trunc(+e.target.value)));
  paint();
};
$("#less").onclick = () => {
  scale -= 0.25;
  paint();
};
$("#more").onclick = () => {
  scale += 0.25;
  paint();
};

const date = $("#examDate"),
  examName = $("#examName");
let exam = read("exam", null);
function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
function countdown() {
  const area = $("#countdown");
  area.textContent = "";
  if (exam) {
    const days = (Date.parse(exam.date) - Date.parse(today())) / 86400000;
    const strong = document.createElement("strong");
    strong.textContent =
      days === 0
        ? "Today"
        : days < 0
          ? "Exam passed"
          : days === 1
            ? "Tomorrow"
            : days + " days left";
    area.append(strong, exam.name + " · " + exam.date);
  } else area.textContent = "Keep your next exam date in sight.";
  $("#schedule").textContent = exam ? "Edit exam" : "+ Set exam date";
}
$("#schedule").onclick = () => {
  date.min = today();
  date.value = exam?.date || "";
  examName.value = exam?.name || "";
  $("#remove").hidden = !exam;
  $("#examModal").showModal();
};
function setExam(value) {
  exam = value;
  write("exam", exam);
  countdown();
  $("#examModal").close();
}
$("#examForm").onsubmit = (e) => {
  e.preventDefault();
  setExam({ name: examName.value.trim(), date: date.value });
};
$("#remove").onclick = () => setExam(null);
countdown();
setInterval(countdown, 60000);

const points = {
  "A+": 4,
  A: 3.75,
  "B+": 3.5,
  B: 3,
  "C+": 2.5,
  C: 2,
  D: 1.75,
  F: 0,
};
function calculate() {
  let credits = 0,
    sum = 0;
  for (const row of $("#courses").children) {
    const input = row.querySelector("input"),
      grade = row.querySelector("select").value;
    if (!grade) continue;
    if (!input.checkValidity()) {
      $("#score").value = "Check credits";
      return;
    }
    credits += +input.value;
    sum += points[grade] * input.value;
  }
  $("#score").value = credits ? (sum / credits).toFixed(2) : "—";
}
function addCourse() {
  const row = document.createElement("div");
  row.innerHTML =
    '<span></span><input type="number" min="0.01" max="100" step="0.01" required value="3" aria-label="Credits"><select aria-label="Grade"><option value="">Grade</option></select><button aria-label="Remove subject">' +
    icon("close") +
    "</button>";
  Object.keys(points).forEach((g) =>
    row.querySelector("select").add(new Option(g, g)),
  );
  row.querySelector("button").onclick = () => {
    row.remove();
    if (!$("#courses").children.length) addCourse();
    labelCourses();
    calculate();
  };
  $("#courses").append(row);
  labelCourses();
}
function labelCourses() {
  $("#courses")
    .querySelectorAll("span")
    .forEach((el, i) => (el.textContent = "Subject " + (i + 1)));
}
$("#courses").oninput = calculate;
$("#add").onclick = addCourse;
$("#gpa").onclick = () => $("#calculator").showModal();
for (let i = 0; i < 4; i++) addCourse();
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => notice("Offline access unavailable in this browser."));
