// =============================================================================
// MAIN.JS — Inicialización y Configuración de Phaser 3
// =============================================================================

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 500 },
      debug: false
    }
  },
  scene: [TitleScene, SelectScene, CampaignScene, FightScene]
};

const game = new Phaser.Game(config);
window.game = game;
