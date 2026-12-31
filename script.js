(() => {
  const treeScene = document.getElementById("tree-scene");
  const treeCanvas = document.getElementById("tree-art");
  const treeContext = treeCanvas.getContext("2d");
  const countdownIds = ["days", "hours", "minutes", "seconds"];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const treePoints = [];

  function treeRadius(height) {
    const cone = 132 * Math.pow(height, 0.88);
    const tierCut = 1 - Math.pow(Math.sin(height * Math.PI * 4.5), 2) * 0.12;
    return cone * tierCut;
  }

  function makeTree() {
    const rows = 38;
    const codeSymbols = ["0", "1", "C++", "int", "bool", "for", "if", "class", "std", "new"];
    for (let row = 0; row < rows; row += 1) {
      const height = row / (rows - 1);
      const radius = treeRadius(height);
      const count = Math.max(7, Math.round(radius * 0.64));
      for (let column = 0; column < count; column += 1) {
        treePoints.push({
          height,
          angle: (column / count) * Math.PI * 2 + (row % 2) * 0.04,
          symbol: codeSymbols[Math.floor(Math.random() * codeSymbols.length)],
          light: Math.random() < 0.045,
          size: 8 + Math.random() * 3
        });
      }
    }
  }

  function resizeTreeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    treeCanvas.width = Math.round(360 * ratio);
    treeCanvas.height = Math.round(410 * ratio);
    treeContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawTree();
  }

  function drawTree() {
    treeContext.clearRect(0, 0, 360, 410);
    const radians = rotation * Math.PI / 180;

    // The trunk is drawn independently so it remains visible below the foliage.
    const trunkTop = 302;
    const trunkBottom = 398;
    const trunkGradient = treeContext.createLinearGradient(145, 0, 214, 0);
    trunkGradient.addColorStop(0, "#3b2619");
    trunkGradient.addColorStop(0.22, "#806044");
    trunkGradient.addColorStop(0.52, "#b07a50");
    trunkGradient.addColorStop(0.78, "#765238");
    trunkGradient.addColorStop(1, "#39271c");
    treeContext.fillStyle = trunkGradient;
    treeContext.beginPath();
    treeContext.moveTo(158, trunkTop);
    treeContext.bezierCurveTo(154, 334, 156, 372, 148, trunkBottom);
    treeContext.bezierCurveTo(162, 404, 198, 404, 212, trunkBottom);
    treeContext.bezierCurveTo(204, 370, 206, 334, 202, trunkTop);
    treeContext.closePath();
    treeContext.fill();

    treeContext.strokeStyle = "rgba(60, 38, 24, .72)";
    treeContext.lineWidth = 2;
    for (let x = 163; x <= 199; x += 9) {
      treeContext.beginPath();
      treeContext.moveTo(x, trunkTop + 8);
      treeContext.bezierCurveTo(x - 6, 338, x + 7, 365, x - 2, trunkBottom - 7);
      treeContext.stroke();
    }

    treeContext.fillStyle = "#4a3323";
    treeContext.beginPath();
    treeContext.moveTo(151, 387);
    treeContext.bezierCurveTo(130, 394, 116, 401, 103, 404);
    treeContext.bezierCurveTo(125, 408, 145, 401, 158, 397);
    treeContext.closePath();
    treeContext.fill();
    treeContext.beginPath();
    treeContext.moveTo(209, 388);
    treeContext.bezierCurveTo(230, 394, 246, 401, 258, 404);
    treeContext.bezierCurveTo(234, 408, 218, 402, 200, 397);
    treeContext.closePath();
    treeContext.fill();

    const projected = treePoints.map((point) => {
      const angle = point.angle + radians;
      const radius = treeRadius(point.height);
      const depth = Math.cos(angle) * radius;
      return {
        ...point,
        x: 180 + Math.sin(angle) * radius,
        y: 22 + point.height * 278 + depth * 0.06,
        depth
      };
    }).sort((a, b) => a.depth - b.depth);

    // Layered branch lines give the crown a physical, tree-like structure.
    treeContext.save();
    treeContext.lineCap = "round";
    for (let tier = 0; tier < 7; tier += 1) {
      const y = 72 + tier * 43;
      const span = 18 + tier * 17;
      treeContext.strokeStyle = tier % 2 ? "rgba(81, 132, 91, .42)" : "rgba(111, 164, 112, .48)";
      treeContext.lineWidth = 4 - tier * 0.25;
      treeContext.beginPath();
      treeContext.moveTo(180, y - 25);
      treeContext.quadraticCurveTo(180 - span * 0.55, y - 5, 180 - span, y + 18);
      treeContext.moveTo(180, y - 25);
      treeContext.quadraticCurveTo(180 + span * 0.55, y - 5, 180 + span, y + 18);
      treeContext.stroke();
    }
    treeContext.restore();

    projected.forEach((point) => {
      const frontness = (point.depth / 148 + 1) / 2;
      const alpha = 0.38 + frontness * 0.62;
      treeContext.globalAlpha = alpha;
      if (point.light) {
        treeContext.beginPath();
        treeContext.arc(point.x, point.y, 2.8, 0, Math.PI * 2);
        treeContext.fillStyle = frontness > 0.48 ? "#ffe8a1" : "#c0f2d2";
        treeContext.shadowColor = "#ffe093";
        treeContext.shadowBlur = 8;
        treeContext.fill();
        treeContext.shadowBlur = 0;
        return;
      }
      treeContext.fillStyle = frontness > 0.52 ? "#b3edb5" : "#4d8659";
      treeContext.font = `500 ${point.size}px "DM Mono", monospace`;
      treeContext.textAlign = "center";
      treeContext.fillText(point.symbol, point.x, point.y);
    });
    treeContext.globalAlpha = 1;
  }

  function updateCountdown() {
    const now = Date.now();
    const currentYear = new Date(now).getFullYear();
    const nextYear = currentYear + 1;
    const yearStart = new Date(currentYear, 0, 1).getTime();
    const yearEnd = new Date(nextYear, 0, 1).getTime();
    const remaining = Math.max(0, yearEnd - now);
    const values = [
      Math.floor(remaining / 86400000),
      Math.floor((remaining / 3600000) % 24),
      Math.floor((remaining / 60000) % 60),
      Math.floor((remaining / 1000) % 60)
    ];
    countdownIds.forEach((id, index) => {
      document.getElementById(id).textContent = String(values[index]).padStart(index === 0 ? 3 : 2, "0");
    });

    const progress = Math.max(0, Math.min(1, (now - yearStart) / (yearEnd - yearStart)));
    document.title = `ليلة ${nextYear} | شجرة من الأصفار والواحدات`;
    document.getElementById("brand-year").textContent = String(nextYear);
    document.getElementById("lead-year").textContent = String(nextYear);
    document.getElementById("countdown-year").textContent = String(nextYear);
    document.getElementById("year-old").textContent = String(currentYear);
    document.getElementById("year-new").textContent = String(nextYear);
    document.getElementById("old-year-label").textContent = String(currentYear);
    document.getElementById("new-year-label").textContent = String(nextYear);
    document.getElementById("footer-year").textContent = String(nextYear);
    document.getElementById("year-transition").setAttribute(
      "aria-label",
      `${nextYear} تتقدم لتحل مكان ${currentYear}`
    );
    const track = document.getElementById("year-track");
    track.querySelector(".year-glow").style.width = `${progress * 100}%`;
    const oldYear = document.getElementById("year-old");
    oldYear.style.left = `${13 - progress * 75}px`;
    oldYear.style.opacity = String(Math.max(0.18, 1 - progress * 0.82));
    const newYearPosition = 13 + (1 - progress) * Math.max(0, track.clientWidth - 70);
    document.getElementById("year-new").style.left = `${newYearPosition}px`;
    document.getElementById("year-progress-label").textContent = progress >= 1
      ? "أهلاً بعام جديد مليء بالأمل"
      : `اكتمل ${Math.floor(progress * 100)}٪ من رحلتنا إلى ${nextYear}`;
  }

  const welcomeToast = document.getElementById("welcome-toast");
  window.setTimeout(() => welcomeToast.classList.add("is-hidden"), 6000);

  let rotation = -16;
  let dragging = false;
  let previousX = 0;
  treeScene.addEventListener("pointerdown", (event) => {
    dragging = true;
    previousX = event.clientX;
    treeScene.setPointerCapture(event.pointerId);
  });
  treeScene.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    rotation += (event.clientX - previousX) * 0.65;
    previousX = event.clientX;
    drawTree();
  });
  const stopDragging = () => { dragging = false; };
  treeScene.addEventListener("pointerup", stopDragging);
  treeScene.addEventListener("pointercancel", stopDragging);

  const giftLayer = document.getElementById("gift-layer");
  function dropGift() {
    const gift = document.createElement("span");
    gift.className = "falling-gift";
    gift.textContent = ["🎁", "🎀", "🧧"][Math.floor(Math.random() * 3)];
    gift.style.left = `${42 + Math.random() * 18}%`;
    gift.style.top = `${22 + Math.random() * 18}%`;
    gift.style.setProperty("--gift-drift", `${Math.round(Math.random() * 110 - 55)}px`);
    giftLayer.appendChild(gift);
    gift.addEventListener("animationend", () => gift.remove(), { once: true });
  }

  const snowCanvas = document.getElementById("snow");
  const snowContext = snowCanvas.getContext("2d");
  const fireworkCanvas = document.getElementById("fireworks");
  const fireworkContext = fireworkCanvas.getContext("2d");
  let width = 0;
  let height = 0;
  let flakes = [];
  let particles = [];
  let lastFrame = 0;
  let lastBurst = 0;

  function resizeCanvases() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    [snowCanvas, fireworkCanvas].forEach((canvas) => {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.getContext("2d").setTransform(ratio, 0, 0, ratio, 0, 0);
    });
    const amount = Math.min(115, Math.max(35, Math.floor(width / 9)));
    flakes = Array.from({ length: amount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.2 + 0.5,
      speed: Math.random() * 0.8 + 0.3,
      drift: Math.random() * 0.6 - 0.3,
      alpha: Math.random() * 0.55 + 0.2
    }));
  }

  function burst(x, y) {
    const hue = Math.floor(Math.random() * 360);
    const count = 48 + Math.floor(Math.random() * 35);
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2.8 + 0.7;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 45 + Math.random() * 35,
        maxLife: 80,
        color: `hsl(${(hue + Math.random() * 45) % 360} 92% ${65 + Math.random() * 20}%)`
      });
    }
  }

  function animate(time) {
    if (time - lastFrame < 28) {
      requestAnimationFrame(animate);
      return;
    }
    lastFrame = time;
    if (!dragging && !reduceMotion) {
      rotation += 0.12;
      drawTree();
    }
    snowContext.clearRect(0, 0, width, height);
    flakes.forEach((flake) => {
      flake.y += flake.speed;
      flake.x += flake.drift + Math.sin(flake.y * 0.01) * 0.25;
      if (flake.y > height + 5) { flake.y = -5; flake.x = Math.random() * width; }
      if (flake.x < -5) flake.x = width + 5;
      if (flake.x > width + 5) flake.x = -5;
      snowContext.beginPath();
      snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      snowContext.fillStyle = `rgba(226, 245, 255, ${flake.alpha})`;
      snowContext.fill();
    });

    fireworkContext.clearRect(0, 0, width, height);
    particles = particles.filter((particle) => particle.life > 0);
    particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.025;
      particle.vx *= 0.99;
      particle.life -= 1;
      fireworkContext.globalAlpha = Math.min(1, particle.life / 24);
      fireworkContext.fillStyle = particle.color;
      fireworkContext.fillRect(particle.x, particle.y, 2, 2);
    });
    fireworkContext.globalAlpha = 1;
    if (!reduceMotion && time - lastBurst > 2400 + Math.random() * 2200) {
      burst(width * (0.18 + Math.random() * 0.64), height * (0.12 + Math.random() * 0.38));
      lastBurst = time;
    }
    requestAnimationFrame(animate);
  }

  makeTree();
  resizeTreeCanvas();
  updateCountdown();
  resizeCanvases();
  window.addEventListener("resize", () => {
    resizeTreeCanvas();
    resizeCanvases();
  });
  window.setInterval(updateCountdown, 1000);
  if (!reduceMotion) {
    window.setInterval(dropGift, 4200);
    window.setTimeout(dropGift, 1200);
  }
  requestAnimationFrame(animate);
})();
