// You can use this on Chrome's native dino game at chrome://dino

window.dinoHack = (() => {
  const getR = () => Runner.getInstance();
  const origGameOver = Runner.prototype.gameOver;
  const origUpdate = Runner.prototype.update;

  const state = {
    god: false,
    bot: false,
    night: false,
    lowGrav: false,
    rainbow: false,
    enemiesOn: true,   // enemies ON by default
    kills: 0,
    lasers: [],
    enemies: [],
    particles: [],
    hue: 0,
    enemySpawnTimer: 0
  };

  Runner.prototype.update = function (...args) {
    origUpdate.apply(this, args);
    const r = getR();
    if (!r || !r.canvasCtx) return;
    const ctx = r.canvasCtx;

    // Auto-Play Bot
    if (state.bot && r.playing) {
      const obs = r.horizon?.obstacles?.[0];
      if (obs) {
        const triggerDist = r.currentSpeed * 18;
        if (obs.xPos < triggerDist && obs.xPos > 0) {
          if (obs.typeConfig?.type === 'PTERODACTYL' && obs.yPos < 75) {
            r.tRex.setDuck(true);
          } else {
            r.tRex.setDuck(false);
            if (!r.tRex.jumping) r.tRex.startJump(r.currentSpeed);
          }
        } else {
          r.tRex.setDuck(false);
        }
      }
    }

    // Rainbow Mode
    if (state.rainbow) {
      state.hue = (state.hue + 4) % 360;
      r.canvas.style.filter = `hue-rotate(${state.hue}deg) saturate(200%)`;
    } else {
      r.canvas.style.filter = 'none';
    }

    // Enemy Spawner (always on while playing)
    if (state.enemiesOn && r.playing) {
      state.enemySpawnTimer++;
      if (state.enemySpawnTimer > 100) {          // a bit more frequent
        state.enemySpawnTimer = 0;
        state.enemies.push({
          x: r.dimensions.WIDTH + 20,
          y: Math.random() > 0.5 ? 40 : 90,
          w: 28,
          h: 20,
          hp: 1
        });
      }
    }

    // Update & Draw Enemies
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      e.x -= r.currentSpeed * 1.35;
      e.y += Math.sin(e.x * 0.06) * 1.4;

      // Draw enemy drone
      ctx.save();
      ctx.fillStyle = '#ff2a55';
      ctx.fillRect(e.x, e.y, e.w, e.h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(e.x + 5, e.y + 6, 7, 5); // eye
      ctx.restore();

      // Collision with dino
      const t = r.tRex;
      if (
        !state.god &&
        e.x < t.xPos + t.config.WIDTH - 6 &&
        e.x + e.w > t.xPos + 6 &&
        e.y < t.yPos + t.config.HEIGHT - 6 &&
        e.y + e.h > t.yPos + 6
      ) {
        r.gameOver();
      }

      if (e.x < -50) state.enemies.splice(i, 1);
    }

    // Lasers
    for (let i = state.lasers.length - 1; i >= 0; i--) {
      const l = state.lasers[i];
      l.x += 18;

      ctx.save();
      ctx.fillStyle = '#00f0ff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.fillRect(l.x, l.y, 20, 5);
      ctx.restore();

      let hit = false;

      // Hit normal obstacles
      const obstacles = r.horizon?.obstacles || [];
      for (let j = obstacles.length - 1; j >= 0; j--) {
        const o = obstacles[j];
        if (l.x + 20 > o.xPos && l.x < o.xPos + o.width &&
            l.y + 5 > o.yPos && l.y < o.yPos + o.typeConfig.height) {
          spawnExplosion(o.xPos + o.width / 2, o.yPos + 15, '#ffaa00');
          obstacles.splice(j, 1);
          state.kills++;
          hit = true;
          break;
        }
      }

      // Hit enemy drones
      if (!hit) {
        for (let j = state.enemies.length - 1; j >= 0; j--) {
          const e = state.enemies[j];
          if (l.x + 20 > e.x && l.x < e.x + e.w &&
              l.y + 5 > e.y && l.y < e.y + e.h) {
            spawnExplosion(e.x + e.w / 2, e.y + e.h / 2, '#ff2a55');
            state.enemies.splice(j, 1);
            state.kills++;
            hit = true;
            break;
          }
        }
      }

      if (hit || l.x > r.dimensions.WIDTH + 30) state.lasers.splice(i, 1);
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 4, 4);
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Kill counter
    if (state.kills > 0) {
      ctx.save();
      ctx.fillStyle = state.night ? '#00f0ff' : '#222';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`DESTROYED: ${state.kills}`, 12, 22);
      ctx.restore();
    }
  };

  function spawnExplosion(x, y, color) {
    for (let i = 0; i < 16; i++) {
      state.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 9,
        vy: (Math.random() - 0.5) * 9,
        life: 20,
        color
      });
    }
  }

  const api = {
    godMode(val = !state.god) {
      state.god = val;
      Runner.prototype.gameOver = val ? function () {} : origGameOver;
      syncUI();
    },
    autoPlay(val = !state.bot) {
      state.bot = val;
      if (!val) getR().tRex.setDuck(false);
      syncUI();
    },
    shoot() {
      const r = getR();
      if (!r.playing) return;
      const t = r.tRex;
      const yOffset = t.ducking ? 28 : 18;
      state.lasers.push({ x: t.xPos + 36, y: t.yPos + yOffset });
    },
    toggleEnemies(val = !state.enemiesOn) {
      state.enemiesOn = val;
      if (!val) state.enemies = [];
      syncUI();
    },
    nightMode(val = !state.night) {
      state.night = val;
      document.body.style.backgroundColor = val ? '#111' : '#f7f7f7';
      document.body.style.filter = val ? 'invert(1) hue-rotate(180deg)' : 'none';
      syncUI();
    },
    rainbowMode(val = !state.rainbow) {
      state.rainbow = val;
      syncUI();
    },
    lowGravity(val = !state.lowGrav) {
      state.lowGrav = val;
      getR().tRex.config.GRAVITY = val ? 0.25 : 0.6;
      syncUI();
    },
    setSpeed(speed = 50) {
      getR().setSpeed(speed);
    },
    clearObstacles() {
      getR().horizon.obstacles = [];
      state.enemies = [];
    },
    reset() {
      this.godMode(false);
      this.autoPlay(false);
      this.toggleEnemies(true);
      this.nightMode(false);
      this.rainbowMode(false);
      this.lowGravity(false);
      this.setSpeed(6);
      state.kills = 0;
    }
  };

  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    switch (e.key.toLowerCase()) {
      case 'f': api.shoot(); break;
      case 'g': api.godMode(); break;
      case 'b': api.autoPlay(); break;
      case 'e': api.toggleEnemies(); break;
      case 'n': api.nightMode(); break;
      case 'r': api.rainbowMode(); break;
      case 'l': api.lowGravity(); break;
      case 'c': api.clearObstacles(); break;
    }
  });

  // Floating menu
  const oldMenu = document.getElementById('dino-hack-bar');
  if (oldMenu) oldMenu.remove();

  const bar = document.createElement('div');
  bar.id = 'dino-hack-bar';
  Object.assign(bar.style, {
    position: 'fixed',
    bottom: '16px',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    padding: '10px 14px',
    background: 'rgba(18, 18, 22, 0.92)',
    border: '1px solid #333',
    borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
    zIndex: '999999',
    fontFamily: 'system-ui, sans-serif',
    fontSize: '12px',
    color: '#fff'
  });

  const buttons = [
    { label: '🔫 Shoot [F]', action: () => api.shoot(), instant: true },
    { label: '👾 Enemies [E]', key: 'enemiesOn', action: () => api.toggleEnemies() },
    { label: '🛡️ God [G]', key: 'god', action: () => api.godMode() },
    { label: '🤖 Bot [B]', key: 'bot', action: () => api.autoPlay() },
    { label: '🪶 Moon [L]', key: 'lowGrav', action: () => api.lowGravity() },
    { label: '🌙 Night [N]', key: 'night', action: () => api.nightMode() },
    { label: '🌈 RGB [R]', key: 'rainbow', action: () => api.rainbowMode() },
    { label: '💥 Nuke [C]', action: () => api.clearObstacles(), instant: true },
    { label: '⚡ Speed 45', action: () => api.setSpeed(45), instant: true }
  ];

  const btnEls = {};
  buttons.forEach((b) => {
    const el = document.createElement('button');
    el.textContent = b.label;
    Object.assign(el.style, {
      padding: '6px 10px',
      border: '1px solid #444',
      borderRadius: '6px',
      background: '#25252d',
      color: '#eee',
      cursor: 'pointer',
      fontWeight: '600',
      transition: '0.15s'
    });
    el.onclick = () => {
      el.blur();
      b.action();
    };
    bar.appendChild(el);
    if (b.key) btnEls[b.key] = el;
  });

  document.body.appendChild(bar);

  function syncUI() {
    Object.entries(btnEls).forEach(([key, el]) => {
      const active = state[key];
      el.style.background = active ? '#00c853' : '#25252d';
      el.style.color = active ? '#000' : '#eee';
      el.style.borderColor = active ? '#00e676' : '#444';
    });
  }

  // turn enemies button green on load
  syncUI();

  console.log('%c🦖 dinoHack (Enemies Mode) Loaded! Shoot with F', 'color: #00e676; font-size: 14px; font-weight: bold;');
  return api;
})();
