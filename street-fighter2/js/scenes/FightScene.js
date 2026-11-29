// =============================================================================
// FIGHTSCENE.JS — Combate 2D (Versus 2P & Campaña IA) con Salto MK Cross-Up
// =============================================================================

class FightScene extends Phaser.Scene {
  constructor() {
    super('FightScene');
  }

  init(data) {
    this.gameMode = (data && data.mode) ? data.mode : 'versus';
    this.campaignStage = (data && data.campaignStage !== undefined) ? data.campaignStage : 0;
    this.decisions = (data && data.decisions) ? data.decisions : { tecnocrata: 0, demagogo: 0, oligarca: 0 };
    this.p1Data = (data && data.p1) ? data.p1 : CHARACTERS[0];
    this.p2Data = (data && data.p2) ? data.p2 : CHARACTERS[1];
  }

  create() {
    const stageKey = this.p1Data.stageKey || 'stage_plaza_grande';
    this.bg = this.add.image(400, 300, stageKey).setDisplaySize(800, 600);

    // Si es el jefe final Oligarca, oscurecer el escenario simulando el apagón
    if (this.gameMode === 'campaign' && this.p2Data.id === 'boss_oligarca') {
      this.bg.setTint(0x475569);
    }

    this.physics.world.setBounds(0, 0, 800, 600);
    this.physics.world.gravity.y = 500;
    this.projectiles = this.physics.add.group();

    this.jugador1 = this.crearLuchador(200, 480, this.p1Data, false);
    this.jugador2 = this.crearLuchador(600, 480, this.p2Data, true);

    if (this.p2Data.tint) {
      this.jugador2.setTint(this.p2Data.tint);
    } else if (this.p1Data.id === this.p2Data.id) {
      this.jugador2.setTint(0xfca5a5);
    }

    // Colisión sólida solo a nivel del suelo: permite saltar POR ENCIMA del rival (estilo MK)
    this.physics.add.collider(this.jugador1, this.jugador2, null, (j1, j2) => {
      return Math.abs(j1.y - j2.y) < 55;
    });

    // Sprite primero y grupo después: así Phaser entrega el callback como (sprite, proyectil)
    this.physics.add.overlap(this.jugador2, this.projectiles, (def, proj) => {
      if (proj.owner === 1) this.impactarProyectil(proj, def, 2);
    });
    this.physics.add.overlap(this.jugador1, this.projectiles, (def, proj) => {
      if (proj.owner === 2) this.impactarProyectil(proj, def, 1);
    });

    this.p1Health = 100;
    this.p2Health = 100;
    this.isP1Attacking = false;
    this.isP2Attacking = false;
    this.p1PowerReady = true;
    this.p2PowerReady = true;
    this.gameOver = false;
    this.canRestart = false;
    this.aiCooldown = 0;

    this.keys = this.input.keyboard.addKeys({
      p1Left: Phaser.Input.Keyboard.KeyCodes.A,
      p1Right: Phaser.Input.Keyboard.KeyCodes.D,
      p1Up: Phaser.Input.Keyboard.KeyCodes.W,
      p1Attack: Phaser.Input.Keyboard.KeyCodes.SPACE,
      p1AttackF: Phaser.Input.Keyboard.KeyCodes.F,
      p1Special: Phaser.Input.Keyboard.KeyCodes.J,

      p2Left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      p2Right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      p2Up: Phaser.Input.Keyboard.KeyCodes.UP,
      p2Attack: Phaser.Input.Keyboard.KeyCodes.ENTER,
      p2AttackL: Phaser.Input.Keyboard.KeyCodes.L,
      p2Special: Phaser.Input.Keyboard.KeyCodes.P,

      restart: Phaser.Input.Keyboard.KeyCodes.R,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC
    });

    this.crearHUD();
    createAudioToggleButton(this, 780, 20);
    RetroAudio.startFightBGM();
    this.cameras.main.fadeIn(300, 0, 0, 0);

    if (this.gameMode === 'campaign' && this.p2Data.introQuote) {
      this.mostrarAnuncioPoder(`${this.p2Data.shortName}: "${this.p2Data.introQuote}"`, '#f87171', 2600);
    }
  }

