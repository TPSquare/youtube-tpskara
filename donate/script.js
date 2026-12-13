import dateStringToObject from "../internal/utilities/date-string-to-object.js";
import getLanguages, { getLastModifiedLanguages } from "../internal/utilities/get-languages.js";
const languages = await getLanguages();

const configAPI = `./config.json?t=${Date.now()}`;
const config = await fetch(configAPI).then((res) => res.json());

const [lock, lockNoti] = (() => {
  if (!config.lockDate) return [false, null];
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  if (config.unlockDate) {
    const unlockDate = dateStringToObject(config.unlockDate);
    if (now.getTime() >= unlockDate.getTime()) return [false, null];
  }

  const lockDate = dateStringToObject(config.lockDate);
  if (now.getTime() < lockDate.getTime()) return [false, null];
  if (!config.unlockDate) return [true, languages.longTermLock];
  return [true, languages.dateLock.replace("{X}", config.unlockDate)];
})();

document.getElementById("title").textContent = languages.noticesTitle + ":";
document.body.querySelector("#nav .request-list").textContent = languages.listOfRequests;

const noticesText = (() => {
  if (!lock) return languages.notices.map((e) => `<div>${formatNotice(e)}</div>`).join("");
  return [`<div>${lockNoti}</div>`, ...languages.reasonLock.map((e) => `<div>${e}</div>`)].join("");
})();
document.getElementById("notices").innerHTML = noticesText;

function formatNotice(notice) {
  while (notice.includes("*")) {
    notice = notice.replace("*", "<strong>");
    notice = notice.replace("*", "</strong>");
  }
  return notice;
}

const currentNoticesVersion = localStorage.getItem("notices-version");
const languagesVersion = await getLastModifiedLanguages();
if (currentNoticesVersion === languagesVersion && !lock)
  document.body.classList.remove("show-notices");

if (lock) {
  const main = document.body.querySelector("main");
  main.removeChild(document.getElementById("title"));
  document.getElementById("ok-btn").onclick = () => (window.location.href = "../requests");
} else
  document.getElementById("ok-btn").onclick = () => {
    document.body.classList.remove("show-notices");
    localStorage.setItem("notices-version", languagesVersion);
  };

document.body.querySelector("#nav .notices-btn").onclick = () => {
  document.body.classList.add("show-notices");
};
