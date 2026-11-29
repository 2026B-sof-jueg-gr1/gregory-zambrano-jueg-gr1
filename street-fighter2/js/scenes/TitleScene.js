// =============================================================================
// TITLESCENE.JS — Carga de Assets, Splash y Selección de Modo (Campaña / Versus)
// =============================================================================

class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  preload() {
    this.load.on('loaderror', () => { });
    this.load.on('progress', value => {
      if (typeof window !== 'undefined' && window.updateGameSplash) {
        window.updateGameSplash(value, `Cargando historia y luchadores... ${Math.round(value * 100)}%`);
      }
    });
    this.load.on('complete', () => {
      if (typeof window !== 'undefined' && window.updateGameSplash) {
        window.updateGameSplash(1, '¡Listo! Iniciando cabina arcade...');
      }
    });

    this.load.image('ecuador_map', 'assets/ecuador_map.png');

    CHARACTERS.forEach(char => {
      this.load.image(char.portraitKey, char.portraitPath);
      this.load.image(char.faceKey, char.facePath);
      this.load.image(char.beatenKey, char.beatenPath);
      this.load.spritesheet(char.spriteKey, char.spritePath, {
        frameWidth: char.frameWidth,
        frameHeight: char.frameHeight
      });
    });

    Object.values(STAGES).forEach(stg => {
      this.load.image(stg.key, stg.path);
    });
  }

  create() {
    if (typeof window !== 'undefined' && window.hideGameSplash) {
      setTimeout(() => window.hideGameSplash(), 250);
    }

    CHARACTERS.forEach(char => {
      ensureTextureExists(this, char.portraitKey, 180, 185, char.colorHex, char.name);
      ensureTextureExists(this, char.faceKey, 64, 64, char.colorHex, char.shortName);
      ensureTextureExists(this, char.beatenKey, 180, 185, '#450a0a', 'KO');
    });
    registerFighterAnimations(this);

    // Fondo arcade oscuro con franja tricolor
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x020617, 0x020617, 0x0f172a, 0x0f172a, 1);
    bg.fillRect(0, 0, 800, 600);
    bg.fillStyle(0xfbbf24, 1);
    bg.fillRect(0, 0, 400, 6);
    bg.fillStyle(0x2563eb, 1);
    bg.fillRect(400, 0, 200, 6);
    bg.fillStyle(0xdc2626, 1);
    bg.fillRect(600, 0, 200, 6);

    // Título principal
    this.add.text(403, 98, 'STREET FIGHTER II', {
      fontFamily: 'impact, sans-serif',
      fontSize: '54px',
      letterSpacing: 4,
      color: '#b91c1c'
    }).setOrigin(0.5);

    this.add.text(400, 95, 'STREET FIGHTER II', {
      fontFamily: 'impact, sans-serif',
      fontSize: '54px',
      letterSpacing: 4,
      color: '#fbbf24',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(400, 146, 'ECUADOR EDITION • EL GRAN APAGÓN', {
      fontFamily: 'impact, sans-serif',
      fontSize: '20px',
      letterSpacing: 3,
      color: '#38bdf8',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    // Logline narrativo
    const hookBox = this.add.graphics();
    hookBox.fillStyle(0x0b1229, 0.9);
    hookBox.fillRoundedRect(90, 180, 620, 74, 8);
    hookBox.lineStyle(2, 0x334155, 1);
    hookBox.strokeRoundedRect(90, 180, 620, 74, 8);

    this.add.text(400, 217, '¿Quién es el culpable de que el país esté en tinieblas?\nElige tu modo de juego y despierta la historia del Ecuador.', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '14px',
      align: 'center',
      color: '#e2e8f0',
      lineSpacing: 6
    }).setOrigin(0.5);

    // Opciones de Modo
    this.selectedOption = 0;
    this.modes = [
      {
        mode: 'campaign',
        title: '▶ MODO CAMPAÑA (1 JUGADOR — HISTORIA)',
        desc: 'Vive la época de tu héroe, aprende tus botones, cruza el Apagón\ny enfrenta al Político Actual según tus decisiones.'
      },
      {
        mode: 'versus',
        title: '⚔️ MODO VERSUS (2 JUGADORES LOCAL)',
        desc: 'Combate clásico 1P vs 2P en el mismo teclado.\nEscoge cualquier héroe ecuatoriano y reta a un amigo.'
      }
    ];

    this.optionBoxes = [];
    this.modes.forEach((m, idx) => {
      const y = 325 + idx * 115;
      const box = this.add.graphics();
      const titleTxt = this.add.text(400, y - 18, m.title, {
        fontFamily: 'impact, sans-serif',
        fontSize: '22px',
        letterSpacing: 1,
        color: '#ffffff'
      }).setOrigin(0.5);

      const descTxt = this.add.text(400, y + 16, m.desc, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '12px',
        align: 'center',
        color: '#94a3b8'
      }).setOrigin(0.5);

      const hitZone = this.add.zone(400, y, 560, 92).setInteractive({ useHandCursor: true });
      hitZone.on('pointerover', () => {
        this.selectedOption = idx;
        this.refreshMenu();
      });
      hitZone.on('pointerdown', () => {
        this.selectedOption = idx;
        this.confirmSelection();
      });

      this.optionBoxes.push({ box, titleTxt, descTxt, y });
    });

    this.add.text(400, 560, 'Navega con [W/S] o [↑/↓] • Confirma con [ESPACIO] o [ENTER] • Clic directo', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '12px',
      color: '#64748b'
    }).setOrigin(0.5);

    createAudioToggleButton(this, 780, 24);
    RetroAudio.startSelectBGM();

    this.keys = this.input.keyboard.addKeys({
      up1: Phaser.Input.Keyboard.KeyCodes.W,
      up2: Phaser.Input.Keyboard.KeyCodes.UP,
      down1: Phaser.Input.Keyboard.KeyCodes.S,
      down2: Phaser.Input.Keyboard.KeyCodes.DOWN,
      ok1: Phaser.Input.Keyboard.KeyCodes.SPACE,
      ok2: Phaser.Input.Keyboard.KeyCodes.ENTER
    });

    this.refreshMenu();
  }

  refreshMenu() {
    this.optionBoxes.forEach((item, idx) => {
      const active = idx === this.selectedOption;
      item.box.clear();
      item.box.fillStyle(active ? 0x1e3a8a : 0x0b1229, 0.95);
      item.box.fillRoundedRect(120, item.y - 46, 560, 92, 10);
      item.box.lineStyle(active ? 3 : 2, active ? 0xfbbf24 : 0x334155, 1);
      item.box.strokeRoundedRect(120, item.y - 46, 560, 92, 10);
      item.titleTxt.setColor(active ? '#fbbf24' : '#cbd5e1');
      item.descTxt.setColor(active ? '#f8fafc' : '#94a3b8');
    });
  }

  confirmSelection() {
    RetroAudio.confirm();
    const chosenMode = this.modes[this.selectedOption].mode;
    this.scene.start('SelectScene', { mode: chosenMode });
  }

  update() {
    if (!this.keys) return;
    if (Phaser.Input.Keyboard.JustDown(this.keys.up1) || Phaser.Input.Keyboard.JustDown(this.keys.up2)) {
      this.selectedOption = (this.selectedOption - 1 + this.modes.length) % this.modes.length;
      RetroAudio.cursor();
      this.refreshMenu();
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.down1) || Phaser.Input.Keyboard.JustDown(this.keys.down2)) {
      this.selectedOption = (this.selectedOption + 1) % this.modes.length;
      RetroAudio.cursor();
      this.refreshMenu();
    } else if (Phaser.Input.Keyboard.JustDown(this.keys.ok1) || Phaser.Input.Keyboard.JustDown(this.keys.ok2)) {
      this.confirmSelection();
    }
  }
}
