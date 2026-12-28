import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator';
import { DefaultRenderingPipeline } from '@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/defaultRenderingPipeline';

export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.engine = new Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
      alpha: true,
      antialias: true,
    });
    this.scene = null;
    this.camera = null;
    this.light = null;
    this.dirLight = null;
    this.shadowGenerator = null;
    this.pipeline = null;
    this.onReady = null;
  }

  async init() {
    this.scene = new Scene(this.engine);
    this.scene.clearColor = new Color4(0.043, 0.047, 0.122, 1);
    this.scene.fogMode = Scene.FOGMODE_EXP2;
    this.scene.fogDensity = 0.008;
    this.scene.fogColor = new Color3(0.1, 0.12, 0.25);

    // Camera
    this.camera = new ArcRotateCamera(
      'camera',
      -Math.PI / 2,
      Math.PI / 2.5,
      15,
      new Vector3(0, 0, 0),
      this.scene
    );
    this.camera.lowerRadiusLimit = 5;
    this.camera.upperRadiusLimit = 40;
    this.camera.wheelDeltaPercentage = 0.01;
    this.camera.panningSensibility = 0;
    this.camera.attachControl(this.canvas, true);

    // Lighting
    this.light = new HemisphericLight('hemi', new Vector3(0, 1, 0), this.scene);
    this.light.intensity = 0.6;
    this.light.diffuse = new Color3(0.7, 0.8, 1.0);
    this.light.groundColor = new Color3(0.2, 0.2, 0.4);

    this.dirLight = new DirectionalLight('dir', new Vector3(-1, -2, -1), this.scene);
    this.dirLight.intensity = 0.8;
    this.dirLight.diffuse = new Color3(1, 0.95, 0.8);
    this.dirLight.specular = new Color3(1, 1, 1);

    // Shadows
    this.shadowGenerator = new ShadowGenerator(1024, this.dirLight);
    this.shadowGenerator.useBlurExponentialShadowMap = true;
    this.shadowGenerator.blurKernel = 32;

    // Post-processing
    this.pipeline = new DefaultRenderingPipeline('default', false, this.scene, [this.camera]);
    this.pipeline.bloomEnabled = true;
    this.pipeline.bloomThreshold = 0.6;
    this.pipeline.bloomWeight = 0.4;
    this.pipeline.fxaaEnabled = true;
    this.pipeline.imageProcessingEnabled = true;
    this.pipeline.imageProcessing.contrast = 1.1;
    this.pipeline.imageProcessing.exposure = 1.0;

    // Ground
    const ground = MeshBuilder.CreateGround('ground', { width: 200, height: 200, subdivisions: 20 }, this.scene);
    const groundMat = new StandardMaterial('groundMat', this.scene);
    groundMat.diffuseColor = new Color3(0.1, 0.12, 0.2);
    groundMat.specularColor = new Color3(0.1, 0.1, 0.2);
    ground.material = groundMat;
    ground.receiveShadows = true;

    // Sky dome
    const sky = MeshBuilder.CreateSphere('sky', { diameter: 500, segments: 32 }, this.scene);
    sky.infiniteDistance = true;
    const skyMat = new StandardMaterial('skyMat', this.scene);
    skyMat.backFaceCulling = false;
    skyMat.emissiveColor = new Color3(0.05, 0.05, 0.15);
    skyMat.diffuseColor = new Color3(0, 0, 0);
    sky.material = skyMat;

    // Stars
    this.createStars();

    // Resize handler
    window.addEventListener('resize', () => this.engine.resize());

    if (this.onReady) this.onReady();
  }

  createStars() {
    const starCount = 2000;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 200 + Math.random() * 50;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const brightness = 0.5 + Math.random() * 0.5;
      colors[i * 3] = brightness;
      colors[i * 3 + 1] = brightness;
      colors[i * 3 + 2] = brightness + Math.random() * 0.3;
    }
    const starMesh = MeshBuilder.CreatePointCloud('stars', {
      points: Array.from({ length: starCount }, (_, i) => new Vector3(positions[i*3], positions[i*3+1], positions[i*3+2])),
      colors: Array.from({ length: starCount }, (_, i) => new Color3(colors[i*3], colors[i*3+1], colors[i*3+2]))
    }, this.scene);
    starMesh.material = new StandardMaterial('starMat', this.scene);
    starMesh.material.emissiveColor = new Color3(1, 1, 1);
    starMesh.material.disableLighting = true;
    starMesh.infiniteDistance = true;
  }

  run() {
    this.engine.runRenderLoop(() => {
      this.scene.render();
    });
  }

  dispose() {
    this.engine.dispose();
  }
}
