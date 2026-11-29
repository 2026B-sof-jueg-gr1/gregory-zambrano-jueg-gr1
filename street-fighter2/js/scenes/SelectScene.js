// =============================================================================
// SELECTSCENE.JS — Pantalla de Selección con Mapa Real de Ecuador (Campaña / 2P)
// =============================================================================

class SelectScene extends Phaser.Scene {
  constructor() {
    super('SelectScene');
  }

  init(data) {
    this.gameMode = (data && data.mode) ? data.mode : 'versus';
  }

  create() {
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x000d2b, 0x000d2b, 0x001d5c, 0x001d5c, 1);
    bg.fillRect(0, 0, 800, 600);

    this.crearTituloArcade();
    this.crearMapaEcuador();
    this.crearRetratosLaterales();
    this.crearCuadriculaRostros();

    this.p1Index = 0;
    this.p2Index = 1;
    this.p1Locked = false;
    this.p2Locked = (this.gameMode === 'campaign');
    this.transitionStarted = false;

    this.cursorGfx = this.add.graphics();
    this.beaconGfx = this.add.graphics();

    createAudioToggleButton(this, 780, 20);
    RetroAudio.startSelectBGM();

    this.keys = this.input.keyboard.addKeys({
      p1A: Phaser.Input.Keyboard.KeyCodes.A,
      p1D: Phaser.Input.Keyboard.KeyCodes.D,
      p1W: Phaser.Input.Keyboard.KeyCodes.W,
      p1S: Phaser.Input.Keyboard.KeyCodes.S,
      p1Confirm1: Phaser.Input.Keyboard.KeyCodes.SPACE,
      p1Confirm2: Phaser.Input.Keyboard.KeyCodes.F,

      p2Left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      p2Right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      p2Up: Phaser.Input.Keyboard.KeyCodes.UP,
      p2Down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      p2Confirm1: Phaser.Input.Keyboard.KeyCodes.ENTER,
      p2Confirm2: Phaser.Input.Keyboard.KeyCodes.L,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC
    });

