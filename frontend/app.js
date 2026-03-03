const CONFIG_KEY = "urlshortener_config";

let config = { apiUrl: "", apiKey: "" };
let qrCode = null;

// DOM refs
const settingsPanel = document.getElementById("settings-panel");
const shortUrlCard = document.getElementById("short-url-card");
const destinationCard = document.getElementById("destination-card");
const updateCard = document.getElementById("update-card");
const apiUrlInput = document.getElementById("api-url");
const apiKeyInput = document.getElementById("api-key");
const shortUrlText = document.getElementById("short-url-text");
const currentUrlText = document.getElementById("current-url-text");
const newUrlInput = document.getElementById("new-url");
const statusMsg = document.getElementById("status-msg");

function loadConfig() {
  const saved = localStorage.getItem(CONFIG_KEY);
  if (saved) {
    config = JSON.parse(saved);
    apiUrlInput.value = config.apiUrl;
    apiKeyInput.value = config.apiKey;
  }
  return !!(config.apiUrl && config.apiKey);
}

function saveConfig() {
  config.apiUrl = apiUrlInput.value.trim().replace(/\/$/, "");
  config.apiKey = apiKeyInput.value.trim();
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

function showApp() {
  settingsPanel.classList.add("hidden");
  shortUrlCard.classList.remove("hidden");
  destinationCard.classList.remove("hidden");
  updateCard.classList.remove("hidden");

  const shortUrl = `${config.apiUrl}/r`;
  shortUrlText.textContent = shortUrl;

  if (qrCode) {
    qrCode.clear();
    qrCode.makeCode(shortUrl);
  } else {
    qrCode = new QRCode(document.getElementById("qrcode"), {
      text: shortUrl,
      width: 200,
      height: 200,
      colorDark: "#1a1a2e",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.H,
    });
  }

  fetchCurrentUrl();
}

async function fetchCurrentUrl() {
  currentUrlText.textContent = "Carregando...";
  currentUrlText.classList.remove("empty");

  try {
    const response = await fetch(`${config.apiUrl}/api/url`, {
      headers: { "x-api-key": config.apiKey },
    });

    if (response.status === 401) {
      showStatus("API Key inválida. Verifique as configurações.", "error");
      return;
    }

    const data = await response.json();

    if (data.url) {
      currentUrlText.textContent = data.url;
    } else {
      currentUrlText.textContent = "Nenhum destino configurado ainda.";
      currentUrlText.classList.add("empty");
    }
  } catch {
    currentUrlText.textContent = "Erro ao carregar destino.";
    currentUrlText.classList.add("empty");
  }
}

async function updateUrl() {
  const newUrl = newUrlInput.value.trim();

  if (!newUrl) {
    showStatus("Informe uma URL válida.", "error");
    return;
  }

  try {
    new URL(newUrl);
  } catch {
    showStatus("URL inválida. Certifique-se de incluir http:// ou https://", "error");
    return;
  }

  const btn = document.getElementById("update-btn");
  btn.disabled = true;
  btn.textContent = "Salvando...";

  try {
    const response = await fetch(`${config.apiUrl}/api/url`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": config.apiKey,
      },
      body: JSON.stringify({ url: newUrl }),
    });

    if (response.status === 401) {
      showStatus("API Key inválida. Verifique as configurações.", "error");
      return;
    }

    if (!response.ok) {
      const err = await response.json();
      showStatus(err.error || "Erro ao atualizar URL.", "error");
      return;
    }

    const data = await response.json();
    currentUrlText.textContent = data.url;
    currentUrlText.classList.remove("empty");
    newUrlInput.value = "";
    showStatus("Destino atualizado com sucesso!", "success");
  } catch {
    showStatus("Erro de conexão. Verifique a URL do API Gateway.", "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Salvar";
  }
}

function showStatus(message, type) {
  statusMsg.textContent = message;
  statusMsg.className = `status-msg ${type}`;
  statusMsg.classList.remove("hidden");
  setTimeout(() => statusMsg.classList.add("hidden"), 4000);
}

// Event listeners
document.getElementById("save-settings").addEventListener("click", () => {
  if (!apiUrlInput.value.trim() || !apiKeyInput.value.trim()) {
    alert("Preencha a URL do API Gateway e a API Key.");
    return;
  }
  saveConfig();
  showApp();
});

document.getElementById("open-settings").addEventListener("click", () => {
  shortUrlCard.classList.add("hidden");
  destinationCard.classList.add("hidden");
  updateCard.classList.add("hidden");
  settingsPanel.classList.remove("hidden");
});

document.getElementById("copy-btn").addEventListener("click", () => {
  const url = shortUrlText.textContent;
  navigator.clipboard.writeText(url).then(() => {
    const btn = document.getElementById("copy-btn");
    btn.textContent = "Copiado!";
    setTimeout(() => (btn.textContent = "Copiar"), 2000);
  });
});

document.getElementById("update-btn").addEventListener("click", updateUrl);

newUrlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") updateUrl();
});

// Initialize
if (loadConfig()) {
  showApp();
} else {
  settingsPanel.classList.remove("hidden");
}
