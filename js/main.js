import { CanvasManager } from "./engine/CanvasManager.js";
import { GameLoop } from "./engine/GameLoop.js";
import { AssetLoader } from "./engine/AssetLoader.js";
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

  const game = new Game(canvasManager, assets);
  game.init();

  const tutorial = new TutorialManager();

  new MenuManager({
    onPlay: () => game.setMode("playing"),
    onReturnToMenu: () => game.setMode("menu"),
    onSettingsChange: (settings) => game.setSettings(settings),
    onTutorialToggle: (active) => (active ? tutorial.start() : tutorial.stop())
  });

  const loop = new GameLoop(
    (dt) => game.update(dt, loop.fps),
    () => game.render()
  );
  loop.start();
}

bootstrap().catch((err) => {
  console.error("Failed to initialize G1101 Orrery Polariscope:", err);
});
