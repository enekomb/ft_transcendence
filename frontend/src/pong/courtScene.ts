// Draws a rally in 3D.
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Camera } from "@babylonjs/core/Cameras/camera";
import { Engine } from "@babylonjs/core/Engines/engine";
import { GlowLayer } from "@babylonjs/core/Layers/glowLayer";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateGround } from "@babylonjs/core/Meshes/Builders/groundBuilder";
import { CreateLineSystem } from "@babylonjs/core/Meshes/Builders/linesBuilder";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";
import { ParticleSystem } from "@babylonjs/core/Particles/particleSystem";
import "@babylonjs/core/Particles/particleSystemComponent";
import { Scene } from "@babylonjs/core/scene";
import { BALL_RADIUS, PADDLE_THICKNESS, type Paddle, type Rally } from "./rally.ts";
import type { Rules, Side } from "./rules.ts";

export type SideColors = Partial<Record<Side, string>>;

const PADDLE_HEIGHT = 0.6;
const GRID_STEP = 2;
const COURT_COLOR = new Color3(0.02, 0.35, 0.1);
const GRID_COLOR = new Color3(0.3, 1, 0.4);
const BALL_COLOR = new Color3(0.6, 1, 0.7);
const TRAIL_RATE = 250;
const BACKGROUNDS = [new Color4(0, 0, 0, 1), new Color4(0.18, 0.18, 0.29, 1)];

const VIEW_ANGLE = 0.8;
/** On narrower screens the width that can be seen is fixed instead, so that both paddles fit. */
const MIN_VIEW_RATIO = 1.7;
const DISTANCE_PER_DEPTH = 1.35;

export class CourtScene {
  private readonly engine: Engine;
  private readonly scene: Scene;
  private readonly camera: ArcRotateCamera;
  private readonly rally: Rally;
  private readonly ball: Mesh;
  private readonly paddles: { model: Paddle; mesh: Mesh }[];
  private readonly resizeObserver: ResizeObserver;
  private background = 0;

  constructor(canvas: HTMLCanvasElement, rally: Rally, rules: Rules, colors: SideColors) {
    this.engine = new Engine(canvas, true, { stencil: true, adaptToDeviceRatio: true });
    this.scene = new Scene(this.engine);
    this.scene.clearColor = BACKGROUNDS[this.background];
    this.rally = rally;
    this.camera = this.createCamera(rules);
    new HemisphericLight("light", Vector3.Up(), this.scene);
    new GlowLayer("glow", this.scene, { blurKernelSize: 24 }).intensity = 0.6;

    this.createCourt(rules);
    this.ball = this.createBall();
    this.createTrail();
    this.paddles = rally.paddles.map((paddle) => ({
      model: paddle,
      mesh: this.createPaddle(paddle, colors[paddle.side] ?? "#ffffff"),
    }));
    this.resizeObserver = new ResizeObserver(() => this.adaptToSize(canvas));
    this.resizeObserver.observe(canvas);
  }

  /** Calls `update` before each frame with the seconds since the last one. */
  start(update: (seconds: number) => void): void {
    const longestFrame = 0.05; // After a freeze of the browser the ball must not jump.
    this.engine.runRenderLoop(() => {
      update(Math.min(this.engine.getDeltaTime() / 1000, longestFrame));
      this.placeObjects();
      this.scene.render();
    });
  }

  changeBackground(): void {
    this.background = (this.background + 1) % BACKGROUNDS.length;
    this.scene.clearColor = BACKGROUNDS[this.background];
  }

  dispose(): void {
    this.resizeObserver.disconnect();
    this.engine.stopRenderLoop();
    this.scene.dispose();
    this.engine.dispose();
  }

  private createCamera({ courtWidth, courtDepth }: Rules): ArcRotateCamera {
    const isSquare = courtWidth === courtDepth;
    const angle = isSquare ? Math.PI / 5 : Math.PI / 3;
    const distance = courtDepth * DISTANCE_PER_DEPTH;
    const camera = new ArcRotateCamera("camera", -Math.PI / 2, angle, distance, Vector3.Zero(), this.scene);
    camera.lowerBetaLimit = 0.1;
    camera.upperBetaLimit = 1.4;
    camera.lowerRadiusLimit = distance * 0.7;
    camera.upperRadiusLimit = distance * 1.4;
    camera.panningSensibility = 0;
    camera.wheelPrecision = 60;
    // On a touch screen fingers move the paddles, not the camera.
    if (matchMedia("(pointer: fine)").matches) camera.attachControl(true);
    camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
    return camera;
  }

