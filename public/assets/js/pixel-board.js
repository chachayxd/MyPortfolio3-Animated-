// Community Pixel Arena — arrow-shot pixels, shared canvas, contributors, and comments.
(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const COLS = 24;
  const ROWS = 24;
  const POLL_MS = 5000;
  const PALETTE = ["#172033", "#f7f5ef", "#e8795b", "#8fa68a", "#6d8ca8", "#38bdf8", "#a78bfa"];
  const cleanText = (value, limit) => String(value || "").replace(/[<>]/g, "").replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, limit);

  document.addEventListener("DOMContentLoaded", () => {
    const board = $("#pixel-board");
    const frame = $("#pixel-board-frame");
    const launcher = $("#pixel-launcher");
    const aimPath = $("#pixel-aim-path");
    const aimLine = $("#pixel-aim-line");
    const shootButton = $("#pixel-shoot-button");
    const status = $("#pixel-board-status");
    const selectedLabel = $("#pixel-selected-label");
    const aimText = $("#pixel-aim-text");
    const colorOptions = $("#pixel-color-options");
    const customColor = $("#pixel-custom-color");
    const arrow = $("#pixel-arrow");
    const flash = $("#pixel-shot-flash");
    const contributors = $("#pixel-contributors");
    const comments = $("#pixel-comments");
    const commentForm = $("#pixel-comment-form");
    const commentMessage = $("#pixel-comment-message");
    const commentName = $("#pixel-comment-name");
    const commentLength = $("#pixel-comment-length");
    const pixelCount = $("#pixel-board-count");
    const contributorCount = $("#pixel-contributor-count");
    if (!board || !shootButton) return;

    const randomId = () => {
      const bytes = new Uint8Array(16);
      if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
      else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
      return [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
    };
    const getStored = (key, fallback = "") => { try { return localStorage.getItem(key) ?? fallback; } catch (_) { return fallback; } };
    const setStored = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
    let visitorId = getStored("joshuaPortfolioVisitorId");
    if (!/^[a-f0-9]{32}$/i.test(visitorId)) { visitorId = randomId(); setStored("joshuaPortfolioVisitorId", visitorId); }
    const fallbackName = "Guest_" + visitorId.slice(-4).toUpperCase();
    let displayName = cleanText(getStored("joshuaPortfolioDisplayName", fallbackName), 18) || fallbackName;
    let selectedColor = getStored("joshuaPixelColor", "#38bdf8");
    if (!/^#[0-9a-f]{6}$/i.test(selectedColor)) selectedColor = "#38bdf8";
    let target = null;
    let pixels = [];
    let commentsData = [];
    let sending = false;
    let lastBoardFingerprint = "";
    let currentBoardDay = "";

    commentName.value = displayName === fallbackName ? "" : displayName;
    customColor.value = selectedColor;
    const cells = new Map();

    let draggingAim = false;
    let activePointerId = null;
    let startedOnLauncher = false;
    let gestureStart = null;
    let gestureMoved = false;

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "pixel-cell";
        cell.setAttribute("role", "gridcell");
        cell.setAttribute("aria-label", "Pixel " + (x + 1) + ", " + (y + 1) + ". Tap to shoot here.");
        cell.dataset.x = String(x);
        cell.dataset.y = String(y);
        // Keyboard users can select a cell and activate the visible Shoot Arrow button.
        cell.addEventListener("click", () => {
          if (!draggingAim && !sending) {
            selectTarget(x, y);
            shootButton.focus({ preventScroll: true });
          }
        });
        board.appendChild(cell);
        cells.set(x + "," + y, cell);
      }
    }

    function applyColor(color) {
      selectedColor = color;
      setStored("joshuaPixelColor", color);
      $$(".pixel-color-chip", colorOptions).forEach(button => button.classList.toggle("active", button.dataset.color.toLowerCase() === color.toLowerCase()));
      customColor.value = color;
      board.style.setProperty("--selected-pixel-color", color);
    }
    function clearTarget() {
      target = null;
      $(".pixel-cell.is-aimed", board).forEach(cell => cell.classList.remove("is-aimed"));
      if (aimLine) aimLine.classList.remove("is-visible");
      if (launcher) launcher.style.transform = "";
      selectedLabel.textContent = "Choose a target square";
      shootButton.disabled = true;
    }

    function drawAimPath(x, y) {
      if (!stage || !frame || !aimPath || !aimLine || !launcher) return;
      const stageRect = stage.getBoundingClientRect();
      const boardRect = frame.getBoundingClientRect();
      const bowRect = launcher.getBoundingClientRect();
      const originX = bowRect.left + bowRect.width / 2 - stageRect.left;
      const originY = bowRect.top + bowRect.height / 2 - stageRect.top;
      const destinationX = boardRect.left - stageRect.left + (x + .5) * (boardRect.width / COLS);
      const destinationY = boardRect.top - stageRect.top + (y + .5) * (boardRect.height / ROWS);
      aimLine.setAttribute("viewBox", "0 0 " + stageRect.width + " " + stageRect.height);
      aimPath.setAttribute("x1", String(originX));
      aimPath.setAttribute("y1", String(originY));
      aimPath.setAttribute("x2", String(destinationX));
      aimPath.setAttribute("y2", String(destinationY));
      const angle = Math.atan2(destinationY - originY, destinationX - originX) * 180 / Math.PI + 90;
      launcher.style.transform = "rotate(" + angle + "deg)";
      aimLine.classList.add("is-visible");
    }

    function selectTarget(x, y) {
      if (sending) return;
      target = { x, y };
      $(".pixel-cell.is-aimed", board).forEach(cell => cell.classList.remove("is-aimed"));
      const cell = cells.get(x + "," + y);
      cell?.classList.add("is-aimed");
      drawAimPath(x, y);
      selectedLabel.textContent = "AIM LOCKED · X " + (x + 1) + " / Y " + (y + 1);
      aimText.textContent = "Target locked: column " + (x + 1) + ", row " + (y + 1) + ".";
      shootButton.disabled = false;
      status.textContent = "Release the bow over this square, or use Shoot Arrow.";
    }

    function aimFromPointer(event) {
      if (!frame) return false;
      const rect = frame.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX < rect.right &&
        event.clientY >= rect.top && event.clientY < rect.bottom;
      if (!inside) {
        clearTarget();
        selectedLabel.textContent = "AIMING · MOVE OVER THE CANVAS";
        aimText.textContent = "Move the arrow into the canvas before releasing.";
        return false;
      }
      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;
      const x = Math.max(0, Math.min(COLS - 1, Math.floor(localX / rect.width * COLS)));
      const y = Math.max(0, Math.min(ROWS - 1, Math.floor(localY / rect.height * ROWS)));
      selectTarget(x, y);
      return true;
    }

    function clearAimingState() {
      const capturedPointer = activePointerId;
      draggingAim = false;
      activePointerId = null;
      launcher?.classList.remove("is-aiming");
      stage?.classList.remove("is-aiming");
      try {
        if (capturedPointer !== null && launcher?.hasPointerCapture?.(capturedPointer)) {
          launcher.releasePointerCapture(capturedPointer);
        }
      } catch (_) {}
    }

    function beginAiming(event) {
      if (sending || draggingAim || (event.pointerType === "mouse" && event.button !== 0)) return;
      event.preventDefault();
      draggingAim = true;
      activePointerId = event.pointerId;
      clearTarget();
      launcher?.classList.add("is-aiming");
      stage?.classList.add("is-aiming");
      selectedLabel.textContent = "AIMING · DRAG UP INTO THE BOARD";
      aimText.textContent = "Keep holding the bow and drag into a canvas square.";
      if (status) status.textContent = "Release while over a square to shoot.";
      try { launcher.setPointerCapture(event.pointerId); } catch (_) {}
    }

    function moveAiming(event) {
      if (!draggingAim || event.pointerId !== activePointerId) return;
      aimFromPointer(event);
    }

    function finishAiming(event) {
      if (!draggingAim || event.pointerId !== activePointerId) return;
      const hitCanvas = aimFromPointer(event);
      const shotTarget = hitCanvas && target ? { ...target } : null;
      clearAimingState();
      if (shotTarget) {
        target = shotTarget;
        shootArrow();
      } else {
        clearTarget();
        selectedLabel.textContent = "No target selected";
        if (status) status.textContent = "Aim from the bow below the board and release over a square.";
      }
    }

    function cancelAiming(event) {
      if (!draggingAim || event.pointerId !== activePointerId) return;
      clearAimingState();
      clearTarget();
      if (status) status.textContent = "Shot cancelled. Drag from the bow again.";
    }

    launcher?.addEventListener("pointerdown", beginAiming);
    document.addEventListener("pointermove", moveAiming, true);
    document.addEventListener("pointerup", finishAiming, true);
    document.addEventListener("pointercancel", cancelAiming, true);
    window.addEventListener("blur", () => {
      if (draggingAim) {
        clearAimingState();
        clearTarget();
      }
    });

    launcher?.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (target) shootArrow();
        else if (status) status.textContent = "Drag the bow into a canvas square first.";
      }
    });
    $$(".pixel-color-chip", colorOptions).forEach(button => button.addEventListener("click", () => applyColor(button.dataset.color)));
    customColor.addEventListener("input", () => {
      selectedColor = customColor.value.toLowerCase();
      $$(".pixel-color-chip", colorOptions).forEach(button => button.classList.remove("active"));
      setStored("joshuaPixelColor", selectedColor);
      board.style.setProperty("--selected-pixel-color", selectedColor);
    });
    applyColor(selectedColor);

    function renderPixels(nextPixels) {
      const normalized = Array.isArray(nextPixels) ? nextPixels : [];
      const fingerprint = normalized.map(item => [item.x, item.y, item.color, item.placedAt].join(":")).join("|");
      if (fingerprint === lastBoardFingerprint) return;
      lastBoardFingerprint = fingerprint;
      cells.forEach(cell => {
        cell.style.backgroundColor = "";
        cell.classList.remove("has-pixel");
        cell.removeAttribute("title");
      });
      normalized.forEach(item => {
        const cell = cells.get(item.x + "," + item.y);
        if (!cell) return;
        cell.style.backgroundColor = item.color;
        cell.classList.add("has-pixel");
        cell.title = (item.name || "Guest") + " placed this pixel";
        cell.setAttribute("aria-label", "Pixel " + (item.x + 1) + ", " + (item.y + 1) + " by " + (item.name || "Guest"));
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
    function timeAgo(timestamp) {
      const age = Math.max(0, Date.now() - Number(timestamp || Date.now()));
      if (age < 60000) return "just now";
      if (age < 3600000) return Math.floor(age / 60000) + "m ago";
      if (age < 86400000) return Math.floor(age / 3600000) + "h ago";
      return Math.floor(age / 86400000) + "d ago";
    }

    async function requestBoard(action, payload = {}) {
      const response = await fetch("/.netlify/functions/pixel-board", {
        method: action === "load" ? "GET" : "POST",
        headers: action === "load" ? undefined : { "Content-Type": "application/json" },
        cache: "no-store",
        body: action === "load" ? undefined : JSON.stringify({ action, visitorId, displayName, ...payload })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Community board is unavailable.");
      return data;
    }

    async function refreshBoard() {
      if (document.visibilityState === "hidden" || sending) return;
      try {
        const data = await requestBoard("load");
        if (currentBoardDay && data.day && currentBoardDay !== data.day) {
          target = null;
          shootButton.disabled = true;
          if (aimLine) aimLine.classList.remove("is-visible");
          selectedLabel.textContent = "New day · fresh canvas";
          aimText.textContent = "The community canvas resets daily at Manila midnight.";
          if (status) status.textContent = "A new day has started. The Community Canvas is clear!";
        }
        currentBoardDay = data.day || currentBoardDay;
        renderPixels(data.pixels);
        renderContributors(data.contributors);
        renderComments(data.comments);
        if (status && !target) status.textContent = "Today’s canvas · " + (data.pixels?.length || 0) + " shared pixels. Resets at Manila midnight.";
      } catch (error) {
        if (status) status.textContent = error.message;
      }
    }

    async function shootArrow() {
      if (!target || sending || !stage || !frame || !launcher) return;
      sending = true;
      shootButton.disabled = true;
      const shotTarget = { ...target };
      const stageRect = stage.getBoundingClientRect();
      const boardRect = frame.getBoundingClientRect();
      const bowRect = launcher.getBoundingClientRect();
      const originX = bowRect.left + bowRect.width / 2 - stageRect.left;
      const originY = bowRect.top + bowRect.height / 2 - stageRect.top;
      const tileWidth = boardRect.width / COLS;
      const tileHeight = boardRect.height / ROWS;
      const destinationBoardX = (shotTarget.x + .5) * tileWidth;
      const destinationBoardY = (shotTarget.y + .5) * tileHeight;
      const destinationX = boardRect.left - stageRect.left + destinationBoardX;
      const destinationY = boardRect.top - stageRect.top + destinationBoardY;

      arrow.style.left = (originX - 13) + "px";
      arrow.style.top = (originY - 13) + "px";
      arrow.style.setProperty("--arrow-dx", (destinationX - originX) + "px");
      arrow.style.setProperty("--arrow-dy", (destinationY - originY) + "px");
      arrow.style.setProperty("--arrow-angle", (Math.atan2(destinationY - originY, destinationX - originX) * 180 / Math.PI + 90) + "deg");
      arrow.classList.remove("is-flying");
      void arrow.offsetWidth;
      arrow.classList.add("is-flying");
      if (aimLine) aimLine.classList.remove("is-visible");
      launcher.classList.remove("is-aiming");
      stage.classList.remove("is-aiming");
      if (status) status.textContent = "Arrow released — flying to your target…";

      window.setTimeout(async () => {
        try {
          const data = await requestBoard("shoot", { x: shotTarget.x, y: shotTarget.y, color: selectedColor });
          renderPixels(data.pixels);
          renderContributors(data.contributors);
          if (flash) {
            flash.style.left = destinationBoardX + "px";
            flash.style.top = destinationBoardY + "px";
            flash.classList.remove("is-visible");
            void flash.offsetWidth;
            flash.classList.add("is-visible");
          }
          if (status) status.textContent = "Direct hit! Your pixel is on the Community Canvas.";
          if (target && target.x === shotTarget.x && target.y === shotTarget.y) {
            target = null;
            selectedLabel.textContent = "Pixel placed · choose another square";
            aimText.textContent = "Drag the bow below the board to shoot again.";
            $(".pixel-cell.is-aimed", board).forEach(cell => cell.classList.remove("is-aimed"));
            launcher.style.transform = "";
          }
        } catch (error) {
          if (status) status.textContent = error.message;
          if (target) drawAimPath(target.x, target.y);
        } finally {
          arrow.classList.remove("is-flying");
          sending = false;
          shootButton.disabled = !target;
        }
      }, 560);
    }
    shootButton.addEventListener("click", shootArrow);

    commentMessage.addEventListener("input", () => {
      if (commentLength) commentLength.textContent = commentMessage.value.length + " / 120";
    });
    commentForm.addEventListener("submit", async event => {
      event.preventDefault();
      const message = cleanText(commentMessage.value, 120);
      if (!message) return;
      const enteredName = cleanText(commentName.value, 18);
      displayName = enteredName || cleanText(getStored("joshuaPortfolioDisplayName", fallbackName), 18) || fallbackName;
      if (enteredName) setStored("joshuaPortfolioDisplayName", enteredName);
      const submit = commentForm.querySelector('button[type="submit"]');
      submit.disabled = true;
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
        submit.disabled = false;
      }
    });

    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refreshBoard(); });
    refreshBoard();
    window.setInterval(refreshBoard, POLL_MS);
  });
})();
