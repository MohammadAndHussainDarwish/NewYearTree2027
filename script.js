(() => {
  const treeElement = document.getElementById("binary-tree");
  const treeScene = document.getElementById("tree-scene");
  const treeRotator = document.getElementById("tree-rotator");
  const countdownIds = ["days", "hours", "minutes", "seconds"];
  const targetDate = new Date(2027, 0, 1, 0, 0, 0, 0);
  const yearStart = new Date(2026, 0, 1).getTime();
  const yearEnd = targetDate.getTime();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function makeTree() {
    const rows = 21;
    treeElement.replaceChildren();
    for (let row = 0; row < rows; row += 1) {
      const width = row * 2 + 1;
      let digits = "";
      for (let column = 0; column < width; column += 1) {
        digits += Math.random() > 0.49 ? "1" : "0";
      }
      const line = document.createElement("span");
      line.textContent = digits;
      treeElement.appendChild(line);
    }
  }

  function updateCountdown() {
    const now = Date.now();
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
    const track = document.getElementById("year-track");
    track.querySelector(".year-glow").style.width = `${progress * 100}%`;
    const oldYear = document.getElementById("year-old");
    oldYear.style.left = `${13 - progress * 75}px`;
    oldYear.style.opacity = String(Math.max(0.18, 1 - progress * 0.82));
    const newYearPosition = 13 + (1 - progress) * Math.max(0, track.clientWidth - 70);
    document.getElementById("year-new").style.left = `${newYearPosition}px`;
    document.getElementById("year-progress-label").textContent = progress >= 1
      ? "أهلاً بعام جديد مليء بالأمل"
      : `اكتمل ${Math.floor(progress * 100)}٪ من رحلتنا إلى 2027`;
  }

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
    treeRotator.style.transform = `rotateY(${rotation}deg)`;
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
      treeRotator.style.transform = `rotateY(${rotation}deg)`;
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
  updateCountdown();
  resizeCanvases();
  window.addEventListener("resize", resizeCanvases);
  window.setInterval(updateCountdown, 1000);
  if (!reduceMotion) {
    window.setInterval(dropGift, 4200);
    window.setTimeout(dropGift, 1200);
  }
  requestAnimationFrame(animate);
})();
