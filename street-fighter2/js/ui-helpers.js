// =============================================================================
// UI-HELPERS.JS — Utilidades Compartidas (Principios DRY & KISS)
// =============================================================================

function ensureTextureExists(scene, key, width, height, colorHex, label) {
  if (scene.textures.exists(key) && scene.textures.get(key).key !== '__MISSING') return;
  if (scene.textures.exists(key)) scene.textures.remove(key);

  const canvasTex = scene.textures.createCanvas(key, width, height);
  const ctx = canvasTex.getContext();
  ctx.fillStyle = colorHex || '#1e293b';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, width - 4, height - 4);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label || key, width / 2, height / 2);
  canvasTex.refresh();
}

function registerFighterAnimations(scene) {
  CHARACTERS.forEach(char => {
    if (!scene.anims.exists(`${char.id}_idle`)) {
      scene.anims.create({
        key: `${char.id}_idle`,
        frames: scene.anims.generateFrameNumbers(char.spriteKey, { frames: [0, 1] }),
        frameRate: 3,
        repeat: -1
      });
    }
    if (!scene.anims.exists(`${char.id}_attack`)) {
      scene.anims.create({
        key: `${char.id}_attack`,
        frames: [{ key: char.spriteKey, frame: 2 }],
        frameRate: 10
      });
    }
    if (!scene.anims.exists(`${char.id}_jump`)) {
      scene.anims.create({
        key: `${char.id}_jump`,
        frames: [{ key: char.spriteKey, frame: 3 }],
        frameRate: 1
      });
    }
  });
}

function createAudioToggleButton(scene, x = 780, y = 20) {
  const btn = scene.add.text(x, y, RetroAudio.isMuted ? '🔇 BGM: OFF [M]' : '🔊 BGM: ON [M]', {
    fontFamily: 'system-ui, sans-serif',
    fontSize: '11px',
    fontWeight: 'bold',
    color: RetroAudio.isMuted ? '#ef4444' : '#fbbf24',
    backgroundColor: '#0f172a',
    padding: { x: 8, y: 4 }
  }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true }).setDepth(120);

  const syncLabel = () => {
    btn.setText(RetroAudio.isMuted ? '🔇 BGM: OFF [M]' : '🔊 BGM: ON [M]');
    btn.setColor(RetroAudio.isMuted ? '#ef4444' : '#fbbf24');
  };

  btn.on('pointerdown', () => {
    RetroAudio.resumeAudio();
    RetroAudio.toggleMute();
    syncLabel();
  });

  const muteKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
  muteKey.on('down', () => {
    RetroAudio.toggleMute();
    syncLabel();
  });

  return { btn, syncLabel };
}

function renderProjectileVisual(gfx, charData, px, py, dir) {
  gfx.clear();
  switch (charData.projectileType) {
    case 'blade':
      gfx.fillStyle(0x38bdf8, 0.95);
      gfx.beginPath();
      gfx.arc(px, py, 26, -Math.PI / 2.2, Math.PI / 2.2, false);
      gfx.arc(px - dir * 12, py, 18, Math.PI / 2.2, -Math.PI / 2.2, true);
      gfx.closePath();
      gfx.fill();
      gfx.lineStyle(2, 0xffffff, 1);
      gfx.stroke();
      break;
    case 'fireball':
      gfx.fillStyle(0xf43f5e, 0.9);
      gfx.fillCircle(px, py, 22);
      gfx.fillStyle(0xfbbf24, 1);
      gfx.fillCircle(px, py, 12);
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(px + dir * 4, py, 6);
      break;
    case 'magma':
      gfx.fillStyle(0x78350f, 1);
      gfx.fillCircle(px, py, 24);
      gfx.fillStyle(0xf97316, 1);
      gfx.fillCircle(px - dir * 4, py - 3, 13);
      gfx.fillStyle(0xfef08a, 1);
      gfx.fillCircle(px + dir * 2, py + 2, 6);
      break;
    case 'lightning':
      gfx.fillStyle(0x22c55e, 0.9);
      gfx.fillCircle(px, py, 18);
      gfx.lineStyle(3, 0xffffff, 1);
      gfx.beginPath();
      gfx.moveTo(px - dir * 15, py - 12);
      gfx.lineTo(px, py + 4);
      gfx.lineTo(px + dir * 6, py - 6);
      gfx.lineTo(px + dir * 20, py + 10);
      gfx.stroke();
      break;
    case 'solar':
      gfx.fillStyle(0xfacc15, 1);
      gfx.fillCircle(px, py, 18);
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(px, py, 9);
      gfx.lineStyle(2, 0xf59e0b, 1);
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        gfx.lineBetween(px + Math.cos(ang) * 18, py + Math.sin(ang) * 18, px + Math.cos(ang) * 28, py + Math.sin(ang) * 28);
      }
      break;
    case 'earth':
      gfx.fillStyle(0x831843, 1);
      gfx.fillCircle(px, py, 22);
      gfx.fillStyle(0xf472b6, 1);
      gfx.fillCircle(px, py, 12);
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(px, py, 5);
      break;
    case 'sabre':
      gfx.fillStyle(0x60a5fa, 0.95);
      gfx.beginPath();
      gfx.moveTo(px + dir * 26, py);
      gfx.lineTo(px - dir * 18, py - 14);
      gfx.lineTo(px - dir * 8, py);
      gfx.lineTo(px - dir * 18, py + 14);
      gfx.closePath();
      gfx.fill();
      gfx.lineStyle(2, 0xffffff, 1);
      gfx.stroke();
      break;
    case 'star':
      gfx.fillStyle(0xa78bfa, 0.95);
      gfx.fillCircle(px, py, 18);
      gfx.fillStyle(0xfef08a, 1);
      gfx.beginPath();
      gfx.moveTo(px, py - 24);
      gfx.lineTo(px + 6, py - 6);
      gfx.lineTo(px + 24, py);
      gfx.lineTo(px + 6, py + 6);
      gfx.lineTo(px, py + 24);
      gfx.lineTo(px - 6, py + 6);
      gfx.lineTo(px - 24, py);
      gfx.lineTo(px - 6, py - 6);
      gfx.closePath();
      gfx.fill();
      break;
    case 'contracts':
      // Proyectil del Tecnócrata: Hoja de contrato opaco con sello rojo
      gfx.fillStyle(0xe2e8f0, 1);
      gfx.fillRect(px - 16, py - 20, 32, 40);
      gfx.lineStyle(2, 0x38bdf8, 1);
      gfx.strokeRect(px - 16, py - 20, 32, 40);
      gfx.fillStyle(0xef4444, 1);
      gfx.fillCircle(px + 4, py + 8, 6);
      break;
    case 'propaganda':
      // Proyectil del Demagogo: Onda sonora roja/dorada
      gfx.lineStyle(4, 0xf43f5e, 1);
      gfx.strokeCircle(px, py, 20);
      gfx.lineStyle(3, 0xfbbf24, 1);
      gfx.strokeCircle(px, py, 11);
      break;
    case 'blackout':
      // Proyectil del Oligarca: Esfera de oscuridad con borde púrpura
      gfx.fillStyle(0x020617, 1);
      gfx.fillCircle(px, py, 24);
      gfx.lineStyle(3, 0xa855f7, 1);
      gfx.strokeCircle(px, py, 24);
      break;
    default:
      gfx.fillStyle(charData.projectileColor || 0xfbbf24, 1);
      gfx.fillCircle(px, py, 20);
  }
}
