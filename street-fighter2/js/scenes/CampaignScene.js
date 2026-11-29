// =============================================================================
// CAMPAIGNSCENE.JS — Modo Historia: Época Histórica, Apagón, Crítica y Decisiones
// =============================================================================

class CampaignScene extends Phaser.Scene {
  constructor() {
    super('CampaignScene');
  }

  init(data) {
    this.stage = data.stage || 0;
    this.hero = data.hero || CHARACTERS[0];
    this.decisions = data.decisions || { tecnocrata: 0, demagogo: 0, oligarca: 0 };
  }

  create() {
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x020617, 0x020617, 0x0b1229, 0x0b1229, 1);
    bg.fillRect(0, 0, 800, 600);

    createAudioToggleButton(this, 780, 22);
    RetroAudio.startSelectBGM();

    this.add.text(18, 22, '[ESC] Menú Principal', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '11px',
      fontWeight: 'bold',
      color: '#94a3b8'
    }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.scene.start('TitleScene'));

    this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    if (this.stage === 0) this.renderActoHistorico();
    else if (this.stage === 1) this.renderElApagonYDecision(0);
    else if (this.stage === 2) this.renderElApagonYDecision(1);
    else this.renderFinalCampana();
  }

  renderActoHistorico() {
    this.add.text(400, 52, `ACTO I: ${this.hero.era.toUpperCase()}`, {
      fontFamily: 'impact, sans-serif',
      fontSize: '26px',
      letterSpacing: 2,
      color: '#fbbf24'
    }).setOrigin(0.5);

    this.add.image(135, 200, this.hero.portraitKey).setDisplaySize(160, 160);

    const dialogBox = this.add.graphics();
    dialogBox.fillStyle(0x0f172a, 0.95);
    dialogBox.fillRoundedRect(235, 105, 515, 190, 10);
    dialogBox.lineStyle(2, 0x38bdf8, 1);
    dialogBox.strokeRoundedRect(235, 105, 515, 190, 10);

    const introText =
      `"Soy ${this.hero.name}, ${this.hero.title} (${this.hero.origin})."\n\n` +
      `Antes de que el apagón fracture el tiempo, demuestra tu destreza en nuestra época:\n` +
      `• [A / D]: Moverte   • [W]: Saltar SOBRE el rival para cambiar de lado\n` +
      `• [ESPACIO / F]: Golpe rápido   • [J]: Poder "${this.hero.powerName}"`;

    this.add.text(255, 122, introText, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '13px',
      color: '#e2e8f0',
      wordWrap: { width: 475 },
      lineSpacing: 5
    });

    const heroIdx = CHARACTERS.findIndex(c => c.id === this.hero.id);
    const rival = CHARACTERS[(heroIdx + 2) % CHARACTERS.length];

    this.add.text(400, 350, `PRIMER COMBATE HISTÓRICO: VS ${rival.name}`, {
      fontFamily: 'impact, sans-serif',
      fontSize: '22px',
      color: '#f87171'
    }).setOrigin(0.5);

    this.crearBotonContinuar(400, 445, '▶ COMENZAR DUELO HISTÓRICO [ESPACIO / ENTER]', () => {
      this.scene.start('FightScene', {
        mode: 'campaign',
        campaignStage: 0,
        p1: this.hero,
        p2: rival,
        decisions: this.decisions
      });
    });
  }

  renderElApagonYDecision(choiceIdx) {
    const isApagonIntro = (choiceIdx === 0);
    const title = isApagonIntro
      ? '⚡ EL GRAN APAGÓN — ¿QUIÉN ES EL CULPABLE?'
      : '⚖️ ACTO II — CONCIENCIA Y DECISIÓN FINAL';

    this.add.text(400, 48, title, {
      fontFamily: 'impact, sans-serif',
      fontSize: '23px',
      letterSpacing: 1.5,
      color: isApagonIntro ? '#ef4444' : '#fbbf24'
    }).setOrigin(0.5);

    this.add.image(118, 175, this.hero.portraitKey).setDisplaySize(130, 130);

    const critiqueBox = this.add.graphics();
    critiqueBox.fillStyle(0x0f172a, 0.95);
    critiqueBox.fillRoundedRect(205, 92, 550, 155, 10);
    critiqueBox.lineStyle(2, isApagonIntro ? 0xef4444 : 0xfbbf24, 1);
    critiqueBox.strokeRoundedRect(205, 92, 550, 155, 10);

    const narrative = isApagonIntro
      ? `Un apagón nacional te arrastra al Ecuador del presente. Al ver las calles en tinieblas, ${this.hero.shortName} exclama:\n"${this.hero.presentCritique}"\n— ¿Solo se cambió de esclavismo? ¡Hay que descubrir al culpable!`
      : CAMPAIGN_CHOICES[choiceIdx].prompt;

    this.add.text(222, 108, narrative, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '13px',
      color: '#f1f5f9',
      wordWrap: { width: 515 },
      lineSpacing: 5
    });

    const choice = CAMPAIGN_CHOICES[choiceIdx];
    this.add.text(400, 275, isApagonIntro ? choice.prompt : 'Elige tu postura ante el país:', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '13px',
      fontWeight: 'bold',
      color: '#38bdf8',
      align: 'center',
      wordWrap: { width: 700 }
    }).setOrigin(0.5);

    choice.options.forEach((opt, idx) => {
      const y = 335 + idx * 64;
      const btnBg = this.add.graphics();
      btnBg.fillStyle(0x1e293b, 0.95);
      btnBg.fillRoundedRect(90, y - 24, 620, 48, 8);
      btnBg.lineStyle(2, 0x475569, 1);
      btnBg.strokeRoundedRect(90, y - 24, 620, 48, 8);

      const txt = this.add.text(400, y, opt.label, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#f8fafc'
      }).setOrigin(0.5);

      const zone = this.add.zone(400, y, 620, 48).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => {
        btnBg.clear();
        btnBg.fillStyle(0x1e3a8a, 1);
        btnBg.fillRoundedRect(90, y - 24, 620, 48, 8);
        btnBg.lineStyle(2, 0xfbbf24, 1);
        btnBg.strokeRoundedRect(90, y - 24, 620, 48, 8);
        txt.setColor('#fbbf24');
      });
      zone.on('pointerout', () => {
        btnBg.clear();
        btnBg.fillStyle(0x1e293b, 0.95);
        btnBg.fillRoundedRect(90, y - 24, 620, 48, 8);
        btnBg.lineStyle(2, 0x475569, 1);
        btnBg.strokeRoundedRect(90, y - 24, 620, 48, 8);
        txt.setColor('#f8fafc');
      });
      zone.on('pointerdown', () => this.seleccionarDecision(choiceIdx, opt.route));
    });

    // Atajos numéricos 1, 2, 3
    this.input.keyboard.once('keydown-ONE', () => this.seleccionarDecision(choiceIdx, choice.options[0].route));
    this.input.keyboard.once('keydown-TWO', () => this.seleccionarDecision(choiceIdx, choice.options[1].route));
    this.input.keyboard.once('keydown-THREE', () => this.seleccionarDecision(choiceIdx, choice.options[2].route));
  }

  seleccionarDecision(choiceIdx, route) {
    RetroAudio.confirm();
    this.decisions[route] = (this.decisions[route] || 0) + 1;

    if (choiceIdx === 0) {
      // Pelea 2 en la actualidad antes del jefe final
      const heroIdx = CHARACTERS.findIndex(c => c.id === this.hero.id);
      const rival2 = CHARACTERS[(heroIdx + 4) % CHARACTERS.length];
      this.scene.start('FightScene', {
        mode: 'campaign',
        campaignStage: 1,
        p1: this.hero,
        p2: rival2,
        decisions: this.decisions
      });
    } else {
      // Determinar el Político Final según la ruta dominante
      const bossKey = Object.keys(this.decisions).reduce((a, b) =>
        this.decisions[a] >= this.decisions[b] ? a : b
      );
      const boss = POLITICIAN_BOSSES[bossKey] || POLITICIAN_BOSSES.tecnocrata;
      this.scene.start('FightScene', {
        mode: 'campaign',
        campaignStage: 2,
        p1: this.hero,
        p2: boss,
        decisions: this.decisions
      });
    }
  }

  renderFinalCampana() {
    this.add.text(400, 72, '★ ¡EL ECUADOR VUELVE A BRILLAR! ★', {
      fontFamily: 'impact, sans-serif',
      fontSize: '34px',
      color: '#fbbf24',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.image(400, 210, this.hero.portraitKey).setDisplaySize(170, 170);

    const endBox = this.add.graphics();
    endBox.fillStyle(0x0f172a, 0.95);
    endBox.fillRoundedRect(90, 315, 620, 145, 10);
    endBox.lineStyle(2, 0x38bdf8, 1);
    endBox.strokeRoundedRect(90, 315, 620, 145, 10);

    this.add.text(400, 387,
      `${this.hero.name} derrotó al responsable de las tinieblas.\n\n` +
      `"La verdadera luz no viene de un generador: nace de un pueblo consciente\n` +
      `que recuerda su historia y no permite que el pasado se repita."\n\n` +
      `— ${this.hero.winQuote}`,
      {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '13px',
        align: 'center',
        color: '#e2e8f0',
        lineSpacing: 5
      }
    ).setOrigin(0.5);

    this.crearBotonContinuar(400, 515, '🏠 VOLVER AL MENÚ PRINCIPAL [ESPACIO / ENTER]', () => {
      this.scene.start('TitleScene');
    });
  }

  crearBotonContinuar(x, y, label, onConfirm) {
    const bg = this.add.graphics();
    bg.fillStyle(0xfbbf24, 1);
    bg.fillRoundedRect(x - 240, y - 24, 480, 48, 8);

    this.add.text(x, y, label, {
      fontFamily: 'impact, sans-serif',
      fontSize: '16px',
      color: '#050816'
    }).setOrigin(0.5);

    const zone = this.add.zone(x, y, 480, 48).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => {
      RetroAudio.confirm();
      onConfirm();
    });

    this.input.keyboard.once('keydown-SPACE', () => {
      RetroAudio.confirm();
      onConfirm();
    });
    this.input.keyboard.once('keydown-ENTER', () => {
      RetroAudio.confirm();
      onConfirm();
    });
  }

  update() {
    if (this.escKey && Phaser.Input.Keyboard.JustDown(this.escKey)) {
      this.scene.start('TitleScene');
    }
  }
}