  crearLuchador(x, y, data, flipX) {
    const sprite = this.physics.add.sprite(x, y, data.spriteKey);
    sprite.setCollideWorldBounds(true);
    sprite.setSize(85, 175);
    sprite.setOffset(82, 70);
    sprite.setFlipX(flipX);
    const animKey = data.id.startsWith('boss_') ? this.obtenerAnimBase(data.spriteKey) : data.id;
    sprite.baseAnimKey = animKey;
    sprite.play(`${animKey}_idle`);
    return sprite;
  }

  obtenerAnimBase(spriteKey) {
    const found = CHARACTERS.find(c => c.spriteKey === spriteKey);
    return found ? found.id : 'alfaro';
  }

  getFighterCtx(id) {
    if (id === 1) {
      return {
        atacante: this.jugador1,
        defensor: this.jugador2,
        data: this.p1Data,
        atacanteId: 1,
        defensorId: 2,
        isAttackingKey: 'isP1Attacking',
        powerReadyKey: 'p1PowerReady',
        badge: this.p1PowerBadge,
        tintColor: 0x38bdf8,
        defaultTint: null
      };
    }
    return {
      atacante: this.jugador2,
      defensor: this.jugador1,
      data: this.p2Data,
      atacanteId: 2,
      defensorId: 1,
      isAttackingKey: 'isP2Attacking',
      powerReadyKey: 'p2PowerReady',
      badge: this.p2PowerBadge,
      tintColor: 0xf87171,
      defaultTint: this.p2Data.tint || (this.p1Data.id === this.p2Data.id ? 0xfca5a5 : null)
    };
  }

