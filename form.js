const form = document.querySelector(".request-form");
const title = document.querySelector("#request-title");
const button = form.querySelector("button");
const status = form.querySelector(".form-status");
const topicGroup = form.querySelector(".form-topic");
const scheduleGroup = form.querySelector(".job-schedule");
const scheduleWrap = form.querySelector(".job-schedule-wrap");
const { phone, topic, schedule, message, consent } = form.elements;

let submitting = false;

function showTopic() {
  const isJob = topic.value === "job";
  if (!isJob) schedule.value = "";
  scheduleGroup.disabled = submitting || !isJob;
  scheduleWrap.dataset.visible = String(isJob);
  scheduleWrap.setAttribute("aria-hidden", String(!isJob));
  scheduleWrap.inert = !isJob;
  title.textContent = isJob ? "Отклик на вакансию" : "Заявка на охрану";
  button.textContent = submitting ? "Отправляем…" : isJob ? "Отправить отклик" : "Отправить заявку";
}

function showStatus(state = "", text = "") {
  if (state) status.dataset.state = state;
  else status.removeAttribute("data-state");
  status.textContent = text;
}

function setSubmitting(pending) {
  submitting = pending;
  for (const field of form.elements) field.disabled = pending;
  showTopic();
}

topicGroup.addEventListener("change", () => {
  showTopic();
  showStatus();
});

for (const link of document.querySelectorAll("[data-topic]")) {
  link.addEventListener("click", () => {
    if (submitting) return;
    topic.value = link.dataset.topic;
    schedule.value = link.dataset.schedule || "";
    showTopic();
    showStatus();
  });
}

phone.addEventListener("input", () => phone.setCustomValidity(""));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  showStatus("success", "Демонстрация завершена. Данные не отправлены.");
});
showTopic();
form.hidden = false;