    this.add.text(18, 20, '[ESC] Menú Principal', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '11px',
      fontWeight: 'bold',
      color: '#94a3b8'
    }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.scene.start('TitleScene'));

    this.actualizarUI();
  }

  crearTituloArcade() {
    const label = this.gameMode === 'campaign' ? 'ELIGE TU HÉROE — CAMPAÑA' : 'PLAYER SELECT — 2P VERSUS';
    this.add.text(402, 23, label, {
      fontFamily: 'impact, sans-serif',
      fontSize: '26px',
      letterSpacing: 3,
      color: '#dc2626'
    }).setOrigin(0.5);

    this.add.text(400, 21, label, {
      fontFamily: 'impact, sans-serif',
      fontSize: '26px',
      letterSpacing: 3,
      color: '#fbbf24',
      stroke: '#7c2d12',
      strokeThickness: 4
    }).setOrigin(0.5);
  }

  crearMapaEcuador() {
    const mx = 215;
    const my = 40;
    const mw = 370;
    const mh = 175;

    // Imagen táctica de Ecuador en 16-bits
    if (this.textures.exists('ecuador_map')) {
      const mapImg = this.add.image(mx + mw / 2, my + mh / 2, 'ecuador_map');
      mapImg.setDisplaySize(mw, mh);
    }

    const frame = this.add.graphics();
    frame.lineStyle(3, 0xf59e0b, 1);
    frame.strokeRect(mx, my, mw, mh);
    frame.lineStyle(1, 0x38bdf8, 0.7);
    frame.strokeRect(mx + 2, my + 2, mw - 4, mh - 4);

    this.add.text(400, 50, '★ REPÚBLICA DEL ECUADOR ★', {
      fontFamily: 'impact, sans-serif',
      fontSize: '11px',
      letterSpacing: 2,
      color: '#fbbf24',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.add.text(266, 198, 'GALÁPAGOS', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '8px',
      fontWeight: 'bold',
      color: '#7dd3fc',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);

    this.mapInfoText = this.add.text(400, 206, '', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '9px',
      fontWeight: 'bold',
      color: '#ffffff',
      backgroundColor: 'rgba(2, 6, 23, 0.85)',
      padding: { x: 8, y: 2 }
    }).setOrigin(0.5);
  }

  crearRetratosLaterales() {
    // --- LADO IZQUIERDO: 1P ---
    const cx1 = 108;
    const cy1 = 305;
    this.add.text(cx1, 148, '1P', {
      fontFamily: 'impact, sans-serif',
      fontSize: '36px',
      color: '#38bdf8',
      stroke: '#000000',
      strokeThickness: 5
    }).setOrigin(0.5);

    this.p1NameText = this.add.text(cx1, 185, '', {
      fontFamily: 'impact, sans-serif',
      fontSize: '18px',
      color: '#fbbf24',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.p1OriginText = this.add.text(cx1, 204, '', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '10px',
      fontWeight: 'bold',
      color: '#cbd5e1'
    }).setOrigin(0.5);

    const f1 = this.add.graphics();
    f1.fillStyle(0x061026, 1);
    f1.fillRect(cx1 - 92, cy1 - 92, 184, 184);
    f1.lineStyle(3, 0x38bdf8, 1);
    f1.strokeRect(cx1 - 92, cy1 - 92, 184, 184);

    this.p1Portrait = this.add.image(cx1, cy1, CHARACTERS[0].portraitKey).setDisplaySize(180, 180);
    this.p1PowerText = this.add.text(cx1, cy1 + 104, '', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '10px',
      fontWeight: 'bold',
      color: '#38bdf8'
    }).setOrigin(0.5);

    this.p1StatusText = this.add.text(cx1, cy1 + 124, '', {
      fontFamily: 'impact, sans-serif',
      fontSize: '15px',
      color: '#fde047',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);

    // --- LADO DERECHO: 2P o CAMPAÑA ---
    const cx2 = 692;
    const cy2 = 305;
    this.add.text(cx2, 148, this.gameMode === 'campaign' ? 'HISTORIA' : '2P', {
      fontFamily: 'impact, sans-serif',
      fontSize: this.gameMode === 'campaign' ? '26px' : '36px',
      color: '#f87171',
      stroke: '#000000',
      strokeThickness: 5
    }).setOrigin(0.5);

    this.p2NameText = this.add.text(cx2, 185, '', {
      fontFamily: 'impact, sans-serif',
      fontSize: '18px',
      color: '#fbbf24',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.p2OriginText = this.add.text(cx2, 204, '', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '10px',
      fontWeight: 'bold',
      color: '#cbd5e1'
    }).setOrigin(0.5);

    const f2 = this.add.graphics();
    f2.fillStyle(0x061026, 1);
    f2.fillRect(cx2 - 92, cy2 - 92, 184, 184);
    f2.lineStyle(3, 0xf87171, 1);
    f2.strokeRect(cx2 - 92, cy2 - 92, 184, 184);

    this.p2Portrait = this.add.image(cx2, cy2, CHARACTERS[1].portraitKey).setDisplaySize(180, 180).setFlipX(true);
    this.p2PowerText = this.add.text(cx2, cy2 + 104, '', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '10px',
      fontWeight: 'bold',
      color: '#f87171'
    }).setOrigin(0.5);

    this.p2StatusText = this.add.text(cx2, cy2 + 124, '', {
      fontFamily: 'impact, sans-serif',
      fontSize: '15px',
      color: '#fde047',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);
  }

  crearCuadriculaRostros() {
    this.gridCells = [];
    const cellW = 70;
    const cellH = 70;
    const gap = 8;
    const totalW = 4 * cellW + 3 * gap;
    const startX = 400 - totalW / 2 + cellW / 2;
    const startY = 278;

    const panelBg = this.add.graphics();
    panelBg.fillStyle(0x050b1c, 0.88);
    panelBg.fillRoundedRect(startX - cellW / 2 - 10, startY - cellH / 2 - 10, totalW + 20, cellH * 2 + gap + 20, 8);
    panelBg.lineStyle(2, 0x334155, 1);
    panelBg.strokeRoundedRect(startX - cellW / 2 - 10, startY - cellH / 2 - 10, totalW + 20, cellH * 2 + gap + 20, 8);

    CHARACTERS.forEach((char, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = startX + col * (cellW + gap);
      const y = startY + row * (cellH + gap);

      const cellGfx = this.add.graphics();
      cellGfx.fillStyle(0x0f172a, 1);
      cellGfx.fillRect(x - cellW / 2, y - cellH / 2, cellW, cellH);
      cellGfx.lineStyle(2, 0x475569, 1);
      cellGfx.strokeRect(x - cellW / 2, y - cellH / 2, cellW, cellH);

      const faceImg = this.add.image(x, y, char.faceKey).setDisplaySize(64, 64);

      const nameTag = this.add.text(x, y + 27, char.shortName, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '8px',
        fontWeight: 'bold',
        color: '#ffffff',
        backgroundColor: 'rgba(0,0,0,0.75)',
        padding: { x: 3, y: 1 }
      }).setOrigin(0.5);

      const zone = this.add.zone(x, y, cellW, cellH).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => {
        if (!this.p1Locked && !this.transitionStarted) {
          this.p1Index = i;
          this.actualizarUI();
        }
      });
      zone.on('pointerdown', () => {
        if (!this.p1Locked && !this.transitionStarted) {
          this.p1Index = i;
          this.p1Locked = true;
          RetroAudio.confirm();
          this.actualizarUI();
          this.verificarTransicion();
        }
      });

      this.gridCells.push({ x, y, w: cellW, h: cellH, faceImg, nameTag });
    });

    const footerHint = this.gameMode === 'campaign'
      ? 'P1: [A/D/W/S] o Flechas Mover • [ESPACIO / ENTER / CLIC] Iniciar Campaña'
      : 'P1: [A/D/W/S] + [ESPACIO/F]   |   P2: [FLECHAS] + [ENTER/L]';

    this.add.text(400, 465, footerHint, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '12px',
      fontWeight: 'bold',
      color: '#cbd5e1'
    }).setOrigin(0.5);
  }

  actualizarUI() {
    const p1Char = CHARACTERS[this.p1Index];
    this.p1Portrait.setTexture(p1Char.portraitKey).setDisplaySize(180, 180);
    this.p1NameText.setText(p1Char.name);
    this.p1OriginText.setText(`${p1Char.origin} • ${p1Char.region}`);
    this.p1PowerText.setText(`⚡ PODER: ${p1Char.powerName.toUpperCase()}`);
    this.p1StatusText.setText(this.p1Locked ? '★ CONFIRMADO ★' : 'ELIGIENDO...');

    if (this.gameMode === 'campaign') {
      const rivalIdx = (this.p1Index + 2) % CHARACTERS.length;
      const rivalChar = CHARACTERS[rivalIdx];
      this.p2Index = rivalIdx;
      this.p2Portrait.setTexture(rivalChar.portraitKey).setDisplaySize(180, 180).setFlipX(true);
      this.p2NameText.setText('CAMPAÑA: EL APAGÓN');
      this.p2OriginText.setText(`Época: ${p1Char.era}`);
      this.p2PowerText.setText(`1er Rival: ${rivalChar.shortName}`);
      this.p2StatusText.setText('MODO HISTORIA');
    } else {
      const p2Char = CHARACTERS[this.p2Index];
      this.p2Portrait.setTexture(p2Char.portraitKey).setDisplaySize(180, 180).setFlipX(true);
      this.p2NameText.setText(p2Char.name);
      this.p2OriginText.setText(`${p2Char.origin} • ${p2Char.region}`);
      this.p2PowerText.setText(`⚡ PODER: ${p2Char.powerName.toUpperCase()}`);
      this.p2StatusText.setText(this.p2Locked ? '★ CONFIRMADO ★' : 'ELIGIENDO...');
    }

    // Cursores en cuadrícula
    this.cursorGfx.clear();
    const c1 = this.gridCells[this.p1Index];
    this.cursorGfx.lineStyle(4, this.p1Locked ? 0xfacc15 : 0x38bdf8, 1);
    this.cursorGfx.strokeRect(c1.x - c1.w / 2 - 2, c1.y - c1.h / 2 - 2, c1.w + 4, c1.h + 4);

    if (this.gameMode === 'versus') {
      const c2 = this.gridCells[this.p2Index];
      const off = (this.p1Index === this.p2Index) ? 5 : 2;
      this.cursorGfx.lineStyle(4, this.p2Locked ? 0xfacc15 : 0xef4444, 1);
      this.cursorGfx.strokeRect(c2.x - c2.w / 2 - off, c2.y - c2.h / 2 - off, c2.w + off * 2, c2.h + off * 2);
    }

    // Pines en el mapa del Ecuador
    this.beaconGfx.clear();
    this.dibujarPinMapa(p1Char.mapCoords.x, p1Char.mapCoords.y, 0x38bdf8, '1P');
    if (this.gameMode === 'versus') {
      const p2Char = CHARACTERS[this.p2Index];
      this.dibujarPinMapa(p2Char.mapCoords.x, p2Char.mapCoords.y, 0xef4444, '2P');
      this.mapInfoText.setText(`1P: ${p1Char.origin}   |   2P: ${p2Char.origin}`);
    } else {
      this.mapInfoText.setText(`Origen: ${p1Char.origin} (${p1Char.era})`);
    }
  }

  dibujarPinMapa(x, y, color, label) {
    this.beaconGfx.lineStyle(2, color, 0.9);
    this.beaconGfx.strokeCircle(x, y, 8);
    this.beaconGfx.fillStyle(color, 1);
    this.beaconGfx.fillCircle(x, y, 4);
    this.beaconGfx.fillStyle(0xfbbf24, 1);
    this.beaconGfx.fillRect(x - 6, y - 16, 14, 4);
    this.beaconGfx.fillStyle(0x2563eb, 1);
    this.beaconGfx.fillRect(x - 6, y - 12, 14, 3);
    this.beaconGfx.fillStyle(0xdc2626, 1);
    this.beaconGfx.fillRect(x - 6, y - 9, 14, 3);
  }

  update() {
    if (!this.keys) return;
    if (Phaser.Input.Keyboard.JustDown(this.keys.esc)) {
      this.scene.start('TitleScene');
      return;
    }
    if (this.transitionStarted) return;

    // En modo campaña, también permitimos mover P1 con las flechas por comodidad
    if (!this.p1Locked) {
      const left = Phaser.Input.Keyboard.JustDown(this.keys.p1A) || (this.gameMode === 'campaign' && Phaser.Input.Keyboard.JustDown(this.keys.p2Left));
      const right = Phaser.Input.Keyboard.JustDown(this.keys.p1D) || (this.gameMode === 'campaign' && Phaser.Input.Keyboard.JustDown(this.keys.p2Right));
      const vert = Phaser.Input.Keyboard.JustDown(this.keys.p1W) || Phaser.Input.Keyboard.JustDown(this.keys.p1S) ||
        (this.gameMode === 'campaign' && (Phaser.Input.Keyboard.JustDown(this.keys.p2Up) || Phaser.Input.Keyboard.JustDown(this.keys.p2Down)));
      const ok = Phaser.Input.Keyboard.JustDown(this.keys.p1Confirm1) || Phaser.Input.Keyboard.JustDown(this.keys.p1Confirm2) ||
        (this.gameMode === 'campaign' && Phaser.Input.Keyboard.JustDown(this.keys.p2Confirm1));

      if (left) {
        this.p1Index = (this.p1Index - 1 + CHARACTERS.length) % CHARACTERS.length;
        RetroAudio.cursor();
        this.actualizarUI();
      } else if (right) {
        this.p1Index = (this.p1Index + 1) % CHARACTERS.length;
        RetroAudio.cursor();
        this.actualizarUI();
      } else if (vert) {
        this.p1Index = (this.p1Index + 4) % CHARACTERS.length;
        RetroAudio.cursor();
        this.actualizarUI();
      } else if (ok) {
        this.p1Locked = true;
        RetroAudio.confirm();
        this.actualizarUI();
        this.verificarTransicion();
      }
    }

    if (this.gameMode === 'versus' && !this.p2Locked) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.p2Left)) {
        this.p2Index = (this.p2Index - 1 + CHARACTERS.length) % CHARACTERS.length;
        RetroAudio.cursor();
        this.actualizarUI();
      } else if (Phaser.Input.Keyboard.JustDown(this.keys.p2Right)) {
        this.p2Index = (this.p2Index + 1) % CHARACTERS.length;
        RetroAudio.cursor();
        this.actualizarUI();
      } else if (Phaser.Input.Keyboard.JustDown(this.keys.p2Up) || Phaser.Input.Keyboard.JustDown(this.keys.p2Down)) {
        this.p2Index = (this.p2Index + 4) % CHARACTERS.length;
        RetroAudio.cursor();
        this.actualizarUI();
      } else if (Phaser.Input.Keyboard.JustDown(this.keys.p2Confirm1) || Phaser.Input.Keyboard.JustDown(this.keys.p2Confirm2)) {
        this.p2Locked = true;
        RetroAudio.confirm();
        this.actualizarUI();
        this.verificarTransicion();
      }
    }
  }

  verificarTransicion() {
    if (this.p1Locked && this.p2Locked && !this.transitionStarted) {
      this.transitionStarted = true;
      this.cameras.main.flash(300, 255, 255, 255);
      const msg = this.gameMode === 'campaign' ? '¡INICIANDO CAMPAÑA!' : '¡BATTLE START!';
      const banner = this.add.text(400, 250, msg, {
        fontFamily: 'impact, sans-serif',
        fontSize: '40px',
        color: '#fbbf24',
        stroke: '#000000',
        strokeThickness: 8
      }).setOrigin(0.5);

      this.time.delayedCall(1100, () => {
        banner.destroy();
        if (this.gameMode === 'campaign') {
          this.scene.start('CampaignScene', {
            stage: 0,
            hero: CHARACTERS[this.p1Index],
            decisions: { tecnocrata: 0, demagogo: 0, oligarca: 0 }
          });
        } else {
          this.scene.start('FightScene', {
            mode: 'versus',
            p1: CHARACTERS[this.p1Index],
            p2: CHARACTERS[this.p2Index]
          });
        }
      });
    }
  }
}
