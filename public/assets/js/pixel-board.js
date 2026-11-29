// Joshua Babelonia — Community Canvas: choose a color, then click a tile to place a pixel.
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const COLS = 24;
  const ROWS = 24;
  const POLL_MS = 5000;
  const cleanText = (value, limit) => String(value || "")
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, limit);

  document.addEventListener("DOMContentLoaded", () => {
    const board = $("#pixel-board");
    const frame = $("#pixel-board-frame");
    const status = $("#pixel-board-status");
    const selectedLabel = $("#pixel-selected-label");
    const colorOptions = $("#pixel-color-options");
    const customColor = $("#pixel-custom-color");
    const flash = $("#pixel-shot-flash");
    const contributors = $("#pixel-contributors");
    const comments = $("#pixel-comments");
    const commentForm = $("#pixel-comment-form");
    const commentMessage = $("#pixel-comment-message");
    const commentName = $("#pixel-comment-name");
    const commentLength = $("#pixel-comment-length");
    const pixelCount = $("#pixel-board-count");
    const contributorCount = $("#pixel-contributor-count");
    if (!board || !frame || !colorOptions || !customColor || !commentForm) return;

    const randomId = () => {
      const bytes = new Uint8Array(16);
      if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
      else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
      return [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
    };
    const getStored = (key, fallback = "") => {
      try { return localStorage.getItem(key) ?? fallback; } catch (_) { return fallback; }
    };
    const setStored = (key, value) => {
      try { localStorage.setItem(key, value); } catch (_) {}
    };

    let visitorId = getStored("joshuaPortfolioVisitorId");
    if (!/^[a-f0-9]{32}$/i.test(visitorId)) {
      visitorId = randomId();
      setStored("joshuaPortfolioVisitorId", visitorId);
    }
    const fallbackName = "Guest_" + visitorId.slice(-4).toUpperCase();
    let displayName = cleanText(getStored("joshuaPortfolioDisplayName", fallbackName), 18) || fallbackName;
    let selectedColor = getStored("joshuaPixelColor", "#38bdf8");
    if (!/^#[0-9a-f]{6}$/i.test(selectedColor)) selectedColor = "#38bdf8";

    let sending = false;
    let lastBoardFingerprint = "";
    let currentBoardDay = "";
    let pixels = [];
    let commentsData = [];
    const cells = new Map();

    if (commentName) commentName.value = displayName === fallbackName ? "" : displayName;
    customColor.value = selectedColor;

    // Build an accessible 24 × 24 canvas. Each tile is a direct placement target.
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "pixel-cell";
        cell.setAttribute("role", "gridcell");
        cell.setAttribute("aria-label", "Empty square " + (x + 1) + ", " + (y + 1) + ". Click to place your selected color.");
        cell.dataset.x = String(x);
        cell.dataset.y = String(y);
        cell.addEventListener("click", () => placePixel(x, y, cell));
        board.appendChild(cell);
        cells.set(x + "," + y, cell);
      }
    }

    function applyColor(color) {
      selectedColor = color.toLowerCase();
      setStored("joshuaPixelColor", selectedColor);
      $$(".pixel-color-chip", colorOptions).forEach(button => {
        button.classList.toggle("active", button.dataset.color.toLowerCase() === selectedColor);
      });
      customColor.value = selectedColor;
      board.style.setProperty("--selected-pixel-color", selectedColor);
      if (selectedLabel) selectedLabel.textContent = "Selected " + selectedColor.toUpperCase() + " · choose any square";
    }

    $$(".pixel-color-chip", colorOptions).forEach(button => {
      button.addEventListener("click", () => applyColor(button.dataset.color));
    });
    customColor.addEventListener("input", () => {
      selectedColor = customColor.value.toLowerCase();
      $$(".pixel-color-chip", colorOptions).forEach(button => button.classList.remove("active"));
      setStored("joshuaPixelColor", selectedColor);
      board.style.setProperty("--selected-pixel-color", selectedColor);
      if (selectedLabel) selectedLabel.textContent = "Custom color " + selectedColor.toUpperCase() + " · choose any square";
    });
    applyColor(selectedColor);

    function renderPixels(nextPixels) {
      const normalized = Array.isArray(nextPixels) ? nextPixels : [];
      const initialLoad = !lastBoardFingerprint;
      const previous = new Map(pixels.map(item => [item.x + "," + item.y, String(item.placedAt || "") + "|" + item.color]));
      const fingerprint = normalized
        .map(item => [item.x, item.y, item.color, item.placedAt].join(":"))
        .join("|");
      if (fingerprint === lastBoardFingerprint) return;
      lastBoardFingerprint = fingerprint;

      cells.forEach(cell => {
        cell.style.backgroundColor = "";
        cell.classList.remove("has-pixel", "is-placing", "is-new-pixel");
        cell.removeAttribute("title");
        cell.setAttribute(
          "aria-label",
          "Empty square " + (Number(cell.dataset.x) + 1) + ", " + (Number(cell.dataset.y) + 1) + ". Click to place your selected color."
        );
      });

      normalized.forEach(item => {
        const key = item.x + "," + item.y;
        const cell = cells.get(key);
        if (!cell) return;
        cell.style.backgroundColor = item.color;
        cell.classList.add("has-pixel");
        cell.title = (item.name || "Guest") + " placed this pixel";
        cell.setAttribute(
          "aria-label",
          "Pixel " + (item.x + 1) + ", " + (item.y + 1) + " placed by " + (item.name || "Guest") + ". Click to change its color."
        );
        const signature = String(item.placedAt || "") + "|" + item.color;
        if (!initialLoad && previous.get(key) !== signature) {
          cell.classList.remove("is-new-pixel");
          void cell.offsetWidth;
          cell.classList.add("is-new-pixel");
          window.setTimeout(() => cell.classList.remove("is-new-pixel"), 700);
        }
      });

      if (pixelCount) pixelCount.textContent = normalized.length + " PIXELS";
      pixels = normalized;
    }

    function renderContributors(list) {
      if (!contributors) return;
      const people = Array.isArray(list) ? list : [];
      if (contributorCount) contributorCount.textContent = String(people.length);
      contributors.replaceChildren();
      if (!people.length) {
        const empty = document.createElement("p");
        empty.className = "pixel-empty-state";
        empty.textContent = "Your name could be the first here.";
        contributors.appendChild(empty);
        return;
      }
      people.slice(0, 8).forEach(person => {
        const row = document.createElement("div");
        row.className = "pixel-contributor-row";
        const dot = document.createElement("span");
        dot.className = "pixel-contributor-dot";
        dot.style.backgroundColor = person.color || "#38bdf8";
        const name = document.createElement("strong");
        name.textContent = person.name || "Guest";
        const total = document.createElement("span");
        total.className = "pixel-contributor-total";
        total.textContent = (person.count || 0) + " px";
        row.append(dot, name, total);
        contributors.appendChild(row);
      });
    }

    function timeAgo(timestamp) {
      const age = Math.max(0, Date.now() - Number(timestamp || Date.now()));
      if (age < 60000) return "just now";
      if (age < 3600000) return Math.floor(age / 60000) + "m ago";
      if (age < 86400000) return Math.floor(age / 3600000) + "h ago";
      return Math.floor(age / 86400000) + "d ago";
    }

    function renderComments(list) {
      if (!comments) return;
      commentsData = Array.isArray(list) ? list : [];
      comments.replaceChildren();
      if (!commentsData.length) {
        const empty = document.createElement("p");
        empty.className = "pixel-empty-state";
        empty.textContent = "No comments yet. Be the first to say hello.";
        comments.appendChild(empty);
        return;
      }
      commentsData.slice(0, 12).forEach(item => {
        const row = document.createElement("article");
        row.className = "pixel-comment";
        const top = document.createElement("div");
        top.className = "pixel-comment-meta";
        const author = document.createElement("strong");
        author.textContent = item.name || "Guest";
        const date = document.createElement("time");
        date.textContent = timeAgo(item.createdAt);
        top.append(author, date);
        const message = document.createElement("p");
        message.textContent = item.message || "";
        row.append(top, message);
        comments.appendChild(row);
      });
    }

    async function requestBoard(action, payload = {}) {
      const isLoad = action === "load";
      const response = await fetch("/.netlify/functions/pixel-board", {
        method: isLoad ? "GET" : "POST",
        headers: isLoad ? undefined : { "Content-Type": "application/json" },
        cache: "no-store",
        body: isLoad ? undefined : JSON.stringify({ action, visitorId, displayName, ...payload })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "The Community Canvas is temporarily unavailable.");
      return data;
    }

    function flashAtCell(cell) {
      if (!flash || !cell || !frame) return;
      const cellRect = cell.getBoundingClientRect();
      const frameRect = frame.getBoundingClientRect();
      flash.style.left = (cellRect.left - frameRect.left + cellRect.width / 2) + "px";
      flash.style.top = (cellRect.top - frameRect.top + cellRect.height / 2) + "px";
      flash.classList.remove("is-visible");
      void flash.offsetWidth;
      flash.classList.add("is-visible");
    }

    async function placePixel(x, y, cell) {
      if (sending) return;
      sending = true;
      cell.classList.add("is-placing");
      if (status) status.textContent = "Placing your " + selectedColor.toUpperCase() + " pixel…";
      if (selectedLabel) selectedLabel.textContent = "Placing at column " + (x + 1) + ", row " + (y + 1) + "…";
      try {
        const data = await requestBoard("place", { x, y, color: selectedColor });
        renderPixels(data.pixels);
        renderContributors(data.contributors);
        flashAtCell(cell);
        cell.classList.remove("is-new-pixel");
        void cell.offsetWidth;
        cell.classList.add("is-new-pixel");
        window.setTimeout(() => cell.classList.remove("is-new-pixel"), 700);
        if (status) status.textContent = "Pixel placed! Choose another square or color.";
        if (selectedLabel) selectedLabel.textContent = "Pixel placed at column " + (x + 1) + ", row " + (y + 1);
      } catch (error) {
        if (status) status.textContent = error.message;
      } finally {
        cell.classList.remove("is-placing");
        sending = false;
      }
    }

    async function refreshBoard() {
      if (document.visibilityState === "hidden" || sending) return;
      try {
        const data = await requestBoard("load");
        if (currentBoardDay && data.day && currentBoardDay !== data.day) {
          lastBoardFingerprint = "";
          pixels = [];
          if (selectedLabel) selectedLabel.textContent = "A new day · choose a color and place your first pixel";
          if (status) status.textContent = "A new day has started. The Community Canvas is clear!";
        }
        currentBoardDay = data.day || currentBoardDay;
        renderPixels(data.pixels);
        renderContributors(data.contributors);
        renderComments(data.comments);
        if (status && !sending) {
          status.textContent = "Today’s canvas · " + (data.pixels?.length || 0) + " shared pixels. Resets at Manila midnight.";
        }
      } catch (error) {
        if (status) status.textContent = error.message;
      }
    }

    if (commentMessage && commentLength) {
      commentMessage.addEventListener("input", () => {
        commentLength.textContent = commentMessage.value.length + " / 120";
      });
    }
    commentForm.addEventListener("submit", async event => {
      event.preventDefault();
      const message = cleanText(commentMessage?.value, 120);
      if (!message) return;
      const enteredName = cleanText(commentName?.value, 18);
      displayName = enteredName || cleanText(getStored("joshuaPortfolioDisplayName", fallbackName), 18) || fallbackName;
      if (enteredName) setStored("joshuaPortfolioDisplayName", enteredName);
      const submit = commentForm.querySelector('button[type="submit"]');
      if (submit) submit.disabled = true;
      try {
        const data = await requestBoard("comment", { message });
        renderComments(data.comments);
        renderContributors(data.contributors);
        commentMessage.value = "";
        if (commentLength) commentLength.textContent = "0 / 120";
        if (status) status.textContent = "Comment posted. Thanks for joining in!";
      } catch (error) {
        if (status) status.textContent = error.message;
      } finally {
        if (submit) submit.disabled = false;
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") refreshBoard();
    });
    refreshBoard();
    window.setInterval(refreshBoard, POLL_MS);
  });
})();
