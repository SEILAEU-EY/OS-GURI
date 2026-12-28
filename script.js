// Abre e fecha o menu em telas pequenas.
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav-links");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
    menuButton.textContent = isOpen ? "×" : "☰";
  });
}

// Atualiza automaticamente o ano do rodapé.
const yearElement = document.querySelector("#year");
if (yearElement) yearElement.textContent = new Date().getFullYear();


/* =========================================================
   Go Live: prévia local da captura de tela
   Esta versão ainda não envia vídeo para outros usuários.
   ========================================================= */
const startShareButton = document.querySelector("#start-share");
const stopShareButton = document.querySelector("#stop-share");
const previewVideo = document.querySelector("#screen-preview");
const localStreamCard = document.querySelector("#local-stream-card");
const liveEmpty = document.querySelector("#live-empty");
const shareFeedback = document.querySelector("#share-feedback");
const fullscreenButton = document.querySelector("#fullscreen-button");

let localScreenStream = null;

function stopLocalPreview() {
  if (localScreenStream) {
    localScreenStream.getTracks().forEach((track) => track.stop());
    localScreenStream = null;
  }

  if (previewVideo) previewVideo.srcObject = null;
  if (localStreamCard) localStreamCard.hidden = true;
  if (liveEmpty) liveEmpty.hidden = false;
  if (startShareButton) startShareButton.hidden = false;
  if (stopShareButton) stopShareButton.hidden = true;
  if (shareFeedback) shareFeedback.textContent = "A prévia é local e não será enviada para outras pessoas.";
}

if (startShareButton) {
  startShareButton.addEventListener("click", async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      shareFeedback.textContent = "Seu navegador não oferece captura de tela. Abra esta página em um navegador atualizado e em uma conexão segura (HTTPS).";
      return;
    }

    try {
      localScreenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false
      });

      previewVideo.srcObject = localScreenStream;
      localStreamCard.hidden = false;
      liveEmpty.hidden = true;
      startShareButton.hidden = true;
      stopShareButton.hidden = false;
      shareFeedback.textContent = "Prévia ativa somente neste navegador.";

      localScreenStream.getVideoTracks()[0].addEventListener("ended", stopLocalPreview, { once: true });
    } catch (error) {
      if (error.name === "NotAllowedError") {
        shareFeedback.textContent = "Compartilhamento cancelado ou não autorizado.";
      } else {
        shareFeedback.textContent = "Não foi possível iniciar a prévia. Tente novamente.";
      }
    }
  });
}

if (stopShareButton) {
  stopShareButton.addEventListener("click", stopLocalPreview);
}

if (fullscreenButton && previewVideo) {
  fullscreenButton.addEventListener("click", async () => {
    const target = previewVideo;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (target.requestFullscreen) {
        await target.requestFullscreen();
      }
    } catch (error) {
      shareFeedback.textContent = "Não foi possível abrir a tela cheia neste navegador.";
    }
  });
}

// Luz que acompanha o mouse nos cartões.
document.querySelectorAll(".feature-card, .download-card, .empty-state, .live-empty, .live-action-card, .live-safety").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const box = card.getBoundingClientRect();
    card.style.setProperty("--x", `${event.clientX - box.left}px`);
    card.style.setProperty("--y", `${event.clientY - box.top}px`);
  });
  card.addEventListener("pointerleave", () => {
    card.style.removeProperty("--x");
    card.style.removeProperty("--y");
  });
});

// Onda ao clicar nos botões.
document.querySelectorAll(".button, .small-button, .nav-links a, .menu-toggle, .feature-card").forEach((element) => {
  element.addEventListener("pointerdown", (event) => {
    const box = element.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - box.left}px`;
    ripple.style.top = `${event.clientY - box.top}px`;
    element.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});