  crearHUD() {
    this.hudContainer = this.add.container(0, 0);
    const hudBg = this.add.graphics();
    hudBg.fillStyle(0x000000, 0.72);
    hudBg.fillRect(0, 0, 800, 78);
    hudBg.lineStyle(1, 0x334155, 1);
    hudBg.lineBetween(0, 78, 800, 78);
    this.hudContainer.add(hudBg);

    // P1
    this.hudContainer.add(this.add.text(40, 8, this.p1Data.name, {
      fontFamily: 'impact, sans-serif', fontSize: '18px', color: '#38bdf8', stroke: '#000', strokeThickness: 3
    }));
    this.hudContainer.add(this.add.text(40, 28, `${this.p1Data.origin} (${this.p1Data.region})`, {
      fontFamily: 'system-ui, sans-serif', fontSize: '10px', fontWeight: 'bold', color: '#cbd5e1'
    }));

    const p1BarBg = this.add.graphics();
    p1BarBg.fillStyle(0x7f1d1d, 1).fillRect(40, 46, 300, 16);
    p1BarBg.lineStyle(2, 0xfbbf24, 1).strokeRect(40, 46, 300, 16);
    this.hudContainer.add(p1BarBg);
    this.p1HealthBar = this.add.graphics();
    this.hudContainer.add(this.p1HealthBar);
    this.actualizarBarra(this.p1HealthBar, 40, 46, 100, 0x38bdf8, false);

    this.p1PowerBadge = this.add.text(40, 64, `[J] PODER: ${this.p1Data.powerName.toUpperCase()}`, {
      fontFamily: 'system-ui, sans-serif', fontSize: '9px', fontWeight: 'bold', color: '#38bdf8'
    });
    this.hudContainer.add(this.p1PowerBadge);

    // P2 / IA
    const p2Label = this.gameMode === 'campaign' ? `${this.p2Data.name} (CPU)` : this.p2Data.name;
    this.hudContainer.add(this.add.text(760, 8, p2Label, {
      fontFamily: 'impact, sans-serif', fontSize: '18px', color: '#f87171', stroke: '#000', strokeThickness: 3
    }).setOrigin(1, 0));
    this.hudContainer.add(this.add.text(760, 28, `${this.p2Data.origin} (${this.p2Data.region})`, {
      fontFamily: 'system-ui, sans-serif', fontSize: '10px', fontWeight: 'bold', color: '#cbd5e1'
    }).setOrigin(1, 0));

    const p2BarBg = this.add.graphics();
    p2BarBg.fillStyle(0x7f1d1d, 1).fillRect(460, 46, 300, 16);
    p2BarBg.lineStyle(2, 0xfbbf24, 1).strokeRect(460, 46, 300, 16);
    this.hudContainer.add(p2BarBg);
    this.p2HealthBar = this.add.graphics();
    this.hudContainer.add(this.p2HealthBar);
    this.actualizarBarra(this.p2HealthBar, 460, 46, 100, 0xf87171, true);

    this.p2PowerBadge = this.add.text(760, 64, `[P] PODER: ${this.p2Data.powerName.toUpperCase()}`, {
      fontFamily: 'system-ui, sans-serif', fontSize: '9px', fontWeight: 'bold', color: '#f87171'
    }).setOrigin(1, 0);
    this.hudContainer.add(this.p2PowerBadge);

    // Timer
    this.timeLeft = 99;
    this.timerText = this.add.text(400, 38, '99', {
      fontFamily: 'impact, sans-serif', fontSize: '30px', color: '#fbbf24', stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5);
    this.hudContainer.add(this.timerText);

    this.time.addEvent({
      delay: 1000,
      repeat: 98,
      callback: () => {
        if (this.gameOver) return;
        this.timeLeft--;
        this.timerText.setText(String(this.timeLeft).padStart(2, '0'));
        if (this.timeLeft <= 0) this.finalizarPorTiempo();
      }
    });

    this.hudContainer.add(this.add.text(400, 586, '[W/↑] Salta POR ENCIMA del rival para cambiar de lado   |   [ESC] Salir', {
      fontFamily: 'system-ui, sans-serif', fontSize: '11px', color: 'rgba(255,255,255,0.55)'
    }).setOrigin(0.5));
  }

  actualizarBarra(graphics, x, y, health, color, flipFromRight) {
    graphics.clear();
    graphics.fillStyle(color, 1);
    const width = Math.max(0, (health / 100) * 300);
    graphics.fillRect(flipFromRight ? x + (300 - width) : x, y, width, 16);
  }

  update(time, delta) {
    if (!this.keys) return;

    if (Phaser.Input.Keyboard.JustDown(this.keys.esc)) {
      this.scene.start('SelectScene', { mode: this.gameMode });
      return;
    }

    if (this.gameOver && this.canRestart) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.p1Attack) || Phaser.Input.Keyboard.JustDown(this.keys.p2Attack)) {
        if (this.gameMode === 'campaign') {
          if (this.lastWinner === 1) {
            this.scene.start('CampaignScene', {
              stage: this.campaignStage + 1,
              hero: this.p1Data,
              decisions: this.decisions
            });
          } else {
            this.scene.restart({
              mode: 'campaign',
              campaignStage: this.campaignStage,
              p1: this.p1Data,
              p2: this.p2Data,
              decisions: this.decisions
            });
          }
        } else {
          this.scene.start('SelectScene', { mode: 'versus' });
        }
        return;
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.restart)) {
        this.scene.restart({
          mode: this.gameMode,
          campaignStage: this.campaignStage,
          p1: this.p1Data,
          p2: this.p2Data,
          decisions: this.decisions
        });
        return;
      }
    }

    if (this.gameOver) return;

    this.actualizarControlJugador(1);
    if (this.gameMode === 'versus') {
      this.actualizarControlJugador(2);
    } else {
      this.actualizarIA(delta);
    }
  }

  actualizarControlJugador(id) {
    const VELOCIDAD = 265;
    const FUERZA_SALTO = -460; // Arco suficiente para saltar por encima del oponente
    const sprite = id === 1 ? this.jugador1 : this.jugador2;
    const rival = id === 1 ? this.jugador2 : this.jugador1;
    const isAtk = id === 1 ? this.isP1Attacking : this.isP2Attacking;
    const enPiso = sprite.body.blocked.down || sprite.body.touching.down;

    const kLeft = id === 1 ? this.keys.p1Left : this.keys.p2Left;
    const kRight = id === 1 ? this.keys.p1Right : this.keys.p2Right;
    const kUp = id === 1 ? this.keys.p1Up : this.keys.p2Up;
    const kAtk1 = id === 1 ? this.keys.p1Attack : this.keys.p2Attack;
    const kAtk2 = id === 1 ? this.keys.p1AttackF : this.keys.p2AttackL;
    const kSpec = id === 1 ? this.keys.p1Special : this.keys.p2Special;

    if (kLeft.isDown) {
      sprite.setVelocityX(-VELOCIDAD);
      sprite.setFlipX(true);
    } else if (kRight.isDown) {
      sprite.setVelocityX(VELOCIDAD);
      sprite.setFlipX(false);
    } else {
      sprite.setVelocityX(0);
      sprite.setFlipX(sprite.x > rival.x);
    }

    if (kUp.isDown && enPiso) {
      sprite.setVelocityY(FUERZA_SALTO);
      RetroAudio.jump();
    }

    if (!isAtk) {
      sprite.play(enPiso ? `${sprite.baseAnimKey}_idle` : `${sprite.baseAnimKey}_jump`, true);
    }

    if (Phaser.Input.Keyboard.JustDown(kAtk1) || Phaser.Input.Keyboard.JustDown(kAtk2)) {
      this.ejecutarAtaqueNormal(id);
    }
    if (Phaser.Input.Keyboard.JustDown(kSpec)) {
      this.lanzarPoderEspecial(id);
    }
  }

  actualizarIA(delta) {
    const cpu = this.jugador2;
    const player = this.jugador1;
    const enPiso = cpu.body.blocked.down || cpu.body.touching.down;
    const dist = player.x - cpu.x;
    const absDist = Math.abs(dist);
    const dir = dist >= 0 ? 1 : -1;

    this.aiCooldown = Math.max(0, this.aiCooldown - delta);
    cpu.setFlipX(dir < 0);

    if (!this.isP2Attacking) {
      if (absDist > 125) {
        cpu.setVelocityX(dir * 185);
      } else if (absDist < 70) {
        cpu.setVelocityX(-dir * 110);
      } else {
        cpu.setVelocityX(0);
      }
      cpu.play(enPiso ? `${cpu.baseAnimKey}_idle` : `${cpu.baseAnimKey}_jump`, true);
    }

    if (this.aiCooldown <= 0) {
      const aggressiveness = this.campaignStage === 2 ? 0.65 : 0.45;
      if (absDist <= 135 && Math.random() < aggressiveness) {
        this.ejecutarAtaqueNormal(2);
        this.aiCooldown = 650;
      } else if (absDist > 190 && this.p2PowerReady && Math.random() < 0.5) {
        this.lanzarPoderEspecial(2);
        this.aiCooldown = 900;
      } else if (enPiso && Math.random() < 0.14) {
        cpu.setVelocityY(-460);
        this.aiCooldown = 700;
      } else {
        this.aiCooldown = 280;
      }
    }
  }

  ejecutarAtaqueNormal(id) {
    const ctx = this.getFighterCtx(id);
    if (this[ctx.isAttackingKey]) return;
    this[ctx.isAttackingKey] = true;

    ctx.atacante.play(`${ctx.atacante.baseAnimKey}_attack`, true);
    RetroAudio.attack();

    this.time.delayedCall(280, () => {
      this[ctx.isAttackingKey] = false;
    });

    const dist = Phaser.Math.Distance.Between(ctx.atacante.x, ctx.atacante.y, ctx.defensor.x, ctx.defensor.y);
    if (dist < 150 && Math.abs(ctx.atacante.y - ctx.defensor.y) < 85) {
      const dir = ctx.atacante.x < ctx.defensor.x ? 1 : -1;
      ctx.defensor.setVelocityX(dir * 220);
      ctx.defensor.setTint(0xff3333);
      RetroAudio.hit();

      const spark = this.add.circle((ctx.atacante.x + ctx.defensor.x) / 2, ctx.atacante.y - 15, 18, 0xfde047, 0.9);
      this.tweens.add({ targets: spark, scale: 2.2, alpha: 0, duration: 180, onComplete: () => spark.destroy() });

      this.time.delayedCall(140, () => {
        if (!this.gameOver) {
          const defCtx = this.getFighterCtx(ctx.defensorId);
          defCtx.defaultTint ? ctx.defensor.setTint(defCtx.defaultTint) : ctx.defensor.clearTint();
        }
      });

      this.aplicarDanio(ctx.defensorId, 9, ctx.atacanteId);
    }
  }

  lanzarPoderEspecial(id) {
    const ctx = this.getFighterCtx(id);
    if (!this[ctx.powerReadyKey] || this[ctx.isAttackingKey]) return;

    this[ctx.powerReadyKey] = false;
    this[ctx.isAttackingKey] = true;
    ctx.atacante.play(`${ctx.atacante.baseAnimKey}_attack`, true);
    RetroAudio.special(ctx.data.id);

    ctx.badge.setText('⚡ RECARGANDO...').setColor('#64748b');
    this.time.delayedCall(340, () => { this[ctx.isAttackingKey] = false; });
    this.time.delayedCall(2100, () => {
      if (!this.gameOver && ctx.badge) {
        this[ctx.powerReadyKey] = true;
        ctx.badge.setText(`[${id === 1 ? 'J' : 'P'}] PODER: ${ctx.data.powerName.toUpperCase()}`).setColor(id === 1 ? '#38bdf8' : '#f87171');
      }
    });

    this.mostrarAnuncioPoder(`¡${ctx.data.powerName.toUpperCase()}!`, ctx.data.accentHex || '#fbbf24', 800);

    const dir = ctx.atacante.flipX ? -1 : 1;
    const proj = this.add.circle(ctx.atacante.x + dir * 55, ctx.atacante.y - 10, 22, ctx.data.projectileColor, 0);
    this.physics.add.existing(proj);
    // Agregar al grupo ANTES de configurar el cuerpo: el PhysicsGroup aplica sus valores
    // por defecto (velocidad 0 y gravedad activa) al añadir un hijo.
    this.projectiles.add(proj);
    proj.body.setAllowGravity(false);
    proj.body.setVelocityX(dir * ctx.data.projectileSpeed);
    proj.owner = id;
    proj.charData = ctx.data;

    const gfx = this.add.graphics();
    proj.customGfx = gfx;

    const updateEvent = this.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        const enPantalla = proj.active && proj.x > -60 && proj.x < 860;
        if (proj.body && enPantalla) {
          renderProjectileVisual(gfx, ctx.data, proj.x, proj.y, dir);
          const trail = this.add.circle(proj.x - dir * 12, proj.y, 12, ctx.data.projectileColor, 0.4);
          this.tweens.add({ targets: trail, scale: 0.1, alpha: 0, duration: 160, onComplete: () => trail.destroy() });
        } else {
          if (proj.active) proj.destroy();
          gfx.destroy();
          updateEvent.remove();
        }
      }
    });
  }

  impactarProyectil(proyectil, defensor, defenderId) {
    if (!proyectil || !proyectil.active) return;
    if (proyectil.customGfx) proyectil.customGfx.destroy();
    const charData = proyectil.charData;
    const hitX = proyectil.x;
    const hitY = proyectil.y;
    const owner = proyectil.owner;
    proyectil.destroy();

    RetroAudio.specialHit();
    const dir = hitX < defensor.x ? 1 : -1;
    defensor.setVelocityX(dir * 310);
    defensor.setTint(0xff5555);

    const blast = this.add.circle(hitX, hitY, 32, charData.projectileColor, 0.9);
    this.tweens.add({ targets: blast, scale: 2.2, alpha: 0, duration: 240, onComplete: () => blast.destroy() });
    this.cameras.main.shake(160, 0.012);

    this.time.delayedCall(220, () => {
      if (!this.gameOver) {
        const defCtx = this.getFighterCtx(defenderId);
        defCtx.defaultTint ? defensor.setTint(defCtx.defaultTint) : defensor.clearTint();
      }
    });

    this.aplicarDanio(defenderId, charData.projectileDamage, owner);
  }

  aplicarDanio(defenderId, amount, attackerId) {
    if (defenderId === 2) {
      this.p2Health = Math.max(0, this.p2Health - amount);
      this.actualizarBarra(this.p2HealthBar, 460, 46, this.p2Health, 0xf87171, true);
      if (this.p2Health === 0) this.declararKO(attackerId);
    } else {
      this.p1Health = Math.max(0, this.p1Health - amount);
      this.actualizarBarra(this.p1HealthBar, 40, 46, this.p1Health, 0x38bdf8, false);
      if (this.p1Health === 0) this.declararKO(attackerId);
    }
  }

  mostrarAnuncioPoder(texto, colorHex, durationMs = 800) {
    const banner = this.add.text(400, 112, texto, {
      fontFamily: 'impact, sans-serif', fontSize: '20px', color: colorHex, stroke: '#000', strokeThickness: 5,
      align: 'center', wordWrap: { width: 700 }
    }).setOrigin(0.5).setScale(0);

    this.tweens.add({
      targets: banner,
      scale: 1,
      duration: 180,
      yoyo: true,
      hold: durationMs,
      onComplete: () => banner.destroy()
    });
  }

  declararKO(ganadorNum) {
    this.gameOver = true;
    this.lastWinner = ganadorNum;
    RetroAudio.stopBGM();
    this.jugador1.setVelocityX(0);
    this.jugador2.setVelocityX(0);

    const ganador = ganadorNum === 1 ? this.p1Data : this.p2Data;
    const perdedor = ganadorNum === 1 ? this.p2Data : this.p1Data;
    const ganadorSprite = ganadorNum === 1 ? this.jugador1 : this.jugador2;
    const perdedorSprite = ganadorNum === 1 ? this.jugador2 : this.jugador1;

    this.cameras.main.shake(300, 0.02);
    this.cameras.main.flash(250, 255, 255, 255);

    const fallDir = ganadorSprite.x < perdedorSprite.x ? 1 : -1;
    perdedorSprite.setVelocityX(fallDir * 180).setVelocityY(-200).setTint(0x64748b);
    this.tweens.add({ targets: perdedorSprite, angle: fallDir * 75, duration: 400, ease: 'Quad.easeOut' });

    ganadorSprite.play(`${ganadorSprite.baseAnimKey}_jump`, true).setVelocityY(-260).setTint(0xfff066);
    RetroAudio.victory();
    this.tweens.add({ targets: ganadorSprite, scaleX: 1.15, scaleY: 1.15, duration: 250, yoyo: true, repeat: 2 });

    const koText = this.add.text(400, 220, 'K.O.!', {
      fontFamily: 'impact, sans-serif', fontSize: '78px', color: '#ef4444', stroke: '#000', strokeThickness: 9
    }).setOrigin(0.5).setScale(0);
    this.tweens.add({ targets: koText, scale: 1, ease: 'Back.easeOut', duration: 500 });

    this.time.delayedCall(1500, () => this.mostrarPantallaResultadosSF2(ganador, perdedor, ganadorNum));
  }

  finalizarPorTiempo() {
    this.gameOver = true;
    const ganadorNum = this.p1Health >= this.p2Health ? 1 : 2;
    this.declararKO(ganadorNum);
  }

  mostrarPantallaResultadosSF2(ganador, perdedor, ganadorNum) {
    const resContainer = this.add.container(0, 0).setAlpha(0);
    const bg = this.add.graphics();
    bg.fillStyle(0x020617, 0.92).fillRect(0, 0, 800, 600);
    resContainer.add(bg);

    resContainer.add(this.add.text(400, 48, `${ganador.name} ¡GANA EL COMBATE!`, {
      fontFamily: 'impact, sans-serif', fontSize: '34px', color: '#fbbf24', stroke: '#000', strokeThickness: 6
    }).setOrigin(0.5));

    resContainer.add(this.add.image(175, 190, ganador.portraitKey).setDisplaySize(182, 182));
    resContainer.add(this.add.image(625, 190, perdedor.beatenKey).setDisplaySize(182, 182).setFlipX(true));

    const quoteBox = this.add.graphics();
    quoteBox.fillStyle(0x0b1329, 0.95).fillRect(60, 340, 680, 120);
    quoteBox.lineStyle(3, 0xfbbf24, 1).strokeRect(60, 340, 680, 120);
    resContainer.add(quoteBox);

    resContainer.add(this.add.text(400, 400, `"${ganador.winQuote}"`, {
      fontFamily: 'system-ui, sans-serif', fontSize: '18px', fontStyle: 'italic', align: 'center', color: '#f8fafc', wordWrap: { width: 620 }
    }).setOrigin(0.5));

    const nextText = this.gameMode === 'campaign'
      ? (ganadorNum === 1 ? 'PRESIONA [ESPACIO] O [ENTER] PARA CONTINUAR LA HISTORIA' : 'DERROTA — PRESIONA [ESPACIO] O [R] PARA REINTENTAR')
      : 'PRESIONA [ESPACIO] PARA SELECCIONAR   |   [R] REVANCHA';

    resContainer.add(this.add.text(400, 520, nextText, {
      fontFamily: 'impact, sans-serif', fontSize: '18px', color: '#fbbf24', stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5));

    this.tweens.add({ targets: resContainer, alpha: 1, duration: 350 });
    this.canRestart = true;
  }
}
