import { CanvasManager } from "./engine/CanvasManager.js";
import { GameLoop } from "./engine/GameLoop.js";
import { AssetLoader } from "./engine/AssetLoader.js";
import { InputManager } from "./engine/InputManager.js";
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

  const game = new Game(canvasManager, assets, input);
  game.init();

  const tutorial = new TutorialManager();

  const menu = new MenuManager({
    onPlay: () => game.setMode("playing"),
    onReturnToMenu: () => game.setMode("menu"),
    onSettingsChange: (settings) => game.setSettings(settings),
    onTutorialToggle: (active) => (active ? tutorial.start() : tutorial.stop()),
    onPauseToggle: () => game.togglePause(),
    onRestart: () => game.restart(),
    onNextLevel: () => game.loadLevel(game.levelNumber >= 4 ? 1 : game.levelNumber + 1)
  });

  game.onLevelComplete = (levelNum) => {
    const title = document.getElementById("complete-title");
    const copy = document.getElementById("complete-copy");
    if (title) title.textContent = `Level ${levelNum} Complete`;
    if (copy) {
      copy.textContent =
        levelNum === 2
          ? "You mastered the Retrograde Orrery, stress-line bridges, and unstable tiles!"
          : "You aligned the polariscope, revealed the stress-line bridge, and reached the exit.";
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
