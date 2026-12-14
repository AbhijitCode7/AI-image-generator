const PREFERENCES_KEY = "ai-image-generator-preferences-v1";
const HISTORY_DATABASE = "ai-image-generator-history";
const HISTORY_STORE = "images";
const CURRENT_SESSION_ID = window.crypto?.randomUUID?.() || `session-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const ICON_MARKUP = {
  sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
  settings: '<path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 1 1-2.4-2.4l.1-.1A1.7 1.7 0 0 0 4.2 12.1H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 1 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 1 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
  moon: '<path d="M20.5 15.2A8.6 8.6 0 0 1 8.8 3.5 8.8 8.8 0 1 0 20.5 15.2Z"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16.5 9"/>',
  warning: '<path d="M10.3 3.8 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.8a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 3h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  trash: '<path d="M4 7h16m-10 4v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3"/>',
  images: '<rect x="3" y="5" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12M6 15l3-3 3 3 2-2 3 3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/>',
  retry: '<path d="M20 11a8 8 0 0 0-14.8-4L4 9m0-5v5h5m-5 4a8 8 0 0 0 14.8 4L20 15m0 5v-5h-5"/>',
  cloud: '<path d="M7 18H6a4 4 0 1 1 .8-7.9A6 6 0 0 1 18 9a4.5 4.5 0 0 1 0 9h-1"/><path d="m9 16 3 3 5-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};

function iconMarkup(name, className = "ui-icon") {
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_MARKUP[name] || ICON_MARKUP.info}</svg>`;
}
const PUTER_CONFIG = {
  models: [
    {
      id: "gpt-image-2.6-flare",
      name: "GPT Image 2.6 Flare",
      description: "Speed-focused generation for posters and product imagery.",
      aspectRatios: ["1:1", "16:9", "9:16", "4:3", "3:4"]
    },
    {
      id: "gpt-image-2.6-sunburst",
      name: "GPT Image 2.6 Sunburst",
      description: "Higher-detail images with consistent visual elements.",
      aspectRatios: ["1:1", "16:9", "9:16", "4:3", "3:4"]
    }
  ],
  aspectRatios: [
    { id: "1:1", label: "1:1 — Square", ratio: { w: 1, h: 1 } },
    { id: "16:9", label: "16:9 — Landscape", ratio: { w: 16, h: 9 } },
    { id: "9:16", label: "9:16 — Portrait", ratio: { w: 9, h: 16 } },
    { id: "4:3", label: "4:3 — Standard landscape", ratio: { w: 4, h: 3 } },
    { id: "3:4", label: "3:4 — Standard portrait", ratio: { w: 3, h: 4 } }
  ],
  imageCounts: [1, 2, 3, 4],
  qualities: [
    { id: "low", label: "Low — faster" },
    { id: "medium", label: "Medium — balanced" },
    { id: "high", label: "High — more detail" }
  ]
};

const DEFAULT_PREFERENCES = {
  model: "gpt-image-2.6-flare",
  count: 1,
  aspectRatio: "1:1",
  quality: "medium",
  theme: "dark"
};

const elements = {
  promptForm: document.querySelector("#prompt-form"),
  promptInput: document.querySelector("#prompt-input"),
  promptCount: document.querySelector("#character-count"),
  promptHelperButton: document.querySelector("#prompt-helper-button"),
  promptSuggestions: document.querySelector(".prompt-suggestions"),
  promptHelperDialog: document.querySelector("#prompt-helper-dialog"),
  promptHelperForm: document.querySelector("#prompt-helper-form"),
  apiNotice: document.querySelector("#api-notice"),
  authAction: document.querySelector("#auth-action"),
  modelSelect: document.querySelector("#model-select"),
  modelDescription: document.querySelector("#model-description"),
  countSelect: document.querySelector("#count-select"),
  aspectSelect: document.querySelector("#aspect-select"),
  generateButton: document.querySelector("#generate-button"),
  settingsButton: document.querySelector("#settings-button"),
  settingsDialog: document.querySelector("#settings-dialog"),
  settingsForm: document.querySelector("#settings-form"),
  settingsModel: document.querySelector("#settings-model"),
  settingsCount: document.querySelector("#settings-count"),
  settingsAspect: document.querySelector("#settings-aspect"),
  settingsQuality: document.querySelector("#settings-quality"),
  settingsTheme: document.querySelector("#settings-theme"),
  themeToggle: document.querySelector(".theme-toggle"),
  emptyState: document.querySelector("#empty-state"),
  galleryGrid: document.querySelector("#gallery-grid"),
  galleryCaption: document.querySelector("#gallery-caption"),
  resultCount: document.querySelector("#result-count"),
  historyCount: document.querySelector("#history-count"),
  clearHistoryButton: document.querySelector("#clear-history-button"),
  previewDialog: document.querySelector("#preview-dialog"),
  previewImage: document.querySelector("#preview-image"),
  previewTitle: document.querySelector("#preview-title"),
  previewPrompt: document.querySelector("#preview-prompt"),
  previewDownload: document.querySelector("#preview-download"),
  toast: document.querySelector("#toast")
};

