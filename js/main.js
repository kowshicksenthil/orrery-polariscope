import { CanvasManager } from "./engine/CanvasManager.js";
import { GameLoop } from "./engine/GameLoop.js";
import { AssetLoader } from "./engine/AssetLoader.js";
import { Game } from "./game/Game.js";

async function bootstrap() {
  const canvas = document.getElementById("game-canvas");
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Could not find #game-canvas element.");
  }

  const canvasManager = new CanvasManager(canvas);
  const assets = new AssetLoader();

  // Load initial asset manifest (empty for Phase 1)
  await assets.loadAll({});

  const game = new Game(canvasManager, assets);
  game.init();

  const loop = new GameLoop(
    (dt) => game.update(dt),
    () => game.render()
  );
  loop.start();
}

bootstrap().catch((err) => {
  console.error("Failed to initialize G1101 Orrery Polariscope:", err);
});
