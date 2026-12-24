import {
  forgetSavedWish,
  hasSavedWish,
  loadSavedWish,
  saveWish,
} from "./vault.js?v=2";

const subject = "给好宝的圣诞树 · 收到一个新愿望";

export function setupWish(onSuccess, { endpoint, pageURL }) {
  const form = document.querySelector("#wish-form");
  const input = document.querySelector("#wish");
  const send = document.querySelector("#send-wish");
  const forget = document.querySelector("#forget");
  const delivery = document.querySelector("#delivery");

  if (!form || !input || !send || !forget || !delivery) {
    throw new Error("The Christmas wish form is incomplete.");
  }

  const service = new URL(endpoint);
  if (service.protocol !== "https:" || service.origin !== "https://formsubmit.co") {
    throw new Error("Unsupported wish delivery service.");
  }
  const recipient = decodeURIComponent(service.pathname.replace(/^\/ajax\//, ""));
  let sending = false;
  let savedMessage = "";
  let pendingMessage = "";
  const pendingNotice = "愿望已提交，等收件邮箱激活后就会转寄，无需重复发送。";
  let attempt = 0;

  function showStatus(message, fallbackMessage = "") {
    delivery.replaceChildren(document.createTextNode(message));
    if (!fallbackMessage) return;

    if (!recipient.includes("@")) return;
    const link = document.createElement("a");
    const body = encodeURIComponent(fallbackMessage);
    link.href = `mailto:${encodeURIComponent(recipient).replace("%40", "@")}?subject=${encodeURIComponent(subject)}&body=${body}`;
    link.textContent = "改用邮件寄出";
    delivery.append(document.createElement("br"), link);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;

    const message = input.value.trim();
    if (!message) {
      input.setCustomValidity("写下一句话，再把愿望寄出去吧。");
      input.reportValidity();
      return;
    }

    input.setCustomValidity("");
    if (message === pendingMessage) {
      showStatus(pendingNotice);
      return;
    }
    if (message === savedMessage) {
      showStatus("这个愿望已经寄出啦。");
      return;
    }

    sending = true;
    const currentAttempt = ++attempt;
    send.disabled = true;
    input.disabled = true;
    forget.disabled = true;
    send.setAttribute("aria-busy", "true");
    showStatus("正在把愿望送往星空……");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const payload = new URLSearchParams({
      _url: pageURL,
      _subject: subject,
      _template: "table",
      message,
    });

    try {
      const response = await fetch(service, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        },
        body: payload,
        signal: controller.signal,
      });
      const result = await response.json().catch(() => ({}));
      const delivered = result.success === true || result.success === "true";

      if (currentAttempt !== attempt) return;
      if (!response.ok || !delivered) {
        if (response.ok && /needs activation|activate form/i.test(result.message || "")) {
          // FormSubmit queues these submissions and forwards them after verification.
          pendingMessage = message;
          showStatus(pendingNotice);
        } else {
          showStatus("星光刚刚迷了路，愿望还没有寄出。", message);
        }
        return;
      }

      pendingMessage = "";
      savedMessage = message;
      const stored = await saveWish(message);
      showStatus(stored ? "愿望已经寄出，也加密留在了这台设备上。" : "愿望已经寄出。当前浏览器没有保存本地副本。");
      onSuccess?.(message);
    } catch (error) {
      if (currentAttempt !== attempt) return;
      const timedOut = error?.name === "AbortError";
      showStatus(
        timedOut
          ? "寄送等得有点久，愿望还没有确认送达。"
          : "现在连不上星空邮局，愿望还没有寄出。",
        message,
      );
    } finally {
      clearTimeout(timeout);
      sending = false;
      send.disabled = false;
      input.disabled = false;
      forget.disabled = false;
      send.removeAttribute("aria-busy");
    }
  });

  forget.addEventListener("click", () => {
    attempt += 1;
    forgetSavedWish();
    pendingMessage = "";
    savedMessage = "";
    input.value = "";
    input.setCustomValidity("");
    showStatus("这台设备上保存的愿望已经摘下。之前寄出的邮件不会被删除。");
    input.focus();
  });

  input.addEventListener("input", () => {
    input.setCustomValidity("");
    if (!sending) showStatus("");
  });

  return {
    async open() {
      if (sending) return;
      if (pendingMessage) {
        input.value = pendingMessage;
        showStatus(pendingNotice);
        return;
      }
      savedMessage = await loadSavedWish();
      input.value = savedMessage;
      showStatus(input.value ? "这是上次成功寄出的愿望。" : "");
      requestAnimationFrame(() => input.focus());
    },
    hasWish() {
      return hasSavedWish();
    },
  };
}