  private adaptToSize(canvas: HTMLCanvasElement): void {
    this.engine.resize();
    const isNarrow = canvas.clientWidth / Math.max(1, canvas.clientHeight) < MIN_VIEW_RATIO;
    this.camera.fovMode = isNarrow ? Camera.FOVMODE_HORIZONTAL_FIXED : Camera.FOVMODE_VERTICAL_FIXED;
    this.camera.fov = isNarrow ? 2 * Math.atan(Math.tan(VIEW_ANGLE / 2) * MIN_VIEW_RATIO) : VIEW_ANGLE;
  }

  private createGlowingMaterial(name: string, color: Color3): StandardMaterial {
    const material = new StandardMaterial(name, this.scene);
    material.diffuseColor = Color3.Black();
    material.emissiveColor = color;
    return material;
  }

  private createCourt({ courtWidth, courtDepth }: Rules): void {
    const ground = CreateGround("court", { width: courtWidth, height: courtDepth }, this.scene);
    ground.material = this.createGlowingMaterial("court", COURT_COLOR);

    const [halfWidth, halfDepth, height] = [courtWidth / 2, courtDepth / 2, 0.01];
    const lines: Vector3[][] = [];
    for (let x = -halfWidth; x <= halfWidth; x += GRID_STEP) {
      lines.push([new Vector3(x, height, -halfDepth), new Vector3(x, height, halfDepth)]);
    }
    for (let z = -halfDepth; z <= halfDepth; z += GRID_STEP) {
      lines.push([new Vector3(-halfWidth, height, z), new Vector3(halfWidth, height, z)]);
    }
    CreateLineSystem("grid", { lines }, this.scene).color = GRID_COLOR;
  }

  private createPaddle(paddle: Paddle, color: string): Mesh {
    const size = paddle.isVertical
      ? { width: PADDLE_THICKNESS, depth: paddle.length }
      : { width: paddle.length, depth: PADDLE_THICKNESS };
    const mesh = CreateBox(paddle.side, { ...size, height: PADDLE_HEIGHT }, this.scene);
    mesh.position.y = 0.4;
    mesh.material = this.createGlowingMaterial(paddle.side, Color3.FromHexString(color));
    mesh.metadata = { length: paddle.length };
    return mesh;
  }

  private createBall(): Mesh {
    const ball = CreateSphere("ball", { diameter: BALL_RADIUS * 2, segments: 24 }, this.scene);
    ball.position.y = BALL_RADIUS;
    ball.material = this.createGlowingMaterial("ball", BALL_COLOR);
    return ball;
  }

  private createTrail(): void {
    const trail = new ParticleSystem("trail", TRAIL_RATE, this.scene);
    trail.emitter = this.ball;
    trail.particleTexture = this.createLightSpot();
    trail.color1 = new Color4(0.2, 1, 0.4, 0.9);
    trail.color2 = new Color4(0.2, 1, 0.6, 0.4);
    trail.minSize = 0.05;
    trail.maxSize = 0.15;
    trail.minLifeTime = 0.15;
    trail.maxLifeTime = 0.35;
    trail.emitRate = TRAIL_RATE;
    trail.start();
  }

  private createLightSpot(): DynamicTexture {
    const size = 32;
    const texture = new DynamicTexture("light", size, this.scene, false);
    const context = texture.getContext() as CanvasRenderingContext2D;
    const light = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    light.addColorStop(0, "rgba(255, 255, 255, 1)");
    light.addColorStop(1, "rgba(255, 255, 255, 0)");
    context.fillStyle = light;
    context.fillRect(0, 0, size, size);
    texture.hasAlpha = true;
    texture.update();
    return texture;
  }

  private placeObjects(): void {
    this.ball.position.x = this.rally.ball.x;
    this.ball.position.z = this.rally.ball.z;
    for (const { model, mesh } of this.paddles) {
      mesh.position.x = model.position.x;
      mesh.position.z = model.position.z;
      const scale = model.length / mesh.metadata.length;
      mesh.scaling.set(model.isVertical ? 1 : scale, 1, model.isVertical ? scale : 1);
    }
  }
}
