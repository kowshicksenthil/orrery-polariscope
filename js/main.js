import { CanvasManager } from "./engine/CanvasManager.js";
import { GameLoop } from "./engine/GameLoop.js";
import { AssetLoader } from "./engine/AssetLoader.js";
import { InputManager } from "./engine/InputManager.js";
import { SoundManager } from "./engine/SoundManager.js";
import { StorageManager } from "./engine/StorageManager.js";
import { Game } from "./game/Game.js";
import { MenuManager } from "./ui/MenuManager.js";
import { TutorialManager } from "./ui/TutorialManager.js";

async function bootstrap() {
  const canvas = document.getElementById("game-canvas");
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Could not find #game-canvas element.");
  }

  const canvasManager = new CanvasManager(canvas);
  const assets = new AssetLoader();
  await assets.loadAll({});
  const input = new InputManager(canvas);
  const sound = new SoundManager();
  let saveData = StorageManager.load();

  const game = new Game(canvasManager, assets, input, sound);
  game.unlockedLevel = saveData.unlockedLevel;
  game.setSettings(saveData.settings);
  sound.setEnabled(saveData.settings.sfx);
  sound.setVolume(saveData.settings.volume);
  game.init();

  const tutorial = new TutorialManager();

  const menu = new MenuManager({
    onPlay: () => game.setMode("playing"),
    onReturnToMenu: () => game.setMode("menu"),
    onSettingsChange: (settings) => {
      game.setSettings(settings);
      sound.setEnabled(settings.sfx);
      if (typeof settings.volume === "number") sound.setVolume(settings.volume);
      saveData.settings = { ...saveData.settings, ...settings };
      StorageManager.save(saveData);
    },
    onResetProgress: () => {
      saveData = StorageManager.reset();
      game.unlockedLevel = 1;
      game.score = 0;
      game.loadLevel(1);
    },
    onTutorialToggle: (active) => (active ? tutorial.start() : tutorial.stop()),
    onPauseToggle: () => game.togglePause(),
    onRestart: () => game.restart(),
    onNextLevel: () => game.loadLevel(game.levelNumber >= 4 ? 1 : game.levelNumber + 1),
    onPlayAgain: () => game.loadLevel(1)
  });

  game.onLevelComplete = ({ levelNum, levelScore, totalScore, unlockedLevel }) => {
    if (!saveData.completedLevels.includes(levelNum)) {
      saveData.completedLevels.push(levelNum);
    }
    saveData.unlockedLevel = Math.max(saveData.unlockedLevel, unlockedLevel);
    saveData.bestScore = Math.max(saveData.bestScore, totalScore);
    StorageManager.save(saveData);

    if (levelNum >= 4) {
      const vCopy = document.getElementById("victory-copy");
      if (vCopy) {
        vCopy.textContent = `All 4 chambers calibrated! Final Score: ${totalScore} pts.`;
      }
      menu.showScreen("victory");
      return;
    }

    const title = document.getElementById("complete-title");
    const copy = document.getElementById("complete-copy");
    if (title) title.textContent = `Level ${levelNum} Complete`;
    if (copy) {
      copy.textContent = `Alignment (+150) • Safe Crossing (+200) • Completion (+500) = ${levelScore} pts | Total: ${totalScore} pts • Level ${unlockedLevel} Unlocked!`;
    }
    menu.showScreen("complete");
  };

  const loop = new GameLoop(
    (dt) => game.update(dt, loop.fps),
    () => game.render()
  );
  loop.start();
}

bootstrap().catch((err) => {
  console.error("Failed to initialize G1101 Orrery Polariscope:", err);
});