let preferences = readPreferences();
const serviceConfig = PUTER_CONFIG;
let galleryItems = [];
let generationBusy = false;
let puterSdkLoading = false;
let historyDatabasePromise = null;
let historyAvailable = true;
let toastTimer = null;
const imageUrls = new Set();

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFERENCES_KEY) ?? "{}");
    const value = saved && typeof saved === "object" ? saved : {};
    const merged = { ...DEFAULT_PREFERENCES, ...value };
    if (!Number.isInteger(Number(merged.count))) merged.count = DEFAULT_PREFERENCES.count;
    if (!["dark", "light", "system"].includes(merged.theme)) merged.theme = DEFAULT_PREFERENCES.theme;
    return merged;
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

function savePreferences() {
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  } catch {
    showToast("Settings could not be saved in this browser.", "error");
  }
}

function openHistoryDatabase() {
  if (!window.indexedDB) return Promise.reject(new Error("This browser does not support local image history."));
  if (!historyDatabasePromise) {
    historyDatabasePromise = new Promise((resolve, reject) => {
      const request = window.indexedDB.open(HISTORY_DATABASE, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(HISTORY_STORE)) {
          database.createObjectStore(HISTORY_STORE, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open local image history."));
      request.onblocked = () => reject(new Error("Local image history is blocked by another browser tab."));
    }).catch((error) => {
      historyDatabasePromise = null;
      throw error;
    });
  }
  return historyDatabasePromise;
}

async function saveHistoryRecord(item) {
  const database = await openHistoryDatabase();
  const record = {
    id: item.id,
    createdAt: item.createdAt,
    prompt: item.prompt,
    request: item.request,
    blob: item.blob,
    sessionId: item.sessionId
  };
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(HISTORY_STORE, "readwrite");
    transaction.objectStore(HISTORY_STORE).put(record);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("Could not save this image to history."));
    transaction.onabort = () => reject(transaction.error || new Error("Saving this image to history was interrupted."));
  });
}

async function loadHistoryRecords() {
  const database = await openHistoryDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(HISTORY_STORE, "readonly");
    const request = transaction.objectStore(HISTORY_STORE).getAll();
    request.onsuccess = () => resolve(request.result.sort((first, second) => second.createdAt - first.createdAt));
    request.onerror = () => reject(request.error || new Error("Could not read local image history."));
  });
}

async function clearHistoryRecords() {
  const database = await openHistoryDatabase();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(HISTORY_STORE, "readwrite");
    transaction.objectStore(HISTORY_STORE).clear();
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("Could not clear local image history."));
    transaction.onabort = () => reject(transaction.error || new Error("Clearing local image history was interrupted."));
  });
}

