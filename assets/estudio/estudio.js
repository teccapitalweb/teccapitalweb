const menu = document.querySelector(".menu");
const nav = document.querySelector("#nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}
menu.addEventListener("click", () =>
  setMenu(menu.getAttribute("aria-expanded") !== "true"),
);
nav.addEventListener("click", () => setMenu(false));
document.addEventListener("click", (event) => {
  if (!event.target.closest(".mast")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});

const caseDialog = document.querySelector("#case");
const caseDemos = caseDialog.querySelectorAll("[data-case-demo]");
const shareableCases = new Set(["case-agroclub", "case-praxia"]);
let returnHash = "#casos";

function openCase(card) {
  const image = document.querySelector("#case-img");
  image.alt = card.dataset.photoAlt || "";
  image.src = card.dataset.photo;
  document.querySelector("#case-name").textContent = card.querySelector("h3").textContent;
  document.querySelector("#case-sector").textContent = card.querySelector(".discipline").textContent;
  document.querySelector("#case-head").textContent = card.dataset.title;
  document.querySelector("#case-detail").textContent = card.dataset.detail;
  document.querySelector("#case-use").textContent = card.dataset.use;
  const link = document.querySelector("#case-link");
  link.href = card.href;
  link.textContent = card.dataset.action;
  caseDemos.forEach(demo => { demo.hidden = demo.dataset.caseDemo !== card.id; });
  caseDialog.showModal();
  caseDialog.scrollTop = 0;
}

function openLinkedCase() {
  const id = location.hash.slice(1);
  if (shareableCases.has(id) && caseDialog.showModal) {
    openCase(document.getElementById(id));
  } else if (caseDialog.open) {
    caseDialog.close();
  }
}
window.addEventListener("hashchange", (event) => {
  const previousHash = new URL(event.oldURL).hash;
  returnHash = shareableCases.has(previousHash.slice(1)) ? "#casos" : previousHash;
  openLinkedCase();
});
document.addEventListener("DOMContentLoaded", openLinkedCase);

document.querySelectorAll(".project-print, [data-open]").forEach(link => {
  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !caseDialog.showModal) return;
    event.preventDefault();
    const card = link.dataset.open ? document.getElementById("case-" + link.dataset.open) : link;
    if (shareableCases.has(card.id)) {
      returnHash = location.hash;
      history.replaceState(history.state, "", "#" + card.id);
    }
    openCase(card);
  });
});
caseDialog.addEventListener("close", () => {
  if (shareableCases.has(location.hash.slice(1))) {
    const url = new URL(location.href);
    url.hash = returnHash;
    history.replaceState(history.state, "", url);
  }
});
caseDialog
  .querySelector(".close")
  .addEventListener("click", () => caseDialog.close());
caseDialog.addEventListener("click", (event) => {
  if (event.target !== caseDialog) return;
  const bounds = caseDialog.getBoundingClientRect();
  if (
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom
  )
    caseDialog.close();
});

const brief = document.querySelector("#brief");
const suggestions = [
  "Podemos empezar con un sprint para definir el producto.",
  "Podemos revisar el proceso y detectar dónde se duplica el trabajo.",
  "Podemos elegir una tarea concreta y probarla con tus datos.",
  "Podemos revisar el producto y priorizar el siguiente ciclo de mejoras.",
  "Podemos empezar por la identidad y los recorridos de tus usuarios.",
];
brief.elements.objetivo.addEventListener("change", (event) => {
  brief.querySelector(".suggestion").textContent =
    event.target.selectedOptions[0]?.dataset.hint || suggestions[event.target.selectedIndex];
});
brief.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = new FormData(brief);
  const lines = ["Hola, TEC Capital. Soy " + values.get("nombre").trim() + "."];
  const company = values.get("empresa").trim();
  if (company) lines.push("Empresa o proyecto: " + company);
  lines.push(
    "Objetivo: " + values.get("objetivo"),
    "Etapa: " + values.get("etapa"),
    "Reto: " + values.get("text").trim(),
  );
  const url = new URL(brief.action);
  url.searchParams.set("text", lines.join("\n"));
  window.location.assign(url.href);
});
