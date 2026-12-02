const flows = [
  ["Bitácora de parcela", "Elegir parcela", "Anotar actividad", "Revisar bitácora"],
  ["Agenda del consultorio", "Elegir paciente", "Agendar cita", "Abrir expediente"],
  ["Acceso al gimnasio", "Identificar socio", "Revisar membresía", "Consultar acceso"],
];
const projectButtons = [...document.querySelectorAll(".project-switch button")];
const flowFields = ["flow-name", "step1", "step2", "step3"].map(id => document.getElementById(id));
for (const button of projectButtons) {
  button.addEventListener("click", () => {
    const flow = flows[Number(button.dataset.project)];
    projectButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    flowFields.forEach((field, index) => { field.textContent = flow[index]; });
    document.getElementById("crumb").textContent = button.textContent.trim();
  });
}