function createImageId() {
  return window.crypto?.randomUUID?.() || `image-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function setTheme(theme) {
  const useDark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.body.classList.toggle("dark-theme", useDark);
  elements.themeToggle.setAttribute("aria-label", useDark ? "Switch to light theme" : "Switch to dark theme");
  elements.themeToggle.title = useDark ? "Switch to light theme" : "Switch to dark theme";
}

function showToast(message, type = "info") {
  clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.className = `toast is-visible ${type === "error" ? "toast-error" : ""}`;
  toastTimer = window.setTimeout(() => {
    elements.toast.classList.remove("is-visible");
  }, 5000);
}

function setApiNotice(message, type = "info", authAction = "") {
  elements.apiNotice.className = `api-notice notice-${type}`;
  const icon = elements.apiNotice.querySelector(".notice-icon");
  icon.innerHTML = iconMarkup(type === "success" ? "check" : type === "warning" ? "warning" : "info");
  elements.apiNotice.querySelector(".notice-message").textContent = message;
  elements.authAction.textContent = authAction;
  elements.authAction.hidden = !authAction;
  elements.authAction.disabled = generationBusy;
}

function hasPuterSdk() {
  return Boolean(window.puter?.ai?.txt2img && window.puter?.auth?.isSignedIn);
}

function isPuterSignedIn() {
  try {
    return hasPuterSdk() && window.puter.auth.isSignedIn();
  } catch {
    return false;
  }
}

function updatePuterStatus() {
  if (!hasPuterSdk()) {
    if (puterSdkLoading) {
      setApiNotice("Connecting to Puter…", "info");
      return;
    }
    setApiNotice("Puter.js could not connect. Check your internet, then retry.", "warning", "Retry connection");
    return;
  }
  if (isPuterSignedIn()) {
    setApiNotice("Signed in to Puter. Image generation uses your Puter account allowance.", "success", "Sign out");
  } else {
    setApiNotice("Sign in with Puter to generate images.", "warning", "Sign in");
  }
}

function loadPuterSdk() {
  if (hasPuterSdk()) {
    updatePuterStatus();
    return;
  }
  if (puterSdkLoading) return;

  puterSdkLoading = true;
  setApiNotice("Connecting to Puter…", "info");
  const sdkScript = document.createElement("script");
  sdkScript.src = "https://js.puter.com/v2/";
  sdkScript.async = true;
  sdkScript.addEventListener("load", () => {
    puterSdkLoading = false;
    updatePuterStatus();
  }, { once: true });
  sdkScript.addEventListener("error", () => {
    puterSdkLoading = false;
    updatePuterStatus();
  }, { once: true });
  document.head.append(sdkScript);
}

function formatPuterError(error) {
  const code = String(error?.errorCode || error?.code || error?.error || "").toLowerCase();
  const status = Number(error?.status || error?.statusCode || 0);
  const detail = error?.message || error?.msg || "";

  if (!navigator.onLine) return "You appear to be offline. Reconnect and retry the image.";
  if (status === 401 || status === 403 || ["not_signed_in", "auth_required", "authentication_required", "unauthorized"].includes(code)) {
    return "Your Puter session needs sign-in. Sign in and retry the image.";
  }
  if (code === "insufficient_funds" || status === 402) {
    if (code === "subscription_required") {
      return "This Puter feature requires a paid plan. Check the model's requirements in your Puter account.";
    }
    return "Your Puter usage allowance is exhausted. Check your usage or billing in Puter, then try again.";
  }
  if (code === "subscription_required") {
    return "This Puter feature requires a paid plan. Check the model's requirements in your Puter account.";
  }
  if (code === "too_many_requests" || status === 429) {
    return "Puter is rate limiting requests. Wait a little while, then retry the failed image.";
  }
  if (code === "moderation_flagged") {
    return "Puter could not generate this prompt. Change the prompt and try again.";
  }
  if (code === "unsupported_origin") {
    return "Puter sign-in needs a website origin. Open this app on localhost or its GitHub Pages URL, not as a file.";
  }
  if (code === "popup_blocked") {
    return "The Puter sign-in popup was blocked. Allow popups for this site and try again.";
  }
  if (code === "auth_window_closed") {
    return "Sign-in was cancelled. Sign in with Puter before generating images.";
  }
  if (code === "phone_verification_required" || code === "card_verification_required") {
    return "Complete the requested account verification in the Puter sign-in window, then try again.";
  }
  if (code === "request_timeout") {
    return "Puter timed out while generating this image. Retry it.";
  }
  if (error instanceof TypeError || /failed to fetch|networkerror|load failed|network request/i.test(detail)) {
    return "The connection to Puter failed. Check your internet connection, then retry.";
  }
  if (code === "upstream_failed" || code.startsWith("upstream_")) {
    return detail || "The image provider could not complete this request. Retry it.";
  }
  if (code === "prompt_required") {
    return "Enter a prompt before generating images.";
  }
  if (!isPuterSignedIn()) {
    return "Puter sign-in is required. Sign in, then retry the image.";
  }
  return detail || "Image generation failed. Retry the image.";
}

function appendOptions(select, options, selectedValue, placeholder) {
  select.replaceChildren();
  if (placeholder) {
    const placeholderOption = document.createElement("option");
    placeholderOption.value = "";
    placeholderOption.textContent = placeholder;
    placeholderOption.disabled = true;
    select.append(placeholderOption);
  }
  for (const option of options) {
    const node = document.createElement("option");
    node.value = String(option.value);
    node.textContent = option.label;
    if (option.description) node.title = option.description;
    select.append(node);
  }
  if ([...select.options].some((option) => option.value === String(selectedValue))) {
    select.value = String(selectedValue);
  } else if (options.length > 0) {
    select.value = String(options[0].value);
  }
}

function modelOptions() {
  return (serviceConfig?.models ?? []).map((model) => ({
    value: model.id,
    label: model.name,
    description: model.description
  }));
}

function countOptions() {
  return (serviceConfig?.imageCounts ?? []).map((count) => ({ value: count, label: `${count} ${count === 1 ? "image" : "images"}` }));
}

function qualityOptions() {
  return (serviceConfig?.qualities ?? []).map((quality) => ({ value: quality.id, label: quality.label }));
}

function supportedRatios(modelId) {
  const model = serviceConfig?.models.find((item) => item.id === modelId);
  const supported = model?.aspectRatios ?? [];
  return (serviceConfig?.aspectRatios ?? [])
    .filter((ratio) => supported.includes(ratio.id))
    .map((ratio) => ({ value: ratio.id, label: ratio.label }));
}

function updateSettingsAspectOptions(preferred = elements.settingsAspect.value || preferences.aspectRatio) {
  const options = supportedRatios(elements.settingsModel.value || preferences.model);
  appendOptions(elements.settingsAspect, options, preferred, options.length ? null : "No supported ratios");
}

function updateMainAspectOptions(preferred = elements.aspectSelect.value || preferences.aspectRatio) {
  const options = supportedRatios(elements.modelSelect.value || preferences.model);
  appendOptions(elements.aspectSelect, options, preferred, options.length ? null : "No supported ratios");
  elements.aspectSelect.disabled = options.length === 0;
}

function updateModelDescription(select = elements.modelSelect, target = elements.modelDescription) {
  const model = serviceConfig?.models.find((item) => item.id === select.value);
  target.textContent = model?.description ?? "Select a supported model.";
}

function loadServiceConfig() {
  const preferredModel = serviceConfig.models.some((model) => model.id === preferences.model)
    ? preferences.model
    : serviceConfig.models[0].id;
  const preferredCount = serviceConfig.imageCounts.includes(Number(preferences.count)) ? Number(preferences.count) : 1;
  const preferredQuality = serviceConfig.qualities.some((quality) => quality.id === preferences.quality)
    ? preferences.quality
    : "medium";
  const preferredRatio = serviceConfig.aspectRatios.some((ratio) => ratio.id === preferences.aspectRatio)
    ? preferences.aspectRatio
    : "1:1";
  preferences = {
    ...preferences,
    model: preferredModel,
    count: preferredCount,
    quality: preferredQuality,
    aspectRatio: preferredRatio
  };

  appendOptions(elements.modelSelect, modelOptions(), preferredModel);
  appendOptions(elements.settingsModel, modelOptions(), preferredModel);
  appendOptions(elements.countSelect, countOptions(), preferredCount);
  appendOptions(elements.settingsCount, countOptions(), preferredCount);
  appendOptions(elements.settingsQuality, qualityOptions(), preferredQuality);
  updateMainAspectOptions(preferredRatio);
  elements.modelSelect.disabled = false;
  elements.countSelect.disabled = false;
  updateSettingsAspectOptions(preferredRatio);
  updateModelDescription();
  loadPuterSdk();
}

function updateCharacterCount() {
  elements.promptCount.textContent = `${elements.promptInput.value.length} / 4000`;
}

function setGenerationBusy(isBusy, label = "Generating…") {
  generationBusy = isBusy;
  elements.generateButton.disabled = isBusy;
  elements.generateButton.setAttribute("aria-busy", String(isBusy));
  elements.galleryGrid.setAttribute("aria-busy", String(isBusy));
  elements.generateButton.querySelector("span").textContent = isBusy ? label : "Generate";
  elements.authAction.disabled = isBusy;
  elements.clearHistoryButton.disabled = isBusy || !galleryItems.some((item) => item.saved);
}

function releaseGalleryImages() {
  for (const url of imageUrls) URL.revokeObjectURL(url);
  imageUrls.clear();
}

function getImageSource(result) {
  const source = typeof result === "string"
    ? result
    : result?.currentSrc || result?.src;
  if (typeof source !== "string" || !source) {
    throw new Error("Puter returned an image without a usable source.");
  }
  if (source.startsWith("data:image/")) return source;

  let parsed;
  try {
    parsed = new URL(source, window.location.href);
  } catch {
    throw new Error("Puter returned an invalid image source.");
  }
  if (!["https:", "http:", "blob:"].includes(parsed.protocol)) {
    throw new Error("Puter returned an unsupported image source.");
  }
  return parsed.href;
}

async function generatePuterImage(request) {
  const result = await window.puter.ai.txt2img(request.prompt, {
    model: request.model,
    quality: request.quality,
    ratio: request.ratio
  });
  return getImageSource(result);
}

function normalizeImageBlob(blob, source) {
  if (blob.type?.startsWith("image/")) return blob;
  const dataMime = /^data:(image\/[a-z0-9.+-]+)/i.exec(source || "")?.[1];
  const extensionMime = /\.(jpe?g|png|webp|gif|avif)(?:$|[?#])/i.exec(source || "")?.[1]?.toLowerCase();
  const mimeByExtension = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif" };
  return new Blob([blob], { type: dataMime || mimeByExtension[extensionMime] || "image/png" });
}

async function fetchImageBlob(source) {
  let response;
  try {
    response = await fetch(source);
  } catch (error) {
    if (!window.puter?.net?.fetch || !/^https?:/i.test(source)) {
      throw new Error("The image could not be fetched. Check your connection and retry.", { cause: error });
    }
    response = await window.puter.net.fetch(source);
  }
  if (!response.ok && window.puter?.net?.fetch && /^https?:/i.test(source)) {
    response = await window.puter.net.fetch(source);
  }
  if (!response.ok) throw new Error("Puter could not retrieve this image. Retry the download.");
  const blob = await response.blob();
  if (!blob.size) throw new Error("The image data was empty. Retry the download.");
  return normalizeImageBlob(blob, source);
}

function trackImageBlob(blob) {
  const imageUrl = URL.createObjectURL(blob);
  imageUrls.add(imageUrl);
  return imageUrl;
}

async function preserveGeneratedImage(item) {
  const remoteSource = item.imageSrc;
  try {
    item.blob = await fetchImageBlob(remoteSource);
    item.imageSrc = trackImageBlob(item.blob);
    await saveHistoryRecord(item);
    item.saved = true;
    item.historyError = "";
  } catch (error) {
    if (!item.blob) {
      item.historyError = "This image could not be copied into local history.";
      item.historyErrorDetail = formatPuterError(error);
      return;
    }
    item.historyError = "This image is available for now but could not be saved to local history.";
    item.historyErrorDetail = error?.message || "Browser storage may be full or unavailable.";
  }
}

async function downloadGeneratedImage(item, index) {
  const blob = item.blob || await fetchImageBlob(item.imageSrc);

  const extensions = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/svg+xml": "svg",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/avif": "avif"
  };
  const mimeType = blob.type.split(";")[0].trim().toLowerCase();
  const extension = extensions[mimeType] || "png";
  const downloadUrl = trackImageBlob(blob);
  const anchor = document.createElement("a");
  anchor.href = downloadUrl;
  anchor.download = `ai-image-${index + 1}.${extension}`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => {
    URL.revokeObjectURL(downloadUrl);
    imageUrls.delete(downloadUrl);
  }, 30_000);
}

function renderGallery() {
  const readyCount = galleryItems.filter((item) => item.status === "ready").length;
  const loadingCount = galleryItems.filter((item) => item.status === "loading").length;
  const savedCount = galleryItems.filter((item) => item.saved).length;
  const hasItems = galleryItems.length > 0;
  elements.emptyState.hidden = hasItems;
  elements.galleryGrid.hidden = !hasItems;
  elements.resultCount.hidden = !hasItems;
  elements.resultCount.textContent = loadingCount
    ? `${readyCount} ready · ${loadingCount} generating`
    : `${readyCount} ${readyCount === 1 ? "image" : "images"}`;
  elements.historyCount.textContent = historyAvailable ? `${savedCount} saved` : "History unavailable";
  elements.historyCount.title = historyAvailable ? "Saved in this browser" : "This browser could not open local image history";
  elements.clearHistoryButton.disabled = savedCount === 0 || generationBusy;
  elements.galleryGrid.replaceChildren(...galleryItems.map((item, index) => createGalleryCard(item, index)));
}

function createGalleryCard(item, index) {
  const card = document.createElement("article");
  card.className = `img-card ${item.status}`;
  card.dataset.saved = String(Boolean(item.saved));
  card.dataset.imageId = item.id;
  if (item.request?.ratio?.w && item.request?.ratio?.h) {
    card.style.setProperty("--card-ratio", `${item.request.ratio.w} / ${item.request.ratio.h}`);
  }

  if (item.status !== "ready") {
    const status = document.createElement("div");
    status.className = "status-container";
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    const errorIcon = document.createElement("span");
    errorIcon.className = "status-error-icon";
    errorIcon.innerHTML = iconMarkup("warning");
    const message = document.createElement("p");
    message.className = "status-text";
    message.textContent = item.status === "loading" ? item.message || "Generating image…" : item.message || "This image could not be generated.";
    status.append(spinner, errorIcon, message);
    if (item.status === "error") {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "retry-button";
      retry.dataset.action = "retry";
      retry.dataset.index = String(index);
      retry.disabled = generationBusy;
      retry.innerHTML = `${iconMarkup("retry")}<span>Retry</span>`;
      status.append(retry);
    }
    if (item.status === "loading" && item.batchProgress) {
      const progress = document.createElement("span");
      progress.className = "generation-progress";
      progress.textContent = item.batchProgress;
      status.append(progress);
    }
    card.append(status);
    card.setAttribute("aria-label", `Image ${index + 1}: ${item.status}`);
    return card;
  }

  const preview = document.createElement("button");
  preview.type = "button";
  preview.className = "preview-button";
  preview.dataset.action = "preview";
  preview.dataset.index = String(index);
  preview.setAttribute("aria-label", `Preview image ${index + 1} full size`);
  const image = document.createElement("img");
  image.className = "result-img";
  image.src = item.imageSrc;
  image.alt = `Generated image ${index + 1}: ${item.prompt.slice(0, 180)}`;
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("error", () => {
    item.status = "error";
    item.message = "The returned image could not be loaded.";
    item.imageSrc = null;
    renderGallery();
  }, { once: true });
  preview.append(image);

  const overlay = document.createElement("div");
  overlay.className = "img-overlay";
  const details = document.createElement("div");
  details.className = "img-card-details";
  const promptExcerpt = document.createElement("p");
  promptExcerpt.className = "img-card-prompt";
  promptExcerpt.textContent = item.prompt;
  const metadata = document.createElement("span");
  metadata.className = "img-card-metadata";
  const model = serviceConfig.models.find((candidate) => candidate.id === item.request?.model);
  const timeLabel = new Date(item.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  metadata.textContent = `${model?.name || "Generated image"} · ${item.request?.aspectRatio || "1:1"} · ${timeLabel}`;
  details.append(promptExcerpt, metadata);
  const download = document.createElement("button");
  download.type = "button";
  download.className = "img-download-btn";
  download.dataset.action = "download";
  download.dataset.index = String(index);
  download.setAttribute("aria-label", `Download image ${index + 1}`);
  download.title = "Download image";
  download.innerHTML = iconMarkup("download");
  const savedMarker = document.createElement("span");
  savedMarker.className = `saved-marker${item.saved ? " is-saved" : ""}`;
  savedMarker.innerHTML = item.saved
    ? `${iconMarkup("cloud")}<span>Saved</span>`
    : `${iconMarkup("clock")}<span>Session only</span>`;
  savedMarker.title = item.saved ? "Stored in browser history" : item.historyError || "Not saved to browser history";
  overlay.append(details, download);
  card.append(preview, savedMarker, overlay);
  card.setAttribute("aria-label", `Generated image ${index + 1}`);
  return card;
}

function setGalleryMessage(message) {
  elements.galleryCaption.textContent = message;
}

function shouldStopBatch(error) {
  const code = String(error?.errorCode || error?.code || error?.error || "").toLowerCase();
  const status = Number(error?.status || error?.statusCode || 0);
  return status === 402 || status === 429 || [
    "insufficient_funds",
    "subscription_required",
    "too_many_requests",
    "moderation_flagged",
    "prompt_required",
    "not_signed_in",
    "auth_required",
    "bad_request"
  ].includes(code);
}

async function ensurePuterSignedIn() {
  if (!hasPuterSdk()) throw new Error("Puter.js is unavailable. Check your connection and reload the page.");
  if (!isPuterSignedIn()) {
    setApiNotice("Sign in with Puter to continue.", "warning", "Sign in");
    await window.puter.auth.signIn();
  }
  if (!isPuterSignedIn()) throw new Error("Puter sign-in is required to generate images.");
  updatePuterStatus();
}

function makeImageRequest(prompt) {
  const ratio = serviceConfig.aspectRatios.find((item) => item.id === elements.aspectSelect.value);
  return {
    prompt,
    model: elements.modelSelect.value,
    count: Number(elements.countSelect.value),
    aspectRatio: ratio?.id,
    ratio: ratio?.ratio,
    quality: preferences.quality
  };
}

async function generateBatch(event) {
  event.preventDefault();
  if (generationBusy) return;

  const prompt = elements.promptInput.value.trim();
  elements.promptInput.setCustomValidity(prompt ? "" : "Enter a prompt before generating images.");
  if (!elements.promptForm.reportValidity()) return;
  const request = makeImageRequest(prompt);
  if (!request.model || !request.count || !request.aspectRatio || !request.ratio) {
    showToast("Choose a model, image count, and aspect ratio.", "error");
    return;
  }

  setGenerationBusy(true, "Signing in…");
  try {
    await ensurePuterSignedIn();
  } catch (error) {
    const message = formatPuterError(error);
    setGenerationBusy(false);
    setApiNotice(message, "warning", isPuterSignedIn() ? "Sign out" : "Sign in");
    showToast(message, "error");
    return;
  }

  const batchItems = Array.from({ length: request.count }, (_, index) => ({
    id: createImageId(),
    createdAt: Date.now() + index,
    sessionId: CURRENT_SESSION_ID,
    saved: false,
    status: "loading",
    message: "Waiting to generate…",
    batchProgress: `Image ${index + 1} of ${request.count}`,
    prompt,
    request: { ...request, count: 1 },
    index
  }));
  galleryItems.unshift(...batchItems);
  setGalleryMessage(`Generating ${request.count} ${request.count === 1 ? "image" : "images"}…`);
  renderGallery();
  setGenerationBusy(true);

  let terminalFailure = "";
  for (let index = 0; index < batchItems.length; index += 1) {
    const item = batchItems[index];
    if (terminalFailure) {
      item.status = "error";
      item.message = `Not attempted. ${terminalFailure}`;
      item.batchProgress = "Stopped after an earlier error";
      continue;
    }

    item.message = `Generating image ${index + 1} of ${batchItems.length}…`;
    item.batchProgress = `${index + 1} / ${batchItems.length}`;
    renderGallery();
    try {
      item.imageSrc = await generatePuterImage(item.request);
      item.message = "Saving to your history…";
      renderGallery();
      await preserveGeneratedImage(item);
      item.status = "ready";
      item.message = "Image ready";
    } catch (error) {
      item.status = "error";
      item.message = formatPuterError(error);
      if (shouldStopBatch(error)) terminalFailure = item.message;
    }
    renderGallery();
  }

  const ready = batchItems.filter((item) => item.status === "ready").length;
  const failed = batchItems.length - ready;
  const saved = batchItems.filter((item) => item.saved).length;
  setGalleryMessage(failed === 0
    ? `${ready} ${ready === 1 ? "image is" : "images are"} ready · ${saved} saved to this browser.`
    : `${ready} ready · ${failed} failed. Previous creations are preserved; retry failed images below.`);
  setGenerationBusy(false);
  renderGallery();
  updatePuterStatus();
  if (ready > 0) showToast(`${ready} ${ready === 1 ? "image is" : "images are"} ready · ${saved} saved to history.`);
  if (failed > 0) {
    const firstFailure = batchItems.find((item) => item.status === "error");
    showToast(firstFailure?.message || "Some images could not be generated. Retry from the gallery.", "error");
  } else if (ready > saved) {
    showToast("The images were generated, but browser storage could not save all of them. Download them before leaving this page.", "error");
  }
}

async function retryImage(index) {
  if (generationBusy) return;
  const item = galleryItems[index];
  if (!item || item.status !== "error") return;
  item.status = "loading";
  item.message = "Signing in…";
  setGenerationBusy(true, "Retrying…");
  renderGallery();
  try {
    await ensurePuterSignedIn();
    item.message = "Retrying image…";
    renderGallery();
    item.imageSrc = await generatePuterImage(item.request);
    item.message = "Saving to your history…";
    renderGallery();
    await preserveGeneratedImage(item);
    item.status = "ready";
    item.message = "Image ready";
    showToast(item.saved ? `Image ${index + 1} is ready and saved to history.` : `Image ${index + 1} is ready.`);
  } catch (error) {
    item.status = "error";
    item.message = formatPuterError(error);
    showToast(item.message, "error");
  }
  setGenerationBusy(false);
  renderGallery();
  updatePuterStatus();
  const ready = galleryItems.filter((galleryItem) => galleryItem.status === "ready").length;
  const failed = galleryItems.length - ready;
  setGalleryMessage(failed === 0
    ? `${ready} ${ready === 1 ? "image is" : "images are"} ready to preview or download.`
    : `${ready} ready · ${failed} failed. Retry failed images below.`);
}

function openImagePreview(index) {
  const item = galleryItems[index];
  if (!item || item.status !== "ready") return;
  elements.previewImage.src = item.imageSrc;
  elements.previewImage.alt = `Full-size generated image ${index + 1}`;
  elements.previewTitle.textContent = `Creation ${index + 1}`;
  elements.previewPrompt.textContent = item.prompt;
  elements.previewDownload.dataset.index = String(index);
  elements.previewDownload.href = item.imageSrc;
  elements.previewDialog.showModal();
}

async function restoreHistory() {
  try {
    const records = await loadHistoryRecords();
    galleryItems = records.filter((record) => record.blob && record.prompt && record.request).map((record) => {
      const blob = normalizeImageBlob(record.blob, "");
      return {
        ...record,
        blob,
        imageSrc: trackImageBlob(blob),
        status: "ready",
        saved: true,
        historyError: "",
        sessionId: record.sessionId || "previous-session"
      };
    });
    renderGallery();
    setGalleryMessage(galleryItems.length
      ? `${galleryItems.length} saved ${galleryItems.length === 1 ? "creation" : "creations"} restored from this browser.`
      : "Generated images will appear here. Your successful images will be saved in this browser.");
  } catch (error) {
    historyAvailable = false;
    renderGallery();
    setGalleryMessage("Local history is unavailable in this browser. Images can still be generated and downloaded.");
  }
}

async function clearSavedHistory() {
  if (generationBusy || !galleryItems.some((item) => item.saved)) return;
  if (!window.confirm("Clear saved image history from this browser? This cannot be undone.")) return;
  elements.clearHistoryButton.disabled = true;
  try {
    await clearHistoryRecords();
    for (const item of galleryItems) {
      if (item.saved && item.imageSrc?.startsWith("blob:")) {
        URL.revokeObjectURL(item.imageSrc);
        imageUrls.delete(item.imageSrc);
      }
    }
    galleryItems = galleryItems.filter((item) => !item.saved);
    renderGallery();
    setGalleryMessage(galleryItems.length
      ? "Saved history cleared. Unfinished images remain in this session."
      : "History cleared. Your next creations will appear here.");
    showToast("Saved image history cleared.");
  } catch (error) {
    elements.clearHistoryButton.disabled = false;
    showToast(error?.message || "Could not clear image history.", "error");
  }
}

function closeDialog(dialog) {
  if (dialog?.open) dialog.close();
}

elements.promptForm.addEventListener("submit", generateBatch);
elements.authAction.addEventListener("click", async () => {
  if (generationBusy) return;
  if (!hasPuterSdk()) {
    loadPuterSdk();
    return;
  }
  const wasSignedIn = isPuterSignedIn();
  elements.authAction.disabled = true;
  try {
    const authRequest = wasSignedIn ? window.puter.auth.signOut() : window.puter.auth.signIn();
    await authRequest;
    updatePuterStatus();
    showToast(wasSignedIn ? "Signed out of Puter." : "Signed in to Puter.");
  } catch (error) {
    const message = formatPuterError(error);
    updatePuterStatus();
    showToast(message, "error");
  }
});

elements.promptSuggestions.addEventListener("click", (event) => {
  const chip = event.target.closest("[data-prompt-suggestion]");
  if (!chip) return;
  const suggestion = chip.dataset.promptSuggestion;
  const current = elements.promptInput.value.trim();
  const nextPrompt = current ? `${current}${/[.,;:]$/.test(current) ? " " : ". "}${suggestion}` : suggestion;
  if (nextPrompt.length > 4000) {
    showToast("There is not enough room to add this suggestion. Shorten your prompt first.", "error");
    return;
  }
  elements.promptInput.value = nextPrompt;
  elements.promptInput.setCustomValidity("");
  updateCharacterCount();
  elements.promptInput.focus();
});

elements.promptInput.addEventListener("input", () => {
  elements.promptInput.setCustomValidity("");
  updateCharacterCount();
});

elements.modelSelect.addEventListener("change", () => {
  updateMainAspectOptions();
  updateModelDescription();
});

elements.settingsModel.addEventListener("change", () => updateSettingsAspectOptions());
elements.promptHelperButton.addEventListener("click", () => elements.promptHelperDialog.showModal());
elements.settingsButton.addEventListener("click", () => {
  elements.settingsModel.value = elements.modelSelect.value || preferences.model;
  elements.settingsCount.value = elements.countSelect.value || String(preferences.count);
  elements.settingsQuality.value = preferences.quality;
  elements.settingsTheme.value = preferences.theme;
  updateSettingsAspectOptions(elements.aspectSelect.value || preferences.aspectRatio);
  elements.settingsDialog.showModal();
});

elements.settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  preferences = {
    model: elements.settingsModel.value,
    count: Number(elements.settingsCount.value),
    aspectRatio: elements.settingsAspect.value,
    quality: elements.settingsQuality.value,
    theme: elements.settingsTheme.value
  };
  savePreferences();
  elements.modelSelect.value = preferences.model;
  elements.countSelect.value = String(preferences.count);
  updateMainAspectOptions(preferences.aspectRatio);
  updateModelDescription();
  setTheme(preferences.theme);
  closeDialog(elements.settingsDialog);
  showToast("Settings saved.");
});

elements.themeToggle.addEventListener("click", () => {
  const currentlyDark = document.body.classList.contains("dark-theme");
  preferences.theme = currentlyDark ? "light" : "dark";
  elements.settingsTheme.value = preferences.theme;
  setTheme(preferences.theme);
  savePreferences();
});

elements.promptHelperForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!elements.promptInput.value.trim()) {
    showToast("Add a subject to your prompt first.", "error");
    closeDialog(elements.promptHelperDialog);
    elements.promptInput.focus();
    return;
  }
  const additions = [...elements.promptHelperForm.querySelectorAll("input[name='enhancement']:checked")]
    .map((input) => input.value);
  if (additions.length === 0) {
    showToast("Select at least one visual detail to add.", "error");
    return;
  }
  const current = elements.promptInput.value.trim();
  const uniqueAdditions = additions.filter((addition) => !current.toLowerCase().includes(addition.toLowerCase()));
  if (uniqueAdditions.length === 0) {
    showToast("Those visual details are already in your prompt.");
    closeDialog(elements.promptHelperDialog);
    return;
  }
  const updatedPrompt = `${current}\n\nVisual direction: ${uniqueAdditions.join(", ")}.`;
  if (updatedPrompt.length > 4000) {
    showToast("There is not enough room to add those details. Shorten the prompt first.", "error");
    return;
  }
  elements.promptInput.value = updatedPrompt;
  updateCharacterCount();
  closeDialog(elements.promptHelperDialog);
  elements.promptInput.focus();
  showToast("Visual details added locally. Review the prompt before generating.");
});

elements.galleryGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const index = Number(button.dataset.index);
  if (button.dataset.action === "retry") retryImage(index);
  if (button.dataset.action === "preview") openImagePreview(index);
  if (button.dataset.action === "download") {
    const item = galleryItems[index];
    if (item?.status === "ready") downloadGeneratedImage(item, index).catch((error) => showToast(formatPuterError(error), "error"));
  }
});

elements.clearHistoryButton.addEventListener("click", clearSavedHistory);

elements.previewDownload.addEventListener("click", (event) => {
  event.preventDefault();
  const index = Number(elements.previewDownload.dataset.index);
  const item = galleryItems[index];
  if (item?.status === "ready") downloadGeneratedImage(item, index).catch((error) => showToast(formatPuterError(error), "error"));
});

document.addEventListener("click", (event) => {
  const closeButton = event.target.closest("[data-close-dialog]");
  if (closeButton) closeDialog(document.getElementById(closeButton.dataset.closeDialog));
});

for (const dialog of document.querySelectorAll("dialog.app-dialog")) {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

window.addEventListener("beforeunload", releaseGalleryImages);
window.addEventListener("online", () => {
  if (!hasPuterSdk()) loadPuterSdk();
  else updatePuterStatus();
});
window.addEventListener("offline", () => setApiNotice("You appear to be offline. Reconnect to generate images.", "warning"));
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (preferences.theme === "system") setTheme("system");
});

setTheme(preferences.theme);
updateCharacterCount();
loadServiceConfig();
restoreHistory();
