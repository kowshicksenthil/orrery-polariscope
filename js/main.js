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
  window.addEventListener("game-touch-key", (event) => {
    const { code, down } = event.detail || {};
    if (typeof code === "string") input.setKey(code, Boolean(down));
  });
  const sound = new SoundManager();
  let saveData = StorageManager.load();

  const game = new Game(canvasManager, assets, input, sound);
  game.unlockedLevel = saveData.unlockedLevel;
  game.setSettings(saveData.settings);
  game.player.setAppearance(saveData.appearance);
  sound.setEnabled(saveData.settings.sfx);
  sound.setMusicEnabled(saveData.settings.music);
  sound.setVolume(saveData.settings.volume);
  game.init();

  const tutorial = new TutorialManager();

  const menu = new MenuManager({
    onPlay: () => {
      sound.setMusicEnabled(saveData.settings.music);
      game.setMode("playing");
    },
    onReturnToMenu: () => game.setMode("menu"),
    onSettingsChange: (settings) => {
      game.setSettings(settings);
      sound.setEnabled(settings.sfx);
      sound.setMusicEnabled(settings.music);
      if (typeof settings.volume === "number") sound.setVolume(settings.volume);
      saveData.settings = { ...saveData.settings, ...settings };
      StorageManager.save(saveData);
    },
    onSelectLevel: (level) => {
      sound.setMusicEnabled(saveData.settings.music);
      game.mode = "playing";
      game.loadLevel(level);
    },
    onAppearanceChange: (appearance) => {
      saveData.appearance = appearance;
      game.player.setAppearance(appearance);
      StorageManager.save(saveData);
    },
    onResetProgress: () => {
      saveData = StorageManager.reset();
      game.unlockedLevel = 1;
      game.score = 0;
      game.loadLevel(1);
      menu.setProgress(1, []);
    },
    onTutorialToggle: (active) => (active ? tutorial.start() : tutorial.stop()),
    onTutorialRestart: () => tutorial.restart(),
    onPauseToggle: () => game.togglePause(),
    onRestart: () => game.restart(),
    onNextLevel: () => game.loadLevel(game.levelNumber >= 4 ? 1 : game.levelNumber + 1),
    onPlayAgain: () => game.loadLevel(1)
  });
  game.onGameOver = () => menu.showScreen("gameover");
  menu.syncSettings(saveData.settings);
  menu.syncAppearance(saveData.appearance);
  menu.setProgress(saveData.unlockedLevel, saveData.completedLevels);

  game.onLevelComplete = ({ levelNum, levelScore, totalScore, unlockedLevel }) => {
    if (!saveData.completedLevels.includes(levelNum)) {
      saveData.completedLevels.push(levelNum);
    }
    saveData.unlockedLevel = Math.max(saveData.unlockedLevel, unlockedLevel);
    saveData.bestScore = Math.max(saveData.bestScore, totalScore);
    StorageManager.save(saveData);
    menu.setProgress(saveData.unlockedLevel, saveData.completedLevels);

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
  const canvas = document.getElementById("game-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#050811";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#f87171";
      ctx.font = "16px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("The game could not start. Refresh or check the browser console.", canvas.width / 2, canvas.height / 2);
    }
  }
});
