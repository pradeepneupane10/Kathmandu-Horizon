(() => {
  // === DOM References ===
  const mount = document.getElementById('canvas-mount');
  const nitroVignette = document.getElementById('nitro-vignette');
  const fallBanner = document.getElementById('fall-banner');
  const hud = document.getElementById('hud');
  const tachometer = document.getElementById('tachometer');
  const minimapWrap = document.getElementById('minimap-wrap');
  const minimapCanvas = document.getElementById('minimapCanvas');
  const mmCtx = minimapCanvas.getContext('2d');
  const quipLayer = document.getElementById('quip-layer');

  const hudScore = document.getElementById('hud-score');
  const hudRupees = document.getElementById('hud-rupees');
  const hudDist = document.getElementById('hud-dist');
  const zonePill = document.getElementById('zone-pill');
  const surfacePill = document.getElementById('surface-pill');
  const hpPill = document.getElementById('hp-pill');
  const wantedStarsEl = document.getElementById('wanted-stars');
  const crosshairEl = document.getElementById('crosshair');
  const interactPromptEl = document.getElementById('interact-prompt');
  const btnExitEnter = document.getElementById('m-exit');
  const btnFire = document.getElementById('m-fire');
  const joyLabelEl = null;
  const btnTouchToggle = document.getElementById('btn-touch-toggle');
  const asphaltMobile = document.getElementById('asphalt-mobile');
  const asphaltNitroFill = document.getElementById('asphalt-nitro-fill');
  const asphaltNitroLbl = document.getElementById('asphalt-nitro-lbl');
  const mobileSpeedEl = document.getElementById('mobile-speed-val');
  const btnMap = document.getElementById('btn-map');
  const gpsNavPill = document.getElementById('gps-nav-pill');
  const gpsNavArrow = document.getElementById('gps-nav-arrow');
  const gpsNavName = document.getElementById('gps-nav-name');
  const gpsNavDist = document.getElementById('gps-nav-dist');
  const gpsNavClear = document.getElementById('gps-nav-clear');
  const radarHpFill = document.getElementById('radar-hp-fill');
  const radarNitroFill = document.getElementById('radar-nitro-fill');
  const worldMapModal = document.getElementById('world-map-modal');
  const worldMapCanvas = document.getElementById('worldMapCanvas');
  const wmCtx = worldMapCanvas ? worldMapCanvas.getContext('2d') : null;
  const wmapSubtitle = document.getElementById('wmap-subtitle');
  const wmapClearBtn = document.getElementById('wmap-clear-btn');
  const wmapTpBtn = document.getElementById('wmap-tp-btn');
  const wmapCloseBtn = document.getElementById('wmap-close-btn');
  const wmapDestList = document.getElementById('wmap-dest-list');
  const btnPathao = document.getElementById('btn-pathao');
  const btnTihar = document.getElementById('btn-tihar');
  const btnPhoto = document.getElementById('btn-photo');
  const btnRadio = document.getElementById('btn-radio');
  const pathaoPill = document.getElementById('pathao-pill');
  const pathaoRouteEl = document.getElementById('pathao-route');
  const pathaoMetaEl = document.getElementById('pathao-meta');
  const pathaoCancelBtn = document.getElementById('pathao-cancel');
  const photoModeBar = document.getElementById('photo-mode-bar');
  const btnPhotoExit = document.getElementById('btn-photo-exit');
  const mSteerRow = document.getElementById('m-steer-row');
  const onfootStick = document.getElementById('onfoot-stick');
  const onfootKnob = document.getElementById('onfoot-knob');
  const tuneEngineBtn = document.getElementById('tune-engine');
  const tuneNitroBtn = document.getElementById('tune-nitro');
  const tuneGripBtn = document.getElementById('tune-grip');
  const tuneNeonBtn = document.getElementById('tune-neon');
  const btnMore = document.getElementById('btn-more');
  const hudMoreMenu = document.getElementById('hud-more-menu');
  const questTitleEl = document.getElementById('quest-title');
  const questDescEl = document.getElementById('quest-desc');
  const questRewardEl = document.getElementById('quest-reward');
  const questBarFill = document.getElementById('quest-bar-fill');
  const skillChainEl = document.getElementById('skill-chain');
  const skillLabelEl = document.getElementById('skill-label');
  const skillPointsEl = document.getElementById('skill-points');
  const skillMultEl = document.getElementById('skill-mult');
  const skillBarFill = document.getElementById('skill-bar-fill');

  const hudGear = document.getElementById('hud-gear');
  const hudSpeed = document.getElementById('hud-speed');
  const hudMaxSpeed = document.getElementById('hud-maxspeed');
  const tachArc = document.getElementById('tach-arc');
  const nitroArc = document.getElementById('nitro-arc');

  const startScreen = document.getElementById('start-screen');
  const startBest = document.getElementById('start-best');
  const startBank = document.getElementById('start-bank');

  const btnStart = document.getElementById('btn-start');
  const btnGarageHud = document.getElementById('btn-garage-hud');
  const btnCam = document.getElementById('btn-cam');
  const btnTime = document.getElementById('btn-time');
  const btnWeather = document.getElementById('btn-weather');
  const btnMute = document.getElementById('btn-mute');
  const loadingOverlay = document.getElementById('loading-overlay');
  const loadingStatus = document.getElementById('loading-status');
  const loadingFill = document.getElementById('loading-fill');

  const KEY_BEST = 'nepal_horizon_best_v3';
  const KEY_BANK = 'nepal_horizon_bank_v3';
  let bestScore = parseInt(localStorage.getItem(KEY_BEST) || '0', 10);
  let totalBank = parseInt(localStorage.getItem(KEY_BANK) || '0', 10);

  function refreshRecords() {
    startBest.textContent = bestScore.toLocaleString();
    startBank.textContent = `Rs. ${totalBank.toLocaleString()}`;
  }
  refreshRecords();

  // === Realistic Per-Vehicle Physics & True Real-Life Top Speed Limits ===
  const CAR_SPECS = {
    duke390: {
      name: 'KTM Duke 390',
      glb: 'assets/bike_duke390.glb',
      mass: 245,
      engineForce: 3200,
      brakeForce: 4600,
      dragArea: 0.42,
      maxSpeedKmh: 167, // Real-life Duke 390 top speed
      steerRate: 2.85,
      grip: 13.5,
      driftGrip: 6.0,
      offroadGrip: 0.78,
      rollFactor: 0.42,
      pitchFactor: 0.05,
      wheelRadius: 0.34,
      radius: 0.95,
      camDist: 5.4,
      camHeight: 2.35,
      hoodPos: [0, 1.48, -0.35],
      audioType: 'bike',
      isEV: false,
      isBike: true,
    },
    pulsar220: {
      name: 'Bajaj Pulsar 220F',
      glb: 'assets/bike_pulsar220.glb',
      mass: 235,
      engineForce: 2450,
      brakeForce: 3900,
      dragArea: 0.44,
      maxSpeedKmh: 134, // Real-life Pulsar 220F top speed
      steerRate: 2.7,
      grip: 12.8,
      driftGrip: 5.8,
      offroadGrip: 0.76,
      rollFactor: 0.38,
      pitchFactor: 0.048,
      wheelRadius: 0.34,
      radius: 0.95,
      camDist: 5.4,
      camHeight: 2.35,
      hoodPos: [0, 1.48, -0.35],
      audioType: 'bike',
      isEV: false,
      isBike: true,
    },
    mt15: {
      name: 'Yamaha MT-15',
      glb: 'assets/bike_mt15.glb',
      mass: 215,
      engineForce: 2300,
      brakeForce: 3800,
      dragArea: 0.42,
      maxSpeedKmh: 130, // Real-life MT-15 top speed
      steerRate: 2.95,
      grip: 13.2,
      driftGrip: 6.0,
      offroadGrip: 0.78,
      rollFactor: 0.40,
      pitchFactor: 0.048,
      wheelRadius: 0.34,
      radius: 0.92,
      camDist: 5.4,
      camHeight: 2.35,
      hoodPos: [0, 1.48, -0.35],
      audioType: 'bike',
      isEV: false,
      isBike: true,
    },
    fz: {
      name: 'Yamaha FZ-S V3',
      glb: 'assets/bike_fz.glb',
      mass: 210,
      engineForce: 1900,
      brakeForce: 3500,
      dragArea: 0.45,
      maxSpeedKmh: 115, // Real-life FZ-S V3 top speed
      steerRate: 2.8,
      grip: 12.6,
      driftGrip: 5.8,
      offroadGrip: 0.80,
      rollFactor: 0.36,
      pitchFactor: 0.045,
      wheelRadius: 0.34,
      radius: 0.92,
      camDist: 5.4,
      camHeight: 2.35,
      hoodPos: [0, 1.48, -0.35],
      audioType: 'bike',
      isEV: false,
      isBike: true,
    },
    bullet: {
      name: 'Royal Enfield Bullet 350',
      glb: 'assets/bike_bullet.glb',
      mass: 270,
      engineForce: 2250,
      brakeForce: 3600,
      dragArea: 0.52,
      maxSpeedKmh: 110, // Real-life Bullet 350 top speed
      steerRate: 2.35,
      grip: 12.0,
      driftGrip: 5.5,
      offroadGrip: 0.85,
      rollFactor: 0.32,
      pitchFactor: 0.042,
      wheelRadius: 0.34,
      radius: 0.98,
      camDist: 5.6,
      camHeight: 2.4,
      hoodPos: [0, 1.5, -0.32],
      audioType: 'bullet',
      isEV: false,
      isBike: true,
    },
    tesla_plaid: {
      name: 'Tesla Model S Plaid',
      glb: 'assets/tesla_plaid.glb',
      mass: 2160,
      engineForce: 29500,
      brakeForce: 36000,
      dragArea: 0.56,
      maxSpeedKmh: 250,
      steerRate: 2.45,
      grip: 12.2,
      driftGrip: 4.0,
      offroadGrip: 0.72,
      rollFactor: 0.055,
      pitchFactor: 0.032,
      wheelRadius: 0.4,
      radius: 1.65,
      camDist: 7.4,
      camHeight: 3.1,
      hoodPos: [0, 1.38, -0.9],
      audioType: 'ev',
      isEV: true,
      isBike: false,
    },
    cybertruck: {
      name: 'Tesla Cybertruck',
      glb: 'assets/tesla_cybertruck.glb',
      mass: 3100,
      engineForce: 32000,
      brakeForce: 40000,
      dragArea: 0.92,
      maxSpeedKmh: 180, // Real-life Cybertruck AWD top speed
      steerRate: 2.15,
      grip: 11.0,
      driftGrip: 4.2,
      offroadGrip: 0.94,
      rollFactor: 0.065,
      pitchFactor: 0.035,
      wheelRadius: 0.52,
      radius: 1.95,
      camDist: 8.6,
      camHeight: 3.55,
      hoodPos: [0, 1.78, -1.1],
      audioType: 'ev',
      isEV: true,
      isBike: false,
    },
    scorpio: {
      name: 'Scorpio S11 4x4',
      glb: 'assets/scorpio_suv.glb',
      mass: 2150,
      engineForce: 17500,
      brakeForce: 28000,
      dragArea: 1.04,
      maxSpeedKmh: 165,
      steerRate: 2.25,
      grip: 10.4,
      driftGrip: 3.8,
      offroadGrip: 0.9,
      rollFactor: 0.08,
      pitchFactor: 0.04,
      wheelRadius: 0.48,
      radius: 1.65,
      camDist: 8.0,
      camHeight: 3.35,
      hoodPos: [0, 1.72, -0.75],
      audioType: 'scorpio',
      isEV: false,
      isBike: false,
    },
    micro: {
      name: 'Hiace Micro GT',
      glb: 'assets/hiace_micro.glb',
      mass: 1900,
      engineForce: 13800,
      brakeForce: 24000,
      dragArea: 1.08,
      maxSpeedKmh: 130,
      steerRate: 2.35,
      grip: 10.0,
      driftGrip: 3.5,
      offroadGrip: 0.72,
      rollFactor: 0.09,
      pitchFactor: 0.042,
      wheelRadius: 0.42,
      radius: 1.65,
      camDist: 8.2,
      camHeight: 3.5,
      hoodPos: [0, 1.85, -1.2],
      audioType: 'micro',
      isEV: false,
      isBike: false,
    },
    tata: {
      name: 'Tata 1613 Cargo',
      glb: 'assets/tata_truck.glb',
      mass: 7200,
      engineForce: 39000,
      brakeForce: 64000,
      dragArea: 3.8,
      maxSpeedKmh: 80, // Real-life loaded Tata 1613 highway speed
      steerRate: 1.55,
      grip: 7.6,
      driftGrip: 3.2,
      offroadGrip: 0.8,
      rollFactor: 0.085,
      pitchFactor: 0.038,
      wheelRadius: 0.56,
      radius: 2.35,
      camDist: 11.2,
      camHeight: 4.8,
      hoodPos: [0, 2.38, -2.0],
      audioType: 'truck',
      isEV: false,
      isBike: false,
    },
    tipper: {
      name: 'Muglin Tipper',
      glb: 'assets/tipper_truck.glb',
      mass: 7800,
      engineForce: 43000,
      brakeForce: 68000,
      dragArea: 4.0,
      maxSpeedKmh: 75, // Real-life loaded Tipper speed
      steerRate: 1.5,
      grip: 7.9,
      driftGrip: 3.5,
      offroadGrip: 0.88,
      rollFactor: 0.08,
      pitchFactor: 0.036,
      wheelRadius: 0.58,
      radius: 2.35,
      camDist: 11.0,
      camHeight: 4.8,
      hoodPos: [0, 2.48, -2.2],
      audioType: 'truck',
      isEV: false,
      isBike: false,
    },
    sajha_bus: {
      name: 'Sajha Yatayat Bus',
      glb: 'assets/sajha_bus.glb',
      mass: 9500,
      engineForce: 46000,
      brakeForce: 74000,
      dragArea: 4.5,
      maxSpeedKmh: 85,
      steerRate: 1.45,
      grip: 8.2,
      driftGrip: 3.4,
      offroadGrip: 0.72,
      rollFactor: 0.085,
      pitchFactor: 0.032,
      wheelRadius: 0.48,
      radius: 2.65,
      camDist: 12.6,
      camHeight: 5.0,
      hoodPos: [0, 2.35, -3.6],
      audioType: 'truck',
      isEV: false,
      isBike: false,
    },
    ktm_taxi: {
      name: 'Kathmandu Taxi',
      glb: 'assets/ktm_taxi.glb',
      mass: 1050,
      engineForce: 11200,
      brakeForce: 19500,
      dragArea: 0.72,
      maxSpeedKmh: 125,
      steerRate: 2.55,
      grip: 11.2,
      driftGrip: 4.4,
      offroadGrip: 0.76,
      rollFactor: 0.075,
      pitchFactor: 0.038,
      wheelRadius: 0.30,
      radius: 1.45,
      camDist: 6.8,
      camHeight: 2.8,
      hoodPos: [0, 1.32, -0.75],
      audioType: 'micro',
      isEV: false,
      isBike: false,
    },
    dio_scooter: {
      name: 'Honda Dio Scooter',
      glb: 'assets/dio_scooter.glb',
      mass: 175,
      engineForce: 1350,
      brakeForce: 2800,
      dragArea: 0.44,
      maxSpeedKmh: 85,
      steerRate: 3.05,
      grip: 12.8,
      driftGrip: 6.2,
      offroadGrip: 0.78,
      rollFactor: 0.36,
      pitchFactor: 0.042,
      wheelRadius: 0.24,
      radius: 0.85,
      camDist: 5.0,
      camHeight: 2.2,
      hoodPos: [0, 1.36, -0.3],
      audioType: 'bike',
      isEV: false,
      isBike: true,
    },
  };

  const GEAR_RATIOS = [0.0, 0.2, 0.37, 0.54, 0.72, 0.88, 1.15];
  const CAM_MODES = ['CHASE', 'FAR', 'COCKPIT'];

  // === TRUE NEPAL COMPASS SUNLIGHT (-Z = NORTH, +Z = SOUTH, +X = EAST, -X = WEST) ===
  // Sun rises due EAST (+X), arcs across the SOUTHERN sky (Nepal 27.7°N!), sets due WEST (-X),
  // casting blazing golden Alpenglow directly onto the NORTHERN Snow-Capped Himalayas!
  const TIME_PRESETS = {
    sunrise: {
      label: 'SUNRISE',
      zenith: 0x163866,
      mid: 0xd96b68,
      horizon: 0xffb86c,
      fog: 0xd48e76,
      sunColor: 0xffc680,
      sunInt: 2.4,
      ambColor: 0xf4b698,
      ambGround: 0x352c28,
      ambInt: 1.28,
      sunAz: 1.72,  // East-South-East (+X, +0.15Z) — true Himalayan sunrise!
      sunEl: 0.14,
      stars: 0.16,
      cloudTint: 0xffd2a6,
    },
    day: {
      label: 'DAY',
      zenith: 0x195ea8,
      mid: 0x5aa6e0,
      horizon: 0xcbe8ff,
      fog: 0x9ec8e6,
      sunColor: 0xfff7e4,
      sunInt: 2.55,
      ambColor: 0xc8e4ff,
      ambGround: 0x3d4a36,
      ambInt: 1.42,
      sunAz: 2.88,  // High Southern-sky noon sun illuminating Northern Himalayas!
      sunEl: 0.78,
      stars: 0.0,
      cloudTint: 0xffffff,
    },
    sunset: {
      label: 'SUNSET',
      zenith: 0x161030,
      mid: 0x8f2c52,
      horizon: 0xff7736,
      fog: 0x6e354a,
      sunColor: 0xff8a3d,
      sunInt: 2.25,
      ambColor: 0xb86a82,
      ambGround: 0x1c141d,
      ambInt: 0.90,
      sunAz: -1.72, // West-South-West (-X, +0.15Z) — true sunset over Phewa Lake!
      sunEl: 0.12,
      stars: 0.28,
      cloudTint: 0xff9b66,
    },
    night: {
      label: 'NIGHT',
      zenith: 0x030714,
      mid: 0x09132b,
      horizon: 0x142548,
      fog: 0x0a1326,
      sunColor: 0x7ea8f8,
      sunInt: 0.78,
      ambColor: 0x304675,
      ambGround: 0x0d111a,
      ambInt: 0.74,
      sunAz: -2.4,
      sunEl: 0.42,
      stars: 0.95,
      cloudTint: 0x2b426b,
    },
  };
  let autoCycleEnabled = false;
  let cyclePhase = 0.0; // 0=sunrise, 0.25=day, 0.5=sunset, 0.75=night
  const currentSunDir = new THREE.Vector3(0.6, 0.2, -0.7).normalize();

  // === TRUE MOBILE vs WINDOWS TOUCHSCREEN LAPTOP DETECTION ===
  // Windows touchscreen laptops report maxTouchPoints > 0 — NEVER force mobile touch buttons or block mouse pointer-lock on desktop!
  const isMobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const isCoarseOnly = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches);
  const isTouchHW = isMobileUA || isCoarseOnly || (window.innerWidth <= 820 && navigator.maxTouchPoints > 0);
  const isLowRAM = isTouchHW || (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(63, window.innerWidth / window.innerHeight, 0.3, isLowRAM ? 2400 : 2800);
  const renderer = new THREE.WebGLRenderer({ antialias: !isLowRAM, powerPreference: isLowRAM ? 'default' : 'high-performance' });
  renderer.setPixelRatio(isLowRAM ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = !isLowRAM;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputEncoding = THREE.sRGBEncoding;
  mount.appendChild(renderer.domElement);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const ambLight = new THREE.HemisphereLight(0xffd2b8, 0x2b3328, 1.25);
  scene.add(ambLight);

  const sunLight = new THREE.DirectionalLight(0xffa05c, 2.2);
  sunLight.castShadow = !isLowRAM;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 320;
  sunLight.shadow.bias = -0.0005;
  const sd = 70;
  sunLight.shadow.camera.left = -sd;
  sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd;
  sunLight.shadow.camera.bottom = -sd;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // =========================================================================
  // === FORZA HORIZON CUSTOM GLSL ATMOSPHERIC SKY DOME + CLOUDS + STARS   ===
  // =========================================================================
  const skyUniforms = {
    uZenith:    { value: new THREE.Color(0x1a1238) },
    uMid:       { value: new THREE.Color(0x9c2f58) },
    uHorizon:   { value: new THREE.Color(0xff7b38) },
    uSunColor:  { value: new THREE.Color(0xffb86c) },
    uCloudTint: { value: new THREE.Color(0xff9b66) },
    uSunDir:    { value: currentSunDir.clone() },
    uStarAlpha: { value: 0.28 },
    uTime:      { value: 0.0 },
  };
  const skyDomeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunColor;
      uniform vec3 uCloudTint;
      uniform vec3 uSunDir;
      uniform float uStarAlpha;
      uniform float uTime;
      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise2(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y, -0.2, 1.0);
        float t1 = smoothstep(-0.04, 0.24, h);
        float t2 = smoothstep(0.18, 0.78, h);
        vec3 col = mix(uHorizon, uMid, t1);
        col = mix(col, uZenith, t2);

        // Warm Mie atmospheric horizon scattering around the Sun / Moon
        float sunCos = max(dot(d, normalize(uSunDir)), 0.0);
        float horizonGlow = pow(sunCos, 5.0) * (1.0 - smoothstep(0.0, 0.55, max(h, 0.0))) * 0.62;
        float sunCorona = pow(sunCos, 48.0) * 0.75;
        float sunDisc = smoothstep(0.9982, 0.9994, sunCos) * 2.2;
        col += uSunColor * (horizonGlow + sunCorona + sunDisc);

        // Soft Drifting Himalayan Volumetric Clouds
        float cloudCover = 0.0;
        if (d.y > 0.02) {
          vec2 uv = (d.xz / (d.y + 0.16)) * 1.45 + vec2(uTime * 0.012, uTime * 0.005);
          float cl = fbm(uv);
          float cloudMask = smoothstep(0.48, 0.76, cl) * smoothstep(0.02, 0.22, d.y) * 0.72;
          cloudCover = cloudMask;
          float rim = pow(sunCos, 3.0) * 0.55;
          vec3 cloudCol = mix(uCloudTint * 0.75, uSunColor * 1.15, rim);
          col = mix(col, cloudCol, cloudMask);
        }

        // Subtle Twinkling Night/Twilight Stars (properly masked behind clouds!)
        if (uStarAlpha > 0.02 && d.y > 0.08) {
          vec2 starUV = floor(d.xz / (d.y + 0.35) * 190.0);
          float st = hash21(starUV);
          if (st > 0.993) {
            float tw = 0.55 + 0.45 * sin(uTime * 3.0 + st * 90.0);
            col += vec3(0.92, 0.96, 1.0) * tw * uStarAlpha * smoothstep(0.08, 0.35, d.y) * (1.0 - cloudCover * 0.9);
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(2250, 26, 16), skyDomeMat);
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // =========================================================================
  // === PHOTOREALISTIC PBR ENVIRONMENT REFLECTIONS & PROCEDURAL TEXTURES  ===
  // =========================================================================
  const pmremGen = new THREE.PMREMGenerator(renderer);
  pmremGen.compileEquirectangularShader();
  let currentEnvRT = null;

  function buildSkyEnvMap(timeKey) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    if (timeKey === 'night') {
      g.addColorStop(0.0, '#04091a');
      g.addColorStop(0.38, '#102048');
      g.addColorStop(0.50, '#1e3a6d');
      g.addColorStop(0.54, '#0c1324');
      g.addColorStop(1.0, '#05070e');
    } else if (timeKey === 'day') {
      g.addColorStop(0.0, '#195ea8');
      g.addColorStop(0.36, '#6ab8f0');
      g.addColorStop(0.50, '#eef8ff');
      g.addColorStop(0.55, '#68737d');
      g.addColorStop(1.0, '#262b30');
    } else if (timeKey === 'sunrise') {
      g.addColorStop(0.0, '#163866');
      g.addColorStop(0.32, '#d96b68');
      g.addColorStop(0.47, '#ffb86c');
      g.addColorStop(0.51, '#fff0c4');
      g.addColorStop(0.56, '#4c3832');
      g.addColorStop(1.0, '#1d181a');
    } else {
      // Golden Sunset — rich Forza Horizon golden-magenta reflection bands
      g.addColorStop(0.0, '#1a1238');
      g.addColorStop(0.32, '#9c2f58');
      g.addColorStop(0.47, '#ff7b38');
      g.addColorStop(0.51, '#ffe4a8');
      g.addColorStop(0.55, '#3b2b33');
      g.addColorStop(1.0, '#16141a');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    // Bright studio / sun specular highlight & horizon rim strips for glossy car paint
    const sunX = timeKey === 'night' ? 160 : 340;
    const sunGrad = ctx.createRadialGradient(sunX, 114, 4, sunX, 114, 72);
    sunGrad.addColorStop(0.0, timeKey === 'night' ? 'rgba(150,210,255,0.95)' : 'rgba(255,250,230,1.0)');
    sunGrad.addColorStop(0.35, timeKey === 'night' ? 'rgba(60,130,255,0.45)' : 'rgba(255,170,95,0.65)');
    sunGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, 512, 256);

    // Crisp overhead light strips for realistic automotive showroom specular sheen
    ctx.fillStyle = timeKey === 'night' ? 'rgba(56,189,248,0.38)' : 'rgba(255,245,230,0.42)';
    ctx.fillRect(40, 44, 150, 12);
    ctx.fillRect(280, 32, 175, 10);
    if (timeKey === 'night') {
      ctx.fillStyle = 'rgba(244,63,94,0.35)';
      ctx.fillRect(90, 118, 90, 8);
      ctx.fillStyle = 'rgba(56,189,248,0.4)';
      ctx.fillRect(310, 116, 110, 8);
    }

    const eqTex = new THREE.CanvasTexture(c);
    eqTex.mapping = THREE.EquirectangularReflectionMapping;
    eqTex.encoding = THREE.sRGBEncoding;
    const nextRT = pmremGen.fromEquirectangular(eqTex);
    eqTex.dispose();
    if (currentEnvRT) currentEnvRT.dispose();
    currentEnvRT = nextRT;
    scene.environment = currentEnvRT.texture;
  }

  // Procedural PBR micro-detail maps (zero extra downloads)
  function makeCarbonTex() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 8) {
      for (let x = 0; x < 64; x += 8) {
        const alt = ((x + y) / 8) % 2 === 0;
        ctx.fillStyle = alt ? '#787878' : '#1e1e1e';
        ctx.fillRect(x, y, 7, 4);
        ctx.fillStyle = alt ? '#242424' : '#646464';
        ctx.fillRect(x, y + 4, 7, 4);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 6);
    return t;
  }

  function makeBrushedMetalTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y++) {
      const v = 105 + Math.floor(Math.random() * 48);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 128, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 4);
    return t;
  }

  function makeTireTreadTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#202020';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#9a9a9a';
    ctx.lineWidth = 4;
    for (let y = -16; y < 144; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(64, y + 12);
      ctx.lineTo(128, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#141414';
    ctx.fillRect(58, 0, 12, 128);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 2);
    return t;
  }

  function makePaintFlakeTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1600; i++) {
      const v = 112 + Math.floor(Math.random() * 32);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(8, 8);
    return t;
  }

  const pbrCarbonTex = makeCarbonTex();
  const pbrBrushedTex = makeBrushedMetalTex();
  const pbrTireTex = makeTireTreadTex();
  const pbrFlakeTex = makePaintFlakeTex();

  function enhanceVehicleMaterials(root) {
    root.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const name = (obj.name || '').toLowerCase();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m || !m.isMeshStandardMaterial) return;
        const mName = (m.name || '').toLowerCase();
        const tag = `${name} ${mName}`;
        const col = m.color || new THREE.Color(0xffffff);
        const lum = 0.299 * col.r + 0.587 * col.g + 0.114 * col.b;
        const maxC = Math.max(col.r, col.g, col.b);
        const minC = Math.min(col.r, col.g, col.b);
        const sat = maxC > 0.001 ? (maxC - minC) / maxC : 0;

        if (tag.includes('tire') || tag.includes('rubber') || tag.includes('grip') || tag.includes('seat')) {
          m.roughness = 0.84;
          m.metalness = 0.05;
          m.bumpMap = pbrTireTex;
          m.bumpScale = 0.025;
          m.envMapIntensity = 0.45;
        } else if (tag.includes('glass') || tag.includes('windshield') || tag.includes('visor') || tag.includes('window')) {
          m.roughness = 0.05;
          m.metalness = 0.92;
          m.envMapIntensity = 2.1;
          m.transparent = true;
          m.opacity = Math.min(m.opacity || 0.78, 0.78);
        } else if (tag.includes('headlight') || tag.includes('drl') || tag.includes('taillight') || tag.includes('brake_light') || tag.includes('glow') || tag.includes('emissive')) {
          m.emissiveIntensity = Math.max(m.emissiveIntensity || 1.2, 2.2);
          m.roughness = 0.1;
          m.envMapIntensity = 1.6;
        } else if (tag.includes('chrome') || tag.includes('rim') || tag.includes('disc') || tag.includes('fork') || tag.includes('exhaust') || tag.includes('muffler') || tag.includes('mirror') || tag.includes('steel') || tag.includes('engine') || tag.includes('alloy')) {
          m.metalness = Math.max(m.metalness || 0.85, 0.88);
          m.roughness = Math.min(m.roughness || 0.22, 0.2);
          m.bumpMap = pbrBrushedTex;
          m.bumpScale = 0.006;
          m.envMapIntensity = 1.9;
        } else if (tag.includes('rider') || tag.includes('skin') || tag.includes('jacket') || tag.includes('jeans') || tag.includes('boot') || tag.includes('backpack')) {
          m.roughness = Math.max(m.roughness || 0.65, 0.62);
          m.metalness = Math.min(m.metalness || 0.08, 0.1);
          m.envMapIntensity = 0.6;
        } else if (tag.includes('chassis') || tag.includes('frame') || tag.includes('swingarm') || tag.includes('carbon') || tag.includes('mudguard') || tag.includes('fender')) {
          m.metalness = 0.42;
          m.roughness = 0.36;
          m.bumpMap = pbrCarbonTex;
          m.bumpScale = 0.012;
          m.envMapIntensity = 1.15;
        } else if (sat > 0.18 || lum > 0.25) {
          // Glossy Automotive Metallic Paint (single-pass on 4GB RAM for 60fps; dual-lobe clearcoat on high-spec!)
          if (isLowRAM) {
            m.metalness = Math.max(m.metalness || 0.58, 0.65);
            m.roughness = Math.min(m.roughness || 0.2, 0.16);
            m.envMapIntensity = 2.15;
          } else {
            const clearcoatMat = new THREE.MeshPhysicalMaterial({
              name: m.name,
              color: m.color.clone(),
              metalness: Math.max(m.metalness || 0.58, 0.66),
              roughness: Math.min(m.roughness || 0.2, 0.15),
              clearcoat: 1.0,
              clearcoatRoughness: 0.05,
              reflectivity: 1.0,
              bumpMap: pbrFlakeTex,
              bumpScale: 0.0025,
              envMapIntensity: 2.25,
            });
            if (Array.isArray(obj.material)) {
              const idx = obj.material.indexOf(m);
              if (idx >= 0) obj.material[idx] = clearcoatMat;
            } else {
              obj.material = clearcoatMat;
            }
            return;
          }
        } else {
          // Dark satin trim / underbody
          m.metalness = Math.max(m.metalness || 0.35, 0.35);
          m.roughness = Math.min(m.roughness || 0.42, 0.38);
          m.envMapIntensity = 1.1;
        }
        m.needsUpdate = true;
      });
    });
  }

  // =========================================================================
  // === TRUE GEOGRAPHICALLY ACCURATE NEPAL OPEN-WORLD ROAD NETWORK!
  // === Compass: -Z = NORTH, +Z = SOUTH, +X = EAST, -X = WEST
  // === Elevations: Kathmandu 14.0m (1,400m), Pokhara 8.2m (822m), Muglin 3.0m (260m),
  // ===             Nagdhunga 23m, Dhulikhel 21m, Sindhuli 28m, Pumdikot 34m!
  // =========================================================================
  const KTM_Y = 14.0;
  const controlPts = [
    // COMPLETE TRUE 27 km KATHMANDU–LALITPUR RING ROAD (Counter-Clockwise from Koteshwor!)
    new THREE.Vector3(235, KTM_Y, 160),   // Koteshwor Chowk (SE)
    new THREE.Vector3(275, KTM_Y, 45),    // Tinkune / Tribhuvan Intl Airport (E)
    new THREE.Vector3(275, KTM_Y, -70),   // Gaushala / Pashupatinath (E)
    new THREE.Vector3(220, KTM_Y, -185),  // Chabahil / Bouddha Turn (NE)
    new THREE.Vector3(55,  KTM_Y, -265),  // Maharajgunj Chowk (N)
    new THREE.Vector3(-105, KTM_Y, -230), // Gongabu / Samakhusi New Bus Park (NNW)
    new THREE.Vector3(-225, KTM_Y, -135), // Balaju / Machhapokhari (NW)
    new THREE.Vector3(-275, KTM_Y, -15),  // Swayambhu Chowk (W)
    new THREE.Vector3(-245, KTM_Y, 130),  // Kalanki Chowk (SW — Prithvi Hwy Junction!)
    new THREE.Vector3(-155, KTM_Y, 235),  // Balkhu / Bagmati Exit (SSW)
    new THREE.Vector3(35,  KTM_Y, 270),   // Satdobato / Lalitpur (S — ON Ring Road!)
    new THREE.Vector3(165, KTM_Y, 235),   // Gwarko (SSE -> Koteshwor!)
  ];

  const roadCurve = new THREE.CatmullRomCurve3(controlPts, true, 'catmullrom', 0.45);
  const ROAD_SAMPLES = 480;
  const ROAD_HALF_W = 7.6;
  const SHOULDER_HALF_W = 11.8;
  const RIVER_LEVEL_Y = 0.2;    // Trishuli / Muglin & Sunkoshi River gorges (well below Kathmandu 14m!)
  const PHEWA_LEVEL_Y = 7.2;    // Pokhara Phewa Lake (~742m, just below Lakeside 8.2m!)
  const BAGMATI_Y = KTM_Y - 0.01; // Visible sparkling Kathmandu Bagmati & Bishnumati Rivers above valley floor (13.99m)!

  const roadFrames = [];
  const upVec = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < ROAD_SAMPLES; i++) {
    const u = i / ROAD_SAMPLES;
    const pos = roadCurve.getPointAt(u);
    const tangent = roadCurve.getTangentAt(u).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, upVec).normalize();
    roadFrames.push({ u, pos, tangent, right, region: 'kathmandu' });
  }

  // === REAL INTERCONNECTED NEPAL HIGHWAYS & CENTRAL KATHMANDU BOULEVARDS ===
  const EXTRA_ROAD_DEFS = [
    // 1. PRITHVI HIGHWAY: Kalanki (SW) -> Nagdhunga Pass (23m) -> Naubise -> Kurintar/Manakamana -> Muglin Gorge (3.0m, WNW!) -> Pokhara Lakeside (8.2m, N-S East Shore!) -> World Peace Pagoda (21m) -> Pumdikot Shiva (34m, SW of Phewa!)
    {
      id: 'prithvi',
      name: 'PRITHVI HIGHWAY · MUGLIN–POKHARA',
      np: 'पृथ्वी राजमार्ग · मुग्लिन–पोखरा',
      yBias: 0.06,
      isHighway: true,
      segs: 320,
      pts: [
        new THREE.Vector3(-245, KTM_Y, 130),  // Kalanki Junction (SW KTM)
        new THREE.Vector3(-345, 23.0, 115),   // Thankot / Nagdhunga Pass (HIGH!)
        new THREE.Vector3(-445, 13.5, 65),    // Naubise Descent
        new THREE.Vector3(-545, 7.2, 20),     // Malekhu / Trishuli Valley
        new THREE.Vector3(-625, 4.4, -15),    // Kurintar (Manakamana Cable Car!)
        new THREE.Vector3(-705, 3.2, -55),    // Muglin Trishuli–Marsyangdi Gorge (WNW, 260m!)
        new THREE.Vector3(-815, 5.2, -95),    // Aanbu Khaireni / Dumre (Marsyangdi!)
        new THREE.Vector3(-915, 7.6, -110),   // Prithvi Chowk / Pokhara Entry
        new THREE.Vector3(-965, 8.2, -115),   // Damside (South Pokhara Lakeside)
        new THREE.Vector3(-975, 8.2, -180),   // Barahi Ghat · Pokhara Lakeside (East Shore, Lake WEST!)
        new THREE.Vector3(-985, 8.2, -255),   // Hallan Chowk · North Lakeside (North = Annapurna!)
        new THREE.Vector3(-1055, 10.5, -295), // Pame North Shore Road (cleanly NORTH of Phewa Lake!)
        new THREE.Vector3(-1192, 13.5, -210), // West Phewa Lakeside Scenic Curve (cleanly WEST of Lake!)
        new THREE.Vector3(-1115, 21.5, -55),  // Anadu Hill · World Peace Pagoda (South of Phewa!)
        new THREE.Vector3(-1155, 34.0, 28),   // Pumdikot Summit Plaza · Lord Shiva Statue (SW Ridge!)
      ],
    },
    // 2. BP HIGHWAY: Koteshwor -> Jadibuti -> Suryabinayak -> Dhulikhel (21m) -> Sunkoshi River Valley (6.5m) -> Stacked Sindhuli Gadhi Serpent Hairpins (28m, ESE!)
    {
      id: 'bp',
      name: 'BP HIGHWAY · DHULIKHEL–SINDHULI',
      np: 'बीपी राजमार्ग · धुलिखेल–सिन्धुली',
      yBias: 0.06,
      isHighway: true,
      segs: 240,
      pts: [
        new THREE.Vector3(235, KTM_Y, 160),   // Koteshwor Junction
        new THREE.Vector3(315, KTM_Y, 175),   // Jadibuti -> Suryabinayak (Bhaktapur)
        new THREE.Vector3(415, 18.5, 205),    // Sanga Pass (Kailashnath Ridge)
        new THREE.Vector3(505, 21.0, 235),    // Dhulikhel Panoramic Ridge
        new THREE.Vector3(605, 10.5, 285),    // Bhakunde Besi Descent
        new THREE.Vector3(690, 6.5, 325),     // Nepalthok · Sunkoshi River Valley!
        new THREE.Vector3(765, 12.0, 365),    // Khurkot Hairpin Base
        new THREE.Vector3(730, 17.0, 405),    // Sindhuli Serpent Hairpin 1
        new THREE.Vector3(805, 22.5, 435),    // Sindhuli Serpent Hairpin 2
        new THREE.Vector3(755, 27.5, 475),    // Sindhuli Gadhi Summit Hairpin 3!
        new THREE.Vector3(835, 28.5, 515),    // Sindhuli Bazar Overlook
      ],
    },
    // 3. ARANIKO HIGHWAY (True East-West Central Kathmandu: Kalanki -> Tripureshwor -> Maitighar -> New Baneshwor -> Tinkune -> Koteshwor)
    {
      id: 'araniko',
      name: 'ARANIKO HWY · NEW BANESHWOR',
      np: 'अरनिको राजमार्ग · नयाँ बानेश्वर',
      yBias: 0.08,
      isHighway: false,
      segs: 90,
      pts: [
        new THREE.Vector3(-245, KTM_Y, 130),  // Kalanki
        new THREE.Vector3(-105, KTM_Y, 105),  // Tripureshwor
        new THREE.Vector3(35,  KTM_Y, 95),    // Maitighar Mandala Roundabout
        new THREE.Vector3(145, KTM_Y, 118),   // New Baneshwor (Parliament / BICC)
        new THREE.Vector3(235, KTM_Y, 160),   // Koteshwor
      ],
    },
    // 4. DURBAR MARG – PATAN AXIS (True North-South: Maharajgunj -> Lazimpat -> Narayanhiti -> Tundikhel -> Maitighar -> Thapathali Bagmati Bridge -> Pulchowk -> Patan Durbar -> Satdobato!)
    {
      id: 'durbar',
      name: 'DURBAR MARG · PULCHOWK–PATAN',
      np: 'दरबारमार्ग · पुल्चोक–पाटन',
      yBias: 0.11,
      isHighway: false,
      segs: 100,
      pts: [
        new THREE.Vector3(55, KTM_Y, -265),   // Maharajgunj
        new THREE.Vector3(38, KTM_Y, -165),   // Lazimpat
        new THREE.Vector3(25, KTM_Y, -65),    // Durbar Marg (South of Narayanhiti Palace!)
        new THREE.Vector3(25, KTM_Y, 20),     // Ratnapark / Tundikhel East
        new THREE.Vector3(35, KTM_Y, 95),     // Maitighar Mandala
        new THREE.Vector3(18, KTM_Y + 0.5, 138), // Thapathali Bagmati River Bridge!
        new THREE.Vector3(8,  KTM_Y, 175),    // Pulchowk (SW of Maitighar!)
        new THREE.Vector3(48, KTM_Y, 210),    // Patan Durbar / Lagankhel
        new THREE.Vector3(35, KTM_Y, 270),    // Satdobato (Southern Ring Road!)
      ],
    },
    // 5. SWAYAMBHU – BASANTAPUR – GAUSHALA – BOUDDHANATH STUPA ROAD
    {
      id: 'bouddha_rd',
      name: 'BASANTAPUR · BOUDDHA MARG',
      np: 'बसन्तपुर · बौद्ध मार्ग',
      yBias: 0.14,
      isHighway: false,
      segs: 110,
      pts: [
        new THREE.Vector3(-275, KTM_Y, -15),  // Swayambhu Chowk
        new THREE.Vector3(-125, KTM_Y, 22),   // Basantapur / Kathmandu Durbar Square
        new THREE.Vector3(-35,  KTM_Y, 35),   // Sundhara / Dharahara Tower
        new THREE.Vector3(25,   KTM_Y, 15),   // Ratnapark / Tundikhel
        new THREE.Vector3(165,  KTM_Y, -35),  // Kamalpokhari / Gyaneshwor
        new THREE.Vector3(275,  KTM_Y, -70),  // Gaushala / Pashupatinath Gate
        new THREE.Vector3(220,  KTM_Y, -185), // Chabahil Chowk
        new THREE.Vector3(315,  KTM_Y, -235), // Bouddhanath Stupa Road (Properly ENE off Ring Road!)
      ],
    },
  ];

  // Real Nepal Chowks & Landmarks anchored to their TRUE Geographic Road Frames!
  const CHOWKS = [
    { id: 'koteshwor',   u: 0.00, en: 'KOTESHWOR CHOWK',       np: 'कोटेश्वर चोक',        short: 'KTM', region: 'kathmandu' },
    { id: 'airport',     u: 0.08, en: 'TRIBHUVAN AIRPORT',     np: 'त्रिभुवन विमानस्थल',   short: 'TIA', region: 'kathmandu' },
    { id: 'gaushala',    u: 0.16, en: 'GAUSHALA · PASHUPATI',  np: 'गौशाला · पशुपतिनाथ',   short: 'PSH', region: 'kathmandu' },
    { id: 'chabahil',    u: 0.25, en: 'CHABAHIL · BOUDDHA',    np: 'चाबहिल · बौद्ध',       short: 'BDU', region: 'kathmandu' },
    { id: 'maharajgunj', u: 0.36, en: 'MAHARAJGUNJ CHOWK',     np: 'महाराजगञ्ज चोक',       short: 'MHJ', region: 'kathmandu' },
    { id: 'balaju',      u: 0.54, en: 'BALAJU · GONGABU',      np: 'बालाजु · गोंगबु',      short: 'BLJ', region: 'kathmandu' },
    { id: 'swayambhu',   u: 0.63, en: 'SWAYAMBHU CHOWK',       np: 'स्वयम्भू चोक',         short: 'SWY', region: 'kathmandu' },
    { id: 'kalanki',     u: 0.72, en: 'KALANKI UNDERPASS',     np: 'कलंकी अण्डरपास',       short: 'KLK', region: 'kathmandu' },
    { id: 'satdobato',   u: 0.87, en: 'SATDOBATO · LALITPUR',  np: 'सातदोबाटो · ललितपुर',   short: 'STB', region: 'kathmandu' },
    { id: 'muglin',      roadId: 'prithvi', t: 0.34, en: 'MUGLIN · TRISHULI GORGE', np: 'मुग्लिन · त्रिशूली',    short: 'MGL', region: 'muglin' },
    { id: 'pokhara',     roadId: 'prithvi', t: 0.61, en: 'POKHARA LAKESIDE',        np: 'पोखरा लेकसाइड',          short: 'PKR', region: 'pokhara' },
    { id: 'peace_pagoda',roadId: 'prithvi', t: 0.91, en: 'WORLD PEACE PAGODA',      np: 'शान्ति स्तुप · पोखरा',    short: 'WPP', region: 'pokhara' },
    { id: 'pumdikot',    roadId: 'prithvi', t: 0.985, en: 'PUMDIKOT · LORD SHIVA',  np: 'पुम्दीकोट · महादेव',     short: 'PMD', region: 'pokhara' },
    { id: 'dhulikhel',   roadId: 'bp',      t: 0.32, en: 'DHULIKHEL · BP HIGHWAY',  np: 'धुलिखेल · बीपी राजमार्ग', short: 'DHL', region: 'sindhuli' },
    { id: 'sindhuli',    roadId: 'bp',      t: 0.84, en: 'SINDHULI SERPENT HAIRPINS',np: 'सिन्धुली घुम्ती मार्ग',  short: 'SND', region: 'sindhuli' },
  ];

  function getNearestChowk(posOrU) {
    let best = CHOWKS[0];
    let bestD = Infinity;
    for (const c of CHOWKS) {
      if (posOrU && typeof posOrU === 'object' && c.worldPos) {
        const d = Math.hypot(posOrU.x - c.worldPos.x, posOrU.z - c.worldPos.z);
        if (d < bestD) { bestD = d; best = c; }
      } else if (typeof posOrU === 'number' && c.u !== undefined) {
        let d = Math.abs(posOrU - c.u);
        if (d > 0.5) d = 1 - d;
        if (d < bestD) { bestD = d; best = c; }
      }
    }
    return best;
  }

  // === Real 3D Overhead Nepal Highway Chowk Gantry Signboards (called after extraRoads build!) ===
  function buildChowkGantries() {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.35 });
    for (const c of CHOWKS) {
      let f = null;
      if (c.roadId) {
        const rd = extraRoads.find((r) => r.id === c.roadId);
        if (rd && rd.frames.length) {
          f = rd.frames[Math.min(rd.frames.length - 1, Math.floor(c.t * (rd.frames.length - 1)))];
        }
      } else {
        const idx = Math.floor((c.u || 0) * ROAD_SAMPLES) % ROAD_SAMPLES;
        f = roadFrames[idx];
      }
      if (!f) continue;
      c.worldPos = f.pos.clone();
      c.frame = f;
      const angleY = Math.atan2(f.tangent.x, f.tangent.z);

      const g = new THREE.Group();
      g.position.copy(f.pos);
      g.rotation.y = angleY;

      [-1, 1].forEach((side) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 8.8, 8), poleMat);
        pillar.position.set(side * (ROAD_HALF_W + 1.4), 4.4, 0);
        g.add(pillar);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry((ROAD_HALF_W + 1.6) * 2, 0.35, 0.35), poleMat);
      beam.position.set(0, 8.6, 0);
      g.add(beam);

      const sc = document.createElement('canvas');
      sc.width = 768; sc.height = 192;
      const sg = sc.getContext('2d');
      sg.fillStyle = c.region === 'sindhuli' ? '#0f4c81' : '#0a5c36';
      sg.fillRect(0, 0, 768, 192);
      sg.strokeStyle = '#ffffff'; sg.lineWidth = 10; sg.strokeRect(10, 10, 748, 172);
      sg.fillStyle = '#fde047'; sg.font = 'bold 40px "Segoe UI", sans-serif'; sg.textAlign = 'center';
      sg.fillText(`🇳🇵 ${c.en}`, 384, 78);
      sg.fillStyle = '#ffffff'; sg.font = 'bold 38px "Segoe UI", sans-serif';
      sg.fillText(c.np, 384, 146);

      const signMat = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(sc), roughness: 0.55, metalness: 0.08, emissive: 0x0b2016, emissiveIntensity: 0.25 });
      const boardF = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 2.7), signMat);
      boardF.position.set(0, 7.6, 0.08);
      const boardB = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 2.7), signMat);
      boardB.position.set(0, 7.6, -0.08);
      boardB.rotation.y = Math.PI;
      g.add(boardF, boardB);
      scene.add(g);
    }
  }

  // === Open-World Quest System & 3D Glowing Checkpoint Beacon ===
  const QUESTS = [
    {
      type: 'goto',
      targetChowk: 'pumdikot',
      title: 'Pokhara Lakeside → Pumdikot Shiva',
      desc: 'Climb the Pokhara hills to Lord Shiva Statue',
      reward: 4000,
    },
    {
      type: 'goto',
      targetChowk: 'kalanki',
      title: 'Koteshwor → Kalanki Express',
      desc: 'Drive to Kalanki Chowk beacon',
      reward: 2500,
    },
    {
      type: 'speed',
      targetChowk: 'airport',
      title: 'Tribhuvan Airport Speed Trap',
      desc: 'Pass Airport at 75%+ top speed',
      reward: 2000,
    },
    {
      type: 'drift',
      targetRegion: 'sindhuli',
      goal: 600,
      title: 'Sindhuli BP Highway Drift',
      desc: 'Score 600 Drift points on Sindhuli curves',
      reward: 3000,
    },
    {
      type: 'goto',
      targetChowk: 'muglin',
      title: 'Muglin–Trishuli Cliff Run',
      desc: 'Reach Muglin Cliffside checkpoint',
      reward: 3500,
    },
    {
      type: 'goto',
      targetChowk: 'swayambhu',
      title: 'Swayambhu Heritage Drive',
      desc: 'Cruise to Swayambhu Chowk beacon',
      reward: 2500,
    },
  ];
  let activeQuestIdx = 0;
  let questProgress = 0;

  // 3D Glowing Waypoint Beacon on the road for the active quest!
  const beaconGroup = new THREE.Group();
  const beaconPillar = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 42, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xf5b700, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
  );
  beaconPillar.position.y = 21;
  const beaconRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.28, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  beaconRing.rotation.x = Math.PI / 2;
  beaconRing.position.y = 0.4;
  beaconGroup.add(beaconPillar, beaconRing);
  scene.add(beaconGroup);

  function getChowkById(id) {
    return CHOWKS.find((c) => c.id === id) || CHOWKS[0];
  }

  function syncQuestBeacon() {
    const q = QUESTS[activeQuestIdx % QUESTS.length];
    questProgress = 0;
    questTitleEl.textContent = q.title;
    questRewardEl.textContent = `+Rs. ${q.reward.toLocaleString()}`;
    questBarFill.style.width = '0%';
    if (q.targetChowk) {
      const c = getChowkById(q.targetChowk);
      if (c && c.worldPos) {
        beaconGroup.visible = true;
        beaconGroup.position.copy(c.worldPos);
      }
    } else if (q.targetRegion === 'sindhuli') {
      const c = getChowkById('sindhuli');
      if (c && c.worldPos) {
        beaconGroup.visible = true;
        beaconGroup.position.copy(c.worldPos);
      }
    }
  }

  function completeCurrentQuest() {
    const q = QUESTS[activeQuestIdx % QUESTS.length];
    rupees += q.reward;
    score += q.reward;
    totalBank += q.reward;
    if (Math.floor(score) > bestScore) {
      bestScore = Math.floor(score);
      localStorage.setItem(KEY_BEST, String(bestScore));
    }
    localStorage.setItem(KEY_BANK, String(totalBank));
    refreshRecords();
    window.horizonAudio.playBankSkill();
    showQuip(`🏆 QUEST COMPLETE! +Rs. ${q.reward.toLocaleString()}`, '#fde047');
    activeQuestIdx = (activeQuestIdx + 1) % QUESTS.length;
    syncQuestBeacon();
  }

  let mmMinX = Infinity, mmMaxX = -Infinity, mmMinZ = Infinity, mmMaxZ = -Infinity;
  for (const f of roadFrames) {
    if (f.pos.x < mmMinX) mmMinX = f.pos.x;
    if (f.pos.x > mmMaxX) mmMaxX = f.pos.x;
    if (f.pos.z < mmMinZ) mmMinZ = f.pos.z;
    if (f.pos.z > mmMaxZ) mmMaxZ = f.pos.z;
  }

  // === Procedural High-Clarity Textures ===
  function makeAsphaltTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#262932';
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(12,13,18,0.28)';
    [96, 164, 348, 416].forEach((x) => g.fillRect(x, 0, 26, 512));
    for (let i = 0; i < 3200; i++) {
      const v = 30 + Math.floor(Math.random() * 24);
      g.fillStyle = `rgb(${v},${v},${v + 3})`;
      g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    const gL = g.createLinearGradient(0, 0, 56, 0);
    gL.addColorStop(0, 'rgba(138, 102, 66, 0.45)');
    gL.addColorStop(1, 'rgba(138, 102, 66, 0)');
    g.fillStyle = gL;
    g.fillRect(0, 0, 56, 512);
    const gR = g.createLinearGradient(512, 0, 456, 0);
    gR.addColorStop(0, 'rgba(138, 102, 66, 0.45)');
    gR.addColorStop(1, 'rgba(138, 102, 66, 0)');
    g.fillStyle = gR;
    g.fillRect(456, 0, 56, 512);
    g.fillStyle = 'rgba(248,250,252,0.78)';
    g.fillRect(14, 0, 7, 512);
    g.fillRect(491, 0, 7, 512);
    g.fillStyle = '#facc15';
    for (let y = 0; y < 512; y += 128) g.fillRect(251, y + 18, 10, 74);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  }

  function makeDirtTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#5e4936';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) {
      const r = 78 + Math.floor(Math.random() * 44);
      const gr = 58 + Math.floor(Math.random() * 34);
      const b = 38 + Math.floor(Math.random() * 24);
      g.fillStyle = `rgb(${r},${gr},${b})`;
      g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // === Procedural GLSL Stepped Nepali Terraced Rice Paddies (Khet) & Golden Mustard Crops (Tori) Shader! ===
  // 1 single draw call, ZERO heavy textures, transforms flat tan terrain into lush vibrant green terraced Nepal!
  const terrainUniforms = {
    uSunDir:   { value: currentSunDir.clone() },
    uSunColor: { value: new THREE.Color(0xffb86c) },
    uSkyColor: { value: new THREE.Color(0x9c2f58) },
    uFogColor: { value: new THREE.Color(0x6e354a) },
    uAmbInt:   { value: 0.95 },
  };
  function makeNepalTerraceTerrainMat(isUrbanValley = false) {
    return new THREE.ShaderMaterial({
      uniforms: terrainUniforms,
      vertexShader: `
        varying vec3 vPosW;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vPosW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uSkyColor;
        uniform vec3 uFogColor;
        uniform float uAmbInt;
        varying vec3 vPosW;
        float h21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float n2(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x),
                     mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        void main() {
          vec2 p = vPosW.xz;
          // Organic contour waves mimicking real stepped Himalayan terraced rice paddies (Khet / खेत)!
          float contour = sin(p.x * 0.045 + n2(p * 0.015) * 4.5) + cos(p.y * 0.042 + n2(p * 0.018 + 7.1) * 4.2);
          float terraceStep = fract(contour * 2.4);
          float bundWall = smoothstep(0.0, 0.09, terraceStep) * (1.0 - smoothstep(0.91, 1.0, terraceStep));
          float plotId = h21(floor(vec2(contour * 2.4, (p.x - p.y) * 0.022)));
          float grassNoise = n2(p * 0.14);

          vec3 paddyDeep   = vec3(0.16, 0.36, 0.14); // Deep emerald Himalayan rice paddy
          vec3 paddyBright = vec3(0.32, 0.50, 0.17); // Sunlit young green Khet terrace
          vec3 mustardGold = vec3(0.64, 0.56, 0.16); // Golden Nepali Tori mustard crop field!
          vec3 bundEarth   = vec3(0.24, 0.21, 0.14); // Terrace soil wall (Aali)

          vec3 fieldCol = mix(paddyDeep, paddyBright, smoothstep(0.18, 0.78, plotId));
          if (plotId > 0.84) fieldCol = mix(fieldCol, mustardGold, 0.78);
          fieldCol *= (0.86 + 0.28 * grassNoise);
          fieldCol = mix(bundEarth, fieldCol, 0.22 + 0.78 * bundWall);

          ${isUrbanValley ? `
          // Blend Kathmandu inner urban core cleanly into paved slate/terracotta while keeping outer Valley green terraces!
          float ktmDist = length(p - vec2(5.0, 10.0));
          float urbanMask = 1.0 - smoothstep(235.0, 298.0, ktmDist);
          vec3 urbanTile = mix(vec3(0.20, 0.22, 0.21), vec3(0.27, 0.26, 0.24), n2(p * 0.11));
          // Keep green park strips around Pashupati forest & Bagmati banks!
          float greenBelt = smoothstep(75.0, 25.0, length(p - vec2(338.0, -66.0)));
          fieldCol = mix(fieldCol, urbanTile, urbanMask * (1.0 - greenBelt * 0.85));
          ` : ''}

          vec3 L = normalize(uSunDir);
          float ndl = max(L.y, 0.10);
          vec3 lit = fieldCol * (uSkyColor * (0.42 * uAmbInt) + uSunColor * (ndl * 0.92));
          float dist = length(cameraPosition - vPosW);
          float fogF = 1.0 - exp(-pow(dist * 0.00072, 2.0));
          gl_FragColor = vec4(mix(lit, uFogColor, clamp(fogF * 0.82, 0.0, 0.85)), 1.0);
        }
      `,
    });
  }
  const nepalTerraceMat = makeNepalTerraceTerrainMat(false);
  const ktmValleyFloorMat = makeNepalTerraceTerrainMat(true);

  // === Bounded Walkable Plazas & Stone Courtyard Boxes Across EVERY Map Region! ===
  // Eliminates floating road dead-ends & gives solid explorable courtyards in KTM, Pokhara, Muglin & Sindhuli!
  const WALKABLE_PLAZAS = []; // { cx, cz, y, hw, hd, name }
  const plazaStoneMat = new THREE.MeshStandardMaterial({ color: 0x8b7e6d, roughness: 0.88, metalness: 0.04 });
  const plazaBrickMat = new THREE.MeshStandardMaterial({ color: 0x7c3e2b, roughness: 0.86, metalness: 0.04 });
  const parapetWallMat = new THREE.MeshStandardMaterial({ color: 0xa89f91, roughness: 0.84, metalness: 0.06 });
  const pillarCapMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6, metalness: 0.2 });

  function buildBoundedPlaza(cx, y, cz, hw, hd, style = 'stone', openSide = 'none', hasPedestal = false) {
    WALKABLE_PLAZAS.push({ cx, cz, y, hw, hd });
    const slabMat = style === 'brick' ? plazaBrickMat : plazaStoneMat;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.36, hd * 2), slabMat);
    slab.position.set(cx, y - 0.14, cz);
    slab.receiveShadow = true;
    scene.add(slab);

    if (hasPedestal) {
      const pedH = Math.max(8, y + 4);
      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(Math.max(hw, hd) * 1.18, Math.max(hw, hd) * 1.95, pedH, 20),
        sharedHillSlopeMat
      );
      ped.position.set(cx, y - pedH / 2 - 0.18, cz);
      scene.add(ped);
    }

    // Crisp low stone courtyard walls framing the walkable box (leaves entrance side open for seamless driving/walking!)
    const wallH = 1.05, wallT = 0.65;
    const sides = [
      { key: 'n', w: hw * 2, d: wallT, x: cx, z: cz - hd },
      { key: 's', w: hw * 2, d: wallT, x: cx, z: cz + hd },
      { key: 'w', w: wallT, d: hd * 2, x: cx - hw, z: cz },
      { key: 'e', w: wallT, d: hd * 2, x: cx + hw, z: cz },
    ];
    for (const s of sides) {
      if (openSide === s.key) continue;
      // Leave a wide 14m center archway opening if openSide === 'all_gates'
      if (openSide === 'all_gates') {
        const isHoriz = s.key === 'n' || s.key === 's';
        const segLen = Math.max(4, (isHoriz ? hw : hd) - 7.5);
        [-1, 1].forEach((sgn) => {
          const wMesh = new THREE.Mesh(
            new THREE.BoxGeometry(isHoriz ? segLen : wallT, wallH, isHoriz ? wallT : segLen),
            parapetWallMat
          );
          wMesh.position.set(
            s.x + (isHoriz ? sgn * (hw - segLen * 0.5) : 0),
            y + wallH * 0.5,
            s.z + (isHoriz ? 0 : sgn * (hd - segLen * 0.5))
          );
          scene.add(wMesh);
        });
      } else {
        const wMesh = new THREE.Mesh(new THREE.BoxGeometry(s.w, wallH, s.d), parapetWallMat);
        wMesh.position.set(s.x, y + wallH * 0.5, s.z);
        scene.add(wMesh);
      }
    }
    // 4 Carved Corner Pillars
    [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]].forEach(([ox, oz]) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.75, 1.15), pillarCapMat);
      pil.position.set(cx + ox, y + 0.85, cz + oz);
      scene.add(pil);
    });
  }

  const _gndTmp = new THREE.Vector3();
  // Helper: Find accurate ground height at ANY (x, z) across plazas, roads, KTM valley, Pokhara plain, or hills!
  function getGroundHeightAt(x, z, fallbackY = 0) {
    for (let i = 0; i < WALKABLE_PLAZAS.length; i++) {
      const p = WALKABLE_PLAZAS[i];
      if (Math.abs(x - p.cx) <= p.hw + 2.0 && Math.abs(z - p.cz) <= p.hd + 2.0) {
        return p.y + 0.06;
      }
    }
    _gndTmp.set(x, 0, z);
    const eh = queryExtraRoads(_gndTmp);
    if (eh.frame && eh.dist < 18) return eh.frame.pos.y + eh.road.yBias;
    if (Math.hypot(x - 5, z - 10) < 350) return KTM_Y - 0.04;
    if (Math.hypot(x - (-815), z - (-180)) < 155) return 8.12;
    return eh.frame && eh.dist < 50 ? eh.frame.pos.y - 0.1 : fallbackY;
  }

  // Global Soft Playable World Boundary (keeps player inside realistic regions — ZERO infinite tan void or sky-walking!)
  function clampToPlayableWorld(pos, isDriving) {
    // 1. Inside any bounded heritage/viewpoint plaza -> always allowed!
    for (let i = 0; i < WALKABLE_PLAZAS.length; i++) {
      const p = WALKABLE_PLAZAS[i];
      if (Math.abs(pos.x - p.cx) <= p.hw + 3 && Math.abs(pos.z - p.cz) <= p.hd + 3) return;
    }
    // 2. Inside Kathmandu Valley basin (r <= 375m) -> free open-world exploration!
    if (Math.hypot(pos.x - 5, pos.z - 10) <= 375) return;
    // 3. Inside Pokhara Valley east of Lakeside -> free open-world exploration!
    if (Math.hypot(pos.x - (-815), pos.z - (-180)) <= 152) return;
    // 4. Prevent on-foot walking out onto Phewa Lake water!
    if (!isDriving) {
      const lnx = (pos.x - (-1088)) / 96;
      const lnz = (pos.z - (-178)) / 94;
      const lRad = Math.hypot(lnx, lnz);
      if (lRad < 1.0 && lRad > 0.01) {
        pos.x = -1088 + (lnx / lRad) * 97;
        pos.z = -178 + (lnz / lRad) * 95;
        return;
      }
    }
    // 5. Along mountain highways (Prithvi/Muglin/Pokhara/Pumdikot & BP/Sindhuli): keep within 36m corridor of road!
    const hit = findNearestAnyRoadFrame(pos.x, pos.z);
    if (hit && hit.frame && hit.distSq > 36 * 36) {
      const dx = pos.x - hit.frame.pos.x;
      const dz = pos.z - hit.frame.pos.z;
      const d = Math.sqrt(hit.distSq) || 1;
      pos.x = hit.frame.pos.x + (dx / d) * 36;
      pos.z = hit.frame.pos.z + (dz / d) * 36;
      if (isDriving) forwardVel *= 0.85;
    }
  }

  // === Build Curving Road, Flat Shoulder, AND Solid Hillside Embankments (NO Floating Roads!) ===
  function buildBand(leftOffsetFn, leftYFn, rightOffsetFn, rightYFn, material, vScale) {
    const positions = [];
    const uvs = [];
    const indices = [];
    let distAcc = 0;

    for (let i = 0; i <= ROAD_SAMPLES; i++) {
      const f = roadFrames[i % ROAD_SAMPLES];
      if (i > 0) distAcc += f.pos.distanceTo(roadFrames[(i - 1) % ROAD_SAMPLES].pos);

      const lo = leftOffsetFn(f);
      const ro = rightOffsetFn(f);
      const lp = f.pos.clone().addScaledVector(f.right, lo);
      const rp = f.pos.clone().addScaledVector(f.right, ro);
      positions.push(lp.x, leftYFn(f), lp.z);
      positions.push(rp.x, rightYFn(f), rp.z);
      uvs.push(0, distAcc * vScale, 1, distAcc * vScale);

      if (i < ROAD_SAMPLES) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }

  const extraRoads = []; // Each: { id, name, np, yBias, isHighway, frames: [{ pos, tangent, right, region }] }
  const sharedAsphaltMat = new THREE.MeshStandardMaterial({ map: makeAsphaltTex(), roughness: 0.74, metalness: 0.10 });
  const sharedDirtMat = new THREE.MeshStandardMaterial({ map: makeDirtTex(), roughness: 0.96 });
  const sharedHillSlopeMat = new THREE.MeshStandardMaterial({ color: 0x32472b, roughness: 0.94, flatShading: true });
  const sharedRockCliffMat = new THREE.MeshStandardMaterial({ color: 0x574c42, roughness: 0.92, flatShading: true });

  function buildExtraCityRoads() {
    for (const def of EXTRA_ROAD_DEFS) {
      const curve = new THREE.CatmullRomCurve3(def.pts, false, 'catmullrom', 0.4);
      const segs = def.segs || 95;
      const frames = [];
      const positions = [], uvs = [], indices = [];
      const shPos = [], shUvs = [], shIdx = [];
      const lEmbPos = [], lEmbIdx = [], rEmbPos = [], rEmbIdx = [];
      let distAcc = 0;

      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const pos = curve.getPointAt(u);
        const tangent = curve.getTangentAt(u).normalize();
        const right = new THREE.Vector3().crossVectors(tangent, upVec).normalize();
        const region = def.id === 'prithvi' ? (u < 0.50 ? 'muglin' : 'pokhara') : def.id === 'bp' ? 'sindhuli' : 'kathmandu';
        frames.push({ pos, tangent, right, region, t: u });

        if (i > 0) distAcc += pos.distanceTo(frames[i - 1].pos);
        const hw = def.isHighway ? 7.2 : 6.4;
        const lp = pos.clone().addScaledVector(right, -hw);
        const rp = pos.clone().addScaledVector(right, hw);
        positions.push(lp.x, pos.y + def.yBias, lp.z, rp.x, pos.y + def.yBias, rp.z);
        uvs.push(0, distAcc * 0.06, 1, distAcc * 0.06);
        if (i < segs) { const b = i * 2; indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }

        if (def.isHighway) {
          // Gravel shoulders + solid ground/cliff embankments so highways NEVER float!
          const slp = pos.clone().addScaledVector(right, -11.4);
          const srp = pos.clone().addScaledVector(right, 11.4);
          shPos.push(slp.x, pos.y - 0.04, slp.z, srp.x, pos.y - 0.04, srp.z);
          shUvs.push(0, distAcc * 0.08, 1, distAcc * 0.08);

          // Left skirt: steep cliff wall on Muglin LEFT (South), gentle shore on Pokhara Phewa Lake LEFT!
          const isMuglinGorge = def.id === 'prithvi' && u > 0.16 && u < 0.46;
          const isPokharaShore = def.id === 'prithvi' && u >= 0.56 && u <= 0.84;
          const loX = pos.clone().addScaledVector(right, isMuglinGorge ? -34 : isPokharaShore ? -22 : -44);
          const loY = isMuglinGorge ? pos.y + 24 : isPokharaShore ? PHEWA_LEVEL_Y - 1.4 : -1.5;
          lEmbPos.push(loX.x, loY, loX.z, slp.x, pos.y - 0.06, slp.z);

          // Right skirt: drops to narrow Trishuli River on Muglin RIGHT (North!), flat terraced Lakeside ground on Pokhara RIGHT (East)!
          const roX = pos.clone().addScaledVector(right, isPokharaShore ? 42 : 40);
          const roY = isPokharaShore ? pos.y - 0.14 : -1.5;
          rEmbPos.push(srp.x, pos.y - 0.06, srp.z, roX.x, roY, roX.z);

          if (i < segs) {
            const b = i * 2;
            shIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
            lEmbIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
            rEmbIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          }
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, sharedAsphaltMat);
      mesh.receiveShadow = true;
      scene.add(mesh);

      if (def.isHighway) {
        const sg = new THREE.BufferGeometry();
        sg.setAttribute('position', new THREE.Float32BufferAttribute(shPos, 3));
        sg.setAttribute('uv', new THREE.Float32BufferAttribute(shUvs, 2));
        sg.setIndex(shIdx); sg.computeVertexNormals();
        scene.add(new THREE.Mesh(sg, sharedDirtMat));

        const lg = new THREE.BufferGeometry();
        lg.setAttribute('position', new THREE.Float32BufferAttribute(lEmbPos, 3));
        lg.setIndex(lEmbIdx); lg.computeVertexNormals();
        scene.add(new THREE.Mesh(lg, def.id === 'prithvi' ? sharedRockCliffMat : sharedHillSlopeMat));

        const rg = new THREE.BufferGeometry();
        rg.setAttribute('position', new THREE.Float32BufferAttribute(rEmbPos, 3));
        rg.setIndex(rEmbIdx); rg.computeVertexNormals();
        scene.add(new THREE.Mesh(rg, sharedHillSlopeMat));
      }

      extraRoads.push({ id: def.id, name: def.name, np: def.np, yBias: def.yBias, isHighway: !!def.isHighway, frames });
    }

    // Wide paved roundabout plaza around Maitighar Mandala (+35, KTM_Y, +95)
    const mandalaPlaza = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 0.18, 36), sharedAsphaltMat);
    mandalaPlaza.position.set(35, KTM_Y + 0.04, 95);
    scene.add(mandalaPlaza);

    // Solid Elevated Kathmandu Valley Floor Plateau with Lush Green Terraced Outskirts (top at 13.92m, Bagmati flows visibly ABOVE at 13.99m!)
    const ktmCityGround = new THREE.Mesh(
      new THREE.CylinderGeometry(355, 425, 16.0, 48),
      ktmValleyFloorMat
    );
    ktmCityGround.position.set(5, KTM_Y - 8.08, 10);
    ktmCityGround.receiveShadow = true;
    scene.add(ktmCityGround);

    // Lush Open Green Tundikhel Central Park (Ratnapark <-> Sundhara/Dharahara <-> Bhadrakali!)
    const tundikhel = new THREE.Mesh(
      new THREE.BoxGeometry(58, 0.22, 92),
      new THREE.MeshStandardMaterial({ color: 0x265c2e, roughness: 0.95 })
    );
    tundikhel.position.set(-10, KTM_Y - 0.03, 18);
    scene.add(tundikhel);

    // Tribhuvan International Airport 3,050m North-South Runway (EAST of Tinkune/Ring Road!)
    const runway = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.22, 230),
      new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.82 })
    );
    runway.position.set(348, KTM_Y - 0.02, 55);
    scene.add(runway);
    const dashMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6, emissive: 0x334155, emissiveIntensity: 0.25 });
    for (let rz = -45; rz <= 155; rz += 18) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.26, 8), dashMat);
      dash.position.set(348, KTM_Y - 0.01, rz);
      scene.add(dash);
    }

    // Pokhara Valley Terraced Green Plain EAST of Lakeside (trimmed cleanly at x = -965 so ZERO Phewa Lake overlap!)
    const pokharaPlain = new THREE.Mesh(
      new THREE.CylinderGeometry(150, 200, 10.0, 36),
      nepalTerraceMat
    );
    pokharaPlain.position.set(-815, 3.05, -180);
    scene.add(pokharaPlain);

    // === BUILD BOUNDED WALKABLE PLAZAS ("BOXED EXPLORATION ZONES") IN EVERY MAP REGION! ===
    buildBoundedPlaza(-1155, 34.0, 28,   28, 28, 'stone', 'n', true);         // 1. Pumdikot Lord Shiva Summit Plaza (fixes cut-off road!)
    buildBoundedPlaza(-1102, 21.5, -52,  22, 22, 'stone', 'w', true);         // 2. World Peace Pagoda Hilltop Courtyard
    buildBoundedPlaza(835,   28.5, 515,  24, 24, 'stone', 'w', true);         // 3. Sindhuli Gadhi Viewpoint & Turnaround Plaza (fixes BP dead-end!)
    buildBoundedPlaza(-705,  3.2,  -55,  20, 16, 'stone', 'all_gates', false);// 4. Muglin Bazaar Riverfront Rest Plaza
    buildBoundedPlaza(312,   KTM_Y, -66, 36, 30, 'brick', 'w', false);        // 5. GRAND Pashupatinath Temple Courtyard & Bagmati Ghat!
    buildBoundedPlaza(328,   KTM_Y, -242,28, 28, 'stone', 'w', false);        // 6. Bouddhanath Stupa Kora Courtyard (caps Bouddha Road!)
    buildBoundedPlaza(-108,  KTM_Y, 32,  26, 22, 'brick', 'all_gates', false);// 7. Basantapur Kathmandu Durbar Square Courtyard
    buildBoundedPlaza(70,    KTM_Y, 196, 24, 22, 'brick', 'all_gates', false);// 8. Patan Durbar Square Mangal Bazar Courtyard
    buildBoundedPlaza(-248,  KTM_Y, -18, 16, 16, 'stone', 'w', false);        // 9. Swayambhunath Foothill Staircase Entrance Plaza

    // Now build all Chowk Gantries, Quest Beacon & Full Nepal Map Bounds!
    buildChowkGantries();
    syncQuestBeacon();
    for (const r of extraRoads) {
      for (const f of r.frames) {
        if (f.pos.x < mmMinX) mmMinX = f.pos.x;
        if (f.pos.x > mmMaxX) mmMaxX = f.pos.x;
        if (f.pos.z < mmMinZ) mmMinZ = f.pos.z;
        if (f.pos.z > mmMaxZ) mmMaxZ = f.pos.z;
      }
    }
  }
  buildExtraCityRoads();

  // Check if player is on ANY branch highway or central Kathmandu boulevard!
  function queryExtraRoads(pos) {
    let bestDistSq = Infinity;
    let bestRoad = null;
    let bestFrame = null;
    let bestIdx = 0;
    for (const r of extraRoads) {
      for (let i = 0; i < r.frames.length; i += 2) {
        const f = r.frames[i];
        const dx = pos.x - f.pos.x;
        const dz = pos.z - f.pos.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestRoad = r;
          bestFrame = f;
          bestIdx = i;
        }
      }
    }
    return { dist: Math.sqrt(bestDistSq), road: bestRoad, frame: bestFrame, idx: bestIdx };
  }

  // 1. Main Kathmandu Ring Road Asphalt
  buildBand(
    () => -ROAD_HALF_W, (f) => f.pos.y + 0.05,
    () => ROAD_HALF_W, (f) => f.pos.y + 0.05,
    sharedAsphaltMat,
    0.06
  );

  // 2. Ring Road Flat Gravel/Dirt Shoulder
  buildBand(
    () => -SHOULDER_HALF_W, (f) => f.pos.y - 0.04,
    () => SHOULDER_HALF_W, (f) => f.pos.y - 0.04,
    sharedDirtMat,
    0.08
  );

  // Solid Regional Base Valley Ground with Lush Terraced Rice Paddies & Golden Mustard Fields!
  const valleyGround = new THREE.Mesh(
    new THREE.PlaneGeometry(4400, 4400),
    nepalTerraceMat
  );
  valleyGround.rotation.x = -Math.PI / 2;
  valleyGround.position.set(-200, -1.5, 40);
  scene.add(valleyGround);

  // Helper: Build Realistic Narrow Winding Himalayan River Ribbons + Optional Stone Riverbank Ghats!
  function buildRiverRibbon(pts, halfWidth, yLevel, mat, addStoneBanks = false) {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4);
    const segs = 90;
    const pos = [], idx = [];
    const bankPos = [], bankIdx = [];
    for (let i = 0; i <= segs; i++) {
      const p = curve.getPointAt(i / segs);
      const tan = curve.getTangentAt(i / segs).normalize();
      const rt = new THREE.Vector3().crossVectors(tan, upVec).normalize();
      const lp = p.clone().addScaledVector(rt, -halfWidth);
      const rp = p.clone().addScaledVector(rt, halfWidth);
      pos.push(lp.x, yLevel, lp.z, rp.x, yLevel, rp.z);
      if (addStoneBanks) {
        const lbO = p.clone().addScaledVector(rt, -(halfWidth + 2.8));
        const rbO = p.clone().addScaledVector(rt, halfWidth + 2.8);
        bankPos.push(lbO.x, yLevel + 0.28, lbO.z, lp.x, yLevel - 0.05, lp.z);
        bankPos.push(rp.x, yLevel - 0.05, rp.z, rbO.x, yLevel + 0.28, rbO.z);
      }
      if (i < segs) {
        const b = i * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        if (addStoneBanks) {
          const bb = i * 4;
          bankIdx.push(bb, bb + 1, bb + 4, bb + 1, bb + 5, bb + 4);
          bankIdx.push(bb + 2, bb + 3, bb + 6, bb + 3, bb + 7, bb + 6);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, mat));
    if (addStoneBanks) {
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.Float32BufferAttribute(bankPos, 3));
      bg.setIndex(bankIdx);
      bg.computeVertexNormals();
      scene.add(new THREE.Mesh(bg, parapetWallMat));
    }
  }

  // Smooth Anti-Moiré Flowing Reflective Water Shader (Phewa Lake + Trishuli + Sunkoshi + Visible Bagmati & Bishnumati!)
  const waterUniformsList = [];
  function makeForzaWaterMat(deepHex, shallowHex, isLake = false) {
    const u = {
      uTime: { value: 0 },
      uSunDir: { value: currentSunDir.clone() },
      uSunColor: { value: new THREE.Color(0xffb86c) },
      uSkyColor: { value: new THREE.Color(0x9c2f58) },
      uDeep: { value: new THREE.Color(deepHex) },
      uShallow: { value: new THREE.Color(shallowHex) },
      uNightGlow: { value: isLake ? 0.45 : 0.0 },
    };
    waterUniformsList.push(u);
    return new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uSkyColor;
        uniform vec3 uDeep;
        uniform vec3 uShallow;
        uniform float uNightGlow;
        varying vec3 vWorldPos;
        void main() {
          float dist = length(cameraPosition - vWorldPos);
          float detailFade = 1.0 - smoothstep(90.0, 420.0, dist);
          vec2 p = vWorldPos.xz * 0.055;
          float w1 = sin(p.x * 1.4 + p.y * 0.9 + uTime * 1.15) * cos(p.y * 1.3 - p.x * 0.6 - uTime * 0.92);
          float w2 = sin(p.x * 2.6 - p.y * 2.1 + uTime * 1.65) * 0.42;
          float ripple = (w1 + w2) * 0.055 * detailFade;
          vec3 N = normalize(vec3(ripple, 1.0, (w1 - w2) * 0.055 * detailFade));
          vec3 V = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);
          vec3 baseCol = mix(uDeep, uShallow, 0.5 + 0.38 * w1 * detailFade);
          vec3 col = mix(baseCol, uSkyColor, clamp(fresnel * 0.68, 0.0, 0.74));
          vec3 H = normalize(normalize(uSunDir) + V);
          float spec = pow(max(dot(N, H), 0.0), 64.0);
          col += uSunColor * spec * 1.45;
          // Warm Pokhara Lakeside vertical city-light reflections along the EASTERN shore (x ≈ -995)!
          if (uNightGlow > 0.02) {
            float shoreBand = smoothstep(140.0, 12.0, abs(vWorldPos.x - (-995.0)));
            float streak = pow(0.5 + 0.5 * sin(vWorldPos.z * 0.20 + w1 * 2.5), 5.0);
            float streak2 = pow(0.5 + 0.5 * sin(vWorldPos.z * 0.43 - w2 * 3.0), 7.0);
            col += vec3(1.0, 0.78, 0.42) * (streak * 0.40 + streak2 * 0.30) * shoreBand * uNightGlow;
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }

  const riverMat = makeForzaWaterMat(0x0c3547, 0x187488, false);
  // 1. Narrow Winding TRISHULI RIVER (NORTH side of Muglin Gorge + Marsyangdi Confluence!)
  buildRiverRibbon([
    new THREE.Vector3(-420, 0, -45),
    new THREE.Vector3(-535, 0, -35),
    new THREE.Vector3(-640, 0, -68),
    new THREE.Vector3(-710, 0, -102), // Muglin Confluence!
    new THREE.Vector3(-775, 0, -185), // Marsyangdi River North!
  ], 26, RIVER_LEVEL_Y, riverMat);

  // Sculpted Layered Rock Ridge North of Muglin Gorge (replaces giant rectangular shoebox!)
  for (let rc = 0; rc < 5; rc++) {
    const ridge = new THREE.Mesh(
      new THREE.DodecahedronGeometry(34 + (rc % 2) * 12, 1),
      sharedRockCliffMat
    );
    ridge.scale.set(2.2, 0.95, 1.15);
    ridge.position.set(-510 - rc * 65, 14 + (rc % 3) * 4, -128 - rc * 14);
    ridge.rotation.y = rc * 0.6;
    scene.add(ridge);
  }

  // 2. Narrow Winding SUNKOSHI RIVER along Nepalthok–Khurkot BP Highway (NE side!)
  buildRiverRibbon([
    new THREE.Vector3(620, 0, 220),
    new THREE.Vector3(730, 0, 275),
    new THREE.Vector3(835, 0, 335),
    new THREE.Vector3(935, 0, 395),
  ], 24, RIVER_LEVEL_Y + 2.2, riverMat);

  // 3. VISIBLE Sacred BAGMATI RIVER flowing right past Grand Pashupatinath Arya Ghat -> Thapathali Bridge -> Balkhu!
  buildRiverRibbon([
    new THREE.Vector3(365, 0, -185), // Gokarna / Jorpati upstream
    new THREE.Vector3(336, 0, -66),  // Pashupatinath Arya Ghat (right along the temple steps!)
    new THREE.Vector3(245, 0, 42),   // Sinamangal / Tilganga
    new THREE.Vector3(145, 0, 118),  // Shankhamul Ghat
    new THREE.Vector3(18,  0, 138),  // Thapathali Bridge (separating Kathmandu & Patan!)
    new THREE.Vector3(-155, 0, 225), // Balkhu Confluence
    new THREE.Vector3(-235, 0, 315), // Chobhar Gorge South Exit
  ], 10.5, BAGMATI_Y, riverMat, true);

  // 4. VISIBLE BISHNUMATI RIVER (Balaju -> Swayambhu East -> Teku into Bagmati!)
  buildRiverRibbon([
    new THREE.Vector3(-215, 0, -175),
    new THREE.Vector3(-178, 0, -35),
    new THREE.Vector3(-145, 0, 95),
    new THREE.Vector3(-145, 0, 215),
  ], 7.2, BAGMATI_Y, riverMat, true);

  // Iconic 3D Bagmati River Bridges (Thapathali Road Bridge + Pashupatinath Sacred Footbridge!)
  function addStoneBridge(bx, by, bz, len, wid, rotY) {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.45, len), plazaStoneMat);
    deck.position.set(bx, by + 0.35, bz);
    deck.rotation.y = rotY;
    scene.add(deck);
    [-1, 1].forEach((side) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.15, len), parapetWallMat);
      rail.position.set(
        bx + Math.cos(rotY) * side * (wid * 0.5 - 0.3),
        by + 1.0,
        bz - Math.sin(rotY) * side * (wid * 0.5 - 0.3)
      );
      rail.rotation.y = rotY;
      scene.add(rail);
    });
  }
  addStoneBridge(18, KTM_Y + 0.15, 138, 28, 14.5, 0.22);          // Thapathali Bagmati Bridge (KTM <-> Patan!)
  addStoneBridge(336, KTM_Y + 0.15, -66, 26, 5.2, Math.PI / 2);   // Pashupatinath Arya Ghat Sacred Footbridge!

  // 5. Shimmering Emerald-Turquoise PHEWA LAKE cleanly nestled INSIDE Pokhara basin (ZERO road/Pumdikot overlap!)
  const phewaMat = makeForzaWaterMat(0x0a3b52, 0x208496, true);
  const phewaLake = new THREE.Mesh(new THREE.CircleGeometry(94, 42), phewaMat);
  phewaLake.rotation.x = -Math.PI / 2;
  phewaLake.scale.set(1.0, 0.98, 1);
  phewaLake.position.set(-1088, PHEWA_LEVEL_Y, -178);
  scene.add(phewaLake);

  // =========================================================================
  // === ULTRA-REALISTIC COMPASS-ACCURATE NEPAL HIMALAYAS (2 DRAW CALLS!)  ===
  // === SNOW-CAPPED HIMALAYAS ONLY IN THE NORTH (-Z)!                     ===
  // === GREEN ROLLING MAHABHARAT HILLS IN THE SOUTH (+Z)!                 ===
  // =========================================================================
  const himalayaUniforms = {
    uSunDir:   { value: currentSunDir.clone() },
    uSunColor: { value: new THREE.Color(0xffb86c) },
    uSkyColor: { value: new THREE.Color(0x9c2f58) },
    uFogColor: { value: new THREE.Color(0x7d3a4f) },
    uAmbInt:   { value: 1.24 },
  };
  const cityLightsUniforms = {
    uTime:       { value: 0.0 },
    uOpacity:    { value: 0.36 },
    uPixelRatio: { value: renderer.getPixelRatio() },
  };
  const lampHaloUniforms = {
    uTime:       { value: 0.0 },
    uOpacity:    { value: 0.55 },
    uPixelRatio: { value: renderer.getPixelRatio() },
  };
  let cafeLampMat = null;
  let lampPoolMat = null;

  function buildRealisticHimalayas() {
    const cx = -220, cz = 40;

    const fbmHill = (a, t) =>
      Math.sin(a * 3.0 + 0.4) * 0.38 +
      Math.sin(a * 7.0 - 1.2) * 0.24 +
      Math.sin(a * 13.0 + t * 2.1) * 0.14 +
      Math.cos(a * 21.0 - t * 3.4) * 0.08;

    const ridgedAlpine = (a, t) => {
      const r1 = 1.0 - Math.abs(Math.sin(a * 4.5 + 0.7));
      const r2 = 1.0 - Math.abs(Math.sin(a * 9.5 - 0.5 + t * 1.4));
      const r3 = 1.0 - Math.abs(Math.sin(a * 18.0 + 1.8 - t * 2.3));
      const r4 = 1.0 - Math.abs(Math.cos(a * 31.0 + t * 4.1));
      return r1 * r1 * 0.52 + r2 * r2 * 0.26 + r3 * 0.14 + r4 * 0.08;
    };

    // Guarantee EVERY hill & mountain clears EVERY road (Ring Road, Prithvi/Pokhara, BP/Sindhuli) & Phewa Lake!
    function safeInnerRadius(ang, baseMinR) {
      let r = baseMinR;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let step = 0; step < 12; step++) {
        const px = cx + ca * r;
        const pz = cz + sa * r;
        let hit = Math.hypot(px - (-1165), pz - (-175)) < 340;
        if (!hit) {
          for (let j = 0; j < ROAD_SAMPLES; j += 6) {
            if (Math.hypot(px - roadFrames[j].pos.x, pz - roadFrames[j].pos.z) < 220) { hit = true; break; }
          }
        }
        if (!hit) {
          for (const er of extraRoads) {
            if (!er.isHighway) continue;
            for (let j = 0; j < er.frames.length; j += 6) {
              if (Math.hypot(px - er.frames[j].pos.x, pz - er.frames[j].pos.z) < 220) { hit = true; break; }
            }
            if (hit) break;
          }
        }
        if (!hit) break;
        r += 135;
      }
      return r;
    }

    // --- LAYER 1: 360° Lush Rolling Green Foothills (Sarangkot/Shivapuri North, Mahabharat South!) ---
    const fSegs = 128, fRows = 7;
    const fPos = [], fCol = [], fIdx = [];
    for (let i = 0; i <= fSegs; i++) {
      const ang = (i / fSegs) * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const r0 = safeInnerRadius(ang, 1280);
      for (let k = 0; k <= fRows; k++) {
        const t = k / fRows;
        const rad = r0 + t * 480;
        const bell = Math.sin(t * Math.PI);
        const hillN = 0.55 + 0.45 * fbmHill(ang, t);
        const h = Math.max(-10, -10 + bell * bell * (110 + hillN * 145));
        fPos.push(cx + ca * rad, h, cz + sa * rad);
        const g = Math.min(1, Math.max(0, (h + 5) / 185));
        fCol.push(0.09 + g * 0.12, 0.21 + g * 0.14, 0.14 + g * 0.15);
      }
    }
    for (let i = 0; i < fSegs; i++) {
      for (let k = 0; k < fRows; k++) {
        const a = i * (fRows + 1) + k;
        const b = (i + 1) * (fRows + 1) + k;
        fIdx.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
    fGeo.setAttribute('color', new THREE.Float32BufferAttribute(fCol, 3));
    fGeo.setIndex(fIdx);
    fGeo.computeVertexNormals();
    scene.add(new THREE.Mesh(fGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0.02 })));

    // --- LAYER 2: SNOW-CAPPED HIGH HIMALAYAS STRICTLY ALONG THE NORTHERN HORIZON (-Z: ang = PI..2*PI)! ---
    // NW = Annapurna & Machhapuchhre over Pokhara! N = Manaslu & Ganesh! NE = Langtang & Everest!
    // SOUTH (+Z) has ZERO snow Himalayas (only green Mahabharat hills & Terai)!
    const hSegs = 120, hRows = 9;
    const hPos = [], hIdx = [];
    for (let i = 0; i <= hSegs; i++) {
      const frac = i / hSegs; // 0 = West (PI), 0.5 = Due North (1.5*PI), 1 = East (2*PI)
      const ang = Math.PI * (0.94 + frac * 1.12);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const rStart = safeInnerRadius(ang, 1520) + 120;
      const edgeTaper = Math.sin(frac * Math.PI); // Smoothly tapers to zero at far West & East
      // Extra majestic twin-peaked Annapurna / Machhapuchhre massif North of Pokhara (frac ~ 0.18..0.44)!
      const annapurnaBoost = 1.0 + 0.45 * Math.exp(-Math.pow((frac - 0.30) / 0.18, 2));
      for (let k = 0; k <= hRows; k++) {
        const t = k / hRows;
        const rad = rStart + t * 680;
        const env = Math.pow(Math.sin(t * Math.PI), 1.35) * Math.pow(edgeTaper, 0.55);
        const ridge = ridgedAlpine(ang, t);
        const h = -18 + env * (165 + ridge * 420) * annapurnaBoost;
        hPos.push(cx + ca * rad, h, cz + sa * rad);
      }
    }
    for (let i = 0; i < hSegs; i++) {
      for (let k = 0; k < hRows; k++) {
        const a = i * (hRows + 1) + k;
        const b = (i + 1) * (hRows + 1) + k;
        hIdx.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
    const hGeo = new THREE.BufferGeometry();
    hGeo.setAttribute('position', new THREE.Float32BufferAttribute(hPos, 3));
    hGeo.setIndex(hIdx);
    hGeo.computeVertexNormals();

    const himalayaMat = new THREE.ShaderMaterial({
      uniforms: himalayaUniforms,
      vertexShader: `
        varying vec3 vNormalW;
        varying vec3 vPosW;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vPosW = wp.xyz;
          vNormalW = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uSkyColor;
        uniform vec3 uFogColor;
        uniform float uAmbInt;
        varying vec3 vNormalW;
        varying vec3 vPosW;
        void main() {
          vec3 N = normalize(vNormalW);
          vec3 L = normalize(uSunDir);
          float ndl = max(dot(N, L), 0.0);
          float ridgeVar = sin(vPosW.x * 0.016) * cos(vPosW.z * 0.016) * 35.0;
          float altSnow = smoothstep(145.0, 265.0, vPosW.y + ridgeVar);
          float slopeSnow = smoothstep(0.30, 0.72, N.y);
          float snowMask = clamp(altSnow * (0.45 + 0.55 * slopeSnow), 0.0, 1.0);
          vec3 granite = vec3(0.15, 0.18, 0.25);
          vec3 snow    = vec3(0.93, 0.96, 1.0);
          vec3 albedo  = mix(granite, snow, snowMask);
          vec3 lit = albedo * (uSkyColor * (0.44 * uAmbInt) + uSunColor * (ndl * 1.18));
          float dist = length(cameraPosition - vPosW);
          float haze = smoothstep(850.0, 2650.0, dist) * (1.0 - smoothstep(130.0, 480.0, vPosW.y) * 0.62);
          gl_FragColor = vec4(mix(lit, uFogColor, clamp(haze * 0.68, 0.0, 0.76)), 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(hGeo, himalayaMat));

    // --- LAYER 3: Realistic Ground-Hugging Himalayan Hillside Village Lights (Soft Circular GLSL Bokeh!) ---
    // Placed organically ON the actual sculpted foothill slopes (never floating in midair or giant squares!)
    const lightPts = [], lightCols = [], lightSizes = [], lightPhases = [];
    const pal = [
      [1.00, 0.66, 0.24], // Warm Nepali sodium-vapor amber
      [1.00, 0.83, 0.48], // Cozy tungsten gold
      [1.00, 0.94, 0.78], // Soft warm incandescent cream
      [0.84, 0.92, 1.00], // Occasional crisp cool village LED
    ];
    let lSeed = 4219;
    const lRand = () => {
      lSeed = (lSeed * 1664525 + 1013904223) >>> 0;
      return lSeed / 4294967296;
    };

    function addHillsideVillageCluster(baseAng, baseT, angSpread, tSpread, count) {
      for (let i = 0; i < count; i++) {
        // Organic Gaussian-like scatter around village center (zero mechanical rows!)
        const ga = (lRand() + lRand() - 1.0) * angSpread;
        const gt = (lRand() + lRand() - 1.0) * tSpread;
        const ang = baseAng + ga;
        const t = Math.max(0.07, Math.min(0.46, baseT + gt));
        const r0 = safeInnerRadius(ang, 1280);
        const rad = r0 + t * 480;
        const bell = Math.sin(t * Math.PI);
        const hillN = 0.55 + 0.45 * fbmHill(ang, t);
        const h = Math.max(4, -10 + bell * bell * (110 + hillN * 145));
        lightPts.push(cx + Math.cos(ang) * rad, h + 2.5 + lRand() * 1.4, cz + Math.sin(ang) * rad);
        const pick = lRand();
        const c = pick < 0.44 ? pal[0] : pick < 0.76 ? pal[1] : pick < 0.92 ? pal[2] : pal[3];
        lightCols.push(c[0], c[1], c[2]);
        lightSizes.push(1.05 + lRand() * 1.45);
        lightPhases.push(lRand() * Math.PI * 2);
      }
    }

    // Sarangkot, Methlang, Pame & Kahun Danda village clusters rising behind Pokhara & Phewa Lake!
    const pokharaClusters = [
      [1.04 * Math.PI, 0.14, 0.045, 0.06, 18],
      [1.09 * Math.PI, 0.22, 0.050, 0.08, 22],
      [1.14 * Math.PI, 0.18, 0.055, 0.08, 26],
      [1.18 * Math.PI, 0.30, 0.045, 0.07, 22],
      [1.22 * Math.PI, 0.16, 0.050, 0.07, 24],
      [1.27 * Math.PI, 0.26, 0.045, 0.07, 20],
      [1.33 * Math.PI, 0.19, 0.050, 0.08, 20],
      [1.39 * Math.PI, 0.24, 0.045, 0.07, 16],
    ];
    for (const [a, t, as, ts, n] of pokharaClusters) addHillsideVillageCluster(a, t, as, ts, n);

    // Kathmandu Valley rim hillside settlements (Shivapuri, Nagarkot, Phulchoki, Chandragiri)
    for (let c = 0; c < 18; c++) {
      const a = (c / 18) * Math.PI * 2 + (lRand() - 0.5) * 0.14;
      addHillsideVillageCluster(a, 0.12 + lRand() * 0.22, 0.055, 0.075, 11 + Math.floor(lRand() * 7));
    }

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.Float32BufferAttribute(lightPts, 3));
    lGeo.setAttribute('aColor', new THREE.Float32BufferAttribute(lightCols, 3));
    lGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(lightSizes, 1));
    lGeo.setAttribute('aPhase', new THREE.Float32BufferAttribute(lightPhases, 1));

    const cityLightsMat = new THREE.ShaderMaterial({
      uniforms: cityLightsUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vTwinkle;
        varying float vFade;
        void main() {
          vColor = aColor;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float dist = max(1.0, -mv.z);
          gl_PointSize = clamp((aSize * 260.0 / dist) * uPixelRatio, 1.8, 9.0);
          vTwinkle = 0.80 + 0.20 * sin(uTime * 2.0 + aPhase);
          vFade = smoothstep(55.0, 150.0, dist) * (1.0 - smoothstep(1900.0, 2550.0, dist));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec3 vColor;
        varying float vTwinkle;
        varying float vFade;
        void main() {
          vec2 p = gl_PointCoord - vec2(0.5);
          float r2 = dot(p, p) * 4.0;
          if (r2 > 1.0) discard;
          float core = exp(-r2 * 13.5);
          float halo = exp(-r2 * 3.1) * 0.42;
          float alpha = (core + halo) * uOpacity * vTwinkle * vFade;
          vec3 col = mix(vColor, vec3(1.0, 0.97, 0.90), core * 0.65);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    scene.add(new THREE.Points(lGeo, cityLightsMat));
  }
  buildRealisticHimalayas();

  // === Instanced Highway Guardrails (1 Draw Call!) on Prithvi/Muglin & BP/Sindhuli Mountain Curves ===
  function buildRoadsideGuardrails() {
    const railMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.55, roughness: 0.42 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
    const railData = [];
    const postData = [];

    for (const hr of extraRoads) {
      if (!hr.isHighway) continue;
      for (let i = 10; i < hr.frames.length - 8; i += 4) {
        const f = hr.frames[i];
        if (hr.id === 'prithvi' && f.t >= 0.56 && f.t <= 0.84) continue; // Keep Pokhara Lakeside open!
        const angleY = Math.atan2(f.tangent.x, f.tangent.z);
        const rp = f.pos.clone().addScaledVector(f.right, 9.2);
        railData.push([rp.x, rp.y + 0.52, rp.z, angleY]);
        if (i % 8 === 0) {
          const lp = f.pos.clone().addScaledVector(f.right, -9.2);
          postData.push([lp.x, lp.y + 0.44, lp.z]);
        }
      }
    }
    const dummy = new THREE.Object3D();
    if (railData.length) {
      const rMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.36, 5.4), railMat, railData.length);
      railData.forEach(([x, y, z, ry], idx) => {
        dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        rMesh.setMatrixAt(idx, dummy.matrix);
      });
      scene.add(rMesh);
    }
    if (postData.length) {
      const pMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.15, 0.88, 6), postMat, postData.length);
      postData.forEach(([x, y, z], idx) => {
        dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        pMesh.setMatrixAt(idx, dummy.matrix);
      });
      scene.add(pMesh);
    }
  }
  buildRoadsideGuardrails();

  // =========================================================================
  // === LOAD ALL 11 BLENDER .GLB ASSETS (6 VEHICLES + BUILDINGS + TREES)
  // =========================================================================
  const gltfLoader = new THREE.GLTFLoader();
  const vehicleTemplates = {};

  function prepGLB(root) {
    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return root;
  }

  let loadedAssets = 0;
  const TOTAL_ASSETS = 39;

  function loadGLB(url) {
    return new Promise((resolve, reject) => {
      gltfLoader.load(
        `${url}?v=23`,
        (gltf) => {
          loadedAssets++;
          if (loadingStatus) loadingStatus.textContent = `LOADING NEPAL WORLD ASSETS (${loadedAssets} / ${TOTAL_ASSETS})`;
          if (loadingFill) loadingFill.style.width = `${Math.round((loadedAssets / TOTAL_ASSETS) * 100)}%`;
          const root = prepGLB(gltf.scene);
          if (/(bike_|tesla_|scorpio|hiace|tata_|tipper_|sajha_bus|ktm_taxi|dio_scooter)/.test(url)) {
            enhanceVehicleMaterials(root);
          }
          resolve(root);
        },
        undefined,
        reject
      );
    });
  }

  // === 3D Monsoon Rain Particle System ===
  let isRaining = false;
  const RAIN_COUNT = 550;
  const rainPositions = new Float32Array(RAIN_COUNT * 3);
  for (let i = 0; i < RAIN_COUNT; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 65;
    rainPositions[i * 3 + 1] = Math.random() * 28;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 65;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.22, transparent: true, opacity: 0.65 });
  const rainSystem = new THREE.Points(rainGeo, rainMat);
  rainSystem.visible = false;
  scene.add(rainSystem);

  function toggleWeather() {
    isRaining = !isRaining;
    rainSystem.visible = isRaining;
    if (btnWeather) btnWeather.textContent = isRaining ? 'MONSOON' : 'CLEAR';
    if (scene.fog) scene.fog.density = isRaining ? 0.0032 : currentTimeKey === 'night' ? 0.0022 : 0.0017;
    if (state === 'playing') {
      showQuip(isRaining ? 'MONSOON RAIN — WET ROAD GRIP' : 'CLEAR HIMALAYAN SKIES', '#38bdf8');
    }
  }

  // Player Rig
  const playerRoot = new THREE.Group();
  const playerBody = new THREE.Group();
  playerRoot.add(playerBody);
  scene.add(playerRoot);

  // Grounded Ambient Occlusion Contact Shadow beneath player vehicle
  const aoCanvas = document.createElement('canvas');
  aoCanvas.width = 128; aoCanvas.height = 128;
  const aoCtx = aoCanvas.getContext('2d');
  const aoGrad = aoCtx.createRadialGradient(64, 64, 12, 64, 64, 60);
  aoGrad.addColorStop(0.0, 'rgba(0,0,0,0.72)');
  aoGrad.addColorStop(0.55, 'rgba(0,0,0,0.38)');
  aoGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
  aoCtx.fillStyle = aoGrad;
  aoCtx.fillRect(0, 0, 128, 128);
  const aoTex = new THREE.CanvasTexture(aoCanvas);
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 6.0),
    new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, opacity: 0.82 })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.04;
  playerRoot.add(contactShadow);

  const headSpot = new THREE.SpotLight(0xfff5d6, 2.4, 75, Math.PI / 4, 0.55, 1.2);
  headSpot.position.set(0, 1.5, -1.8);
  headSpot.target.position.set(0, 0.2, -32);
  playerBody.add(headSpot, headSpot.target);

  // Soft Ground-Projected Headlight Beam (hugs the asphalt cleanly — ZERO floating translucent bulb above biker's helmet!)
  const beamCv = document.createElement('canvas');
  beamCv.width = 128; beamCv.height = 128;
  const bCtx = beamCv.getContext('2d');
  const bGrad = bCtx.createRadialGradient(64, 118, 4, 64, 72, 62);
  bGrad.addColorStop(0.0, 'rgba(255, 248, 224, 0.92)');
  bGrad.addColorStop(0.38, 'rgba(255, 232, 178, 0.42)');
  bGrad.addColorStop(1.0, 'rgba(255, 220, 150, 0.0)');
  bCtx.fillStyle = bGrad;
  bCtx.fillRect(0, 0, 128, 128);
  const headConeMat = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(beamCv),
    color: 0xfff5d6,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const headCones = [];
  const headBeamGeo = new THREE.PlaneGeometry(3.8, 16.0);
  headBeamGeo.rotateX(-Math.PI / 2);
  [-0.58, 0.58].forEach((hx) => {
    const beam = new THREE.Mesh(headBeamGeo, headConeMat);
    beam.position.set(hx, 0.09, -9.2);
    playerBody.add(beam);
    headCones.push(beam);
  });

  // Shared Zero-Leak Pooled Geometries & Materials for Sparks, Smoke & Bullets (Prevents WebGL VRAM Leaks on 4GB RAM!)
  const sharedSparkGeo = new THREE.SphereGeometry(0.13, 5, 5);
  const sharedSmokeGeo = new THREE.SphereGeometry(0.38, 5, 5);
  const sharedBulletGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const sharedSparkMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.92 });
  const sharedSmokeMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.55 });
  const sharedPlayerBulletMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const sharedEnemyBulletMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

  const nitroFlames = [];
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });
  [-0.5, 0.5].forEach((fx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.3, 8), flameMat);
    cone.rotation.x = Math.PI / 2;
    cone.position.set(fx, 0.55, 2.8);
    cone.visible = false;
    playerBody.add(cone);
    nitroFlames.push(cone);
  });

  // === Realistic 3D Nepal Right-Hand-Drive Cockpit (Visible in COCKPIT 1st-person view) ===
  const cockpitGroup = new THREE.Group();
  cockpitGroup.visible = false;
  playerBody.add(cockpitGroup);

  const cockpitHoodMat = new THREE.MeshStandardMaterial({ color: 0xc20a18, metalness: 0.78, roughness: 0.2 });
  let steeringWheelMesh = null;

  function build3DCockpit() {
    const dashMat = new THREE.MeshStandardMaterial({ color: 0x11141c, roughness: 0.72, metalness: 0.2 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x262c38, roughness: 0.45, metalness: 0.65 });
    const screenMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9 });
    const gaugeMat = new THREE.MeshBasicMaterial({ color: 0xf5b700 });
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.8 });

    // Sculpted 3D Dashboard
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.34, 0.56), dashMat);
    dash.position.set(0, 1.08, -0.82);
    cockpitGroup.add(dash);

    // Metallic Dashboard Trim Strip
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.035, 0.06), trimMat);
    strip.position.set(0, 1.18, -0.54);
    cockpitGroup.add(strip);

    // Center Tesla-style Infotainment Screen (glowing)
    const centerScreen = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.03), screenMat);
    centerScreen.position.set(0, 1.24, -0.58);
    centerScreen.rotation.x = -0.15;
    cockpitGroup.add(centerScreen);

    // Driver Instrument Cluster Glow (Right-Hand Drive — authentic Nepal!)
    const cluster = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.03), gaugeMat);
    cluster.position.set(0.36, 1.22, -0.62);
    cockpitGroup.add(cluster);

    // 3D Steering Wheel (Right side — Nepal RHD, raised cleanly into 1st-person view!)
    const wheelRig = new THREE.Group();
    wheelRig.position.set(0.36, 1.24, -0.48);
    wheelRig.rotation.x = -0.26;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 10, 24), dashMat);
    const spokeH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.025), trimMat);
    const spokeV = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.16, 0.025), trimMat);
    spokeV.position.y = -0.08;
    const centerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 14), trimMat);
    centerHub.rotation.x = Math.PI / 2;
    const topMarker = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.035, 0.03), new THREE.MeshBasicMaterial({ color: 0xe11d48 }));
    topMarker.position.y = 0.17;
    wheelRig.add(rim, spokeH, spokeV, centerHub, topMarker);
    cockpitGroup.add(wheelRig);
    steeringWheelMesh = wheelRig;

    // 3D A-Pillars, Side Door Tops, & Roof Liner (seals peripheral vision at all speeds!)
    [-0.86, 0.86].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.14), pillarMat);
      pillar.position.set(px, 1.56, -0.82);
      pillar.rotation.x = 0.42;
      pillar.rotation.z = px < 0 ? -0.06 : 0.06;
      cockpitGroup.add(pillar);

      // Side door sill / window frame so peripheral edges never float
      const sideDoor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 1.4), dashMat);
      sideDoor.position.set(px * 1.03, 0.92, -0.35);
      cockpitGroup.add(sideDoor);
    });
    const header = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.95), pillarMat);
    header.position.set(0, 1.9, -0.32);
    cockpitGroup.add(header);

    // Rear-view mirror hanging from top windshield
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.03), trimMat);
    mirror.position.set(0, 1.76, -0.72);
    cockpitGroup.add(mirror);

    // 3D Sculpted Hood / Bonnet visible outside windshield!
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.16, 1.75), cockpitHoodMat);
    hood.position.set(0, 1.04, -1.85);
    hood.rotation.x = 0.04;
    cockpitGroup.add(hood);
  }
  build3DCockpit();

  const HOOD_COLORS = {
    tesla_plaid: 0xc20a18,
    cybertruck: 0xb8bfc9,
    scorpio: 0xf1f5f9,
    micro: 0xf1f5f9,
    tata: 0xc72414,
    tipper: 0xeb900a,
    sajha_bus: 0x0a7a3d,
    ktm_taxi: 0xf1f5f9,
    dio_scooter: 0x0a8ec7,
  };

  // === Garage Tuning Upgrades (Saved in localStorage) + Neon Underglow + Dynamic Brake Lights ===
  const KEY_TUNE = 'nepal_horizon_tune_v1';
  let tuning = { engine: 1, nitro: 1, grip: 1, neon: false };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY_TUNE) || 'null');
    if (saved) tuning = { ...tuning, ...saved };
  } catch (_) {}

  function saveTuning() {
    localStorage.setItem(KEY_TUNE, JSON.stringify(tuning));
    localStorage.setItem(KEY_BANK, String(totalBank));
    refreshRecords();
    refreshTuningUI();
  }

  // 3D Neon Underglow Plane + Dynamic Rear Brake Light Glow on playerBody
  const neonTexCanvas = document.createElement('canvas');
  neonTexCanvas.width = 64; neonTexCanvas.height = 64;
  const nCtx = neonTexCanvas.getContext('2d');
  const nGrad = nCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
  nGrad.addColorStop(0.0, 'rgba(217, 70, 239, 0.92)');
  nGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.55)');
  nGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0)');
  nCtx.fillStyle = nGrad; nCtx.fillRect(0, 0, 64, 64);
  const neonUnderglow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 5.8),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(neonTexCanvas), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  neonUnderglow.rotation.x = -Math.PI / 2;
  neonUnderglow.position.y = 0.06;
  neonUnderglow.visible = tuning.neon;
  playerRoot.add(neonUnderglow);

  const brakeGlowMat = new THREE.MeshBasicMaterial({ color: 0xff1122, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
  const brakeGlowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.42), brakeGlowMat);
  brakeGlowMesh.position.set(0, 0.86, 2.55);
  playerBody.add(brakeGlowMesh);

  function refreshTuningUI() {
    const eCost = 1500 * tuning.engine;
    const nCost = 1200 * tuning.nitro;
    const gCost = 1200 * tuning.grip;
    if (tuneEngineBtn) tuneEngineBtn.innerHTML = tuning.engine >= 5 ? 'ENGINE <em>MAX</em>' : `ENGINE Lv.${tuning.engine} <em>Rs.${eCost}</em>`;
    if (tuneNitroBtn) tuneNitroBtn.innerHTML = tuning.nitro >= 5 ? 'NITRO <em>MAX</em>' : `NITRO Lv.${tuning.nitro} <em>Rs.${nCost}</em>`;
    if (tuneGripBtn) tuneGripBtn.innerHTML = tuning.grip >= 5 ? 'GRIP <em>MAX</em>' : `GRIP Lv.${tuning.grip} <em>Rs.${gCost}</em>`;
    if (tuneNeonBtn) {
      tuneNeonBtn.innerHTML = `UNDERGLOW <em>${tuning.neon ? 'ON' : 'OFF'}</em>`;
      tuneNeonBtn.classList.toggle('active', tuning.neon);
    }
    neonUnderglow.visible = tuning.neon;
  }
  refreshTuningUI();

  function buyUpgrade(kind, baseCost) {
    if (tuning[kind] >= 5) { showQuip(`${kind.toUpperCase()} ALREADY MAXED!`, '#fde047'); return; }
    const cost = baseCost * tuning[kind];
    if (totalBank < cost) { showQuip(`NEED Rs. ${cost.toLocaleString()} IN BANK!`, '#f87171'); return; }
    totalBank -= cost;
    tuning[kind]++;
    saveTuning();
    window.horizonAudio.playPathaoChime(true);
    showQuip(`${kind.toUpperCase()} UPGRADED TO LV.${tuning[kind]}!`, '#4ade80');
  }
  if (tuneEngineBtn) tuneEngineBtn.addEventListener('click', () => buyUpgrade('engine', 1500));
  if (tuneNitroBtn) tuneNitroBtn.addEventListener('click', () => buyUpgrade('nitro', 1200));
  if (tuneGripBtn) tuneGripBtn.addEventListener('click', () => buyUpgrade('grip', 1200));
  if (tuneNeonBtn) {
    tuneNeonBtn.addEventListener('click', () => {
      tuning.neon = !tuning.neon;
      saveTuning();
      window.horizonAudio.playPathaoChime(false);
    });
  }

  let activeVehicleMesh = null;
  let playerWheelMeshes = [];
  let customPaintHex = null;

  function applyCustomPaintToMesh(mesh, hex) {
    if (!mesh || hex === null) return;
    const paintMats = [
      'TeslaUltraRed', 'TeslaCrimsonMetallic', 'StainlessSteel', 'BrushedSteel',
      'ScorpioObsidian', 'ScorpioPearlWhite', 'HiacePearl', 'HiaceWhite',
      'TataOrangeRed', 'TataCrimson', 'TipperYellow', 'SajhaGreen',
      'TaxiWhite', 'DioMatteCyan', 'BikeTank', 'HelmetShell',
    ];
    mesh.traverse((obj) => {
      if (obj.isMesh && obj.material && paintMats.includes(obj.material.name)) {
        obj.material = obj.material.clone();
        obj.material.color.setHex(hex);
      }
    });
  }

  // === Solid Building & Landmark Collision Registry (Zero Driving Through Buildings!) ===
  const solidObstacles = [];
  function addObstacle(x, z, r) {
    solidObstacles.push({ x, z, r });
  }
  function resolveObstacles(pos, entityRadius, isDriving) {
    for (let i = 0; i < solidObstacles.length; i++) {
      const o = solidObstacles[i];
      const dx = pos.x - o.x;
      const dz = pos.z - o.z;
      const minD = o.r + entityRadius;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const nx = dx / d;
        const nz = dz / d;
        const push = minD - d + 0.08;
        pos.x += nx * push;
        pos.z += nz * push;
        if (isDriving) {
          const headOnSpd = -((-Math.sin(heading)) * nx + (-Math.cos(heading)) * nz) * forwardVel;
          if (CAR_SPECS[selectedVehicle]?.isBike && !isBikeCrashed && bikeCrashGrace <= 0 && headOnSpd >= 19.5) {
            triggerBikeFall(nx, nz, headOnSpd, 'BUILDING IMPACT');
            return;
          }
          const hitSpd = Math.abs(forwardVel);
          if (hitSpd > 5) {
            forwardVel *= 0.55;
            shakeTimer = Math.max(shakeTimer, 0.14);
            window.horizonAudio.playCrash();
          }
        }
      }
    }
  }

  function mountPlayerVehicle(key) {
    selectedVehicle = key;
    if (activeVehicleMesh) playerBody.remove(activeVehicleMesh);
    playerWheelMeshes = [];

    const tpl = vehicleTemplates[key];
    if (!tpl) return;
    activeVehicleMesh = tpl.clone(true);
    if (customPaintHex !== null) applyCustomPaintToMesh(activeVehicleMesh, customPaintHex);
    playerBody.add(activeVehicleMesh);

    const spec = CAR_SPECS[key];
    if (spec.isBike) {
      contactShadow.scale.set(0.42, 0.45, 1);
      neonUnderglow.scale.set(0.45, 0.48, 1);
      brakeGlowMesh.position.set(0, 0.78, 1.18);
      brakeGlowMesh.scale.set(0.28, 0.65, 1);
      headCones[0].position.set(0, 0.09, -8.8);
      headCones[0].scale.set(0.85, 1, 0.9);
      headCones[0].visible = true;
      headCones[1].visible = false;
    } else if (key === 'sajha_bus') {
      contactShadow.scale.set(1.22, 1.85, 1);
      neonUnderglow.scale.set(1.22, 1.85, 1);
      brakeGlowMesh.position.set(0, 1.10, 4.45);
      brakeGlowMesh.scale.set(1.3, 1.3, 1);
      headCones[0].position.set(-0.88, 0.09, -11.4); headCones[0].scale.set(1, 1, 1); headCones[0].visible = true;
      headCones[1].position.set(0.88, 0.09, -11.4); headCones[1].scale.set(1, 1, 1); headCones[1].visible = true;
    } else if (key === 'tata' || key === 'tipper') {
      contactShadow.scale.set(1.18, 1.48, 1);
      neonUnderglow.scale.set(1.18, 1.48, 1);
      brakeGlowMesh.position.set(0, 0.90, 3.65);
      brakeGlowMesh.scale.set(1.2, 1.0, 1);
      headCones[0].position.set(-0.88, 0.09, -10.8); headCones[0].scale.set(1, 1, 1); headCones[0].visible = true;
      headCones[1].position.set(0.88, 0.09, -10.8); headCones[1].scale.set(1, 1, 1); headCones[1].visible = true;
    } else if (key === 'ktm_taxi') {
      contactShadow.scale.set(0.82, 0.80, 1);
      neonUnderglow.scale.set(0.82, 0.80, 1);
      brakeGlowMesh.position.set(0, 0.72, 1.88);
      brakeGlowMesh.scale.set(0.85, 0.85, 1);
      headCones[0].position.set(-0.56, 0.09, -9.2); headCones[0].scale.set(0.9, 1, 0.9); headCones[0].visible = true;
      headCones[1].position.set(0.56, 0.09, -9.2); headCones[1].scale.set(0.9, 1, 0.9); headCones[1].visible = true;
    } else {
      contactShadow.scale.set(0.95, 1.0, 1);
      neonUnderglow.scale.set(0.95, 1.0, 1);
      brakeGlowMesh.position.set(0, 0.86, 2.55);
      brakeGlowMesh.scale.set(1.0, 1.0, 1);
      headCones[0].position.set(-0.62, 0.09, -9.6); headCones[0].scale.set(1, 1, 1); headCones[0].visible = true;
      headCones[1].position.set(0.62, 0.09, -9.6); headCones[1].scale.set(1, 1, 1); headCones[1].visible = true;
    }
    const zBack = spec.isBike ? 1.25 : key === 'sajha_bus' ? 4.4 : key === 'tata' || key === 'tipper' ? 3.8 : 2.65;
    flameMat.color.setHex(spec.isEV ? 0x38bdf8 : 0xff6b00);
    nitroFlames.forEach((f, idx) => {
      f.position.z = zBack;
      f.position.x = spec.isBike ? 0.21 : idx === 0 ? -0.5 : 0.5;
    });
    cockpitHoodMat.color.setHex(customPaintHex !== null ? customPaintHex : (HOOD_COLORS[key] || 0x222222));

    activeVehicleMesh.traverse((obj) => {
      if (obj.isMesh && (obj.name.includes('_Tire') || obj.name.includes('_Rim') || obj.name.includes('_Hub'))) {
        playerWheelMeshes.push(obj);
      }
    });
    hudMaxSpeed.textContent = `MAX ${spec.maxSpeedKmh}`;
  }

  // === GTA On-Foot Character, Parked Vehicles, 4 Tactical Nepali NPC Classes & Bullets ===
  let playerCharTemplate = null;
  const npcTemplates = {}; // { vanguard, scout, heavy, police }
  let playerCharGroup = null;
  let playerCharLimbs = { legL: null, legR: null, armL: null, armR: null, weapon: null };
  let playerMode = 'driving'; // 'driving' | 'onfoot'
  let playerHP = 100;
  let wantedLevel = 0;
  let fireCooldown = 0;
  let walkCycle = 0;
  let joyThrottle = 0; // Mobile joystick vertical axis for on-foot walking!

  const parkedVehicles = []; // { key, mesh, pos, heading, radius, customPaint }
  const npcs = [];           // { mesh, limbs, pos, heading, hp, hostile, aggro, fireCd, walkPhase, homePos, deadTimer }
  const bullets = [];        // { mesh, pos, vel, fromPlayer, life }

  function extractLimbs(root) {
    const limbs = { legL: null, legR: null, armL: null, armR: null, weapon: null };
    root.traverse((o) => {
      if (o.name === 'LegL') limbs.legL = o;
      else if (o.name === 'LegR') limbs.legR = o;
      else if (o.name === 'ArmL') limbs.armL = o;
      else if (o.name === 'ArmR') limbs.armR = o;
      else if (o.name === 'WeaponMesh') limbs.weapon = o;
    });
    return limbs;
  }

  const crowdNPCs = []; // Lightweight Nepali Devotees, Sadhus, Shoppers & Tourists in Crowded Hubs (4GB RAM friendly!)

  function spawnCrowdedHubs() {
    const headGeo = new THREE.SphereGeometry(0.16, 6, 6);
    const bodyGeo = new THREE.CylinderGeometry(0.19, 0.22, 0.68, 7);
    const legGeo  = new THREE.CylinderGeometry(0.07, 0.06, 0.68, 5);
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68e65, roughness: 0.78 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.85 });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0x263242, roughness: 0.85 });
    const outfitHexes = [
      0xea580c, // Saffron Sadhu / Pashupatinath devotee robe!
      0xdc2626, // Crimson Nepali Kurta / Sari
      0xf59e0b, // Marigold Tihar shawl
      0x0d9488, // Teal Kathmandu streetwear
      0x2563eb, // Blue Pokhara tourist jacket
      0x7c3aed, // Maroon/plum traditional wrap
      0xe2e8f0, // Cream Daura Suruwal
    ];
    const outfitMats = outfitHexes.map((h) => new THREE.MeshStandardMaterial({ color: h, roughness: 0.82 }));

    const hubs = [
      // Dense lively Pashupatinath Courtyard, Arya Ghat & Bagmati Bank (18 pilgrims, sadhus & locals!)
      { cx: 312, y: KTM_Y, cz: -66, hw: 28, hd: 24, count: 18, sadhuBias: true },
      // Pokhara Lakeside Promenade & Barahi Ghat (8 tourists & locals!)
      { cx: -975, y: 8.2, cz: -180, hw: 10, hd: 58, count: 8, sadhuBias: false },
      // Basantapur Kathmandu Durbar Square (6 walkers)
      { cx: -108, y: KTM_Y, cz: 32, hw: 20, hd: 16, count: 6, sadhuBias: false },
      // Patan Durbar Square Mangal Bazar (6 walkers)
      { cx: 70, y: KTM_Y, cz: 196, hw: 18, hd: 16, count: 6, sadhuBias: false },
      // Bouddhanath Stupa Kora Courtyard (5 monks & devotees)
      { cx: 328, y: KTM_Y, cz: -242, hw: 22, hd: 22, count: 5, sadhuBias: true },
      // Pumdikot Lord Shiva Summit Plaza (4 pilgrims)
      { cx: -1155, y: 34.0, cz: 28, hw: 20, hd: 20, count: 4, sadhuBias: true },
    ];

    let cIdx = 0;
    for (const h of hubs) {
      for (let i = 0; i < h.count; i++) {
        cIdx++;
        const grp = new THREE.Group();
        const oMat = h.sadhuBias && (i % 3 !== 2) ? outfitMats[i % 3] : outfitMats[(cIdx + i) % outfitMats.length];
        const torso = new THREE.Mesh(bodyGeo, oMat);
        torso.position.y = 1.06;
        const head = new THREE.Mesh(headGeo, skinMat);
        head.position.y = 1.56;
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.165, 6, 4, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
        cap.position.y = 1.59;
        const legL = new THREE.Mesh(legGeo, pantMat);
        legL.position.set(-0.10, 0.36, 0);
        const legR = new THREE.Mesh(legGeo, pantMat);
        legR.position.set(0.10, 0.36, 0);
        grp.add(torso, head, cap, legL, legR);

        const ox = ((cIdx * 37 % 100) / 100 - 0.5) * (h.hw * 1.6);
        const oz = ((cIdx * 71 % 100) / 100 - 0.5) * (h.hd * 1.6);
        const px = h.cx + ox;
        const pz = h.cz + oz;
        grp.position.set(px, h.y + 0.04, pz);
        scene.add(grp);
        crowdNPCs.push({
          mesh: grp,
          legL, legR,
          x: px, y: h.y + 0.04, z: pz,
          hub: h,
          heading: (cIdx * 1.9) % (Math.PI * 2),
          speed: 1.3 + (cIdx % 4) * 0.35,
          phase: cIdx * 0.8,
        });
      }
    }
  }

  function spawnNPCs() {
    spawnCrowdedHubs();
    const classes = [
      { key: 'vanguard', hp: 140, speed: 5.0, hostile: true,  isPolice: false },
      { key: 'scout',    hp: 85,  speed: 8.2, hostile: false, isPolice: false },
      { key: 'heavy',    hp: 200, speed: 3.6, hostile: true,  isPolice: false },
      { key: 'police',   hp: 130, speed: 5.8, hostile: true,  isPolice: true  },
    ];
    const spots = [
      [35, KTM_Y, 82], [45, KTM_Y, 108], [20, KTM_Y, 95],     // Maitighar Mandala
      [-32, KTM_Y, 36], [20, KTM_Y, -45], [25, KTM_Y, -85],   // Dharahara & Durbar Marg
      [145, KTM_Y, 112], [225, KTM_Y, 152],                   // New Baneshwor & Koteshwor
      [-235, KTM_Y, 125], [-265, KTM_Y, -12],                 // Kalanki & Swayambhu
      [310, KTM_Y, -230], [58, KTM_Y, 200],                   // Bouddha & Patan Durbar
      [296, KTM_Y, -54], [320, KTM_Y, -78],                   // Pashupatinath Temple Guard & Courtyard
      [-972, 8.2, -180], [-1145, 34.0, 22],                   // Pokhara Lakeside & Pumdikot Summit Plaza
      [55, KTM_Y, -252], [-212, KTM_Y, -130],                 // Maharajgunj & Balaju
    ];
    spots.forEach(([x, y, z], idx) => {
      const cls = classes[idx % classes.length];
      const tpl = npcTemplates[cls.key] || playerCharTemplate;
      if (!tpl) return;
      const mesh = tpl.clone(true);
      mesh.position.set(x, y, z);
      scene.add(mesh);
      npcs.push({
        role: cls.key,
        maxHp: cls.hp,
        chaseSpeed: cls.speed,
        isPolice: cls.isPolice,
        mesh,
        limbs: extractLimbs(mesh),
        pos: new THREE.Vector3(x, y, z),
        homePos: new THREE.Vector3(x, y, z),
        heading: Math.random() * Math.PI * 2,
        hp: cls.hp,
        hostile: cls.hostile,
        aggro: false,
        fleeing: false,
        fireCd: 0.8 + Math.random(),
        walkPhase: Math.random() * 6,
        deadTimer: 0,
      });
    });
  }

  function updateWantedHUD() {
    if (wantedLevel > 0) {
      wantedStarsEl.textContent = '★'.repeat(Math.min(5, wantedLevel));
      wantedStarsEl.classList.remove('hidden');
    } else {
      wantedStarsEl.classList.add('hidden');
    }
    if (hpPill) {
      hpPill.textContent = `HP ${Math.max(0, Math.round(playerHP))}`;
      hpPill.style.color = playerHP < 35 ? '#fb7185' : '#86efac';
    }
  }

  function findNearbyVehicle(pos, maxDist = 7.0) {
    let best = null;
    let bestD = maxDist;
    for (let i = 0; i < parkedVehicles.length; i++) {
      const pv = parkedVehicles[i];
      const d = pos.distanceTo(pv.pos);
      if (d < bestD) {
        bestD = d;
        best = { source: 'parked', idx: i, key: pv.key, pos: pv.pos, heading: pv.heading, paint: pv.customPaint };
      }
    }
    for (let i = 0; i < aiTraffic.length; i++) {
      const ai = aiTraffic[i];
      const d = pos.distanceTo(ai.mesh.position);
      if (d < bestD) {
        bestD = d;
        best = { source: 'ai', idx: i, key: ai.key, pos: ai.mesh.position.clone(), heading: ai.mesh.rotation.y, paint: null };
      }
    }
    for (let i = 0; i < innerCityAI.length; i++) {
      const ci = innerCityAI[i];
      const d = pos.distanceTo(ci.mesh.position);
      if (d < bestD) {
        bestD = d;
        best = { source: 'city', idx: i, key: ci.key, pos: ci.mesh.position.clone(), heading: ci.mesh.rotation.y, paint: null };
      }
    }
    return best;
  }

  // Hide/show the seated motorcycle rider meshes so parked bikes are EMPTY (no ghost rider!)
  const RIDER_PREFIXES = [
    'Rider', 'Collar', 'Backpack', 'FlagPatch', 'Neck', 'Head', 'Hair',
    'RetroHelmet', 'AeroHelmet', 'HelmetChin', 'AeroVisor', 'Spoiler',
    'Goggle', 'Muffler', 'UA_', 'FA_', 'Glv_', 'Th_', 'Sh_', 'Bt_',
  ];
  function setBikeRiderVisible(mesh, visible) {
    if (!mesh) return;
    mesh.traverse((o) => {
      if (o.isMesh && RIDER_PREFIXES.some((p) => o.name.startsWith(p))) {
        o.visible = visible;
      }
    });
  }

  function toggleExitEnterVehicle() {
    if (state !== 'playing' || isFalling || isBikeCrashed) return;

    if (playerMode === 'driving') {
      // Exit current vehicle & leave it EMPTY and parked in the world!
      const tpl = vehicleTemplates[selectedVehicle];
      if (tpl) {
        const parkedMesh = tpl.clone(true);
        if (customPaintHex !== null) applyCustomPaintToMesh(parkedMesh, customPaintHex);
        if (CAR_SPECS[selectedVehicle].isBike) {
          setBikeRiderVisible(parkedMesh, false); // Empty bike when you step off!
        }
        parkedMesh.position.copy(playerPos);
        parkedMesh.rotation.set(bodyPitch * 0.7, heading, CAR_SPECS[selectedVehicle].isBike ? 0.14 : 0); // Grounded on slopes + kickstand lean!
        scene.add(parkedMesh);
        parkedVehicles.push({
          key: selectedVehicle,
          mesh: parkedMesh,
          pos: playerPos.clone(),
          heading,
          radius: CAR_SPECS[selectedVehicle].radius,
          customPaint: customPaintHex,
        });
        if (parkedVehicles.length > 8) {
          const old = parkedVehicles.shift();
          scene.remove(old.mesh);
        }
      }

      // Step out safely to the right of the vehicle (never clips into walls/cliffs!)
      const rightStep = new THREE.Vector3(Math.cos(heading), 0, -Math.sin(heading));
      playerPos.addScaledVector(rightStep, CAR_SPECS[selectedVehicle].radius + 1.1);
      resolveObstacles(playerPos, 0.55, false);
      clampToPlayableWorld(playerPos, false);
      forwardVel = 0;
      lateralVel = 0;
      playerMode = 'onfoot';

      playerRoot.visible = false;
      cockpitGroup.visible = false;
      if (playerCharGroup) {
        playerCharGroup.visible = true;
        playerCharGroup.position.copy(playerPos);
        playerCharGroup.rotation.y = heading;
      }
      window.horizonAudio.stopEngine();
      tachometer.classList.add('hidden');
      crosshairEl.classList.remove('hidden');
      if (btnExitEnter) btnExitEnter.textContent = 'ENTER';
      if (mSteerRow) mSteerRow.classList.add('hidden');
      if (onfootStick) onfootStick.classList.remove('hidden');
      document.body.classList.add('onfoot-mode');
      if (mobileSpeedEl) mobileSpeedEl.textContent = '0';
      showQuip('ON FOOT — [F] ENTER ANY CAR · DRAG TO LOOK AROUND', '#fde047');
    } else {
      // On Foot -> Enter nearest parked, highway AI, or inner-city AI vehicle!
      const near = findNearbyVehicle(playerPos, 7.5);
      if (!near) {
        showQuip('WALK CLOSER TO ANY VEHICLE TO ENTER', '#fca5a5');
        return;
      }
      if (near.source === 'parked') {
        const pv = parkedVehicles.splice(near.idx, 1)[0];
        scene.remove(pv.mesh);
      } else if (near.source === 'ai') {
        const ai = aiTraffic[near.idx];
        ai.u = (ai.u + 0.35) % 1;
        ai.knockX = 0; ai.knockZ = 0; ai.stunTimer = 0;
        ai.laneOffset = ai.baseLane; ai.overtakeSide = 0; ai.overtakeYaw = 0;
        wantedLevel = Math.min(5, wantedLevel + 1);
        wantedDecayTimer = 22;
        updateWantedHUD();
      } else if (near.source === 'city') {
        const ci = innerCityAI[near.idx];
        ci.t = (ci.t + 0.45) % 0.92 + 0.04;
        ci.curLane = ci.baseLane; ci.overtakeSide = 0; ci.overtakeYaw = 0;
        wantedLevel = Math.min(5, wantedLevel + 1);
        wantedDecayTimer = 22;
        updateWantedHUD();
      }

      customPaintHex = near.paint;
      mountPlayerVehicle(near.key);
      playerPos.copy(near.pos);
      heading = near.heading;
      forwardVel = 0;
      lateralVel = 0;
      bikeCrashGrace = 1.6;
      playerMode = 'driving';

      playerRoot.visible = true;
      if (playerCharGroup) playerCharGroup.visible = false;
      window.horizonAudio.startEngine();
      window.horizonAudio.playHorn(CAR_SPECS[near.key].audioType);
      tachometer.classList.remove('hidden');
      crosshairEl.classList.add('hidden');
      interactPromptEl.classList.add('hidden');
      if (btnExitEnter) btnExitEnter.textContent = 'EXIT';
      if (mSteerRow) mSteerRow.classList.remove('hidden');
      if (onfootStick) onfootStick.classList.add('hidden');
      document.body.classList.remove('onfoot-mode');
      joySteer = 0; joyThrottle = 0;
      showQuip(`BOARDED ${CAR_SPECS[near.key].name.toUpperCase()}`, '#4ade80');
    }
  }

  function firePlayerGun() {
    if (state !== 'playing' || playerMode !== 'onfoot' || fireCooldown > 0) return;
    fireCooldown = 0.24;
    window.horizonAudio.playGunshot();

    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir).normalize();
    const startPos = playerPos.clone().add(new THREE.Vector3(0, 1.38, 0)).addScaledVector(dir, 0.7);

    const bMesh = new THREE.Mesh(sharedBulletGeo, sharedPlayerBulletMat);
    bMesh.position.copy(startPos);
    scene.add(bMesh);
    bullets.push({ mesh: bMesh, pos: startPos, vel: dir.multiplyScalar(95), fromPlayer: true, life: 1.4 });

    // Alert nearby NPCs: rivals aggro & fight back, peaceful pedestrians flee!
    for (const npc of npcs) {
      if (npc.deadTimer > 0) continue;
      if (npc.pos.distanceTo(playerPos) < 42) {
        if (npc.hostile) npc.aggro = true;
        else npc.fleeing = true;
      }
    }
  }
  const aiTraffic = [];
  const phewaBoats = [];
  const pokharaParagliders = [];
  const manakamanaGondolas = [];

  function spawnAITraffic() {
    // Authentic everyday Nepal street traffic (Cybertruck & Plaid stay exclusive to Player Garage!)
    const keysList = [
      'ktm_taxi', 'sajha_bus', 'dio_scooter', 'scorpio', 'micro',
      'tata', 'tipper', 'duke390', 'pulsar220', 'bullet', 'fz', 'mt15',
    ];
    const trafficCount = isLowRAM ? 12 : 20;
    for (let i = 0; i < trafficCount; i++) {
      const k = keysList[i % keysList.length];
      const tpl = vehicleTemplates[k];
      if (!tpl) continue;
      const mesh = tpl.clone(true);
      const wheels = [];
      mesh.traverse((obj) => {
        if (obj.isMesh && (obj.name.includes('_Tire') || obj.name.includes('_Rim') || obj.name.includes('_Hub'))) {
          wheels.push(obj);
        }
      });
      scene.add(mesh);
      const dir = i % 2 === 0 ? 1 : -1;
      const homeLane = dir === 1 ? -3.5 : 3.5; // NEPAL LEFT-HAND DRIVING!
      aiTraffic.push({
        key: k,
        mesh,
        wheels,
        u: (i / trafficCount + 0.04) % 1,
        dir,
        baseLane: homeLane,
        laneOffset: homeLane,
        overtakeSide: 0,
        overtakeYaw: 0,
        speedU: (dir === 1 ? 0.0026 : -0.0024) * (CAR_SPECS[k].maxSpeedKmh / 140),
        radius: CAR_SPECS[k].radius,
        mass: CAR_SPECS[k].mass,
        // Realistic two-vehicle collision physics state for every AI car!
        knockX: 0,
        knockZ: 0,
        knockVx: 0,
        knockVz: 0,
        knockYaw: 0,
        knockYawVel: 0,
        knockRoll: 0,
        knockRollVel: 0,
        stunTimer: 0,
        hitCooldown: 0,
      });
    }
  }

  async function loadAllBlenderAssets() {
    try {
      const [
        newari, modern, temple, roadSeg, treeTpl, bouddhaTpl, airportTpl,
        shivaTpl, lakesideTpl, boatTpl, dharaharaTpl, mandalaTpl,
        kalankiTpl, pashupatiTpl, swayambhuTpl, patanTpl, charTpl,
        vanguardTpl, scoutTpl, heavyTpl, policeTpl,
        tata, tipper, scorpio, micro, plaid, cyber,
        fz, pulsar220, bullet, duke390, mt15,
        sajhaBus, ktmTaxi, dioScooter,
        talBarahiTpl, paragliderTpl, jholungeTpl, festArchTpl,
      ] = await Promise.all([
        loadGLB('assets/newari_house.glb'),
        loadGLB('assets/modern_ktm_building.glb'),
        loadGLB('assets/nepali_temple.glb'),
        loadGLB('assets/ktm_road_segment.glb'),
        loadGLB('assets/realistic_tree.glb'),
        loadGLB('assets/bouddha_stupa.glb'),
        loadGLB('assets/airport_terminal.glb'),
        loadGLB('assets/pumdikot_shiva.glb'),
        loadGLB('assets/pokhara_lakeside_hotel.glb'),
        loadGLB('assets/phewa_boat.glb'),
        loadGLB('assets/dharahara_tower.glb'),
        loadGLB('assets/maitighar_mandala.glb'),
        loadGLB('assets/kalanki_flyover.glb'),
        loadGLB('assets/pashupatinath_temple.glb'),
        loadGLB('assets/swayambhu_temple.glb'),
        loadGLB('assets/patan_durbar.glb'),
        loadGLB('assets/nepali_character.glb'),
        loadGLB('assets/npc_vanguard.glb'),
        loadGLB('assets/npc_scout.glb'),
        loadGLB('assets/npc_heavy.glb'),
        loadGLB('assets/npc_police.glb'),
        loadGLB('assets/tata_truck.glb'),
        loadGLB('assets/tipper_truck.glb'),
        loadGLB('assets/scorpio_suv.glb'),
        loadGLB('assets/hiace_micro.glb'),
        loadGLB('assets/tesla_plaid.glb'),
        loadGLB('assets/tesla_cybertruck.glb'),
        loadGLB('assets/bike_fz.glb'),
        loadGLB('assets/bike_pulsar220.glb'),
        loadGLB('assets/bike_bullet.glb'),
        loadGLB('assets/bike_duke390.glb'),
        loadGLB('assets/bike_mt15.glb'),
        loadGLB('assets/sajha_bus.glb'),
        loadGLB('assets/ktm_taxi.glb'),
        loadGLB('assets/dio_scooter.glb'),
        loadGLB('assets/tal_barahi.glb'),
        loadGLB('assets/paraglider.glb'),
        loadGLB('assets/jholunge_bridge.glb'),
        loadGLB('assets/nepal_festival_arch.glb'),
      ]);

      playerCharTemplate = charTpl;
      npcTemplates.vanguard = vanguardTpl;
      npcTemplates.scout = scoutTpl;
      npcTemplates.heavy = heavyTpl;
      npcTemplates.police = policeTpl;
      playerCharGroup = charTpl.clone(true);
      playerCharLimbs = extractLimbs(playerCharGroup);
      playerCharGroup.visible = false;
      scene.add(playerCharGroup);

      vehicleTemplates.tata = tata;
      vehicleTemplates.tipper = tipper;
      vehicleTemplates.scorpio = scorpio;
      vehicleTemplates.micro = micro;
      vehicleTemplates.tesla_plaid = plaid;
      vehicleTemplates.cybertruck = cyber;
      vehicleTemplates.fz = fz;
      vehicleTemplates.pulsar220 = pulsar220;
      vehicleTemplates.bullet = bullet;
      vehicleTemplates.duke390 = duke390;
      vehicleTemplates.mt15 = mt15;
      vehicleTemplates.sajha_bus = sajhaBus;
      vehicleTemplates.ktm_taxi = ktmTaxi;
      vehicleTemplates.dio_scooter = dioScooter;

      // === Place ALL Iconic Nepali Landmarks in Their TRUE Real-World Compass Positions! ===
      const prithviRoad = extraRoads.find((r) => r.id === 'prithvi');
      const bpRoad = extraRoads.find((r) => r.id === 'bp');

      // 1. Bouddhanath Stupa properly offset ~95m ENE off Chabahil Ring Road!
      const bouddha = bouddhaTpl.clone(true);
      bouddha.position.set(328, KTM_Y - 0.1, -242);
      bouddha.scale.set(1.35, 1.35, 1.35);
      scene.add(bouddha);
      addObstacle(328, -242, 14);

      // 2. Tribhuvan International Airport Terminal right beside the 3,050m N-S Runway (EAST of Tinkune)!
      const airport = airportTpl.clone(true);
      airport.position.set(318, KTM_Y - 0.1, 48);
      airport.rotation.y = Math.PI / 2;
      scene.add(airport);
      addObstacle(318, 48, 16);

      // 3. PUMDIKOT LORD SHIVA STATUE cleanly centered in its bounded 56x56m stone summit plaza!
      const shivaPos = new THREE.Vector3(-1155, 34.0, 32);
      const shiva = shivaTpl.clone(true);
      shiva.position.copy(shivaPos);
      shiva.position.y += 0.25;
      shiva.scale.set(1.55, 1.55, 1.55);
      shiva.rotation.y = 0.25; // Facing North-East over Phewa Lake & Annapurna!
      scene.add(shiva);
      addObstacle(shivaPos.x, shivaPos.z, 9.5);

      // 3b. WORLD PEACE PAGODA (Shanti Stupa) cleanly inside its bounded hilltop terrace courtyard!
      const wppGroup = new THREE.Group();
      const wppMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
      const wppGold = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.22, metalness: 0.9 });
      const wppBase = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 10.0, 2.4, 16), wppMat);
      wppBase.position.y = 1.2;
      const wppDome = new THREE.Mesh(new THREE.SphereGeometry(6.6, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), wppMat);
      wppDome.position.y = 2.4;
      const wppSpire = new THREE.Mesh(new THREE.ConeGeometry(1.3, 5.8, 12), wppGold);
      wppSpire.position.y = 11.4;
      wppGroup.add(wppBase, wppDome, wppSpire);
      wppGroup.position.set(-1102, 21.5, -52);
      scene.add(wppGroup);
      addObstacle(-1102, -52, 9.5);

      // 4b. Iconic POKHARA TAL BARAHI ISLAND TEMPLE ~60m offshore inside trimmed Phewa Lake!
      const talBarahi = talBarahiTpl.clone(true);
      talBarahi.position.set(-1036, PHEWA_LEVEL_Y - 0.12, -180);
      talBarahi.scale.set(1.25, 1.25, 1.25);
      talBarahi.rotation.y = Math.PI / 2;
      scene.add(talBarahi);

      // 4c. 6 Colorful Pokhara Paragliders soaring above Phewa Lake & Sarangkot!
      for (let pg = 0; pg < 6; pg++) {
        const glider = paragliderTpl.clone(true);
        const cx = -1120 + (pg % 3) * 65;
        const cz = -225 + Math.floor(pg / 3) * 65;
        const alt = 42 + (pg % 3) * 14;
        glider.scale.set(1.3, 1.3, 1.3);
        scene.add(glider);
        pokharaParagliders.push({
          mesh: glider, cx, cz, alt,
          rad: 30 + (pg % 3) * 14,
          speed: 0.22 + (pg % 2) * 0.08,
          phase: pg * 1.15,
        });
      }

      // 4d. Pokhara Eastern Lakeside Waterfront Promenade (Realistic Hooded Café Streetlamps + Warm Glow Halos + Light Pools!)
      const jettyMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.78 });
      cafeLampMat = new THREE.MeshBasicMaterial({ color: 0xffd584 });
      const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.45, metalness: 0.65 });
      const lampHoodGeo = new THREE.ConeGeometry(0.32, 0.20, 8);
      const lampArmGeo = new THREE.CylinderGeometry(0.04, 0.045, 0.95, 6);
      const lampPoleGeo = new THREE.CylinderGeometry(0.06, 0.10, 4.4, 8);
      const lampBulbGeo = new THREE.SphereGeometry(0.16, 8, 8);

      // Soft warm radial light-pool texture for promenade ground illumination (1 tiny 64x64 canvas, zero PointLight lag!)
      const poolCv = document.createElement('canvas');
      poolCv.width = 64; poolCv.height = 64;
      const pCtx = poolCv.getContext('2d');
      const pGrad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 32);
      pGrad.addColorStop(0.0, 'rgba(255, 198, 108, 0.92)');
      pGrad.addColorStop(0.38, 'rgba(255, 158, 64, 0.36)');
      pGrad.addColorStop(1.0, 'rgba(255, 130, 40, 0.0)');
      pCtx.fillStyle = pGrad;
      pCtx.fillRect(0, 0, 64, 64);
      lampPoolMat = new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(poolCv),
        transparent: true,
        opacity: lampHaloUniforms.uOpacity.value * 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const lampPoolGeo = new THREE.PlaneGeometry(8.5, 8.5);
      lampPoolGeo.rotateX(-Math.PI / 2);
      const lampHaloPts = [];

      if (prithviRoad) {
        for (let i = 0; i < prithviRoad.frames.length; i += 4) {
          const pf2 = prithviRoad.frames[i];
          const u = pf2.t;
          if (u >= 0.56 && u <= 0.78) {
            // West Shore (left of Northbound Lakeside road): Sleek Hooded Café Streetlamps + Soft Warm Halos & Pools!
            const lp = pf2.pos.clone().addScaledVector(pf2.right, -10.5);
            const armTip = lp.clone().addScaledVector(pf2.right, 0.85);
            const pole = new THREE.Mesh(lampPoleGeo, lampPoleMat);
            pole.position.set(lp.x, pf2.pos.y + 2.2, lp.z);

            const arm = new THREE.Mesh(lampArmGeo, lampPoleMat);
            arm.position.set((lp.x + armTip.x) * 0.5, pf2.pos.y + 4.35, (lp.z + armTip.z) * 0.5);
            arm.lookAt(armTip.x, pf2.pos.y + 4.35, armTip.z);
            arm.rotateX(Math.PI / 2);

            const hood = new THREE.Mesh(lampHoodGeo, lampPoleMat);
            hood.position.set(armTip.x, pf2.pos.y + 4.36, armTip.z);

            const bulb = new THREE.Mesh(lampBulbGeo, cafeLampMat);
            bulb.position.set(armTip.x, pf2.pos.y + 4.20, armTip.z);
            lampHaloPts.push(armTip.x, pf2.pos.y + 4.20, armTip.z);

            const pool = new THREE.Mesh(lampPoolGeo, lampPoolMat);
            pool.position.set(armTip.x, pf2.pos.y + 0.08, armTip.z);

            scene.add(pole, arm, hood, bulb, pool);
            if (i % 12 === 0) {
              const jetty = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.35, 11.5), jettyMat);
              const jp = pf2.pos.clone().addScaledVector(pf2.right, -16.5);
              jetty.position.set(jp.x, PHEWA_LEVEL_Y + 0.32, jp.z);
              jetty.rotation.y = Math.atan2(pf2.right.x, pf2.right.z);
              scene.add(jetty);
            }
            // East Shore (+right): Dense Pokhara Lakeside Hotels & Cafés!
            if (i % 8 === 0) {
              const hotel = lakesideTpl.clone(true);
              const hp = pf2.pos.clone().addScaledVector(pf2.right, 18.0);
              hotel.position.set(hp.x, pf2.pos.y - 0.1, hp.z);
              hotel.rotation.y = Math.atan2(pf2.tangent.x, pf2.tangent.z) + Math.PI;
              scene.add(hotel);
              addObstacle(hp.x, hp.z, 5.8);
            }
          } else if (i % 12 === 0 && u > 0.10) {
            // Lush Himalayan hillside trees along Prithvi / Nagdhunga / Sarangkot / Pumdikot!
            const tp = pf2.pos.clone().addScaledVector(pf2.right, (i % 24 === 0 ? -1 : 1) * 20);
            const tree = treeTpl.clone(true);
            tree.position.set(tp.x, pf2.pos.y - 0.8, tp.z);
            tree.rotation.y = (i * 1.4) % (Math.PI * 2);
            scene.add(tree);
          }
        }
      }

      // Also add warm glowing temple diyo lamps around Grand Pashupatinath Arya Ghat & Bouddha Stupa!
      [
        [324, KTM_Y + 3.2, -82], [324, KTM_Y + 3.2, -66], [324, KTM_Y + 3.2, -50],
        [292, KTM_Y + 3.2, -74], [292, KTM_Y + 3.2, -58],
        [328, KTM_Y + 4.0, -220], [328, KTM_Y + 4.0, -264], [306, KTM_Y + 4.0, -242], [350, KTM_Y + 4.0, -242],
      ].forEach(([lx, ly, lz]) => lampHaloPts.push(lx, ly, lz));

      // Single-draw-call soft warm radial bokeh halos around every Lakeside streetlamp & temple diyo!
      if (lampHaloPts.length > 0) {
        const lhGeo = new THREE.BufferGeometry();
        lhGeo.setAttribute('position', new THREE.Float32BufferAttribute(lampHaloPts, 3));
        const lampHaloMat = new THREE.ShaderMaterial({
          uniforms: lampHaloUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: `
            uniform float uPixelRatio;
            varying float vFade;
            void main() {
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              float dist = max(1.0, -mv.z);
              gl_PointSize = clamp((760.0 / dist) * uPixelRatio, 3.0, 44.0);
              vFade = 1.0 - smoothstep(140.0, 320.0, dist);
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: `
            uniform float uOpacity;
            varying float vFade;
            void main() {
              vec2 p = gl_PointCoord - vec2(0.5);
              float r2 = dot(p, p) * 4.0;
              if (r2 > 1.0) discard;
              float core = exp(-r2 * 18.0) * 0.95;
              float halo = exp(-r2 * 3.4) * 0.42;
              vec3 col = mix(vec3(1.0, 0.64, 0.24), vec3(1.0, 0.95, 0.82), core);
              gl_FragColor = vec4(col, (core + halo) * uOpacity * vFade);
            }
          `,
        });
        scene.add(new THREE.Points(lhGeo, lampHaloMat));
      }

      // 4e. Iconic MUGLIN TRISHULI JHOLUNGE PUL (Anchored cleanly across narrow Trishuli Gorge!)
      const jBridge = jholungeTpl.clone(true);
      jBridge.position.set(-690, RIVER_LEVEL_Y + 7.2, -92);
      jBridge.rotation.y = Math.PI / 2 - 0.25;
      scene.add(jBridge);

      // 4e2. ANIMATED MANAKAMANA CABLE CAR at Kurintar (Pylons + Aligned Cable + Gliding Gondolas!)
      const ccMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.4 });
      const towerMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5, metalness: 0.7 });
      const ccP1 = new THREE.Vector3(-618, 20, -32);
      const ccP2 = new THREE.Vector3(-635, 43, -118);
      const ccT1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 16, 2.2), towerMat);
      ccT1.position.set(ccP1.x, 12, ccP1.z);
      const ccT2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 22, 2.2), towerMat);
      ccT2.position.set(ccP2.x, 32, ccP2.z);
      const ccLen = ccP1.distanceTo(ccP2);
      const ccCable = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, ccLen, 6), towerMat);
      ccCable.position.copy(ccP1).lerp(ccP2, 0.5);
      ccCable.lookAt(ccP2);
      ccCable.rotateX(Math.PI / 2);
      const gond1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.0, 2.2), ccMat);
      const gond2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.0, 2.2), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.4 }));
      scene.add(ccT1, ccT2, ccCable, gond1, gond2);
      manakamanaGondolas.push({ mesh: gond1, p1: ccP1, p2: ccP2, phase: 0.0 }, { mesh: gond2, p1: ccP1, p2: ccP2, phase: Math.PI });

      // 4f. 3 Illuminated Forza-Style KATHMANDU HORIZON Festival Arches (Koteshwor, Airport, Kalanki!)
      ['koteshwor', 'airport', 'kalanki'].forEach((cid) => {
        const ch = getChowkById(cid);
        const cf = roadFrames[Math.floor(((ch.u + 0.015) % 1) * ROAD_SAMPLES)];
        const arch = festArchTpl.clone(true);
        arch.position.set(cf.pos.x, cf.pos.y - 0.1, cf.pos.z);
        arch.rotation.y = Math.atan2(cf.tangent.x, cf.tangent.z);
        scene.add(arch);
      });

      // 4g. Smart Curve-Only Mountain Chevron Signs (ONLY on true sharp highway bends — never floating in flat valleys!)
      const chevCanvas = document.createElement('canvas');
      chevCanvas.width = 128; chevCanvas.height = 128;
      const cc = chevCanvas.getContext('2d');
      cc.fillStyle = '#facc15'; cc.fillRect(0, 0, 128, 128);
      cc.fillStyle = '#0f172a';
      cc.beginPath(); cc.moveTo(24, 16); cc.lineTo(74, 16); cc.lineTo(106, 64); cc.lineTo(74, 112); cc.lineTo(24, 112); cc.lineTo(56, 64); cc.closePath(); cc.fill();
      const chevMat = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(chevCanvas), roughness: 0.5, side: THREE.DoubleSide });
      const chevGeo = new THREE.PlaneGeometry(1.15, 1.15);
      const postGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6);
      [prithviRoad, bpRoad].forEach((hr) => {
        if (!hr) return;
        for (let i = 14; i < hr.frames.length - 10; i += 6) {
          const cf = hr.frames[i];
          if (hr.id === 'prithvi' && cf.t >= 0.52 && cf.t <= 0.86) continue; // Keep Pokhara Lakeside clean!
          const prevT = hr.frames[i - 3].tangent;
          const nextT = hr.frames[i + 3].tangent;
          const turnCross = prevT.x * nextT.z - prevT.z * nextT.x;
          if (Math.abs(turnCross) < 0.055) continue; // ONLY place on real mountain curves!
          const outerSide = turnCross > 0 ? -1 : 1;
          const cp = cf.pos.clone().addScaledVector(cf.right, outerSide * 9.8);
          const post = new THREE.Mesh(postGeo, lampPoleMat);
          post.position.set(cp.x, cf.pos.y + 1.0, cp.z);
          const board = new THREE.Mesh(chevGeo, chevMat);
          board.position.set(cp.x, cf.pos.y + 1.9, cp.z);
          board.rotation.y = Math.atan2(cf.tangent.x, cf.tangent.z) + (outerSide < 0 ? Math.PI : 0);
          scene.add(post, board);
        }
      });

      // 5. Colorful Wooden Pokhara Boats (Doonga) strictly INSIDE trimmed Phewa Lake basin!
      for (let b = 0; b < 14; b++) {
        const boat = boatTpl.clone(true);
        const angB = (b / 14) * Math.PI * 2 + 0.3;
        const radB = 22 + (b % 3) * 20;
        const bx = -1088 + Math.cos(angB) * radB;
        const bz = -178 + Math.sin(angB) * radB;
        boat.position.set(bx, PHEWA_LEVEL_Y + 0.06, bz);
        boat.rotation.y = (b * 0.85) % (Math.PI * 2);
        boat.scale.set(1.25, 1.25, 1.25);
        scene.add(boat);
        phewaBoats.push({ mesh: boat, phase: b * 0.9, baseY: PHEWA_LEVEL_Y + 0.06 });
      }

      // 6. REAL CENTRAL KATHMANDU & LALITPUR LANDMARKS (Exact Compass!)
      // Maitighar Mandala (+35, KTM_Y, +95)
      const mandala = mandalaTpl.clone(true);
      mandala.position.set(35, KTM_Y + 0.02, 95);
      scene.add(mandala);
      addObstacle(35, 95, 7.5);

      // Singha Durbar Neoclassical Government Palace (immediately NE of Maitighar!)
      const sdMat = new THREE.MeshStandardMaterial({ color: 0xf1eee6, roughness: 0.55 });
      const singhaDurbar = new THREE.Mesh(new THREE.BoxGeometry(42, 14, 24), sdMat);
      singhaDurbar.position.set(92, KTM_Y + 7, 62);
      const sdRoof = new THREE.Mesh(new THREE.BoxGeometry(44, 1.4, 26), new THREE.MeshStandardMaterial({ color: 0x334155 }));
      sdRoof.position.set(92, KTM_Y + 14.5, 62);
      scene.add(singhaDurbar, sdRoof);
      addObstacle(92, 62, 18);

      // Narayanhiti Palace Museum Gate (capping the NORTH end of Durbar Marg!)
      const nPalace = new THREE.Mesh(new THREE.BoxGeometry(36, 13, 18), new THREE.MeshStandardMaterial({ color: 0xe2ddd2, roughness: 0.55 }));
      nPalace.position.set(25, KTM_Y + 6.5, -125);
      const nSpire = new THREE.Mesh(new THREE.ConeGeometry(4.5, 14, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 }));
      nSpire.position.set(25, KTM_Y + 20, -125);
      scene.add(nPalace, nSpire);
      addObstacle(25, -125, 15);

      // Dharahara Tower at Sundhara (SW of Tundikhel!)
      const dharahara = dharaharaTpl.clone(true);
      dharahara.position.set(-42, KTM_Y - 0.05, 42);
      scene.add(dharahara);
      addObstacle(-42, 42, 6.5);

      // Kathmandu Durbar Square (Basantapur / Hanuman Dhoka — UNESCO Pagoda Cluster West of Dharahara!)
      [[-102, 22], [-118, 36], [-94, 44]].forEach(([bx, bz], bi) => {
        const bTemple = bi === 0 ? temple.clone(true) : newari.clone(true);
        bTemple.position.set(bx, KTM_Y - 0.06, bz);
        bTemple.scale.set(1.15, 1.15, 1.15);
        scene.add(bTemple);
        addObstacle(bx, bz, 6.0);
      });

      // Populate Inner City Boulevards (Newari brick in historic Basantapur/Patan, Modern concrete elsewhere; Tundikhel kept OPEN!)
      const keepClear = [
        new THREE.Vector3(35, 0, 95),   // Maitighar
        new THREE.Vector3(92, 0, 62),   // Singha Durbar
        new THREE.Vector3(-10, 0, 18),  // Tundikhel Open Park!
        new THREE.Vector3(25, 0, -125), // Narayanhiti Palace
        new THREE.Vector3(-42, 0, 42),  // Dharahara
        new THREE.Vector3(-105, 0, 30), // Basantapur
        new THREE.Vector3(68, 0, 192),  // Patan Durbar
      ];
      for (const r of extraRoads) {
        if (r.isHighway) continue;
        for (let i = 10; i < r.frames.length - 10; i += 8) {
          const f = r.frames[i];
          if (keepClear.some((j) => Math.hypot(f.pos.x - j.x, f.pos.z - j.z) < 42)) continue;
          const angleY = Math.atan2(f.tangent.x, f.tangent.z);
          const isHistoric = Math.hypot(f.pos.x + 100, f.pos.z - 25) < 90 || Math.hypot(f.pos.x - 55, f.pos.z - 195) < 85;
          [-1, 1].forEach((side) => {
            const bp = f.pos.clone().addScaledVector(f.right, side * 16.5);
            if (keepClear.some((j) => Math.hypot(bp.x - j.x, bp.z - j.z) < 38)) return;
            const isTree = (i + (side > 0 ? 1 : 0)) % 3 === 0;
            const bldg = isTree ? treeTpl.clone(true) : isHistoric ? newari.clone(true) : modern.clone(true);
            bldg.position.set(bp.x, KTM_Y - 0.08, bp.z);
            bldg.rotation.y = angleY + (side === -1 ? Math.PI : 0);
            scene.add(bldg);
            addObstacle(bp.x, bp.z, isTree ? 1.8 : 5.2);
          });
        }
      }

      // Cross-road ring junction points kept wide open!
      const ringJunctions = [
        new THREE.Vector3(235, 0, 160),   // Koteshwor
        new THREE.Vector3(-245, 0, 130),  // Kalanki
        new THREE.Vector3(55, 0, -265),   // Maharajgunj
        new THREE.Vector3(35, 0, 270),    // Satdobato
        new THREE.Vector3(-275, 0, -15),  // Swayambhu
        new THREE.Vector3(220, 0, -185),  // Chabahil
        new THREE.Vector3(275, 0, -70),   // Gaushala
      ];

      // Place Modern Kathmandu Ring Road Commercial Buildings (Prayer flags ONLY near Chabahil/Bouddha & Swayambhu!)
      const chChowk = getChowkById('chabahil');
      const swChowk = getChowkById('swayambhu');
      const aChowk = getChowkById('airport');
      const gChowk = getChowkById('gaushala');
      for (let i = 0; i < ROAD_SAMPLES; i += 4) {
        const f = roadFrames[i];
        const angleY = Math.atan2(f.tangent.x, f.tangent.z);
        const nearJunction = ringJunctions.some((j) => Math.hypot(f.pos.x - j.x, f.pos.z - j.z) < 28);
        const nearPrayerZone = Math.abs(f.u - chChowk.u) < 0.04 || Math.abs(f.u - swChowk.u) < 0.04;
        if (!nearJunction && nearPrayerZone) {
          const seg = roadSeg.clone(true);
          seg.position.set(f.pos.x, f.pos.y - 0.02, f.pos.z);
          seg.rotation.y = angleY;
          scene.add(seg);
        }
        const nearAirportOrPashu = Math.abs(f.u - aChowk.u) < 0.06 || Math.abs(f.u - gChowk.u) < 0.05;
        [-1, 1].forEach((side) => {
          if (nearJunction) return;
          if (side === 1 && nearAirportOrPashu) return; // Keep EAST clear for TIA Runway & Pashupatinath!
          if (side === -1 && Math.abs(f.u - swChowk.u) < 0.05) return; // Keep INSIDE clear for Swayambhu Hill!
          const isTree = (i + (side > 0 ? 2 : 0)) % 6 === 0;
          const bldg = isTree ? treeTpl.clone(true) : modern.clone(true);
          const bp = f.pos.clone().addScaledVector(f.right, side * 18.2);
          bldg.position.set(bp.x, KTM_Y - 0.08, bp.z);
          bldg.rotation.y = angleY + (side === -1 ? Math.PI : 0);
          scene.add(bldg);
          addObstacle(bp.x, bp.z, isTree ? 1.8 : 5.2);
        });
      }

      // 7. Kalanki Underpass/Flyover + Pashupatinath (EAST on Bagmati!) + Swayambhu (WOODED HILLTOP INSIDE!) + Patan Durbar (MANGAL BAZAR!)
      const kChowk = getChowkById('kalanki');
      const kf = roadFrames[Math.floor(kChowk.u * ROAD_SAMPLES) % ROAD_SAMPLES];
      const kalankiFlyover = kalankiTpl.clone(true);
      kalankiFlyover.position.copy(kf.pos);
      kalankiFlyover.rotation.y = Math.atan2(kf.tangent.x, kf.tangent.z);
      scene.add(kalankiFlyover);

      // GRAND PASHUPATINATH TEMPLE COMPLEX (~2.25x Larger!) + ARYA GHAT STEPS ON VISIBLE BAGMATI RIVER + MRIGASTHALI SHIVALAYAS!
      const pashu = pashupatiTpl.clone(true);
      pashu.position.set(304, KTM_Y + 0.05, -66);
      pashu.scale.set(2.25, 2.25, 2.25);
      scene.add(pashu);
      addObstacle(304, -66, 15.5);

      // Arya Ghat carved terraced stone steps descending straight down to the sparkling Bagmati River!
      for (let st = 0; st < 4; st++) {
        const ghatStep = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 0.35, 52),
          plazaStoneMat
        );
        ghatStep.position.set(322.5 + st * 1.45, KTM_Y + 0.25 - st * 0.10, -66);
        scene.add(ghatStep);
      }
      // Grand West Entrance Torana Gate facing Gaushala Ring Road
      const toranaMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.45, metalness: 0.4 });
      const toranaRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 12.5), toranaMat);
      toranaRoof.position.set(282, KTM_Y + 6.4, -66);
      [-5.2, 5.2].forEach((oz) => {
        const gp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.2, 1.4), plazaBrickMat);
        gp.position.set(282, KTM_Y + 3.1, -66 + oz);
        scene.add(gp);
      });
      scene.add(toranaRoof);

      // 4 Traditional Stone Shivalaya Shrines lining the East Bank of Bagmati facing Arya Ghat!
      [-86, -74, -56, -44].forEach((sz) => {
        const shivBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.6, 4.2), plazaStoneMat);
        shivBase.position.set(352, KTM_Y + 1.8, sz);
        const shivRoof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 3.2, 4), plazaBrickMat);
        shivRoof.position.set(352, KTM_Y + 5.1, sz);
        shivRoof.rotation.y = Math.PI / 4;
        scene.add(shivBase, shivRoof);
        addObstacle(352, sz, 3.2);
      });

      // === INSTANCED LUSH HIMALAYAN GREENERY, TREES & CROPS (3 Draw Calls Total — Silky 60 FPS on 4GB RAM!) ===
      (function buildInstancedNepalGreenery() {
        const treeSpots = []; // [x, y, z, scale]
        const cropSpots = []; // [x, y, z, scale, isMustard]
        let gSeed = 8831;
        const gRand = () => { gSeed = (gSeed * 1664525 + 1013904223) >>> 0; return gSeed / 4294967296; };

        // 1. Mrigasthali Sacred Forest (dense lush greenery East of Pashupatinath & Bagmati!)
        for (let i = 0; i < 42; i++) {
          const tx = 358 + gRand() * 68;
          const tz = -125 + gRand() * 115;
          treeSpots.push([tx, KTM_Y - 0.1, tz, 0.85 + gRand() * 0.85]);
        }
        // 2. Tundikhel Park Perimeter & Swayambhunath Wooded Hilltop Trees
        for (let i = 0; i < 20; i++) {
          const ang = (i / 20) * Math.PI * 2;
          treeSpots.push([-10 + Math.cos(ang) * 28, KTM_Y - 0.05, 18 + Math.sin(ang) * 44, 0.85 + gRand() * 0.55]);
        }
        for (let i = 0; i < 24; i++) {
          const ang = (i / 24) * Math.PI * 2;
          const r = 17 + gRand() * 14;
          treeSpots.push([-224 + Math.cos(ang) * r, KTM_Y + 4 + gRand() * 12, -18 + Math.sin(ang) * r, 0.75 + gRand() * 0.65]);
        }
        // 3. Bagmati & Bishnumati Lush Green Riverbanks
        for (let i = 0; i < 28; i++) {
          const bx = 260 - i * 15 + (gRand() - 0.5) * 14;
          const bz = 20 + i * 7.5 + (gRand() - 0.5) * 16;
          treeSpots.push([bx, KTM_Y - 0.1, bz, 0.8 + gRand() * 0.7]);
        }
        // 4. Pokhara Valley Terraced Rice Fields, Golden Mustard Crops & Groves (East of Lakeside + Pame + Peace Pagoda!)
        for (let i = 0; i < 62; i++) {
          const ang = gRand() * Math.PI * 2;
          const rad = 24 + gRand() * 118;
          const px = -815 + Math.cos(ang) * rad;
          const pz = -180 + Math.sin(ang) * rad;
          if (px < -955) continue;
          treeSpots.push([px, 8.05, pz, 0.85 + gRand() * 0.95]);
        }
        for (let i = 0; i < 160; i++) {
          const ang = gRand() * Math.PI * 2;
          const rad = 16 + gRand() * 126;
          const cx = -815 + Math.cos(ang) * rad;
          const cz = -180 + Math.sin(ang) * rad;
          if (cx < -958) continue;
          cropSpots.push([cx, 8.15, cz, 1.4 + gRand() * 1.8, gRand() > 0.72]);
        }
        // 5. Lush Greenery & Crops Along BOTH Sides of Prithvi (Muglin/Nagdhunga/Pokhara) & BP (Dhulikhel/Sindhuli)!
        [prithviRoad, bpRoad].forEach((hr) => {
          if (!hr) return;
          for (let i = 10; i < hr.frames.length - 8; i += 4) {
            const f = hr.frames[i];
            const isLakeSide = hr.id === 'prithvi' && f.t >= 0.56 && f.t <= 0.84;
            [-1, 1].forEach((side) => {
              if (isLakeSide && side === -1) return; // Don't put trees inside Phewa Lake!
              if (hr.id === 'prithvi' && f.t >= 0.16 && f.t <= 0.46 && side === 1) return; // Keep Trishuli river open!
              const off = 15 + gRand() * 18;
              const tp = f.pos.clone().addScaledVector(f.right, side * off);
              if (i % 8 === 0) {
                treeSpots.push([tp.x, f.pos.y - 0.6, tp.z, 0.85 + gRand() * 0.85]);
              } else {
                cropSpots.push([tp.x, f.pos.y - 0.25, tp.z, 1.3 + gRand() * 1.5, gRand() > 0.76]);
              }
            });
          }
        });
        // 6. Outer Kathmandu Terraced Crops (Chabahil/Bouddha/Balkhu/Satdobato)
        for (let i = 0; i < 70; i++) {
          const ang = gRand() * Math.PI * 2;
          const r = 305 + gRand() * 44;
          cropSpots.push([5 + Math.cos(ang) * r, KTM_Y - 0.05, 10 + Math.sin(ang) * r, 1.5 + gRand() * 1.6, gRand() > 0.68]);
        }

        const dummy = new THREE.Object3D();
        const colObj = new THREE.Color();
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.92 });
        const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, flatShading: true });
        const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.48, 3.8, 6), trunkMat, treeSpots.length);
        const canopyInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(2.6, 1), canopyMat, treeSpots.length);
        const greenTones = [0x1e5628, 0x2a6b2f, 0x357a32, 0x1b4724, 0x457d2c];
        treeSpots.forEach(([x, y, z, sc], idx) => {
          dummy.position.set(x, y + 1.8 * sc, z);
          dummy.rotation.set(0, idx * 1.3, 0);
          dummy.scale.set(sc, sc, sc);
          dummy.updateMatrix();
          trunkInst.setMatrixAt(idx, dummy.matrix);

          dummy.position.set(x, y + 4.4 * sc, z);
          dummy.scale.set(sc * 1.05, sc * 1.25, sc * 1.05);
          dummy.updateMatrix();
          canopyInst.setMatrixAt(idx, dummy.matrix);
          colObj.setHex(greenTones[idx % greenTones.length]);
          canopyInst.setColorAt(idx, colObj);
        });
        scene.add(trunkInst, canopyInst);

        // Swaying Emerald Rice Paddy & Golden Mustard Crop Tufts (1 single InstancedMesh draw call!)
        const cropMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true });
        const cropInst = new THREE.InstancedMesh(new THREE.ConeGeometry(1.15, 1.25, 5), cropMat, cropSpots.length);
        cropSpots.forEach(([x, y, z, sc, isMustard], idx) => {
          dummy.position.set(x, y + 0.35 * sc, z);
          dummy.rotation.set(0, idx * 0.9, 0);
          dummy.scale.set(sc * 1.6, sc * 0.72, sc * 1.6);
          dummy.updateMatrix();
          cropInst.setMatrixAt(idx, dummy.matrix);
          colObj.setHex(isMustard ? (idx % 2 === 0 ? 0xeab308 : 0xca8a04) : (idx % 2 === 0 ? 0x3f8f29 : 0x65a30d));
          cropInst.setColorAt(idx, colObj);
        });
        scene.add(cropInst);
      })();

      // Swayambhunath (Monkey Temple) atop a REAL WOODED 22m HILLTOP INSIDE (EAST) of Ring Road!
      const swHill = new THREE.Mesh(
        new THREE.CylinderGeometry(16, 36, 22, 16),
        new THREE.MeshStandardMaterial({ color: 0x2b4528, roughness: 0.94, flatShading: true })
      );
      swHill.position.set(-224, KTM_Y + 10.5, -18);
      scene.add(swHill);
      const swayambhu = swayambhuTpl.clone(true);
      swayambhu.position.set(-224, KTM_Y + 21.5, -18);
      swayambhu.scale.set(1.28, 1.28, 1.28);
      scene.add(swayambhu);
      addObstacle(-224, -18, 22);

      // Patan Durbar Square (Mangal Bazar) properly INSIDE Lalitpur (NORTH of Satdobato, EAST of Pulchowk!)
      const patan = patanTpl.clone(true);
      patan.position.set(74, KTM_Y - 0.08, 196);
      patan.scale.set(1.25, 1.25, 1.25);
      scene.add(patan);
      addObstacle(74, 196, 11);

      mountPlayerVehicle(selectedVehicle);
      spawnAITraffic();
      spawnNPCs();
      spawnInnerCityTraffic();
      initPoliceChasePatrol();
      initTiharFestivalLights();
      if (loadingOverlay) {
        loadingOverlay.classList.add('fade-out');
        setTimeout(() => loadingOverlay.remove(), 450);
      }
      console.log('All 39 Blender GLB assets loaded cleanly.');
    } catch (err) {
      console.error('Error loading Blender GLB assets:', err);
    }
  }
  loadAllBlenderAssets();

  // =========================================================================
  // === OPEN-WORLD PHYSICS, RIVER FALL ANIMATION & STATE
  // =========================================================================
  let state = 'menu';
  let selectedVehicle = 'duke390';
  let spawnRegion = 'kathmandu';
  let currentTimeKey = 'sunset';
  let camIndex = 0;

  let score = 0;
  let rupees = 0;
  let odometerKm = 0;

  const playerPos = new THREE.Vector3(0, 0, 0);
  let heading = 0;
  let forwardVel = 0;
  let lateralVel = 0;
  let steerAngle = 0;
  let slipAngle = 0;
  let bodyPitch = 0;
  let bodyRoll = 0;
  let suspY = 0;
  let suspVel = 0;
  let nearestIdx = 0;

  // River Fall & Realistic Bike Crash / Rider Ejection State!
  let isFalling = false;
  let fallTimer = 0;
  let splashed = false;
  let fallWaterY = RIVER_LEVEL_Y;
  const fallVel = new THREE.Vector3();
  const fallSpin = new THREE.Vector3();
  const fallCamPos = new THREE.Vector3();

  let isBikeCrashed = false;
  let bikeCrashGrace = 0;
  let bikeCrashTimer = 0;
  let bikeCrashDuration = 2.3;
  let bikeCrashRoll = 0;
  let bikeCrashTargetRoll = 1.42;
  let bikeCrashYawVel = 0;
  let bikeCrashFatal = false;
  let bikeCrashGroundY = 0.46;
  const bikeCrashVel = new THREE.Vector3();
  const riderCrashPos = new THREE.Vector3();
  const riderCrashVel = new THREE.Vector3();
  const riderCrashRot = new THREE.Euler();
  const riderCrashSpin = new THREE.Vector3();

  function triggerBikeFall(nx, nz, impactSpeedMs, causeLabel = 'COLLISION') {
    if (isBikeCrashed || isFalling || playerMode !== 'driving' || bikeCrashGrace > 0) return;
    isBikeCrashed = true;
    bikeCrashTimer = 0;
    bikeCrashGroundY = playerPos.y;
    const dmg = Math.min(48, Math.round(12 + impactSpeedMs * 1.15));
    playerHP = Math.max(0, playerHP - dmg);
    updateWantedHUD();
    bikeCrashFatal = playerHP <= 0;
    bikeCrashDuration = bikeCrashFatal ? 2.9 : 2.25;

    // Hide seated rider on bike so the sliding bike is EMPTY (zero ghost rider!)
    if (activeVehicleMesh) setBikeRiderVisible(activeVehicleMesh, false);
    cockpitGroup.visible = false;
    if (activeVehicleMesh) activeVehicleMesh.visible = true;
    breakSkillChain();
    window.horizonAudio.playCrash();

    const fwdX = -Math.sin(heading);
    const fwdZ = -Math.cos(heading);
    const sideDir = (nx * Math.cos(heading) - nz * Math.sin(heading)) >= 0 ? 1 : -1;
    bikeCrashRoll = bodyRoll;
    bikeCrashTargetRoll = sideDir * 1.44; // Bike tips 82° onto its side!
    bikeCrashYawVel = -sideDir * (1.8 + Math.min(3.5, impactSpeedMs * 0.14));

    // Bike skids forward & slightly sideways along the asphalt
    const slideSpd = Math.min(20, Math.max(6, impactSpeedMs * 0.62));
    bikeCrashVel.set(fwdX * slideSpd * 0.65 + nx * 4.5, 0, fwdZ * slideSpd * 0.65 + nz * 4.5);

    // Eject sculpted Nepali Hero Rider into a realistic airborne tumble!
    if (playerCharGroup) {
      playerCharGroup.visible = true;
      riderCrashPos.set(playerPos.x, playerPos.y + 1.05, playerPos.z);
      const ejectSpd = Math.min(24, Math.max(8, impactSpeedMs * 0.82));
      riderCrashVel.set(
        fwdX * ejectSpd * 0.85 + nx * 3.8 + (Math.random() - 0.5) * 2.0,
        4.2 + Math.min(5.2, impactSpeedMs * 0.22),
        fwdZ * ejectSpd * 0.85 + nz * 3.8 + (Math.random() - 0.5) * 2.0
      );
      riderCrashRot.set(0.2, heading, 0);
      riderCrashSpin.set(5.5 + Math.random() * 3.5, (Math.random() - 0.5) * 4.0, sideDir * (4.5 + Math.random() * 3.0));
      playerCharGroup.position.copy(riderCrashPos);
      playerCharGroup.rotation.copy(riderCrashRot);
    }

    // Burst of impact sparks at crash site (pooled zero-leak geometry!)
    for (let sp = 0; sp < (isLowRAM ? 8 : 14); sp++) {
      const pm = new THREE.Mesh(sharedSparkGeo, sharedSparkMat);
      pm.position.set(playerPos.x, playerPos.y + 0.6, playerPos.z);
      scene.add(pm);
      particles.push({
        mesh: pm,
        vx: (Math.random() - 0.5) * 14,
        vy: 2.5 + Math.random() * 7.5,
        vz: (Math.random() - 0.5) * 14,
        grav: -16,
        life: 0.48,
      });
    }

    forwardVel = 0;
    lateralVel = 0;
    shakeTimer = 0.38;

    if (bikeCrashFatal) {
      showMarisOverlay(`मरिस् · ${causeLabel}`);
    } else {
      showQuip(`BIKE WIPEOUT! -${dmg} HP · RECOVERING...`, '#fb7185');
    }
  }

  function recoverFromBikeFall() {
    isBikeCrashed = false;
    bikeCrashGrace = 3.2;
    bikeCrashTimer = 0;
    if (playerCharGroup) {
      playerCharGroup.visible = false;
      playerCharGroup.rotation.set(0, 0, 0);
      if (playerCharLimbs.legL) playerCharLimbs.legL.rotation.set(0, 0, 0);
      if (playerCharLimbs.legR) playerCharLimbs.legR.rotation.set(0, 0, 0);
      if (playerCharLimbs.armL) playerCharLimbs.armL.rotation.set(0, 0, 0);
      if (playerCharLimbs.armR) playerCharLimbs.armR.rotation.set(0, 0, 0);
    }
    if (activeVehicleMesh) setBikeRiderVisible(activeVehicleMesh, true);
    playerBody.rotation.set(0, 0, 0);
    forwardVel = 0;
    lateralVel = 0;
    bodyRoll = 0;
    bodyPitch = 0;
    wheeliePitch = 0;
    if (bikeCrashFatal) {
      bikeCrashFatal = false;
      playerHP = 100;
      updateWantedHUD();
      hideMarisOverlay();
      const f = roadFrames[nearestIdx];
      playerPos.copy(f.pos).addScaledVector(f.right, -3.5);
      playerPos.y = f.pos.y + 0.05;
      heading = Math.atan2(-f.tangent.x, -f.tangent.z);
      showQuip('BACK ON THE BIKE — RIDE SAFE! 🏍️', '#4ade80');
    } else {
      showQuip('BIKE BACK UP — KEEP RIDING! 🏍️', '#4ade80');
    }
  }

  let nitro = 100;
  let currentGear = 1;
  let shakeTimer = 0;
  let hornCooldown = 0;
  let roadTime = 0;
  let menuOrbitAngle = 0.55;

  let skillPts = 0;
  let skillMult = 1.0;
  let skillTimer = 0;
  let skillLabel = 'SINDHULI DRIFT!';

  let particles = [];
  const keys = { left: false, right: false, gas: false, brake: false, drift: false, nitro: false };
  let joySteer = 0; // Smooth analog steering (-1.0 to +1.0) from mobile joystick!

  function showQuip(text, color = '#f5b700') {
    const el = document.createElement('div');
    el.className = 'quip-toast';
    el.textContent = text;
    el.style.color = color;
    quipLayer.appendChild(el);
    setTimeout(() => el.remove(), 1180);
  }

  function applyLightingState(zHex, mHex, hHex, fHex, sHex, sInt, aHex, aGndHex, aInt, az, el, stars, cTint) {
    currentSunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
    skyUniforms.uZenith.value.set(zHex);
    skyUniforms.uMid.value.set(mHex);
    skyUniforms.uHorizon.value.set(hHex);
    skyUniforms.uSunColor.value.set(sHex);
    skyUniforms.uCloudTint.value.set(cTint);
    skyUniforms.uSunDir.value.copy(currentSunDir);
    skyUniforms.uStarAlpha.value = stars;

    const nightGlowLevel = stars > 0.5 ? 0.95 : el < 0.22 ? 0.48 : 0.0;
    const hillLightLevel = stars > 0.5 ? 1.0 : el < 0.20 ? 0.38 : 0.0;
    for (let wi = 0; wi < waterUniformsList.length; wi++) {
      const wu = waterUniformsList[wi];
      wu.uSunDir.value.copy(currentSunDir);
      wu.uSunColor.value.set(sHex);
      wu.uSkyColor.value.set(mHex);
      if (wi === 1) wu.uNightGlow.value = nightGlowLevel; // Phewa Lake shimmering Lakeside lights!
    }
    himalayaUniforms.uSunDir.value.copy(currentSunDir);
    himalayaUniforms.uSunColor.value.set(sHex);
    himalayaUniforms.uSkyColor.value.set(mHex);
    himalayaUniforms.uFogColor.value.set(fHex);
    himalayaUniforms.uAmbInt.value = aInt;
    terrainUniforms.uSunDir.value.copy(currentSunDir);
    terrainUniforms.uSunColor.value.set(sHex);
    terrainUniforms.uSkyColor.value.set(mHex);
    terrainUniforms.uFogColor.value.set(fHex);
    terrainUniforms.uAmbInt.value = aInt;
    cityLightsUniforms.uOpacity.value = hillLightLevel;
    lampHaloUniforms.uOpacity.value = nightGlowLevel;
    if (lampPoolMat) lampPoolMat.opacity = stars > 0.5 ? 0.42 : el < 0.22 ? 0.20 : 0.0;
    if (cafeLampMat) cafeLampMat.color.setHex(nightGlowLevel > 0.1 ? 0xffd584 : 0xd8dee9);

    const fogDens = isRaining ? 0.0026 : el < 0.2 ? 0.00095 : 0.00072;
    if (!scene.fog) scene.fog = new THREE.FogExp2(fHex, fogDens);
    else { scene.fog.color.set(fHex); scene.fog.density = fogDens; }
    sunLight.color.set(sHex);
    sunLight.intensity = sInt;
    ambLight.color.set(aHex);
    ambLight.groundColor.set(aGndHex);
    ambLight.intensity = aInt;
    const isDim = el < 0.22 || stars > 0.4;
    // Ground-projected headlight beam intensity (soft glow at dusk/night, off at bright noon!)
    headSpot.intensity = stars > 0.5 ? 4.4 : isDim ? 2.4 : 0.35;
    headConeMat.opacity = stars > 0.5 ? 0.34 : isDim ? 0.18 : 0.0;
  }

  function applyTimeOfDay(key) {
    if (key === 'auto') {
      autoCycleEnabled = true;
      currentTimeKey = 'auto';
      if (btnTime) btnTime.textContent = 'TIME: AUTO CYCLE';
      document.querySelectorAll('.time-opt').forEach((b) => b.classList.toggle('active', b.dataset.time === 'auto'));
      if (state === 'playing') showQuip('DYNAMIC SUNRISE ↔ SUNSET CYCLE ON 🌅', '#fbbf24');
      return;
    }
    autoCycleEnabled = false;
    const resolved = TIME_PRESETS[key] ? key : 'sunset';
    currentTimeKey = resolved;
    const p = TIME_PRESETS[resolved];
    cyclePhase = resolved === 'sunrise' ? 0.0 : resolved === 'day' ? 0.25 : resolved === 'sunset' ? 0.5 : 0.75;
    applyLightingState(p.zenith, p.mid, p.horizon, p.fog, p.sunColor, p.sunInt, p.ambColor, p.ambGround, p.ambInt, p.sunAz, p.sunEl, p.stars, p.cloudTint);
    if (btnTime) btnTime.textContent = `TIME: ${p.label}`;
    buildSkyEnvMap(resolved);
    document.querySelectorAll('.time-opt').forEach((b) => b.classList.toggle('active', b.dataset.time === resolved));
  }

  // Smooth real-time Forza Sunrise -> Day -> Golden Sunset -> Starlit Night Cycle!
  const _cZ = new THREE.Color(), _cM = new THREE.Color(), _cH = new THREE.Color();
  const _cF = new THREE.Color(), _cS = new THREE.Color(), _cA = new THREE.Color();
  const _cG = new THREE.Color(), _cC = new THREE.Color();
  const CYCLE_KEYS = ['sunrise', 'day', 'sunset', 'night'];
  let lastEnvBucket = -1;

  function stepDynamicSkyCycle(dt) {
    if (!autoCycleEnabled) return;
    cyclePhase = (cyclePhase + dt / 150) % 1.0; // Full gorgeous 2.5-minute Himalayan day/night arc!
    const seg = cyclePhase * 4.0;
    const i0 = Math.floor(seg) % 4;
    const i1 = (i0 + 1) % 4;
    const t = seg - Math.floor(seg);
    const s = t * t * (3 - 2 * t);
    const p0 = TIME_PRESETS[CYCLE_KEYS[i0]];
    const p1 = TIME_PRESETS[CYCLE_KEYS[i1]];

    _cZ.setHex(p0.zenith).lerp(new THREE.Color(p1.zenith), s);
    _cM.setHex(p0.mid).lerp(new THREE.Color(p1.mid), s);
    _cH.setHex(p0.horizon).lerp(new THREE.Color(p1.horizon), s);
    _cF.setHex(p0.fog).lerp(new THREE.Color(p1.fog), s);
    _cS.setHex(p0.sunColor).lerp(new THREE.Color(p1.sunColor), s);
    _cA.setHex(p0.ambColor).lerp(new THREE.Color(p1.ambColor), s);
    _cG.setHex(p0.ambGround).lerp(new THREE.Color(p1.ambGround), s);
    _cC.setHex(p0.cloudTint).lerp(new THREE.Color(p1.cloudTint), s);

    const sunInt = p0.sunInt + (p1.sunInt - p0.sunInt) * s;
    const ambInt = p0.ambInt + (p1.ambInt - p0.ambInt) * s;
    const sunAz = p0.sunAz + (p1.sunAz - p0.sunAz) * s;
    const sunEl = p0.sunEl + (p1.sunEl - p0.sunEl) * s;
    const stars = p0.stars + (p1.stars - p0.stars) * s;

    applyLightingState(_cZ, _cM, _cH, _cF, _cS, sunInt, _cA, _cG, ambInt, sunAz, sunEl, stars, _cC);
    if (i0 !== lastEnvBucket) {
      lastEnvBucket = i0;
      buildSkyEnvMap(CYCLE_KEYS[i0]);
    }
  }

  function teleportToRegion(regionKey) {
    spawnRegion = regionKey;
    isFalling = false;
    if (isBikeCrashed) recoverFromBikeFall();
    if (playerMode === 'onfoot') {
      // Automatically bring your vehicle with you on Fast Travel so you're never stranded!
      playerMode = 'driving';
      playerRoot.visible = true;
      if (playerCharGroup) playerCharGroup.visible = false;
      crosshairEl.classList.add('hidden');
      interactPromptEl.classList.add('hidden');
      if (btnExitEnter) btnExitEnter.textContent = 'EXIT';
      if (mSteerRow) mSteerRow.classList.remove('hidden');
      if (onfootStick) onfootStick.classList.add('hidden');
      document.body.classList.remove('onfoot-mode');
      if (!isMobileMode) tachometer.classList.remove('hidden');
      if (state === 'playing') window.horizonAudio.startEngine();
    }
    bikeCrashGrace = 2.0;
    splashed = false;
    hideMarisOverlay();

    let f = roadFrames[0];
    if (regionKey === 'pokhara') {
      const ch = getChowkById('pokhara');
      if (ch && ch.frame) f = ch.frame; // Eastern Lakeside facing NORTH toward Annapurna, Phewa Lake on LEFT!
    } else if (regionKey === 'muglin') {
      const ch = getChowkById('muglin');
      if (ch && ch.frame) f = ch.frame; // Muglin Gorge facing West toward Pokhara, Trishuli River on RIGHT!
    } else if (regionKey === 'sindhuli') {
      const ch = getChowkById('dhulikhel');
      if (ch && ch.frame) f = ch.frame; // BP Highway heading ESE into Sunkoshi & Sindhuli Serpent Hairpins!
    } else {
      nearestIdx = 0;
      f = roadFrames[0]; // Koteshwor Chowk on Complete Kathmandu Ring Road!
    }

    // NEPAL LEFT-HAND DRIVING: Spawn cleanly in the LEFT lane (-3.5)!
    playerPos.copy(f.pos).addScaledVector(f.right, -3.5);
    playerPos.y = f.pos.y + 0.08;
    heading = Math.atan2(-f.tangent.x, -f.tangent.z);
    forwardVel = 0;
    lateralVel = 0;
    steerAngle = 0;
    slipAngle = 0;
    bodyPitch = 0;
    bodyRoll = 0;

    // Update authentic Nepali Provincial License Plate (Bagmati vs Gandaki!)
    const plateEl = document.querySelector('.nepal-plate');
    if (plateEl) {
      plateEl.textContent = regionKey === 'pokhara'
        ? 'ग १६ प २०८१ · GA 16 PA 2081 (GANDAKI)'
        : 'बा ९९ प २०८१ · BA 99 PA 2081 (BAGMATI)';
    }

    for (const ai of aiTraffic) {
      if (ai.mesh.position.distanceTo(playerPos) < 35) {
        ai.u = (ai.u + 0.035) % 1;
      }
    }

    document.querySelectorAll('.ft-btn').forEach((b) => b.classList.toggle('active', b.dataset.region === regionKey));
    document.querySelectorAll('.spawn-opt').forEach((b) => b.classList.toggle('active', b.dataset.region === regionKey));

    if (state === 'playing') {
      const names = {
        kathmandu: 'KOTESHWOR CHOWK · KATHMANDU RING ROAD (1,400m)',
        sindhuli: 'DHULIKHEL → SINDHULI BP HIGHWAY · SERPENT HAIRPINS',
        muglin: 'MUGLIN TRISHULI GORGE · PRITHVI HIGHWAY (260m)',
        pokhara: 'POKHARA LAKESIDE · PHEWA LAKE & NORTH ANNAPURNA (822m)',
      };
      showQuip(names[regionKey], '#38bdf8');
    }
  }

  function findNearestFrame(pos, hintIdx) {
    let bestIdx = hintIdx;
    let bestDistSq = Infinity;
    for (let offset = -24; offset <= 24; offset++) {
      const idx = (hintIdx + offset + ROAD_SAMPLES) % ROAD_SAMPLES;
      const fp = roadFrames[idx].pos;
      const dx = pos.x - fp.x;
      const dz = pos.z - fp.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = idx;
      }
    }
    if (bestDistSq > 900) {
      for (let i = 0; i < ROAD_SAMPLES; i++) {
        const fp = roadFrames[i].pos;
        const dx = pos.x - fp.x;
        const dz = pos.z - fp.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = i;
        }
      }
    }
    return bestIdx;
  }

  function showMarisOverlay(subText) {
    document.body.classList.add('maris-active');
    const subEl = fallBanner.querySelector('.maris-sub');
    if (subEl) subEl.textContent = subText;
    fallBanner.classList.remove('hidden');
    window.horizonAudio.playMaris();
  }

  function hideMarisOverlay() {
    document.body.classList.remove('maris-active');
    fallBanner.classList.add('hidden');
  }

  function triggerRiverFall(fwdVec, rightVec, region) {
    isFalling = true;
    fallTimer = 0;
    splashed = false;
    fallWaterY = region === 'pokhara' ? PHEWA_LEVEL_Y : RIVER_LEVEL_Y;
    cockpitGroup.visible = false;
    if (activeVehicleMesh) activeVehicleMesh.visible = true;
    breakSkillChain();
    window.horizonAudio.playCrash();

    const subText =
      region === 'sindhuli' ? 'मरिस् · SUNKOSHI MA KHASYO' :
      region === 'pokhara' ? 'मरिस् · PHEWA LAKE MA KHASYO' : 'मरिस् · TRISHULI MA KHASYO';
    showMarisOverlay(subText);

    // Launch outward & forward over the cliff edge!
    fallVel.copy(fwdVec).multiplyScalar(Math.max(10, forwardVel * 0.85));
    fallVel.addScaledVector(rightVec, lateralVel * 0.9 - 7.5);
    fallVel.y = 3.2;

    fallSpin.set((Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 1.5, 2.8 + Math.random() * 2.2);
    fallCamPos.copy(camera.position);
  }

  function spawnWaterSplash(pos, waterY = RIVER_LEVEL_Y) {
    window.horizonAudio.playSplash();
    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.45 + Math.random() * 0.85, 6, 6),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xe0f7ff : 0x7dd3fc, transparent: true, opacity: 0.85 })
      );
      m.position.set(pos.x + (Math.random() - 0.5) * 3, waterY + 0.4, pos.z + (Math.random() - 0.5) * 3);
      scene.add(m);
      particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 14,
        vy: 6 + Math.random() * 14,
        vz: (Math.random() - 0.5) * 14,
        grav: -18,
        life: 1.1 + Math.random() * 0.5,
      });
    }
  }

  function spawnWheelDust(isDirt) {
    const color = isDirt ? 0x9c7a54 : 0xe2e8f0;
    const fwd = new THREE.Vector3(-Math.sin(heading), 0, -Math.cos(heading));
    const right = new THREE.Vector3(Math.cos(heading), 0, -Math.sin(heading));
    [-0.9, 0.9].forEach((s) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(isDirt ? 0.4 : 0.28, 6, 6),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: isDirt ? 0.52 : 0.38 })
      );
      m.position.copy(playerPos).addScaledVector(fwd, -1.8).addScaledVector(right, s);
      m.position.y += 0.32;
      scene.add(m);
      particles.push({ mesh: m, vx: 0, vy: 1.4, vz: 0, grav: 0, life: 0.5 });
    });
  }

  function addSkill(pts, label) {
    skillPts += pts;
    skillMult = Math.min(10.0, +(skillMult + 0.12).toFixed(1));
    skillTimer = 3.2;
    skillLabel = label;
    skillChainEl.classList.remove('hidden');
  }

  function bankSkillChain() {
    if (skillPts <= 0) return;
    const total = Math.round(skillPts * skillMult);
    score += total;
    const earned = Math.max(10, Math.round(total * 0.15));
    rupees += earned;
    if (Math.floor(score) > bestScore) {
      bestScore = Math.floor(score);
      localStorage.setItem(KEY_BEST, String(bestScore));
    }
    totalBank += earned;
    localStorage.setItem(KEY_BANK, String(totalBank));
    refreshRecords();

    window.horizonAudio.playBankSkill();
    showQuip(`+${total.toLocaleString()} SKILL · +Rs.${earned} 🔥`, '#4ade80');
    skillPts = 0;
    skillMult = 1.0;
    skillTimer = 0;
    skillChainEl.classList.add('hidden');
  }

  function breakSkillChain() {
    skillPts = 0;
    skillMult = 1.0;
    skillTimer = 0;
    skillChainEl.classList.add('hidden');
  }

  function enterOpenWorld() {
    state = 'playing';
    mountPlayerVehicle(selectedVehicle);
    teleportToRegion(spawnRegion);
    startScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    tachometer.classList.remove('hidden');
    minimapWrap.classList.remove('hidden');
    if (asphaltMobile) asphaltMobile.classList.remove('hidden');
    window.horizonAudio.startEngine();
    window.horizonAudio.playHorn(CAR_SPECS[selectedVehicle].audioType);
    showQuip(`DRIVING ${CAR_SPECS[selectedVehicle].name.toUpperCase()} 🇳🇵`, '#f5b700');
    lockMouseCursor();
  }

  function openGarage() {
    unlockMouseCursor();
    state = 'menu';
    playerMode = 'driving';
    playerRoot.visible = true;
    if (playerCharGroup) playerCharGroup.visible = false;
    crosshairEl.classList.add('hidden');
    interactPromptEl.classList.add('hidden');
    if (btnExitEnter) btnExitEnter.textContent = 'EXIT';
    if (mSteerRow) mSteerRow.classList.remove('hidden');
    if (onfootStick) onfootStick.classList.add('hidden');
    document.body.classList.remove('onfoot-mode');
    joySteer = 0; joyThrottle = 0;
    if (isWorldMapOpen) closeWorldMap();
    if (isPhotoMode) togglePhotoMode();
    if (isBikeCrashed) recoverFromBikeFall();
    if (activePathao) cancelPathaoRide(true);
    if (hudMoreMenu) hudMoreMenu.classList.add('hidden');
    isFalling = false;
    hideMarisOverlay();
    bankSkillChain();
    window.horizonAudio.stopEngine();
    nitroVignette.classList.remove('active');
    hud.classList.add('hidden');
    tachometer.classList.add('hidden');
    minimapWrap.classList.add('hidden');
    if (asphaltMobile) asphaltMobile.classList.add('hidden');
    startScreen.classList.remove('hidden');
  }

  // === Controls ===
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') keys.left = true;
    if (k === 'arrowright' || k === 'd') keys.right = true;
    if (k === 'arrowup' || k === 'w') keys.gas = true;
    if (k === 'arrowdown' || k === 's') keys.brake = true;
    if (k === ' ') {
      if (state === 'playing') e.preventDefault();
      keys.drift = true;
    }
    if (e.key === 'Shift') keys.nitro = true;
    if (k === 'h' && state === 'playing' && hornCooldown <= 0) {
      hornCooldown = 0.8;
      window.horizonAudio.playHorn(CAR_SPECS[selectedVehicle].audioType);
      showQuip('PAAAW! SIDE DINUS! 📯', '#fde047');
    }
    if (k === 'c' && state === 'playing') {
      camIndex = (camIndex + 1) % CAM_MODES.length;
      btnCam.textContent = CAM_MODES[camIndex];
    }
    if (k === 't') {
      const order = ['sunrise', 'day', 'sunset', 'night', 'auto'];
      applyTimeOfDay(order[(order.indexOf(currentTimeKey) + 1) % order.length]);
    }
    if (k === 'r') toggleWeather();
    if (k === 'm') {
      const muted = window.horizonAudio.toggleMute();
      btnMute.textContent = muted ? 'MUTE' : 'SFX';
    }
    if (k === 'v' && state === 'playing') openGarage();
    if (k === 'g' && state === 'playing') togglePathaoRide();
    if (k === 'l' && state === 'playing') toggleTiharLights();
    if (k === 'p' && state === 'playing') togglePhotoMode();
    if (e.key === 'Tab' && state === 'playing') {
      e.preventDefault();
      toggleWorldMap();
    }
    if (e.key === 'Escape') {
      if (isWorldMapOpen) closeWorldMap();
      if (isPhotoMode) togglePhotoMode();
    }
    if (k === 'f' && state === 'playing') toggleExitEnterVehicle();
    if (k === 'e' && state === 'playing' && playerMode === 'onfoot') firePlayerGun();
    if (k === '1' && state === 'playing') teleportToRegion('kathmandu');
    if (k === '2' && state === 'playing') teleportToRegion('sindhuli');
    if (k === '3' && state === 'playing') teleportToRegion('muglin');
    if (k === '4' && state === 'playing') teleportToRegion('pokhara');
  });

  // === GTA 360° Pointer-Lock Mouse Look (Hides Cursor In-Game!) + Touch-Drag Camera ===
  let onFootPitch = 0.08;
  let driveOrbitYaw = 0;
  let driveOrbitPitch = 0.14;
  let driveOrbitIdle = 0;
  let isPhotoMode = false;
  let isMouseLocked = false;
  let lookPointerId = null;
  let lookLastX = 0;
  let lookLastY = 0;
  let lookDragDist = 0;

  function lockMouseCursor() {
    if (isMobileMode || isTouchHW || state !== 'playing' || isWorldMapOpen) return;
    if (document.pointerLockElement === renderer.domElement) return;
    try {
      const res = renderer.domElement.requestPointerLock && renderer.domElement.requestPointerLock();
      if (res && typeof res.catch === 'function') res.catch(() => {});
    } catch (_) {}
  }

  function unlockMouseCursor() {
    try {
      if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    } catch (_) {}
  }

  document.addEventListener('pointerlockchange', () => {
    isMouseLocked = document.pointerLockElement === renderer.domElement;
    document.body.classList.toggle('mouse-locked', isMouseLocked);
    if (isMouseLocked) {
      lookPointerId = null;
      if (hudMoreMenu) hudMoreMenu.classList.add('hidden');
      showQuip('MOUSE CAMERA LOCKED (CURSOR HIDDEN) · [ESC] FOR CURSOR', '#38bdf8');
    } else if (state === 'playing' && !isWorldMapOpen) {
      showQuip('CURSOR SHOWN · CLICK ROAD TO HIDE CURSOR & LOOK', '#cbd5e1');
    }
  });

  document.addEventListener('mousemove', (e) => {
    if (!isMouseLocked || state !== 'playing' || isWorldMapOpen) return;
    const dx = e.movementX || 0;
    const dy = e.movementY || 0;
    if (Math.abs(dx) > 220 || Math.abs(dy) > 220) return;
    if (isPhotoMode || playerMode === 'driving') {
      driveOrbitYaw -= dx * 0.0038;
      driveOrbitPitch = Math.max(-0.22, Math.min(0.72, driveOrbitPitch + dy * 0.0030));
      driveOrbitIdle = 2.6;
    } else if (playerMode === 'onfoot') {
      heading -= dx * 0.0035;
      onFootPitch = Math.max(-0.55, Math.min(0.65, onFootPitch + dy * 0.0030));
    }
  });

  renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (state !== 'playing' || isWorldMapOpen) return;
    if (e.pointerType === 'mouse' && !isMobileMode) {
      if (isMouseLocked) {
        if (e.button === 0 && !isPhotoMode && playerMode === 'onfoot') {
          firePlayerGun();
        } else if (e.button === 2 && playerMode === 'driving') {
          driveOrbitYaw = 0;
          driveOrbitPitch = 0.14;
          driveOrbitIdle = 0;
        }
        return;
      }
      lockMouseCursor();
    }
    lookPointerId = e.pointerId;
    lookLastX = e.clientX;
    lookLastY = e.clientY;
    lookDragDist = 0;
    try { renderer.domElement.setPointerCapture(e.pointerId); } catch (_) {}
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (isMouseLocked) return;
    if (lookPointerId === null || e.pointerId !== lookPointerId) return;
    if (state !== 'playing' || isWorldMapOpen) return;
    const dx = e.clientX - lookLastX;
    const dy = e.clientY - lookLastY;
    lookLastX = e.clientX;
    lookLastY = e.clientY;
    lookDragDist += Math.hypot(dx, dy);
    if (isPhotoMode || playerMode === 'driving') {
      driveOrbitYaw -= dx * 0.0065;
      driveOrbitPitch = Math.max(-0.18, Math.min(0.68, driveOrbitPitch + dy * 0.0045));
      driveOrbitIdle = 2.4;
    } else if (playerMode === 'onfoot') {
      heading -= dx * 0.0065;
      onFootPitch = Math.max(-0.42, Math.min(0.55, onFootPitch + dy * 0.0045));
    }
  });

  function endLookDrag(e) {
    if (lookPointerId === null || e.pointerId !== lookPointerId) return;
    const wasTap = lookDragDist < 10;
    lookPointerId = null;
    try { renderer.domElement.releasePointerCapture(e.pointerId); } catch (_) {}
    if (wasTap && !isMouseLocked && e.button === 0 && !isMobileMode && !isPhotoMode && state === 'playing' && playerMode === 'onfoot') {
      firePlayerGun();
    }
  }
  renderer.domElement.addEventListener('pointerup', endLookDrag);
  renderer.domElement.addEventListener('pointercancel', endLookDrag);
  if (btnExitEnter) btnExitEnter.addEventListener('click', toggleExitEnterVehicle);
  if (btnFire) btnFire.addEventListener('pointerdown', (e) => { e.preventDefault(); firePlayerGun(); });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') keys.left = false;
    if (k === 'arrowright' || k === 'd') keys.right = false;
    if (k === 'arrowup' || k === 'w') keys.gas = false;
    if (k === 'arrowdown' || k === 's') keys.brake = false;
    if (k === ' ') keys.drift = false;
    if (e.key === 'Shift') keys.nitro = false;
  });

  function bindHold(id, prop) {
    const el = document.getElementById(id);
    if (!el) return;
    const setDown = (e) => {
      e.preventDefault();
      keys[prop] = true;
      el.classList.add('pressed');
    };
    const setUp = () => {
      keys[prop] = false;
      el.classList.remove('pressed');
    };
    el.addEventListener('pointerdown', setDown);
    el.addEventListener('pointerup', setUp);
    el.addEventListener('pointerleave', setUp);
    el.addEventListener('pointercancel', setUp);
  }
  bindHold('m-left', 'left');
  bindHold('m-right', 'right');
  bindHold('m-gas', 'gas');
  bindHold('m-rev', 'brake');
  bindHold('m-drift', 'drift');
  bindHold('m-nitro', 'nitro');
  bindHold('m-sprint', 'nitro');

  // Collapsible "⋮ MORE" HUD Menu (keeps Desktop & Mobile ultra-clean while keeping every feature 1 tap away!)
  if (btnMore && hudMoreMenu) {
    btnMore.addEventListener('click', (e) => {
      e.stopPropagation();
      hudMoreMenu.classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!hudMoreMenu.classList.contains('hidden') && !hudMoreMenu.contains(e.target) && e.target !== btnMore) {
        hudMoreMenu.classList.add('hidden');
      }
    });
  }

  // Mobile Touch Mode Toggle (uses TRUE mobile detection so Windows touchscreen laptops stay on clean Desktop HUD!)
  const isTouchDevice = isTouchHW;
  let isMobileMode = isTouchDevice;

  function syncMobileModeUI() {
    document.body.classList.toggle('mobile-mode', isMobileMode);
    if (btnTouchToggle) {
      btnTouchToggle.classList.toggle('active', isMobileMode);
      btnTouchToggle.textContent = isMobileMode ? 'MOBILE ON' : 'MOBILE';
    }
  }
  syncMobileModeUI();

  if (btnTouchToggle) {
    btnTouchToggle.addEventListener('click', () => {
      isMobileMode = !isMobileMode;
      syncMobileModeUI();
      if (state === 'playing') {
        showQuip(isMobileMode ? 'MOBILE CONTROLS ON' : 'DESKTOP HUD MODE', '#38bdf8');
      }
    });
  }

  // === Smart On-Foot Mobile 360° Walking Thumbstick ===
  let joyPointerId = null;
  let joyCenterX = 0;
  let joyCenterY = 0;
  const JOY_MAX_R = 38;

  function updateOnFootStick(clientX, clientY) {
    const dx = clientX - joyCenterX;
    const dy = clientY - joyCenterY;
    const clamped = Math.min(JOY_MAX_R, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);
    const kx = Math.cos(ang) * clamped;
    const ky = Math.sin(ang) * clamped;
    if (onfootKnob) onfootKnob.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;
    const rawX = kx / JOY_MAX_R;
    const rawY = -ky / JOY_MAX_R;
    joySteer = Math.abs(rawX) < 0.08 ? 0 : Math.max(-1, Math.min(1, rawX));
    joyThrottle = Math.abs(rawY) < 0.08 ? 0 : Math.max(-1, Math.min(1, rawY));
  }

  function resetOnFootStick() {
    joyPointerId = null;
    joySteer = 0;
    joyThrottle = 0;
    if (onfootKnob) onfootKnob.style.transform = 'translate(0px, 0px)';
  }

  if (onfootStick) {
    onfootStick.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      joyPointerId = e.pointerId;
      try { onfootStick.setPointerCapture(e.pointerId); } catch (_) {}
      const rect = onfootStick.getBoundingClientRect();
      joyCenterX = rect.left + rect.width / 2;
      joyCenterY = rect.top + rect.height / 2;
      updateOnFootStick(e.clientX, e.clientY);
    });
    onfootStick.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyPointerId) return;
      e.preventDefault();
      updateOnFootStick(e.clientX, e.clientY);
    });
    onfootStick.addEventListener('pointerup', (e) => { if (e.pointerId === joyPointerId) resetOnFootStick(); });
    onfootStick.addEventListener('pointercancel', (e) => { if (e.pointerId === joyPointerId) resetOnFootStick(); });
  }

  // === PATHAO / INDRIVE RIDE-HAILING SYSTEM, TIHAR LIGHTS, POLICE CHASE & PHOTO MODE ===
  let activePathao = null; // { dest, timer, fare }
  function startPathaoRide() {
    const curCh = getNearestChowk(playerPos);
    const candidates = CHOWKS.filter((c) => c.id !== curCh.id && c.worldPos);
    const dest = candidates[Math.floor(Math.random() * candidates.length)];
    const distM = playerPos.distanceTo(dest.worldPos);
    const fare = Math.max(1500, Math.round((distM / 100) * 320 / 100) * 100);
    const timeLimit = Math.max(40, Math.round(distM / 14) + 25);
    activePathao = { dest, timer: timeLimit, fare };
    setGpsWaypoint(dest.worldPos.x, dest.worldPos.z, `PATHAO: ${dest.en}`, dest.np);
    if (pathaoPill) pathaoPill.classList.remove('hidden');
    if (pathaoRouteEl) pathaoRouteEl.textContent = `DROP: ${dest.en}`;
    if (btnPathao) btnPathao.classList.add('active');
    window.horizonAudio.playPathaoChime(false);
    showQuip(`PATHAO RIDE ACCEPTED → ${dest.en} (+Rs. ${fare.toLocaleString()})`, '#4ade80');
  }
  function cancelPathaoRide(silent = false) {
    activePathao = null;
    if (pathaoPill) pathaoPill.classList.add('hidden');
    if (btnPathao) btnPathao.classList.remove('active');
    if (!silent) showQuip('PATHAO RIDE CANCELLED', '#fca5a5');
  }
  function togglePathaoRide() {
    if (activePathao) cancelPathaoRide();
    else startPathaoRide();
  }
  if (btnPathao) btnPathao.addEventListener('click', togglePathaoRide);
  if (pathaoCancelBtn) pathaoCancelBtn.addEventListener('click', () => cancelPathaoRide());

  // Tihar Festival Marigold Fairy Lights + Floating Sky Lanterns
  let isTiharMode = false;
  const tiharGroup = new THREE.Group();
  const tiharLanterns = [];
  tiharGroup.visible = false;
  scene.add(tiharGroup);

  function initTiharFestivalLights() {
    const colors = [0xffa500, 0xfacc15, 0xf43f5e, 0xfb923c];
    const bulbGeo = new THREE.SphereGeometry(0.45, 6, 6);
    for (let i = 0; i < 65; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
      const lantern = new THREE.Mesh(bulbGeo, mat);
      const ang = (i / 65) * Math.PI * 2;
      const rad = 40 + (i * 23) % 270;
      const baseY = 8 + (i * 7) % 38;
      lantern.position.set(Math.cos(ang) * rad, baseY, 20 + Math.sin(ang) * rad);
      tiharGroup.add(lantern);
      tiharLanterns.push({ mesh: lantern, baseY, phase: i * 0.7, speed: 0.9 + (i % 4) * 0.35 });
    }
  }
  function toggleTiharLights() {
    isTiharMode = !isTiharMode;
    tiharGroup.visible = isTiharMode;
    if (btnTihar) btnTihar.classList.toggle('active', isTiharMode);
    if (isTiharMode && currentTimeKey !== 'night') applyTimeOfDay('night');
    showQuip(isTiharMode ? 'HAPPY TIHAR! FESTIVAL LIGHTS & LANTERNS ON 🪔' : 'TIHAR LIGHTS OFF', '#fbbf24');
  }
  if (btnTihar) btnTihar.addEventListener('click', toggleTiharLights);

  // Cinematic Photo Mode
  function togglePhotoMode() {
    if (state !== 'playing') return;
    isPhotoMode = !isPhotoMode;
    hud.classList.toggle('hidden', isPhotoMode);
    minimapWrap.classList.toggle('hidden', isPhotoMode);
    if (asphaltMobile) asphaltMobile.classList.toggle('hidden', isPhotoMode);
    if (!isMobileMode) tachometer.classList.toggle('hidden', isPhotoMode || playerMode === 'onfoot');
    if (photoModeBar) photoModeBar.classList.toggle('hidden', !isPhotoMode);
    if (isPhotoMode) {
      driveOrbitYaw = 0.65;
      driveOrbitPitch = 0.16;
    }
  }
  if (btnPhoto) btnPhoto.addEventListener('click', togglePhotoMode);
  if (btnPhotoExit) btnPhotoExit.addEventListener('click', togglePhotoMode);
  if (btnRadio) {
    btnRadio.addEventListener('click', () => {
      const on = window.horizonAudio.toggleRadio();
      btnRadio.classList.toggle('active', on);
      btnRadio.textContent = on ? 'RADIO ON' : 'RADIO';
      showQuip(on ? 'NEPALI HIGHWAY LO-FI RADIO ON 🎵' : 'RADIO OFF', '#38bdf8');
    });
  }

  // Inner-City Boulevard AI Traffic + Active Police Patrol Chase Vehicle
  const innerCityAI = [];
  function collectWheels(mesh) {
    const w = [];
    mesh.traverse((o) => {
      if (o.isMesh && (o.name.includes('_Tire') || o.name.includes('_Rim') || o.name.includes('_Hub'))) w.push(o);
    });
    return w;
  }
  function spawnInnerCityTraffic() {
    const cityKeys = ['ktm_taxi', 'dio_scooter', 'micro', 'scorpio', 'tata', 'sajha_bus', 'tipper', 'pulsar220'];
    extraRoads.forEach((road, rIdx) => {
      const count = road.isHighway ? (isLowRAM ? 3 : 5) : 1;
      for (let c = 0; c < count; c++) {
        const k = cityKeys[(rIdx * 3 + c) % cityKeys.length];
        const tpl = vehicleTemplates[k];
        if (!tpl || !road.frames.length) continue;
        const mesh = tpl.clone(true);
        scene.add(mesh);
        const cDir = c % 2 === 0 ? 1 : -1;
        const cHome = cDir === 1 ? -3.1 : 3.1;
        innerCityAI.push({
          road,
          t: (0.10 + (c / Math.max(1, count)) * 0.78) % 0.92,
          dir: cDir,
          baseLane: cHome,
          curLane: cHome,
          overtakeSide: 0,
          overtakeYaw: 0,
          mesh,
          wheels: collectWheels(mesh),
          key: k,
          radius: CAR_SPECS[k].radius,
        });
      }
    });
  }

  let policePatrol = null;
  let wantedDecayTimer = 22;
  function initPoliceChasePatrol() {
    const tpl = vehicleTemplates.scorpio;
    if (!tpl) return;
    const mesh = tpl.clone(true);
    applyCustomPaintToMesh(mesh, 0x0f2547);
    const redL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.22), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    redL.position.set(-0.32, 2.02, -0.2);
    const blueL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.22), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
    blueL.position.set(0.32, 2.02, -0.2);
    mesh.add(redL, blueL);
    mesh.visible = false;
    scene.add(mesh);
    policePatrol = { mesh, wheels: collectWheels(mesh), pos: new THREE.Vector3(), heading: 0, redL, blueL, active: false };
  }

  document.querySelectorAll('.car-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.car-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      mountPlayerVehicle(card.dataset.vehicle);
    });
  });

  document.querySelectorAll('.spawn-opt').forEach((opt) => {
    opt.addEventListener('click', () => teleportToRegion(opt.dataset.region));
  });
  document.querySelectorAll('.ft-btn').forEach((btn) => {
    btn.addEventListener('click', () => teleportToRegion(btn.dataset.region));
  });
  document.querySelectorAll('.time-opt').forEach((opt) => {
    opt.addEventListener('click', () => applyTimeOfDay(opt.dataset.time));
  });

  document.querySelectorAll('.swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
      sw.classList.add('active');
      customPaintHex = sw.dataset.paint === 'default' ? null : parseInt(sw.dataset.paint, 16);
      mountPlayerVehicle(selectedVehicle);
    });
  });

  if (btnWeather) btnWeather.addEventListener('click', toggleWeather);

  btnStart.addEventListener('click', enterOpenWorld);
  btnGarageHud.addEventListener('click', openGarage);
  btnCam.addEventListener('click', () => {
    camIndex = (camIndex + 1) % CAM_MODES.length;
    btnCam.textContent = CAM_MODES[camIndex];
  });
  btnTime.addEventListener('click', () => {
    const order = ['sunrise', 'day', 'sunset', 'night', 'auto'];
    applyTimeOfDay(order[(order.indexOf(currentTimeKey) + 1) % order.length]);
  });
  btnMute.addEventListener('click', () => {
    const muted = window.horizonAudio.toggleMute();
    btnMute.textContent = muted ? 'MUTE' : 'SFX';
  });

  // =========================================================================
  // === GTA V-STYLE ROTATING RADAR + INTERACTIVE GPS NAVIGATION WORLD MAP ===
  // =========================================================================
  let isWorldMapOpen = false;
  let gpsWaypoint = null; // { x, y, z, name, np, roadIdx }

  // Glowing 3D Purple GTA Waypoint Sky Beam & Ground Ring
  const gpsBeaconGroup = new THREE.Group();
  const gpsBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.8, 95, 14, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xd946ef, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
  );
  gpsBeam.position.y = 47.5;
  const gpsRing = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 4.0, 28),
    new THREE.MeshBasicMaterial({ color: 0xf0abfc, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  gpsRing.rotation.x = -Math.PI / 2;
  gpsRing.position.y = 0.28;
  gpsBeaconGroup.add(gpsBeam, gpsRing);
  gpsBeaconGroup.visible = false;
  scene.add(gpsBeaconGroup);

  function findNearestRoadIndex(x, z) {
    let bestI = 0;
    let bestD = Infinity;
    for (let i = 0; i < ROAD_SAMPLES; i++) {
      const dx = roadFrames[i].pos.x - x;
      const dz = roadFrames[i].pos.z - z;
      const d = dx * dx + dz * dz;
      if (d < bestD) { bestD = d; bestI = i; }
    }
    return bestI;
  }

  // Multi-Highway Geographic GPS Router (Routes seamlessly across Ring Road, Prithvi/Pokhara & BP/Sindhuli!)
  function findNearestAnyRoadFrame(x, z) {
    let best = { distSq: Infinity, frame: roadFrames[0], road: null, idx: 0 };
    for (let i = 0; i < ROAD_SAMPLES; i += 2) {
      const f = roadFrames[i];
      const d = (f.pos.x - x) ** 2 + (f.pos.z - z) ** 2;
      if (d < best.distSq) best = { distSq: d, frame: f, road: null, idx: i };
    }
    for (const r of extraRoads) {
      for (let i = 0; i < r.frames.length; i += 2) {
        const f = r.frames[i];
        const d = (f.pos.x - x) ** 2 + (f.pos.z - z) ** 2;
        if (d < best.distSq) best = { distSq: d, frame: f, road: r, idx: i };
      }
    }
    return best;
  }

  function computeGpsRoutePoints() {
    if (!gpsWaypoint) return [];
    const sHit = findNearestAnyRoadFrame(playerPos.x, playerPos.z);
    const eHit = findNearestAnyRoadFrame(gpsWaypoint.x, gpsWaypoint.z);
    const pts = [{ x: playerPos.x, z: playerPos.z }];

    // Same highway branch -> follow exact branch polyline!
    if (sHit.road && eHit.road && sHit.road === eHit.road) {
      const fArr = sHit.road.frames;
      const step = eHit.idx >= sHit.idx ? 1 : -1;
      for (let i = sHit.idx; step > 0 ? i <= eHit.idx : i >= eHit.idx; i += step * 3) {
        pts.push({ x: fArr[i].pos.x, z: fArr[i].pos.z });
      }
      pts.push({ x: gpsWaypoint.x, z: gpsWaypoint.z });
      return pts;
    }

    // Both on Ring Road -> shortest arc around Ring Road!
    if (!sHit.road && !eHit.road) {
      const fwd = (eHit.idx - sHit.idx + ROAD_SAMPLES) % ROAD_SAMPLES;
      const bwd = (sHit.idx - eHit.idx + ROAD_SAMPLES) % ROAD_SAMPLES;
      const dir = fwd <= bwd ? 1 : -1;
      const tot = Math.min(fwd, bwd);
      const stride = Math.max(1, Math.floor(tot / 60));
      for (let s = 0; s <= tot; s += stride) {
        const idx = (sHit.idx + dir * s + ROAD_SAMPLES) % ROAD_SAMPLES;
        pts.push({ x: roadFrames[idx].pos.x, z: roadFrames[idx].pos.z });
      }
      pts.push({ x: gpsWaypoint.x, z: gpsWaypoint.z });
      return pts;
    }

    // Cross-region route (e.g., Pokhara -> Kathmandu -> Sindhuli): trace branch -> Ring Road junction -> target branch!
    if (sHit.road) {
      for (let i = sHit.idx; i >= 0; i -= 4) pts.push({ x: sHit.road.frames[i].pos.x, z: sHit.road.frames[i].pos.z });
    }
    const rStart = findNearestRoadIndex(pts[pts.length - 1].x, pts[pts.length - 1].z);
    const rEndPt = eHit.road ? eHit.road.frames[0].pos : eHit.frame.pos;
    const rEnd = findNearestRoadIndex(rEndPt.x, rEndPt.z);
    const fwd = (rEnd - rStart + ROAD_SAMPLES) % ROAD_SAMPLES;
    const bwd = (rStart - rEnd + ROAD_SAMPLES) % ROAD_SAMPLES;
    const dir = fwd <= bwd ? 1 : -1;
    const tot = Math.min(fwd, bwd);
    for (let s = 0; s <= tot; s += Math.max(1, Math.floor(tot / 45))) {
      const idx = (rStart + dir * s + ROAD_SAMPLES) % ROAD_SAMPLES;
      pts.push({ x: roadFrames[idx].pos.x, z: roadFrames[idx].pos.z });
    }
    if (eHit.road) {
      for (let i = 0; i <= eHit.idx; i += 4) pts.push({ x: eHit.road.frames[i].pos.x, z: eHit.road.frames[i].pos.z });
    }
    pts.push({ x: gpsWaypoint.x, z: gpsWaypoint.z });
    return pts;
  }

  function setGpsWaypoint(x, z, name, np = '') {
    const hit = findNearestAnyRoadFrame(x, z);
    const y = hit.frame.pos.y;
    gpsWaypoint = { x, y, z, name: name.toUpperCase(), np, frame: hit.frame, roadIdx: findNearestRoadIndex(x, z) };
    gpsBeaconGroup.position.set(x, y, z);
    gpsBeaconGroup.visible = true;
    if (gpsNavPill) gpsNavPill.classList.remove('hidden');
    if (gpsNavName) gpsNavName.textContent = gpsWaypoint.name;
    if (wmapClearBtn) wmapClearBtn.classList.remove('hidden');
    if (wmapTpBtn) wmapTpBtn.classList.remove('hidden');
    if (wmapSubtitle) wmapSubtitle.textContent = `GPS ROUTE SET → ${gpsWaypoint.name}`;
    refreshWorldMapSidebar();
    if (isWorldMapOpen) drawWorldMap();
    if (state === 'playing') {
      showQuip(`GPS ROUTE → ${gpsWaypoint.name}`, '#e879f9');
    }
  }

  function clearGpsWaypoint() {
    gpsWaypoint = null;
    gpsBeaconGroup.visible = false;
    if (gpsNavPill) gpsNavPill.classList.add('hidden');
    if (wmapClearBtn) wmapClearBtn.classList.add('hidden');
    if (wmapTpBtn) wmapTpBtn.classList.add('hidden');
    if (wmapSubtitle) wmapSubtitle.textContent = 'TAP ANYWHERE ON MAP OR PICK A LOCATION TO SET GPS ROUTE';
    refreshWorldMapSidebar();
    if (isWorldMapOpen) drawWorldMap();
  }

  const MAP_DESTINATIONS = [
    ...CHOWKS.map((c) => ({ id: c.id, en: c.en, np: c.np, short: c.short, getPos: () => c.worldPos })),
    { id: 'dharahara', en: 'DHARAHARA · SUNDHARA', np: 'धरहरा · सुन्धारा', short: 'DHR', getPos: () => new THREE.Vector3(-42, KTM_Y, 42) },
    { id: 'basantapur', en: 'KATHMANDU DURBAR SQ', np: 'बसन्तपुर दरबार', short: 'BSN', getPos: () => new THREE.Vector3(-102, KTM_Y, 24) },
    { id: 'maitighar', en: 'MAITIGHAR MANDALA', np: 'माइतीघर मण्डला', short: 'MTG', getPos: () => new THREE.Vector3(35, KTM_Y, 95) },
    { id: 'patan', en: 'PATAN DURBAR SQ', np: 'पाटन दरबार स्क्वायर', short: 'PTN', getPos: () => new THREE.Vector3(74, KTM_Y, 196) },
    { id: 'bouddha', en: 'BOUDDHANATH STUPA', np: 'बौद्धनाथ स्तुप', short: 'BDS', getPos: () => new THREE.Vector3(328, KTM_Y, -242) },
  ];

  function refreshWorldMapSidebar() {
    if (!wmapDestList) return;
    wmapDestList.innerHTML = '';
    for (const d of MAP_DESTINATIONS) {
      const pos = d.getPos();
      if (!pos) continue;
      const distKm = (Math.hypot(pos.x - playerPos.x, pos.z - playerPos.z) / 1000).toFixed(2);
      const btn = document.createElement('button');
      btn.className = 'wmap-dest-item' + (gpsWaypoint && gpsWaypoint.name === d.en.toUpperCase() ? ' active' : '');
      btn.innerHTML = `<div><div class="wmap-dest-en">${d.en}</div><div class="wmap-dest-np">${d.np}</div></div><span class="wmap-dest-tag">${distKm} km</span>`;
      btn.addEventListener('click', () => {
        setGpsWaypoint(pos.x, pos.z, d.en, d.np);
      });
      wmapDestList.appendChild(btn);
    }
  }

  function getWorldMapTransform() {
    const W = worldMapCanvas.width;
    const H = worldMapCanvas.height;
    const pad = 42;
    const minX = mmMinX - 110;
    const maxX = mmMaxX + 90;
    const minZ = mmMinZ - 80;
    const maxZ = mmMaxZ + 170;
    const spanX = Math.max(1, maxX - minX);
    const spanZ = Math.max(1, maxZ - minZ);
    const scale = Math.min((W - pad * 2) / spanX, (H - pad * 2) / spanZ);
    const offX = (W - spanX * scale) / 2;
    const offZ = (H - spanZ * scale) / 2;
    return {
      W, H, scale, minX, minZ, offX, offZ,
      toScreen: (x, z) => [offX + (x - minX) * scale, offZ + (z - minZ) * scale],
      toWorld: (sx, sy) => [(sx - offX) / scale + minX, (sy - offZ) / scale + minZ],
    };
  }

  function drawWorldMap() {
    if (!wmCtx || !worldMapCanvas) return;
    const { W, H, scale, toScreen } = getWorldMapTransform();
    wmCtx.clearRect(0, 0, W, H);

    // GTA V Dark Slate Satellite Base + Grid
    wmCtx.fillStyle = '#18222c';
    wmCtx.fillRect(0, 0, W, H);
    wmCtx.strokeStyle = 'rgba(255,255,255,0.04)';
    wmCtx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 45) { wmCtx.beginPath(); wmCtx.moveTo(gx, 0); wmCtx.lineTo(gx, H); wmCtx.stroke(); }
    for (let gy = 0; gy < H; gy += 45) { wmCtx.beginPath(); wmCtx.moveTo(0, gy); wmCtx.lineTo(W, gy); wmCtx.stroke(); }

    // Kathmandu Valley urban zone tint
    const [kx, kz] = toScreen(5, 10);
    wmCtx.fillStyle = 'rgba(51, 65, 85, 0.42)';
    wmCtx.beginPath();
    wmCtx.arc(kx, kz, 315 * scale, 0, Math.PI * 2);
    wmCtx.fill();

    // True Compass Water Bodies: Phewa Lake (cleanly West of Lakeside), Trishuli, Sunkoshi, Bagmati (KTM)!
    wmCtx.fillStyle = '#1d4f7a';
    const [plx, plz] = toScreen(-1088, -178);
    wmCtx.beginPath();
    wmCtx.ellipse(plx, plz, 94 * scale, 92 * scale, 0, 0, Math.PI * 2);
    wmCtx.fill();
    wmCtx.strokeStyle = '#1d4f7a';
    wmCtx.lineWidth = Math.max(4, 22 * scale);
    wmCtx.lineCap = 'round';
    [[[-420, -45], [-640, -68], [-710, -102], [-775, -185]], [[620, 220], [730, 275], [835, 335], [935, 395]], [[365, -185], [336, -66], [245, 42], [145, 118], [18, 138], [-155, 225]]].forEach((riv) => {
      wmCtx.beginPath();
      riv.forEach(([rx, rz], ri) => {
        const [sx, sy] = toScreen(rx, rz);
        if (ri === 0) wmCtx.moveTo(sx, sy); else wmCtx.lineTo(sx, sy);
      });
      wmCtx.stroke();
    });

    // GTA V Thick Outlined Road Network
    const drawPath = (pts, width, color) => {
      wmCtx.strokeStyle = color;
      wmCtx.lineWidth = width;
      wmCtx.lineCap = 'round';
      wmCtx.lineJoin = 'round';
      wmCtx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const [sx, sy] = toScreen(pts[i].x, pts[i].z);
        if (i === 0) wmCtx.moveTo(sx, sy);
        else wmCtx.lineTo(sx, sy);
      }
      wmCtx.stroke();
    };

    const mainPts = roadFrames.filter((_, idx) => idx % 2 === 0).map((f) => f.pos);
    mainPts.push(roadFrames[0].pos);
    drawPath(mainPts, 11, '#0b1016');
    drawPath(mainPts, 7, '#8c99a8');

    for (const r of extraRoads) {
      const rPts = r.frames.filter((_, idx) => idx % 2 === 0).map((f) => f.pos);
      drawPath(rPts, 7, '#0b1016');
      drawPath(rPts, 4, '#7c8a99');
    }

    // Glowing Purple GTA GPS Route Line!
    if (gpsWaypoint) {
      const routePts = computeGpsRoutePoints();
      drawPath(routePts, 8, 'rgba(217, 70, 239, 0.35)');
      drawPath(routePts, 4.5, '#e879f9');
    }

    // Subtle Geographic Region Watermarks & Compass Header (Instant Visual Clarity!)
    wmCtx.textAlign = 'center';
    wmCtx.textBaseline = 'middle';
    wmCtx.font = '800 13px "Segoe UI", sans-serif';
    wmCtx.fillStyle = 'rgba(226, 232, 240, 0.16)';
    [
      [-1030, -345, 'ANNAPURNA · MACHHAPUCHHRE ↑'],
      [15, -355, 'NORTH HIMALAYAS ↑'],
      [-1030, -100, 'POKHARA VALLEY'],
      [-640, -145, 'MUGLIN GORGE'],
      [10, -20, 'KATHMANDU VALLEY'],
      [685, 425, 'SINDHULI · BP HWY'],
    ].forEach(([rx, rz, txt]) => {
      const [sx, sy] = toScreen(rx, rz);
      wmCtx.fillText(txt, sx, sy);
    });

    // Subtle Italic Water Labels (Phewa Lake, Trishuli, Sunkoshi, Bagmati)
    wmCtx.font = 'italic 600 10px "Segoe UI", sans-serif';
    wmCtx.fillStyle = 'rgba(147, 197, 253, 0.78)';
    [
      [-1088, -178, 'Phewa Lake'],
      [-600, -82, 'Trishuli River'],
      [815, 292, 'Sunkoshi River'],
      [145, 76, 'Bagmati'],
    ].forEach(([wx, wz, lbl]) => {
      const [sx, sy] = toScreen(wx, wz);
      wmCtx.fillText(lbl, sx, sy);
    });

    // Clean, Subtle Full Place Names on Map (No Confusing 3-Letter Codes!)
    const MAP_CLEAN_NAMES = {
      koteshwor: ['Koteshwor', 24, 10],
      airport: ['Airport (TIA)', 38, -4],
      gaushala: ['Pashupati', 34, -4],
      chabahil: ['Chabahil', 24, -10],
      bouddha: ['Bouddha Stupa', 0, -13],
      maharajgunj: ['Maharajgunj', 0, -12],
      balaju: ['Balaju', -26, -10],
      swayambhu: ['Swayambhu', -36, 0],
      kalanki: ['Kalanki', -28, 12],
      satdobato: ['Satdobato', 0, 14],
      dharahara: ['Dharahara', -24, 12],
      basantapur: ['Basantapur', -34, -9],
      maitighar: ['Maitighar', 28, 4],
      patan: ['Patan Durbar', 34, 6],
      muglin: ['Muglin', 0, 15],
      pokhara: ['Pokhara Lakeside', 52, -4],
      peace_pagoda: ['Peace Pagoda', 38, 12],
      pumdikot: ['Pumdikot Shiva', 0, 15],
      dhulikhel: ['Dhulikhel', 0, -13],
      sindhuli: ['Sindhuli Hairpins', 0, 16],
    };

    wmCtx.font = '600 10.5px "Segoe UI", sans-serif';
    wmCtx.textAlign = 'center';
    wmCtx.textBaseline = 'middle';
    for (const d of MAP_DESTINATIONS) {
      const pos = d.getPos();
      if (!pos) continue;
      const [cx, cy] = toScreen(pos.x, pos.z);
      const info = MAP_CLEAN_NAMES[d.id] || [d.en, 0, -11];
      const [label, dx, dy] = info;

      // Crisp subtle map pin dot
      wmCtx.fillStyle = '#0f172a';
      wmCtx.beginPath(); wmCtx.arc(cx, cy, 4, 0, Math.PI * 2); wmCtx.fill();
      wmCtx.fillStyle = '#f8fafc';
      wmCtx.beginPath(); wmCtx.arc(cx, cy, 2.1, 0, Math.PI * 2); wmCtx.fill();

      // Subtle dark outline + clean readable name (no blocky boxes!)
      wmCtx.lineWidth = 3;
      wmCtx.strokeStyle = 'rgba(10, 15, 24, 0.88)';
      wmCtx.strokeText(label, cx + dx, cy + dy);
      wmCtx.fillStyle = 'rgba(241, 245, 249, 0.9)';
      wmCtx.fillText(label, cx + dx, cy + dy);
    }

    // Purple GPS Waypoint Pin
    if (gpsWaypoint) {
      const [wx, wy] = toScreen(gpsWaypoint.x, gpsWaypoint.z);
      wmCtx.strokeStyle = '#e879f9';
      wmCtx.lineWidth = 2.5;
      wmCtx.beginPath();
      wmCtx.arc(wx, wy, 10, 0, Math.PI * 2);
      wmCtx.stroke();
      wmCtx.fillStyle = '#d946ef';
      wmCtx.beginPath();
      wmCtx.arc(wx, wy, 5, 0, Math.PI * 2);
      wmCtx.fill();
    }

    // Player Chevron
    const [px, py] = toScreen(playerPos.x, playerPos.z);
    wmCtx.save();
    wmCtx.translate(px, py);
    wmCtx.rotate(-heading);
    wmCtx.fillStyle = '#000';
    wmCtx.beginPath();
    wmCtx.moveTo(0, -11); wmCtx.lineTo(8, 8); wmCtx.lineTo(0, 4); wmCtx.lineTo(-8, 8); wmCtx.closePath();
    wmCtx.fill();
    wmCtx.fillStyle = '#ffffff';
    wmCtx.beginPath();
    wmCtx.moveTo(0, -8.5); wmCtx.lineTo(6, 6); wmCtx.lineTo(0, 3); wmCtx.lineTo(-6, 6); wmCtx.closePath();
    wmCtx.fill();
    wmCtx.restore();
  }

  function openWorldMap() {
    if (!worldMapModal || state !== 'playing') return;
    unlockMouseCursor();
    isWorldMapOpen = true;
    worldMapModal.classList.remove('hidden');
    refreshWorldMapSidebar();
    drawWorldMap();
  }

  function closeWorldMap() {
    if (!worldMapModal) return;
    isWorldMapOpen = false;
    worldMapModal.classList.add('hidden');
  }

  function toggleWorldMap() {
    if (isWorldMapOpen) closeWorldMap();
    else openWorldMap();
  }

  if (btnMap) btnMap.addEventListener('click', toggleWorldMap);
  if (minimapWrap) {
    minimapWrap.addEventListener('click', (e) => {
      if (e.target === gpsNavClear) return;
      openWorldMap();
    });
  }
  if (gpsNavClear) {
    gpsNavClear.addEventListener('click', (e) => {
      e.stopPropagation();
      clearGpsWaypoint();
    });
  }
  if (wmapCloseBtn) wmapCloseBtn.addEventListener('click', closeWorldMap);
  if (wmapClearBtn) wmapClearBtn.addEventListener('click', clearGpsWaypoint);
  if (wmapTpBtn) {
    wmapTpBtn.addEventListener('click', () => {
      if (!gpsWaypoint) return;
      const f = gpsWaypoint.frame || roadFrames[gpsWaypoint.roadIdx];
      playerPos.copy(f.pos).addScaledVector(f.right, -3.5);
      playerPos.y = f.pos.y + 0.08;
      heading = Math.atan2(-f.tangent.x, -f.tangent.z);
      forwardVel = 0;
      lateralVel = 0;
      closeWorldMap();
      showQuip(`FAST TRAVELED TO ${gpsWaypoint.name}`, '#38bdf8');
      clearGpsWaypoint();
    });
  }
  if (worldMapCanvas) {
    worldMapCanvas.addEventListener('pointerdown', (e) => {
      const rect = worldMapCanvas.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * worldMapCanvas.width;
      const sy = ((e.clientY - rect.top) / rect.height) * worldMapCanvas.height;
      const { toWorld } = getWorldMapTransform();
      const [wx, wz] = toWorld(sx, sy);
      let snapped = null;
      for (const d of MAP_DESTINATIONS) {
        const pos = d.getPos();
        if (pos && Math.hypot(pos.x - wx, pos.z - wz) < 75) {
          snapped = { x: pos.x, z: pos.z, en: d.en, np: d.np };
          break;
        }
      }
      if (snapped) {
        setGpsWaypoint(snapped.x, snapped.z, snapped.en, snapped.np);
      } else {
        const hit = findNearestAnyRoadFrame(wx, wz);
        const rf = hit.frame;
        const ch = getNearestChowk(rf.pos);
        setGpsWaypoint(rf.pos.x, rf.pos.z, `NEAR ${ch.en}`, ch.np);
      }
    });
  }

  // Pre-cached road polylines for zero-GC 60fps GTA radar rendering!
  const radarMainPts = roadFrames.filter((_, idx) => idx % 3 === 0).map((f) => f.pos);
  radarMainPts.push(roadFrames[0].pos);
  const radarExtraPtsList = extraRoads.map((r) => r.frames.filter((_, idx) => idx % 3 === 0).map((f) => f.pos));
  let radarFrameTick = 0;

  // === GTA V Rotating Heading-Up Radar Mini-Map ===
  function drawMiniMap() {
    radarFrameTick++;
    if (isTouchHW && (radarFrameTick % 2 !== 0)) return;
    const W = minimapCanvas.width;
    const H = minimapCanvas.height;
    mmCtx.clearRect(0, 0, W, H);

    // GTA V Dark Slate-Green Terrain Base
    mmCtx.fillStyle = '#222d37';
    mmCtx.fillRect(0, 0, W, H);

    // Dynamic GTA speed zoom (closer on foot/slow, wider at high speed)
    const speedKmhNow = Math.abs(forwardVel) * 3.6;
    const zoom = playerMode === 'onfoot' ? 0.85 : Math.max(0.36, 0.68 - (speedKmhNow / 260) * 0.28);
    const cx = W * 0.5;
    const cy = H * 0.66;

    // Transform world (x, z) into heading-up radar coordinates
    const cosH = Math.cos(heading);
    const sinH = Math.sin(heading);
    const toRadar = (wx, wz) => {
      const dx = wx - playerPos.x;
      const dz = wz - playerPos.z;
      const rx = (dx * cosH - dz * sinH) * zoom;
      const ry = (dx * sinH + dz * cosH) * zoom;
      return [cx + rx, cy + ry];
    };

    // Draw True Compass Water Bodies on Radar (Trimmed Phewa Lake West of Lakeside, Trishuli, Sunkoshi)
    mmCtx.fillStyle = '#1b4d78';
    [
      [-1088, -178, 94, 92],
      [-640, -78, 120, 35],
      [780, 305, 130, 35],
    ].forEach(([wx, wz, rx, rz]) => {
      const [sx, sy] = toRadar(wx, wz);
      mmCtx.beginPath();
      mmCtx.ellipse(sx, sy, rx * zoom, rz * zoom, heading, 0, Math.PI * 2);
      mmCtx.fill();
    });

    // Helper for GTA thick outlined roads
    const drawRadarPoly = (pts, width, color) => {
      mmCtx.strokeStyle = color;
      mmCtx.lineWidth = width;
      mmCtx.lineCap = 'round';
      mmCtx.lineJoin = 'round';
      mmCtx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const [sx, sy] = toRadar(pts[i].x, pts[i].z);
        if (i === 0) mmCtx.moveTo(sx, sy);
        else mmCtx.lineTo(sx, sy);
      }
      mmCtx.stroke();
    };

    drawRadarPoly(radarMainPts, Math.max(7, 15 * zoom), '#0c1117');
    drawRadarPoly(radarMainPts, Math.max(4.5, 11 * zoom), '#7d8a97');

    for (const rPts of radarExtraPtsList) {
      drawRadarPoly(rPts, Math.max(5.5, 11 * zoom), '#0c1117');
      drawRadarPoly(rPts, Math.max(3.5, 7.5 * zoom), '#6d7b89');
    }

    // Subtle Nearby Place Names directly on the Rotating GTA Radar!
    mmCtx.font = '600 8px "Segoe UI", sans-serif';
    mmCtx.textAlign = 'center';
    mmCtx.textBaseline = 'middle';
    mmCtx.lineWidth = 2.4;
    mmCtx.strokeStyle = 'rgba(8, 12, 20, 0.85)';
    for (const d of MAP_DESTINATIONS) {
      const pos = d.getPos();
      if (!pos) continue;
      const [lx, ly] = toRadar(pos.x, pos.z);
      if (lx < 22 || lx > W - 22 || ly < 12 || ly > H - 12) continue;
      const shortLbl = d.en.split('·')[0].trim();
      mmCtx.strokeText(shortLbl, lx, ly - 8);
      mmCtx.fillStyle = 'rgba(226, 232, 240, 0.78)';
      mmCtx.fillText(shortLbl, lx, ly - 8);
    }

    // Active Purple GTA GPS Route Line + Turn-by-Turn Navigation!
    if (gpsWaypoint) {
      gpsRing.rotation.z += 0.04;
      const routePts = computeGpsRoutePoints();
      drawRadarPoly(routePts, Math.max(5, 9 * zoom), 'rgba(217, 70, 239, 0.35)');
      drawRadarPoly(routePts, Math.max(3, 5.5 * zoom), '#e879f9');

      // Waypoint pin (clamped to radar edge if off-screen)
      const [wx, wy] = toRadar(gpsWaypoint.x, gpsWaypoint.z);
      const pinX = Math.max(10, Math.min(W - 10, wx));
      const pinY = Math.max(10, Math.min(H - 10, wy));
      mmCtx.fillStyle = '#0f172a';
      mmCtx.beginPath(); mmCtx.arc(pinX, pinY, 6, 0, Math.PI * 2); mmCtx.fill();
      mmCtx.fillStyle = '#e879f9';
      mmCtx.beginPath(); mmCtx.arc(pinX, pinY, 4, 0, Math.PI * 2); mmCtx.fill();

      // Update Turn-by-Turn GPS Pill + Arrival Check
      const distM = Math.hypot(gpsWaypoint.x - playerPos.x, gpsWaypoint.z - playerPos.z);
      if (gpsNavDist) {
        gpsNavDist.textContent = distM >= 1000 ? `${(distM / 1000).toFixed(2)} km · GPS` : `${Math.round(distM)} m · GPS`;
      }
      if (gpsNavArrow && routePts.length >= 2) {
        const lookPt = routePts[Math.min(3, routePts.length - 1)];
        const [lx, ly] = toRadar(lookPt.x, lookPt.z);
        const relAng = Math.atan2(lx - cx, cy - ly); // 0 = straight ahead
        gpsNavArrow.textContent =
          Math.abs(relAng) < 0.38 ? '↑' :
          relAng >= 0.38 && relAng < 2.2 ? '↱' :
          relAng <= -0.38 && relAng > -2.2 ? '↰' : '↩';
      }
      if (distM < 28) {
        showQuip(`ARRIVED AT ${gpsWaypoint.name}!`, '#4ade80');
        clearGpsWaypoint();
      }
    }

    // Active Quest Yellow Blip
    if (beaconGroup.visible) {
      const [bx, by] = toRadar(beaconGroup.position.x, beaconGroup.position.z);
      const qx = Math.max(8, Math.min(W - 8, bx));
      const qy = Math.max(8, Math.min(H - 8, by));
      mmCtx.fillStyle = '#facc15';
      mmCtx.beginPath(); mmCtx.arc(qx, qy, 4, 0, Math.PI * 2); mmCtx.fill();
      mmCtx.strokeStyle = '#000'; mmCtx.lineWidth = 1.2; mmCtx.stroke();
    }

    // Nearby Traffic Blips (Highway + Inner-City Boulevards + Active Police Patrol SUV!)
    for (const ai of aiTraffic) {
      const [ax, ay] = toRadar(ai.mesh.position.x, ai.mesh.position.z);
      if (ax < -6 || ax > W + 6 || ay < -6 || ay > H + 6) continue;
      mmCtx.fillStyle = '#cbd5e1';
      mmCtx.beginPath(); mmCtx.arc(ax, ay, 2.2, 0, Math.PI * 2); mmCtx.fill();
    }
    for (const ci of innerCityAI) {
      const [ax, ay] = toRadar(ci.mesh.position.x, ci.mesh.position.z);
      if (ax < -6 || ax > W + 6 || ay < -6 || ay > H + 6) continue;
      mmCtx.fillStyle = '#cbd5e1';
      mmCtx.beginPath(); mmCtx.arc(ax, ay, 2.2, 0, Math.PI * 2); mmCtx.fill();
    }
    if (policePatrol && policePatrol.active) {
      const [px2, py2] = toRadar(policePatrol.pos.x, policePatrol.pos.z);
      const clX = Math.max(8, Math.min(W - 8, px2));
      const clY = Math.max(8, Math.min(H - 8, py2));
      mmCtx.fillStyle = Math.floor(roadTime * 10) % 2 === 0 ? '#3b82f6' : '#ef4444';
      mmCtx.beginPath(); mmCtx.arc(clX, clY, 4.5, 0, Math.PI * 2); mmCtx.fill();
      mmCtx.strokeStyle = '#fff'; mmCtx.lineWidth = 1.2; mmCtx.stroke();
    }

    // Flashing Red/Blue Police Blips when Wanted!
    const flashBlue = Math.floor(roadTime * 8) % 2 === 0;
    for (const n of npcs) {
      if (n.deadTimer > 0) continue;
      const [nx, ny] = toRadar(n.pos.x, n.pos.z);
      if (nx < -6 || nx > W + 6 || ny < -6 || ny > H + 6) continue;
      mmCtx.fillStyle = n.isPolice && wantedLevel > 0 ? (flashBlue ? '#3b82f6' : '#ef4444') : n.hostile ? '#f97316' : '#94a3b8';
      mmCtx.beginPath(); mmCtx.arc(nx, ny, n.isPolice && wantedLevel > 0 ? 3.5 : 2.0, 0, Math.PI * 2); mmCtx.fill();
    }

    // Rotating North ("N") Badge along Radar Rim
    const [nx, ny] = toRadar(playerPos.x, playerPos.z - 500);
    const nAng = Math.atan2(ny - cy, nx - cx);
    const rimX = Math.max(11, Math.min(W - 11, cx + Math.cos(nAng) * (W * 0.46)));
    const rimY = Math.max(11, Math.min(H - 11, cy + Math.sin(nAng) * (H * 0.44)));
    mmCtx.fillStyle = '#0f172a';
    mmCtx.beginPath(); mmCtx.arc(rimX, rimY, 7.5, 0, Math.PI * 2); mmCtx.fill();
    mmCtx.fillStyle = '#fff';
    mmCtx.font = 'bold 9px sans-serif';
    mmCtx.textAlign = 'center';
    mmCtx.textBaseline = 'middle';
    mmCtx.fillText('N', rimX, rimY + 0.5);

    // Fixed Crisp GTA V White Player Chevron (always pointing UP!)
    mmCtx.save();
    mmCtx.translate(cx, cy);
    mmCtx.fillStyle = '#000000';
    mmCtx.beginPath();
    mmCtx.moveTo(0, -8.5); mmCtx.lineTo(6.5, 6.5); mmCtx.lineTo(0, 3.2); mmCtx.lineTo(-6.5, 6.5); mmCtx.closePath();
    mmCtx.fill();
    mmCtx.fillStyle = '#ffffff';
    mmCtx.beginPath();
    mmCtx.moveTo(0, -6.5); mmCtx.lineTo(4.8, 4.8); mmCtx.lineTo(0, 2.2); mmCtx.lineTo(-4.8, 4.8); mmCtx.closePath();
    mmCtx.fill();
    mmCtx.restore();

    // Update GTA Radar HP + Nitro Bars
    if (radarHpFill) radarHpFill.style.width = `${Math.max(0, Math.min(100, playerHP))}%`;
    if (radarNitroFill) radarNitroFill.style.width = `${Math.max(0, Math.min(100, nitro))}%`;
  }

  applyTimeOfDay('sunset');
  teleportToRegion('kathmandu');

  // Reusable scratch vectors for 60fps zero-GC hot loop
  const _fwd = new THREE.Vector3();
  const _right = new THREE.Vector3();
  const _toP = new THREE.Vector3();
  const _slope = new THREE.Vector3();
  const _camTarget = new THREE.Vector3();
  const _lookTarget = new THREE.Vector3();

  const clock = new THREE.Clock();

  let wheeliePitch = 0;
  let throttleSmooth = 0;
  let wasNitroPrev = false;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.035, clock.getDelta());

    // Pause world simulation cleanly when Full-Screen GPS Map or Photo Mode is open!
    if (isWorldMapOpen) {
      renderer.render(scene, camera);
      return;
    }
    if (isPhotoMode) {
      const orbitDist = (CAR_SPECS[selectedVehicle]?.camDist || 7.5) * 0.95;
      const totalYaw = heading + driveOrbitYaw;
      const ox = Math.sin(totalYaw) * Math.cos(driveOrbitPitch) * orbitDist;
      const oz = Math.cos(totalYaw) * Math.cos(driveOrbitPitch) * orbitDist;
      const oy = 1.6 + Math.sin(driveOrbitPitch) * orbitDist;
      camera.position.set(playerPos.x + ox, playerPos.y + Math.max(0.8, oy), playerPos.z + oz);
      camera.lookAt(playerPos.x, playerPos.y + 1.15, playerPos.z);
      renderer.render(scene, camera);
      return;
    }

    roadTime += dt;
    if (bikeCrashGrace > 0) bikeCrashGrace = Math.max(0, bikeCrashGrace - dt);
    skyDome.position.copy(camera.position);
    skyUniforms.uTime.value = roadTime;
    cityLightsUniforms.uTime.value = roadTime;
    lampHaloUniforms.uTime.value = roadTime;
    for (const wu of waterUniformsList) wu.uTime.value = roadTime;
    stepDynamicSkyCycle(dt);

    // Gently soar Pokhara Sarangkot Paragliders above Phewa Lake!
    for (const pg of pokharaParagliders) {
      const ang = roadTime * pg.speed + pg.phase;
      pg.mesh.position.set(
        pg.cx + Math.cos(ang) * pg.rad,
        pg.alt + Math.sin(roadTime * 0.6 + pg.phase) * 2.5,
        pg.cz + Math.sin(ang) * pg.rad
      );
      pg.mesh.rotation.y = -ang;
      pg.mesh.rotation.z = 0.14;
    }

    // Animate Tihar Floating Sky Lanterns when enabled!
    if (isTiharMode) {
      for (const l of tiharLanterns) {
        l.mesh.position.y += l.speed * dt;
        l.mesh.position.x += Math.sin(roadTime * 0.7 + l.phase) * 0.4 * dt;
        if (l.mesh.position.y > 58) l.mesh.position.y = 8;
      }
    }

    // Animate Inner-City & Highway AI Traffic (Smooth Interpolation + Proactive Lane-Change Overtaking + Safe Braking!)
    const pRadNow = playerMode === 'onfoot' ? 1.05 : (CAR_SPECS[selectedVehicle]?.radius || 1.5);
    for (const ci of innerCityAI) {
      const nF = ci.road.frames.length;
      if (nF < 2) continue;

      // Interpolate current frame for smooth curve-accurate lookahead
      const fEx0 = ci.t * (nF - 1);
      const k0 = Math.min(nF - 2, Math.max(0, Math.floor(fEx0)));
      const k1 = k0 + 1;
      const ka = fEx0 - k0;
      const cf0 = ci.road.frames[k0];
      const cf1 = ci.road.frames[k1];
      const curTx0 = cf0.tangent.x + (cf1.tangent.x - cf0.tangent.x) * ka;
      const curTz0 = cf0.tangent.z + (cf1.tangent.z - cf0.tangent.z) * ka;
      const curTLen = Math.hypot(curTx0, curTz0) || 1;
      const fwdX = (curTx0 / curTLen) * ci.dir;
      const fwdZ = (curTz0 / curTLen) * ci.dir;

      let slowC = 1.0;
      let targetLaneC = ci.baseLane;
      let laneRateC = 2.6;

      const dxP = playerPos.x - ci.mesh.position.x;
      const dzP = playerPos.z - ci.mesh.position.z;
      const dC = Math.hypot(dxP, dzP);

      if (state === 'playing' && dC < 58) {
        const aheadDist = dxP * fwdX + dzP * fwdZ;
        const segLen = Math.max(1.0, Math.hypot(cf1.pos.x - cf0.pos.x, cf1.pos.z - cf0.pos.z));
        const pIdx = Math.max(0, Math.min(nF - 1, Math.round(fEx0 + ci.dir * (aheadDist / segLen))));
        const pf = ci.road.frames[pIdx];
        const pDistToRoad = Math.hypot(playerPos.x - pf.pos.x, playerPos.z - pf.pos.z);

        if (pDistToRoad < 14.5) {
          const playerRoadLat = (playerPos.x - pf.pos.x) * pf.right.x + (playerPos.z - pf.pos.z) * pf.right.z;
          const safeLatGap = ci.radius + pRadNow + 1.95;
          const maxLaneC = (ci.road.isHighway ? 7.2 : 6.4) - Math.min(1.55, ci.radius * 0.68);
          const inWindow = aheadDist > -8 && aheadDist < 48 && Math.abs(playerRoadLat) < 10.5;
          const blocksBase = Math.abs(playerRoadLat - ci.baseLane) < safeLatGap;
          const keepPass = ci.overtakeSide !== 0 && aheadDist > -10 && aheadDist < 50;

          if (inWindow && (blocksBase || keepPass)) {
            const candLeft = Math.max(-maxLaneC, playerRoadLat - safeLatGap);
            const candRight = Math.min(maxLaneC, playerRoadLat + safeLatGap);
            const clearLeft = playerRoadLat - candLeft;
            const clearRight = candRight - playerRoadLat;
            const bias = ci.overtakeSide * (aheadDist < 12 ? 1.6 : 0.85);
            if (clearRight + bias >= clearLeft) {
              ci.overtakeSide = 1;
              targetLaneC = candRight;
            } else {
              ci.overtakeSide = -1;
              targetLaneC = candLeft;
            }
            const liveLatGap = Math.abs(playerRoadLat - ci.curLane);
            const minClearLat = ci.radius + pRadNow + 0.95;
            laneRateC = aheadDist > 0 && aheadDist < 18 ? 7.5 : 4.6;

            if (aheadDist > 0 && aheadDist < ci.radius + pRadNow + 12.5 && liveLatGap < minClearLat) {
              // Brake cleanly to a full stop if player is directly in front before lane change completes!
              const stopZone = ci.radius + pRadNow + 4.8;
              slowC = aheadDist <= stopZone ? 0.0 : Math.max(0.0, (aheadDist - stopZone) / 7.7);
              laneRateC = 8.2;
            } else if (aheadDist > -7 && aheadDist < 28 && liveLatGap >= minClearLat) {
              slowC = 1.2; // Smooth decisive overtake once clear in open lane!
            }
          } else {
            ci.overtakeSide = 0;
          }
        } else {
          ci.overtakeSide = 0;
        }
      } else {
        ci.overtakeSide = 0;
      }

      // Smoothly glide laterally into overtaking lane (or back to Nepal left lane) with realistic steering yaw!
      const prevLaneC = ci.curLane;
      ci.curLane += (targetLaneC - ci.curLane) * (1 - Math.exp(-laneRateC * dt));
      const laneVelC = dt > 0.001 ? (ci.curLane - prevLaneC) / dt : 0;
      const desiredYawC = -ci.dir * Math.max(-0.26, Math.min(0.26, laneVelC * 0.055));
      ci.overtakeYaw += (desiredYawC - ci.overtakeYaw) * (1 - Math.exp(-9 * dt));

      ci.t += ci.dir * 0.030 * slowC * dt;
      if (ci.t >= 0.96) { ci.t = 0.96; ci.dir = -1; ci.baseLane = 3.1; ci.overtakeSide = 0; }
      else if (ci.t <= 0.04) { ci.t = 0.04; ci.dir = 1; ci.baseLane = -3.1; ci.overtakeSide = 0; }

      const fEx1 = ci.t * (nF - 1);
      const j0 = Math.min(nF - 2, Math.max(0, Math.floor(fEx1)));
      const j1 = j0 + 1;
      const ja = fEx1 - j0;
      const nf0 = ci.road.frames[j0];
      const nf1 = ci.road.frames[j1];
      const rx = nf0.right.x + (nf1.right.x - nf0.right.x) * ja;
      const rz = nf0.right.z + (nf1.right.z - nf0.right.z) * ja;
      const px = nf0.pos.x + (nf1.pos.x - nf0.pos.x) * ja + rx * ci.curLane;
      const py = nf0.pos.y + (nf1.pos.y - nf0.pos.y) * ja + ci.road.yBias;
      const pz = nf0.pos.z + (nf1.pos.z - nf0.pos.z) * ja + rz * ci.curLane;
      const tx = (nf0.tangent.x + (nf1.tangent.x - nf0.tangent.x) * ja) * ci.dir;
      const ty = (nf0.tangent.y + (nf1.tangent.y - nf0.tangent.y) * ja) * ci.dir;
      const tz = (nf0.tangent.z + (nf1.tangent.z - nf0.tangent.z) * ja) * ci.dir;

      ci.mesh.position.set(px, py, pz);
      ci.mesh.rotation.order = 'YXZ';
      ci.mesh.rotation.y = Math.atan2(-tx, -tz) + ci.overtakeYaw;
      ci.mesh.rotation.x = Math.asin(Math.max(-0.35, Math.min(0.35, ty)));
      for (const w of ci.wheels) w.rotation.x -= 12 * slowC * dt;

      if (state === 'playing' && !isBikeCrashed) {
        const dNowC = Math.hypot(playerPos.x - px, playerPos.z - pz);
        const minC = pRadNow + ci.radius;
        if (dNowC < minC && dNowC > 0.02) {
          const nx = (playerPos.x - px) / dNowC;
          const nz = (playerPos.z - pz) / dNowC;
          playerPos.x += nx * (minC - dNowC + 0.25);
          playerPos.z += nz * (minC - dNowC + 0.25);
          if (playerMode === 'driving') {
            const pVx = (-Math.sin(heading)) * forwardVel + Math.cos(heading) * lateralVel;
            const pVz = (-Math.cos(heading)) * forwardVel - Math.sin(heading) * lateralVel;
            const directSlam = Math.max(0, -(pVx * nx + pVz * nz));
            if (CAR_SPECS[selectedVehicle]?.isBike && bikeCrashGrace <= 0 && directSlam >= 22.0) {
              triggerBikeFall(nx, nz, directSlam, 'CITY TRAFFIC CRASH');
            } else if (directSlam > 2.5) {
              forwardVel *= 0.72;
              shakeTimer = Math.max(shakeTimer, 0.11);
              window.horizonAudio.playCrash();
            }
          }
        }
      }
    }

    // Active Nepal Police Patrol Chase SUV (grounded, respects buildings, spins wheels, Wanted decay!)
    if (policePatrol && state === 'playing') {
      if (wantedLevel > 0) {
        wantedDecayTimer -= dt;
        if (wantedDecayTimer <= 0) {
          wantedLevel = Math.max(0, wantedLevel - 1);
          wantedDecayTimer = 22;
          updateWantedHUD();
          if (wantedLevel === 0) showQuip('WANTED LEVEL CLEARED! 🚔', '#4ade80');
        }
        if (!policePatrol.active) {
          policePatrol.active = true;
          policePatrol.mesh.visible = true;
          policePatrol.pos.copy(playerPos).add(new THREE.Vector3(Math.sin(heading) * 32, 0, Math.cos(heading) * 32));
        }
        const toPx = playerPos.x - policePatrol.pos.x;
        const toPz = playerPos.z - policePatrol.pos.z;
        const dP = Math.hypot(toPx, toPz);
        let pSpd = 0;
        if (dP > 7.5) {
          pSpd = Math.min(34, 18 + wantedLevel * 3.5);
          policePatrol.pos.x += (toPx / dP) * pSpd * dt;
          policePatrol.pos.z += (toPz / dP) * pSpd * dt;
          resolveObstacles(policePatrol.pos, 1.75, false);
          // Ground cleanly to nearest highway/Ring Road frame or valley floor (never flies over cliffs!)
          const pHit = findNearestAnyRoadFrame(policePatrol.pos.x, policePatrol.pos.z);
          const inKtmP = Math.hypot(policePatrol.pos.x - 5, policePatrol.pos.z - 10) < 312;
          policePatrol.pos.y = inKtmP ? KTM_Y : pHit.frame.pos.y + 0.08;
          policePatrol.heading = Math.atan2(-toPx, -toPz);
        } else if (dP > 0.1 && playerMode === 'driving' && !isBikeCrashed) {
          // Physical bumper nudge (or bike wipeout if rammed hard by Police SUV!)
          const nx = toPx / dP;
          const nz = toPz / dP;
          playerPos.x += nx * 0.35;
          playerPos.z += nz * 0.35;
          if (CAR_SPECS[selectedVehicle]?.isBike && bikeCrashGrace <= 0 && Math.abs(forwardVel) >= 22.0) {
            triggerBikeFall(nx, nz, Math.abs(forwardVel), 'POLICE RAMMED YOUR BIKE');
          } else {
            shakeTimer = Math.max(shakeTimer, 0.12);
          }
        }
        if (dP > 130) {
          policePatrol.pos.copy(playerPos).add(new THREE.Vector3(Math.sin(heading) * 34, 0, Math.cos(heading) * 34));
        }
        policePatrol.mesh.position.copy(policePatrol.pos);
        policePatrol.mesh.rotation.y = policePatrol.heading;
        for (const w of policePatrol.wheels) w.rotation.x -= (pSpd / 0.42) * dt;
        const flash = Math.floor(roadTime * 10) % 2 === 0;
        policePatrol.redL.visible = flash;
        policePatrol.blueL.visible = !flash;
      } else if (policePatrol.active) {
        policePatrol.active = false;
        policePatrol.mesh.visible = false;
      }
    }

    // Active Pathao / InDrive Ride Countdown & Completion
    if (activePathao && state === 'playing') {
      activePathao.timer -= dt;
      const dDrop = playerPos.distanceTo(activePathao.dest.worldPos);
      if (pathaoMetaEl) {
        pathaoMetaEl.textContent = `TIME ${Math.max(0, Math.ceil(activePathao.timer))}s · ${(dDrop / 1000).toFixed(2)} km · +Rs. ${activePathao.fare.toLocaleString()}`;
      }
      if (dDrop < 32) {
        const earned = activePathao.fare;
        rupees += earned;
        totalBank += earned;
        localStorage.setItem(KEY_BANK, String(totalBank));
        refreshRecords();
        window.horizonAudio.playPathaoChime(true);
        showQuip(`PATHAO 5★ DROP-OFF! +Rs. ${earned.toLocaleString()} 🎉`, '#4ade80');
        cancelPathaoRide(true);
        clearGpsWaypoint();
      } else if (activePathao.timer <= 0) {
        showQuip('PATHAO RIDE TIMED OUT — TRY AGAIN!', '#f87171');
        cancelPathaoRide(true);
        clearGpsWaypoint();
      }
    }

    // Animate Manakamana Cable Car Gondolas gliding over Kurintar valley!
    for (const mg of manakamanaGondolas) {
      const frac = 0.08 + 0.84 * (0.5 + 0.5 * Math.sin(roadTime * 0.22 + mg.phase));
      mg.mesh.position.lerpVectors(mg.p1, mg.p2, frac);
      mg.mesh.position.y -= 1.3;
    }

    // Animate Crowded Nepali Hubs (Pashupatinath Devotees, Pokhara Lakeside Walkers, Durbar Squares — distance-culled for 4GB RAM!)
    for (let ci = 0; ci < crowdNPCs.length; ci++) {
      const cw = crowdNPCs[ci];
      const dToP = Math.hypot(cw.x - playerPos.x, cw.z - playerPos.z);
      if (dToP > 170) continue;
      cw.x += -Math.sin(cw.heading) * cw.speed * dt;
      cw.z += -Math.cos(cw.heading) * cw.speed * dt;
      const h = cw.hub;
      if (Math.abs(cw.x - h.cx) > h.hw - 2.2 || Math.abs(cw.z - h.cz) > h.hd - 2.2) {
        cw.heading = Math.atan2(-(h.cx - cw.x), -(h.cz - cw.z)) + (Math.random() - 0.5) * 0.9;
        cw.x = Math.max(h.cx - h.hw + 2.0, Math.min(h.cx + h.hw - 2.0, cw.x));
        cw.z = Math.max(h.cz - h.hd + 2.0, Math.min(h.cz + h.hd - 2.0, cw.z));
      } else if (Math.random() < 0.012) {
        cw.heading += (Math.random() - 0.5) * 1.1;
      }
      // Gently steer clear of the main temple / monument center inside hub
      const pTmp = _toP.set(cw.x, cw.y, cw.z);
      resolveObstacles(pTmp, 0.55, false);
      cw.x = pTmp.x; cw.z = pTmp.z;
      cw.mesh.position.set(cw.x, cw.y, cw.z);
      cw.mesh.rotation.y = cw.heading;
      cw.phase += cw.speed * dt * 3.0;
      const sw = Math.sin(cw.phase) * 0.42;
      cw.legL.rotation.x = sw;
      cw.legR.rotation.x = -sw;
    }

    // Gently bob Pokhara Phewa Lake wooden boats on the waves
    for (const b of phewaBoats) {
      b.mesh.position.y = b.baseY + Math.sin(roadTime * 1.8 + b.phase) * 0.12;
      b.mesh.rotation.z = Math.sin(roadTime * 1.4 + b.phase) * 0.05;
    }

    // Update AI Traffic with CONTINUOUS Fractional Interpolation + Proactive Lane-Change Overtaking + Safe Braking!
    const pfRing = roadFrames[nearestIdx] || roadFrames[0];
    const pDistToRing = Math.hypot(playerPos.x - pfRing.pos.x, playerPos.z - pfRing.pos.z);
    const playerRingLat = (playerPos.x - pfRing.pos.x) * pfRing.right.x + (playerPos.z - pfRing.pos.z) * pfRing.right.z;

    for (const ai of aiTraffic) {
      if (ai.hitCooldown > 0) ai.hitCooldown -= dt;
      if (ai.stunTimer > 0) ai.stunTimer = Math.max(0, ai.stunTimer - dt);

      // Compute current road tangent along AI direction for accurate lookahead
      const curExact = ai.u * ROAD_SAMPLES;
      const ci0 = Math.floor(curExact) % ROAD_SAMPLES;
      const ci1 = (ci0 + 1) % ROAD_SAMPLES;
      const cAlpha = curExact - Math.floor(curExact);
      const cf0 = roadFrames[ci0];
      const cf1 = roadFrames[ci1];
      const cTx0 = cf0.tangent.x + (cf1.tangent.x - cf0.tangent.x) * cAlpha;
      const cTz0 = cf0.tangent.z + (cf1.tangent.z - cf0.tangent.z) * cAlpha;
      const cTLen = Math.hypot(cTx0, cTz0) || 1;
      const aiFwdX = (cTx0 / cTLen) * ai.dir;
      const aiFwdZ = (cTz0 / cTLen) * ai.dir;

      let speedMult = ai.stunTimer > 0 ? 0.18 : 1.0;
      let targetLane = ai.baseLane;
      let laneRate = 2.5;

      const dxA = playerPos.x - ai.mesh.position.x;
      const dzA = playerPos.z - ai.mesh.position.z;
      const dToPlayer = Math.hypot(dxA, dzA);

      if (state === 'playing' && ai.stunTimer <= 0 && dToPlayer < 64 && pDistToRing < 16.5) {
        const aheadDist = dxA * aiFwdX + dzA * aiFwdZ;
        const safeLatGap = ai.radius + pRadNow + 2.0;
        const maxLane = ROAD_HALF_W - Math.min(1.6, ai.radius * 0.68);
        const inWindow = aheadDist > -8 && aheadDist < 54 && Math.abs(playerRingLat) < 11.5;
        const blocksBase = Math.abs(playerRingLat - ai.baseLane) < safeLatGap;
        const keepPass = ai.overtakeSide !== 0 && aheadDist > -10 && aheadDist < 56;

        if (inWindow && (blocksBase || keepPass)) {
          const candLeft = Math.max(-maxLane, playerRingLat - safeLatGap);
          const candRight = Math.min(maxLane, playerRingLat + safeLatGap);
          const clearLeft = playerRingLat - candLeft;
          const clearRight = candRight - playerRingLat;
          const bias = ai.overtakeSide * (aheadDist < 12 ? 1.6 : 0.85);
          if (clearRight + bias >= clearLeft) {
            ai.overtakeSide = 1;
            targetLane = candRight;
          } else {
            ai.overtakeSide = -1;
            targetLane = candLeft;
          }
          const liveLatGap = Math.abs(playerRingLat - ai.laneOffset);
          const minClearLat = ai.radius + pRadNow + 1.0;
          laneRate = aheadDist > 0 && aheadDist < 20 ? 7.6 : 4.5;

          if (aheadDist > 0 && aheadDist < ai.radius + pRadNow + 13.5 && liveLatGap < minClearLat) {
            // Emergency smooth stop if directly blocked before lane change clears player!
            const stopZone = ai.radius + pRadNow + 5.2;
            speedMult = aheadDist <= stopZone ? 0.0 : Math.max(0.0, (aheadDist - stopZone) / 8.3);
            laneRate = 8.4;
          } else if (aheadDist > -8 && aheadDist < 32 && liveLatGap >= minClearLat) {
            speedMult = 1.22; // Crisp, confident overtake in the open lane!
          }
        } else {
          ai.overtakeSide = 0;
        }
      } else {
        ai.overtakeSide = 0;
      }

      // Smoothly change lane + tilt vehicle nose visually into the turn!
      const prevLane = ai.laneOffset;
      ai.laneOffset += (targetLane - ai.laneOffset) * (1 - Math.exp(-laneRate * dt));
      const laneVel = dt > 0.001 ? (ai.laneOffset - prevLane) / dt : 0;
      const desiredYaw = -ai.dir * Math.max(-0.26, Math.min(0.26, laneVel * 0.055));
      ai.overtakeYaw += (desiredYaw - ai.overtakeYaw) * (1 - Math.exp(-9 * dt));

      ai.u = (ai.u + ai.speedU * speedMult * dt + 1) % 1;

      // Integrate knockback physics (damped spring back to lane — only when clear of player!)
      ai.knockX += ai.knockVx * dt;
      ai.knockZ += ai.knockVz * dt;
      ai.knockVx *= Math.exp(-3.6 * dt);
      ai.knockVz *= Math.exp(-3.6 * dt);
      const distToPlayerNow = Math.hypot(ai.mesh.position.x - playerPos.x, ai.mesh.position.z - playerPos.z);
      if (ai.stunTimer <= 0.3 && distToPlayerNow > ai.radius + 4.5) {
        ai.knockX *= Math.exp(-1.8 * dt);
        ai.knockZ *= Math.exp(-1.8 * dt);
      }

      ai.knockYaw += ai.knockYawVel * dt;
      ai.knockYawVel *= Math.exp(-3.4 * dt);
      if (ai.stunTimer <= 0.4) ai.knockYaw *= Math.exp(-2.4 * dt);

      ai.knockRollVel += (-38 * ai.knockRoll - 5.5 * ai.knockRollVel) * dt;
      ai.knockRoll += ai.knockRollVel * dt;

      const fExact = ai.u * ROAD_SAMPLES;
      const i0 = Math.floor(fExact) % ROAD_SAMPLES;
      const i1 = (i0 + 1) % ROAD_SAMPLES;
      const alpha = fExact - Math.floor(fExact);

      const f0 = roadFrames[i0];
      const f1 = roadFrames[i1];

      const rx = f0.right.x + (f1.right.x - f0.right.x) * alpha;
      const rz = f0.right.z + (f1.right.z - f0.right.z) * alpha;
      const px = f0.pos.x + (f1.pos.x - f0.pos.x) * alpha + rx * ai.laneOffset + ai.knockX;
      const py = f0.pos.y + (f1.pos.y - f0.pos.y) * alpha + 0.05;
      const pz = f0.pos.z + (f1.pos.z - f0.pos.z) * alpha + rz * ai.laneOffset + ai.knockZ;

      const tx0 = f0.tangent.x + (f1.tangent.x - f0.tangent.x) * alpha;
      const ty0 = f0.tangent.y + (f1.tangent.y - f0.tangent.y) * alpha;
      const tz0 = f0.tangent.z + (f1.tangent.z - f0.tangent.z) * alpha;
      const tx = ai.dir === 1 ? tx0 : -tx0;
      const ty = ai.dir === 1 ? ty0 : -ty0;
      const tz = ai.dir === 1 ? tz0 : -tz0;

      ai.mesh.position.set(px, py, pz);
      ai.mesh.rotation.order = 'YXZ';
      ai.mesh.rotation.y = Math.atan2(-tx, -tz) + ai.overtakeYaw + ai.knockYaw;
      ai.mesh.rotation.x = Math.asin(Math.max(-0.35, Math.min(0.35, ty)));
      ai.mesh.rotation.z = ai.knockRoll;

      const wheelSpin = Math.abs(ai.speedU * speedMult) * 3400 * dt * 2.1;
      for (const w of ai.wheels) w.rotation.x -= wheelSpin;

      // Gentle solid separation if walking on foot directly into the side of a stopped/passing car
      if (state === 'playing' && playerMode === 'onfoot') {
        const dFoot = Math.hypot(playerPos.x - px, playerPos.z - pz);
        const minFoot = ai.radius + 0.8;
        if (dFoot < minFoot && dFoot > 0.02) {
          playerPos.x += ((playerPos.x - px) / dFoot) * (minFoot - dFoot + 0.12);
          playerPos.z += ((playerPos.z - pz) / dFoot) * (minFoot - dFoot + 0.12);
        }
      }
    }

    // AI-to-AI Same-Lane Spacing (no ghosting through slower trucks!) + Chain Collisions
    for (let i = 0; i < aiTraffic.length; i++) {
      const a = aiTraffic[i];
      for (let j = i + 1; j < aiTraffic.length; j++) {
        const b = aiTraffic[j];
        const dx = b.mesh.position.x - a.mesh.position.x;
        const dz = b.mesh.position.z - a.mesh.position.z;
        const d = Math.hypot(dx, dz);
        const minD = a.radius + b.radius + 0.6;
        if (d < minD && d > 0.01) {
          if (a.stunTimer > 0 || b.stunTimer > 0) {
            const nx = dx / d;
            const nz = dz / d;
            if (b.hitCooldown <= 0) {
              b.hitCooldown = 0.4;
              b.knockVx += nx * 11;
              b.knockVz += nz * 11;
              b.knockYawVel += (Math.random() - 0.5) * 4.2;
              b.knockRollVel += 3.0;
              b.stunTimer = 1.3;
            }
          } else if (a.dir === b.dir && Math.abs(a.laneOffset - b.laneOffset) < 2.8) {
            // Smoothly separate same-lane AI cars so faster cars don't clip through trucks!
            const aheadGap = ((b.u - a.u) * a.dir + 1) % 1;
            if (aheadGap < 0.5) a.u = (a.u - a.dir * 0.002 + 1) % 1;
            else b.u = (b.u - b.dir * 0.002 + 1) % 1;
          }
        }
      }
    }

    // Update 3D Monsoon Rain Streaks around active camera
    if (isRaining) {
      rainSystem.position.set(camera.position.x, Math.max(0, camera.position.y - 8), camera.position.z);
      const posArr = rainGeo.attributes.position.array;
      for (let i = 0; i < RAIN_COUNT; i++) {
        posArr[i * 3 + 1] -= 34 * dt;
        if (posArr[i * 3 + 1] < -2) posArr[i * 3 + 1] = 26;
      }
      rainGeo.attributes.position.needsUpdate = true;
    }

    // Update Particles in-place (ZERO per-frame array GC & pooled GPU buffers for 4GB RAM!)
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.vy += p.grav * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.scale.multiplyScalar(1 + dt * 1.4);
      if (p.life <= 0) {
        scene.remove(p.mesh);
        particles.splice(i, 1);
      }
    }

    // === GTA NPCs (Roaming, Fleeing & Fighting Back!) + 3D Bullet Physics ===
    if (fireCooldown > 0) fireCooldown -= dt;
    if (state === 'playing' && playerHP < 100 && wantedLevel === 0) {
      playerHP = Math.min(100, playerHP + 4 * dt);
      updateWantedHUD();
    }

    // Update 3D Bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.life -= dt;
      b.pos.addScaledVector(b.vel, dt);
      b.mesh.position.copy(b.pos);

      let hit = false;
      if (b.fromPlayer) {
        for (const npc of npcs) {
          if (npc.deadTimer > 0) continue;
          const dx = b.pos.x - npc.pos.x;
          const dy = b.pos.y - (npc.pos.y + 1.0);
          const dz = b.pos.z - npc.pos.z;
          if (dx * dx + dy * dy + dz * dz < 1.35) {
            hit = true;
            npc.hp -= 38;
            if (npc.hostile) npc.aggro = true;
            else npc.fleeing = true;
            // Impact spark burst (pooled zero-leak!)
            for (let s = 0; s < 5; s++) {
              const sm = new THREE.Mesh(sharedSparkGeo, sharedSparkMat);
              sm.position.copy(b.pos);
              scene.add(sm);
              particles.push({ mesh: sm, vx: (Math.random() - 0.5) * 6, vy: 2 + Math.random() * 4, vz: (Math.random() - 0.5) * 6, grav: -12, life: 0.35 });
            }
            if (npc.hp <= 0) {
              npc.deadTimer = 7.0;
              npc.mesh.rotation.x = Math.PI / 2;
              npc.mesh.position.y = npc.pos.y + 0.2;
              rupees += 500;
              score += 500;
              wantedLevel = Math.min(5, wantedLevel + 1);
              updateWantedHUD();
              showQuip('NPC KNOCKED OUT · +Rs. 500', '#fb7185');
            }
            break;
          }
        }
      } else if (state === 'playing' && playerMode === 'onfoot') {
        const dx = b.pos.x - playerPos.x;
        const dz = b.pos.z - playerPos.z;
        if (dx * dx + dz * dz < 1.1 && Math.abs(b.pos.y - (playerPos.y + 1.0)) < 1.2) {
          hit = true;
          playerHP = Math.max(0, playerHP - 12);
          shakeTimer = 0.16;
          updateWantedHUD();
          if (playerHP <= 0) {
            // GTA "MARIS" dramatic screen + regional plaza recovery (never teleports Pokhara players back to KTM!)
            showMarisOverlay('मरिस् · SHOOTOUT MA PARIYO');
            playerHP = 100;
            wantedLevel = 0;
            updateWantedHUD();
            for (const n of npcs) n.aggro = false;
            const resp = playerPos.x < -780 ? [-975, 8.3, -180] : playerPos.x < -450 ? [-705, 3.4, -55] : playerPos.x > 450 ? [505, 21.1, 235] : [35, KTM_Y + 0.1, 95];
            playerPos.set(resp[0], resp[1], resp[2]);
            setTimeout(hideMarisOverlay, 2400);
          }
        }
      }

      if (hit || b.life <= 0) {
        scene.remove(b.mesh);
        bullets.splice(i, 1);
      }
    }

    // Update Roaming & Fighting NPCs
    for (const npc of npcs) {
      if (npc.deadTimer > 0) {
        npc.deadTimer -= dt;
        if (npc.deadTimer <= 0) {
          npc.hp = 100;
          npc.aggro = false;
          npc.fleeing = false;
          npc.pos.copy(npc.homePos);
          npc.mesh.rotation.x = 0;
          npc.mesh.position.copy(npc.pos);
        }
        continue;
      }

      const distToP = npc.pos.distanceTo(playerPos);
      let moveSpd = 2.0;

      // Tactical Nepal Police automatically aggro when Wanted Stars > 0!
      if (npc.isPolice && wantedLevel > 0 && distToP < 55) npc.aggro = true;

      if (npc.aggro && state === 'playing' && distToP < 58) {
        // Rival / Police NPC faces player, chases at class speed, and fires back!
        const toPx = playerPos.x - npc.pos.x;
        const toPz = playerPos.z - npc.pos.z;
        npc.heading = Math.atan2(-toPx, -toPz);
        moveSpd = distToP > 11 ? (npc.chaseSpeed || 5.2) : 0.0;
        npc.fireCd -= dt;
        if (npc.fireCd <= 0 && distToP < 36 && playerMode === 'onfoot') {
          npc.fireCd = 1.15 + Math.random() * 0.6;
          window.horizonAudio.playGunshot();
          const aim = new THREE.Vector3(toPx, (playerPos.y + 1.1) - (npc.pos.y + 1.3), toPz).normalize();
          const start = npc.pos.clone().add(new THREE.Vector3(0, 1.35, 0)).addScaledVector(aim, 0.7);
          const bm = new THREE.Mesh(sharedBulletGeo, sharedEnemyBulletMat);
          bm.position.copy(start);
          scene.add(bm);
          bullets.push({ mesh: bm, pos: start, vel: aim.multiplyScalar(52), fromPlayer: false, life: 1.3 });
        }
      } else if (npc.fleeing && distToP < 48) {
        const awayX = npc.pos.x - playerPos.x;
        const awayZ = npc.pos.z - playerPos.z;
        npc.heading = Math.atan2(-awayX, -awayZ);
        moveSpd = 6.0;
      } else {
        npc.aggro = false;
        npc.fleeing = false;
        if (npc.pos.distanceTo(npc.homePos) > 18) {
          npc.heading = Math.atan2(-(npc.homePos.x - npc.pos.x), -(npc.homePos.z - npc.pos.z));
        } else if (Math.random() < 0.01) {
          npc.heading += (Math.random() - 0.5) * 1.4;
        }
      }

      if (moveSpd > 0.1) {
        npc.pos.x += -Math.sin(npc.heading) * moveSpd * dt;
        npc.pos.z += -Math.cos(npc.heading) * moveSpd * dt;
        resolveObstacles(npc.pos, 0.55, false);
        // Keep NPCs grounded on plazas/roads/valleys & NEVER hovering over lakes!
        const lnxN = (npc.pos.x - (-1088)) / 98;
        const lnzN = (npc.pos.z - (-178)) / 96;
        if (Math.hypot(lnxN, lnzN) < 1.0) {
          npc.pos.copy(npc.homePos);
          npc.heading += Math.PI;
        }
        if (distToP < 140) npc.pos.y = getGroundHeightAt(npc.pos.x, npc.pos.z, npc.homePos.y);
        npc.walkPhase += moveSpd * dt * 2.2;
      }
      npc.mesh.position.copy(npc.pos);
      npc.mesh.rotation.y = npc.heading;
      const swing = moveSpd > 0.1 ? Math.sin(npc.walkPhase) * 0.45 : 0;
      if (npc.limbs.legL) npc.limbs.legL.rotation.x = swing;
      if (npc.limbs.legR) npc.limbs.legR.rotation.x = -swing;
      if (npc.limbs.armL) npc.limbs.armL.rotation.x = -swing * 0.7;
      if (npc.limbs.armR) npc.limbs.armR.rotation.x = npc.aggro ? 1.42 : swing * 0.7;
      if (npc.limbs.weapon) npc.limbs.weapon.visible = npc.hostile;
    }

    if (state !== 'playing') {
      cockpitGroup.visible = false;
      if (activeVehicleMesh) activeVehicleMesh.visible = true;
      menuOrbitAngle += dt * 0.35;
      playerRoot.position.copy(playerPos);
      playerRoot.rotation.set(0, heading, 0);
      playerBody.position.set(0, 0, 0);
      playerBody.rotation.set(0, 0, 0);

      const isBikeSel = CAR_SPECS[selectedVehicle] && CAR_SPECS[selectedVehicle].isBike;
      const dist = isBikeSel ? 4.4 : selectedVehicle === 'tata' || selectedVehicle === 'tipper' ? 9.6 : 7.2;
      const camH = isBikeSel ? 1.75 : 2.8;
      camera.position.set(
        playerPos.x + Math.sin(menuOrbitAngle) * dist,
        playerPos.y + camH + Math.sin(menuOrbitAngle * 0.7) * 0.2,
        playerPos.z + Math.cos(menuOrbitAngle) * dist
      );
      camera.lookAt(playerPos.x, playerPos.y + (isBikeSel ? 0.95 : 1.2), playerPos.z);
      sunLight.position.set(
        playerPos.x + currentSunDir.x * 135,
        playerPos.y + Math.max(25, currentSunDir.y * 135),
        playerPos.z + currentSunDir.z * 135
      );
      sunLight.target.position.copy(playerPos);
      renderer.render(scene, camera);
      return;
    }

    // === GTA ON-FOOT WALKING (Camera-Relative 360° Strafing!), SHOOTING & VEHICLE-BOARDING ===
    if (playerMode === 'onfoot') {
      const strafeInput = Math.abs(joySteer) > 0.06 ? joySteer : ((keys.right ? 1 : 0) - (keys.left ? 1 : 0));
      const moveInput = Math.abs(joyThrottle) > 0.08 ? joyThrottle : ((keys.gas ? 1 : 0) - (keys.brake ? 1 : 0));
      const isSprint = keys.nitro;

      const baseSpd = isSprint ? 11.2 : 6.6;
      const mag = Math.min(1, Math.hypot(strafeInput, moveInput));
      const walkSpeed = baseSpd * mag;
      _fwd.set(-Math.sin(heading), 0, -Math.cos(heading));
      _right.set(Math.cos(heading), 0, -Math.sin(heading));
      if (mag > 0.05) {
        const invM = 1 / Math.max(1, Math.hypot(strafeInput, moveInput));
        playerPos.addScaledVector(_fwd, moveInput * invM * baseSpd * dt);
        playerPos.addScaledVector(_right, strafeInput * invM * baseSpd * dt);
      }
      resolveObstacles(playerPos, 0.55, false);
      clampToPlayableWorld(playerPos, false);

      // Keep smooth ground height on ALL bounded plazas, Ring Road, Prithvi/Pokhara, BP/Sindhuli or Valleys!
      nearestIdx = findNearestFrame(playerPos, nearestIdx);
      const nf = roadFrames[nearestIdx];
      const groundY = getGroundHeightAt(playerPos.x, playerPos.z, nf.pos.y);
      playerPos.y += (groundY - playerPos.y) * (1 - Math.exp(-16 * dt));

      if (playerCharGroup) {
        playerCharGroup.position.copy(playerPos);
        playerCharGroup.rotation.y = heading;
        if (Math.abs(walkSpeed) > 0.3) walkCycle += Math.abs(walkSpeed) * dt * 1.9;
        const sw = Math.abs(walkSpeed) > 0.3 ? Math.sin(walkCycle) * 0.55 : 0;
        if (playerCharLimbs.legL) playerCharLimbs.legL.rotation.x = sw;
        if (playerCharLimbs.legR) playerCharLimbs.legR.rotation.x = -sw;
        if (playerCharLimbs.armL) playerCharLimbs.armL.rotation.x = -sw * 0.65;
        // Positive +X rotation swings right arm STRAIGHT FORWARD (-Z) and tracks vertical aim pitch!
        if (playerCharLimbs.armR) playerCharLimbs.armR.rotation.x = 1.44 - onFootPitch * 0.85;
      }

      // Show "[F] ENTER <VEHICLE>" prompt when standing near any parked or passing vehicle!
      const nearVeh = findNearbyVehicle(playerPos, 7.5);
      if (nearVeh) {
        interactPromptEl.textContent = `PRESS [F] / ENTER — ${CAR_SPECS[nearVeh.key].name.toUpperCase()}`;
        interactPromptEl.classList.remove('hidden');
      } else {
        interactPromptEl.classList.add('hidden');
      }

      // GTA Over-the-Shoulder 360° Orbit Camera (Drag screen on phone or mouse on PC to look around!)
      _right.set(Math.cos(heading), 0, -Math.sin(heading));
      const camBack = 4.2 * Math.cos(onFootPitch);
      const camLift = 2.15 + Math.sin(onFootPitch) * 3.0;
      _camTarget.copy(playerPos).addScaledVector(_fwd, -camBack).addScaledVector(_right, 0.72);
      _camTarget.y += Math.max(0.75, camLift);
      _lookTarget.copy(playerPos).addScaledVector(_fwd, 22 * Math.cos(onFootPitch)).addScaledVector(_right, 0.35);
      _lookTarget.y += 1.55 - Math.sin(onFootPitch) * 14.0;

      camera.fov += (65 - camera.fov) * (1 - Math.exp(-8 * dt));
      camera.updateProjectionMatrix();
      camera.position.lerp(_camTarget, 1 - Math.exp(-16 * dt));
      camera.lookAt(_lookTarget);

      sunLight.position.set(
        playerPos.x + currentSunDir.x * 135,
        playerPos.y + Math.max(25, currentSunDir.y * 135),
        playerPos.z + currentSunDir.z * 135
      );
      sunLight.target.position.copy(playerPos);

      // Keep Skill Chain, Chowk Zone Pill & Active Quests alive even while exploring on foot!
      if (skillTimer > 0) {
        skillTimer -= dt;
        if (skillTimer <= 0) bankSkillChain();
        else skillBarFill.style.width = `${Math.max(0, (skillTimer / 3.2) * 100)}%`;
      }
      const curChowkF = getNearestChowk(playerPos);
      zonePill.textContent = `${curChowkF.en} · ${curChowkF.np}`;
      beaconRing.rotation.z += dt * 2.2;
      const qF = QUESTS[activeQuestIdx % QUESTS.length];
      if (qF && qF.type === 'goto') {
        const tF = getChowkById(qF.targetChowk);
        if (tF && tF.worldPos) {
          const dF = playerPos.distanceTo(tF.worldPos);
          questDescEl.textContent = `Go to ${tF.en} (${(dF / 1000).toFixed(2)} km)`;
          questBarFill.style.width = `${Math.max(5, Math.min(100, (1 - dF / 900) * 100))}%`;
          if (dF < 26) completeCurrentQuest();
        }
      }

      hudScore.textContent = Math.floor(score).toLocaleString();
      hudRupees.textContent = `Rs. ${rupees.toLocaleString()}`;
      surfacePill.textContent = 'ON FOOT';
      try { drawMiniMap(); } catch (_) {}
      renderer.render(scene, camera);
      return;
    }

    // === REALISTIC BIKE CRASH / RIDER EJECTION ANIMATION STATE ===
    if (isBikeCrashed) {
      bikeCrashTimer += dt;

      // 1. Empty motorcycle tips onto its side & skids across asphalt throwing sparks!
      const slideDamp = Math.exp(-2.5 * dt);
      bikeCrashVel.multiplyScalar(slideDamp);
      playerPos.x += bikeCrashVel.x * dt;
      playerPos.z += bikeCrashVel.z * dt;
      playerPos.y = bikeCrashGroundY + 0.05;
      heading += bikeCrashYawVel * dt;
      bikeCrashYawVel *= Math.exp(-3.2 * dt);
      bikeCrashRoll += (bikeCrashTargetRoll - bikeCrashRoll) * (1 - Math.exp(-8.5 * dt));

      playerRoot.position.copy(playerPos);
      playerRoot.rotation.set(0, heading, 0);
      playerBody.position.y = 0.18;
      playerBody.rotation.set(0, 0, bikeCrashRoll);

      // Emit asphalt slide sparks while bike is still skidding fast
      const bikeSpd = Math.hypot(bikeCrashVel.x, bikeCrashVel.z);
      if (bikeSpd > 2.8 && Math.random() < 0.6) {
        const spm = new THREE.Mesh(sharedSparkGeo, sharedSparkMat);
        spm.position.set(playerPos.x, playerPos.y + 0.25, playerPos.z);
        scene.add(spm);
        particles.push({
          mesh: spm,
          vx: -bikeCrashVel.x * 0.4 + (Math.random() - 0.5) * 4,
          vy: 1.5 + Math.random() * 3.5,
          vz: -bikeCrashVel.z * 0.4 + (Math.random() - 0.5) * 4,
          grav: -15,
          life: 0.3,
        });
      }

      // 2. Ejected Nepali Hero Rider tumbles through the air, bounces & skids on the road!
      if (playerCharGroup) {
        riderCrashVel.y -= 18.5 * dt;
        riderCrashPos.addScaledVector(riderCrashVel, dt);
        const floorY = bikeCrashGroundY + 0.24;
        if (riderCrashPos.y <= floorY) {
          riderCrashPos.y = floorY;
          if (riderCrashVel.y < -2.4) {
            riderCrashVel.y = -riderCrashVel.y * 0.34;
            riderCrashSpin.multiplyScalar(0.55);
          } else {
            riderCrashVel.y = 0;
          }
          riderCrashVel.x *= Math.exp(-3.8 * dt);
          riderCrashVel.z *= Math.exp(-3.8 * dt);
          riderCrashSpin.multiplyScalar(Math.exp(-4.2 * dt));
        }
        riderCrashRot.x += riderCrashSpin.x * dt;
        riderCrashRot.y += riderCrashSpin.y * dt;
        riderCrashRot.z += riderCrashSpin.z * dt;
        playerCharGroup.position.copy(riderCrashPos);
        playerCharGroup.rotation.copy(riderCrashRot);

        // Ragdoll flailing limbs during fall
        const flail = Math.sin(bikeCrashTimer * 14) * Math.max(0, 1 - bikeCrashTimer / 1.4);
        if (playerCharLimbs.legL) playerCharLimbs.legL.rotation.x = flail * 0.85;
        if (playerCharLimbs.legR) playerCharLimbs.legR.rotation.x = -flail * 0.85;
        if (playerCharLimbs.armL) playerCharLimbs.armL.rotation.x = -1.2 + flail * 0.9;
        if (playerCharLimbs.armR) playerCharLimbs.armR.rotation.x = -1.2 - flail * 0.9;
      }

      // 3. Cinematic crash camera framing both the tumbling rider and sliding bike
      const midX = (playerPos.x + riderCrashPos.x) * 0.5;
      const midZ = (playerPos.z + riderCrashPos.z) * 0.5;
      _camTarget.set(midX + Math.sin(heading + 0.5) * 7.8, bikeCrashGroundY + 3.6, midZ + Math.cos(heading + 0.5) * 7.8);
      camera.position.lerp(_camTarget, 1 - Math.exp(-5.5 * dt));
      camera.lookAt(midX, bikeCrashGroundY + 0.9, midZ);

      window.horizonAudio.updateEngine(0.12, false, false, CAR_SPECS[selectedVehicle].audioType);
      if (mobileSpeedEl) mobileSpeedEl.textContent = '0';
      if (bikeCrashTimer >= bikeCrashDuration) {
        recoverFromBikeFall();
      }
      try { drawMiniMap(); } catch (_) {}
      renderer.render(scene, camera);
      return;
    }

    // === RIVER FALL ANIMATION STATE ===
    if (isFalling) {
      fallTimer += dt;
      fallVel.y -= 16.5 * dt; // Gravity plunging into gorge
      playerPos.addScaledVector(fallVel, dt);
      playerRoot.position.copy(playerPos);
      playerBody.rotation.x += fallSpin.x * dt;
      playerBody.rotation.y += fallSpin.y * dt;
      playerBody.rotation.z += fallSpin.z * dt;

      if (!splashed && playerPos.y <= fallWaterY + 0.4) {
        splashed = true;
        spawnWaterSplash(playerPos, fallWaterY);
        fallVel.multiplyScalar(0.18);
        fallSpin.multiplyScalar(0.2);
      }

      if (splashed) {
        // Bob gently in Phewa Lake / Trishuli / Sunkoshi River
        playerPos.y = Math.max(fallWaterY - 1.2, playerPos.y - 0.8 * dt);
        playerRoot.position.y = playerPos.y;
      }

      // Dramatic cliffside camera watching the vehicle plunge into Trishuli!
      camera.position.lerp(fallCamPos, 1 - Math.exp(-3 * dt));
      camera.lookAt(playerPos);

      if (fallTimer >= 2.9) {
        // Recover cleanly back onto the nearest highway/Ring Road left lane!
        const f = findNearestAnyRoadFrame(playerPos.x, playerPos.z).frame;
        isFalling = false;
        splashed = false;
        hideMarisOverlay();
        playerPos.copy(f.pos).addScaledVector(f.right, -3.5);
        playerPos.y = f.pos.y + 0.08;
        heading = Math.atan2(-f.tangent.x, -f.tangent.z);
        forwardVel = 0;
        lateralVel = 0;
        playerBody.rotation.set(0, 0, 0);
        showQuip('RECOVERED TO LEFT LANE 🇳🇵', '#4ade80');
      }

      renderer.render(scene, camera);
      return;
    }

    const spec = CAR_SPECS[selectedVehicle];
    const maxSpeedMs = spec.maxSpeedKmh / 3.6;
    const isNitro = keys.nitro && nitro > 2 && forwardVel > 2;
    const kbSteer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const steerInput = Math.abs(joySteer) > 0.04 ? joySteer : kbSteer;

    nearestIdx = findNearestFrame(playerPos, nearestIdx);
    const frame = roadFrames[nearestIdx];
    const nextFrame = roadFrames[(nearestIdx + 1) % ROAD_SAMPLES];
    _toP.subVectors(playerPos, frame.pos);
    const latOffset = _toP.dot(frame.right);
    const absLat = Math.abs(latOffset);

    // Check GTA-style extra highways/boulevards & open Kathmandu/Pokhara Valley free-roam!
    const extraHit = queryExtraRoads(playerPos);
    const useExtraRoad = extraHit.frame && (extraHit.dist < absLat || extraHit.dist < 24);
    const activeFrame = useExtraRoad ? extraHit.frame : frame;
    const activeRegion = activeFrame.region || 'kathmandu';
    const onExtraRoad = useExtraRoad && extraHit.dist < 10.5;
    const inKtmValley = Math.hypot(playerPos.x - 5, playerPos.z - 10) < 350;
    const inPokharaPlain = Math.hypot(playerPos.x - (-815), playerPos.z - (-180)) < 150;
    const isOffRoad = useExtraRoad ? extraHit.dist > 7.4 : absLat > ROAD_HALF_W;
    const isMuglinGravel = activeRegion === 'muglin';

    // === 1. Longitudinal Physics with Strict Per-Vehicle Speed Limiter ===
    const absSpeed = Math.abs(forwardVel);
    const speedFrac = Math.min(1.12, absSpeed / maxSpeedMs);

    let gear = 1;
    for (let g = 1; g <= 6; g++) {
      if (speedFrac >= GEAR_RATIOS[g - 1]) gear = g;
    }
    if (forwardVel < -0.5) {
      currentGear = 'R';
    } else {
      if (typeof currentGear === 'number' && gear > currentGear && !spec.isEV) {
        window.horizonAudio.playGearShift();
      }
      currentGear = spec.isEV ? 'D' : gear;
    }

    const gMin = GEAR_RATIOS[gear - 1];
    const gMax = GEAR_RATIOS[gear];
    const rpmNorm = spec.isEV
      ? Math.min(1.0, Math.max(0.12, speedFrac))
      : Math.min(1.0, Math.max(0.15, (speedFrac - gMin) / Math.max(0.05, gMax - gMin)));

    const engineMult = 1 + (tuning.engine - 1) * 0.08;
    const nitroMult = 1 + (tuning.nitro - 1) * 0.07;
    const gripMult = 1 + (tuning.grip - 1) * 0.07;
    const torqueCurve = spec.isEV ? 1.0 : 0.68 + 0.44 * Math.sin(rpmNorm * Math.PI * 0.9);
    // Smooth Scenic Exploration Speed (normal W cruises comfortably so you can explore every temple & road; hold SHIFT Nitro for full top speed!)
    const cruiseCapMs = Math.min(maxSpeedMs, maxSpeedMs * 0.56 + 4.8);
    const activeMaxMs = isNitro ? (maxSpeedMs * engineMult * 1.04 * nitroMult) : (cruiseCapMs * engineMult);

    let driveForce = 0;
    let brakeForce = 0;
    const wantGas = keys.gas || isNitro;
    throttleSmooth += ((wantGas ? 1 : 0) - throttleSmooth) * (1 - Math.exp(-3.6 * dt));
    if (wantGas) {
      if (forwardVel < activeMaxMs) {
        // Gentle progressive acceleration for effortless city & sightseeing control; strong pull on Shift Nitro!
        const limiter = Math.max(0, 1 - Math.pow(forwardVel / activeMaxMs, 4));
        const accelScale = isNitro ? (1.15 * nitroMult) : (0.56 * Math.max(0.28, throttleSmooth));
        driveForce = spec.engineForce * engineMult * torqueCurve * accelScale * (0.14 + 0.86 * limiter);
      }
    } else if (keys.brake) {
      if (forwardVel > 1.0) {
        brakeForce = spec.brakeForce * gripMult;
      } else {
        driveForce = -spec.engineForce * 0.34;
        if (forwardVel < -8.5) driveForce = 0;
      }
    }

    _fwd.set(-Math.sin(heading), 0, -Math.cos(heading));
    _right.set(Math.cos(heading), 0, -Math.sin(heading));
    // Accurate slope gravity on BOTH Ring Road and steep Prithvi/BP mountain highways!
    const slopeSin = (activeFrame.tangent.y || 0) * _fwd.dot(activeFrame.tangent);
    const hillForce = -spec.mass * 9.81 * slopeSin * 0.95;

    const aeroDrag = 0.5 * 1.08 * spec.dragArea * forwardVel * Math.abs(forwardVel);
    const crr = isOffRoad ? 0.052 : isMuglinGravel ? 0.026 : 0.015;
    const rollingRes = crr * spec.mass * 9.81 * Math.sign(forwardVel);
    const brakeSign = Math.sign(forwardVel) * brakeForce;

    const netLong = driveForce + hillForce - aeroDrag - rollingRes - brakeSign;
    let longAccel = netLong / spec.mass;
    if (!wantGas && !keys.brake && Math.abs(forwardVel) < 0.6) {
      forwardVel = 0;
      longAccel = 0;
    } else {
      forwardVel += longAccel * dt;
      // Hard speed limiter per vehicle!
      if (forwardVel > activeMaxMs) {
        forwardVel += (activeMaxMs - forwardVel) * (1 - Math.exp(-8 * dt));
      }
    }

    const speedKmh = Math.abs(forwardVel) * 3.6;

    // === 2. Smooth Steering, Drift & Gorge Cliff-Edge Fall Detection ===
    const maxLock = Math.max(0.26, 0.56 - (absSpeed / 75) * 0.24);
    const targetSteer = steerInput * maxLock;
    steerAngle += (targetSteer - steerAngle) * (1 - Math.exp(-(steerInput !== 0 ? 7.5 : 10.5) * dt));

    const isDrifting = keys.drift && absSpeed > 11 && (Math.abs(steerInput) > 0 || Math.abs(lateralVel) > 2.2);
    const wetGripMult = isRaining ? 0.82 : 1.0;
    const surfaceGripMult = (isOffRoad ? spec.offroadGrip : isMuglinGravel ? 0.88 : 1.0) * wetGripMult;
    const activeGrip = (isDrifting ? spec.driftGrip : spec.grip) * surfaceGripMult * gripMult;

    const speedTurnScale = Math.min(1, absSpeed / 6.5) * Math.sign(forwardVel || 1);
    const yawRate = -steerAngle * spec.steerRate * speedTurnScale * (isDrifting ? 1.32 : 1.0);
    heading += yawRate * dt;

    lateralVel += yawRate * forwardVel * (isDrifting ? 0.34 : 0.12) * dt;
    lateralVel *= Math.exp(-activeGrip * dt);

    const targetSlip = isDrifting ? -steerAngle * 0.48 : -steerAngle * 0.08;
    slipAngle += (targetSlip - slipAngle) * (1 - Math.exp(-8 * dt));

    _fwd.set(-Math.sin(heading), 0, -Math.cos(heading));
    _right.set(Math.cos(heading), 0, -Math.sin(heading));
    playerPos.addScaledVector(_fwd, forwardVel * dt);
    playerPos.addScaledVector(_right, lateralVel * dt);
    resolveObstacles(playerPos, spec.radius, true);
    clampToPlayableWorld(playerPos, true);

    // Smooth Interpolated Ground Elevation across Bounded Plazas, Ring Road, Prithvi/Pokhara, BP/Sindhuli & Valleys!
    let plazaHitY = null;
    for (let pi = 0; pi < WALKABLE_PLAZAS.length; pi++) {
      const pl = WALKABLE_PLAZAS[pi];
      if (Math.abs(playerPos.x - pl.cx) <= pl.hw + 2.0 && Math.abs(playerPos.z - pl.cz) <= pl.hd + 2.0) {
        plazaHitY = pl.y + 0.06;
        break;
      }
    }
    let targetY;
    if (plazaHitY !== null) {
      targetY = plazaHitY;
    } else if (useExtraRoad && extraHit.frame) {
      const fArr = extraHit.road.frames;
      const nIdx = Math.min(fArr.length - 1, extraHit.idx + 1);
      const f0 = fArr[extraHit.idx];
      const f1 = fArr[nIdx];
      const segVec = _slope.subVectors(f1.pos, f0.pos);
      const segLenSq = Math.max(0.01, segVec.x * segVec.x + segVec.z * segVec.z);
      const tProj = Math.max(0, Math.min(1, ((playerPos.x - f0.pos.x) * segVec.x + (playerPos.z - f0.pos.z) * segVec.z) / segLenSq));
      targetY = f0.pos.y + (f1.pos.y - f0.pos.y) * tProj + extraHit.road.yBias;
    } else if (absLat <= SHOULDER_HALF_W + 2) {
      const segVec = _slope.subVectors(nextFrame.pos, frame.pos);
      const segLenSq = Math.max(0.01, segVec.x * segVec.x + segVec.z * segVec.z);
      const tProj = Math.max(0, Math.min(1, ((playerPos.x - frame.pos.x) * segVec.x + (playerPos.z - frame.pos.z) * segVec.z) / segLenSq));
      targetY = frame.pos.y + (nextFrame.pos.y - frame.pos.y) * tProj + (isOffRoad ? -0.04 : 0.05);
    } else if (inKtmValley) {
      targetY = KTM_Y - 0.04;
    } else if (inPokharaPlain) {
      targetY = 8.12;
    } else {
      targetY = activeFrame.pos.y - 0.05;
    }
    playerPos.y += (targetY - playerPos.y) * (1 - Math.exp(-16 * dt));

    // Accurate Geographic Water/Gorge Plunge Detection (Trimmed Phewa Basin, Trishuli North, Sunkoshi River Valley ONLY!)
    if (plazaHitY === null && !inKtmValley && useExtraRoad && extraHit.road && extraHit.road.isHighway && extraHit.frame) {
      const hLat = _toP.subVectors(playerPos, extraHit.frame.pos).dot(extraHit.frame.right);
      const uH = extraHit.frame.t || 0;
      const inPhewaDrop = extraHit.road.id === 'prithvi' && uH >= 0.56 && uH <= 0.84 && hLat < -(SHOULDER_HALF_W + 2.0);
      const inTrishuliDrop = extraHit.road.id === 'prithvi' && uH >= 0.16 && uH <= 0.46 && hLat > (SHOULDER_HALF_W + 2.0);
      const inSunkoshiDrop = extraHit.road.id === 'bp' && uH >= 0.38 && uH <= 0.62 && hLat < -(SHOULDER_HALF_W + 2.0);
      if (inPhewaDrop || inTrishuliDrop || inSunkoshiDrop) {
        triggerRiverFall(_fwd, _right, inPhewaDrop ? 'pokhara' : inTrishuliDrop ? 'muglin' : 'sindhuli');
        renderer.render(scene, camera);
        return;
      }
      // Muglin LEFT (South) rocky cliff wall clamp
      if (extraHit.road.id === 'prithvi' && uH >= 0.16 && uH <= 0.46 && hLat < -(SHOULDER_HALF_W - spec.radius * 0.65)) {
        const minB = -(SHOULDER_HALF_W - spec.radius * 0.65);
        playerPos.addScaledVector(extraHit.frame.right, minB - hLat);
        if (spec.isBike && !isBikeCrashed && bikeCrashGrace <= 0 && Math.abs(forwardVel) >= 22.0) {
          triggerBikeFall(extraHit.frame.right.x, extraHit.frame.right.z, Math.abs(forwardVel), 'CLIFF WALL WIPEOUT');
          renderer.render(scene, camera);
          return;
        }
        forwardVel *= 0.86;
        lateralVel *= -0.25;
        shakeTimer = Math.max(shakeTimer, 0.12);
      }
    }

    // === Anti-Stick Realistic Two-Vehicle Rigid-Body Momentum Impact Physics ===
    for (const ai of aiTraffic) {
      const dx = playerPos.x - ai.mesh.position.x;
      const dz = playerPos.z - ai.mesh.position.z;
      const dist = Math.hypot(dx, dz);
      const minSep = spec.radius + ai.radius + 0.15;
      if (dist < minSep) {
        // Guaranteed non-zero 2D collision normal pointing from AI -> Player (never gets stuck at dist=0!)
        const nx = dist > 0.02 ? dx / dist : _right.x;
        const nz = dist > 0.02 ? dz / dist : _right.z;
        const overlap = minSep - dist + 0.32;

        // Mass-weighted separation (100% resolves overlap THIS frame so vehicles NEVER glue together!)
        const totalM = spec.mass + ai.mass;
        const playerShare = ai.mass / totalM;
        const aiShare = spec.mass / totalM;

        const pPush = overlap * (0.45 + playerShare * 0.55);
        const aPush = overlap * (0.45 + aiShare * 0.55);
        playerPos.x += nx * pPush;
        playerPos.z += nz * pPush;
        ai.knockX -= nx * aPush;
        ai.knockZ -= nz * aPush;
        ai.mesh.position.x -= nx * aPush;
        ai.mesh.position.z -= nz * aPush;

        // Cancel closing velocity along the impact normal so holding W doesn't re-stick!
        const pVx = _fwd.x * forwardVel + _right.x * lateralVel;
        const pVz = _fwd.z * forwardVel + _right.z * lateralVel;
        const closingVel = pVx * nx + pVz * nz; // negative means moving INTO the AI car
        if (closingVel < 0) {
          const bounce = -closingVel * (1.28 + 0.25 * playerShare);
          const newVx = pVx + nx * bounce;
          const newVz = pVz + nz * bounce;
          forwardVel = newVx * _fwd.x + newVz * _fwd.z;
          lateralVel = newVx * _right.x + newVz * _right.z;
        }

        if (ai.hitCooldown <= 0) {
          ai.hitCooldown = 0.26;
          const directSlam = Math.max(0, -closingVel);
          const impactSpeed = Math.max(4, directSlam + 3);
          const hitSideDot = nx * _right.x + nz * _right.z;

          // 1. Smooth anti-stick recoil (gentle on light brush, dramatic on hard slam!)
          const intensity = Math.min(1.0, directSlam / 14.0);
          heading += hitSideDot * (0.04 + 0.20 * playerShare * intensity);
          suspVel = -(0.8 + 3.2 * playerShare * intensity);
          bodyRoll += hitSideDot * (0.04 + 0.16 * playerShare * intensity);
          shakeTimer = Math.min(0.38, 0.08 + impactSpeed * 0.006);

          // 2. AI vehicle knockback, fishtail spinout, suspension rock & stun (scaled to real impact!)
          const aiImpulse = impactSpeed * (0.45 + 1.35 * aiShare);
          ai.knockVx += -nx * aiImpulse;
          ai.knockVz += -nz * aiImpulse;
          ai.knockYawVel += (hitSideDot >= 0 ? -1 : 1) * (1.2 + 4.8 * aiShare * intensity);
          ai.knockRollVel += (hitSideDot >= 0 ? 1 : -1) * (1.4 + 4.2 * aiShare * intensity);
          ai.stunTimer = directSlam >= 7 ? (1.4 + 1.2 * aiShare) : 0.45;

          // 3. 3D Impact Sparks & Smoke at contact midpoint (pooled zero-leak geometry for 4GB RAM!)
          if (directSlam >= 5) {
            const midX = (playerPos.x + ai.mesh.position.x) * 0.5;
            const midY = playerPos.y + 0.9;
            const midZ = (playerPos.z + ai.mesh.position.z) * 0.5;
            const sparkCount = isLowRAM ? 6 : 10;
            for (let sp = 0; sp < sparkCount; sp++) {
              const isSpark = sp < sparkCount - 2;
              const pm = new THREE.Mesh(isSpark ? sharedSparkGeo : sharedSmokeGeo, isSpark ? sharedSparkMat : sharedSmokeMat);
              pm.position.set(midX, midY, midZ);
              scene.add(pm);
              particles.push({
                mesh: pm,
                vx: (Math.random() - 0.5) * 14,
                vy: 2.5 + Math.random() * 8,
                vz: (Math.random() - 0.5) * 14,
                grav: isSpark ? -16 : -1,
                life: isSpark ? 0.42 : 0.65,
              });
            }
          }

          if (directSlam >= 3.5) {
            window.horizonAudio.playCrash();
            if (directSlam >= 9.0) breakSkillChain();
          }
          // Only eject bike rider on a GENUINE high-speed head-on slam (~80 km/h+), NEVER on light touch or grazing!
          if (spec.isBike && !isBikeCrashed && bikeCrashGrace <= 0 && directSlam >= 22.0) {
            triggerBikeFall(nx, nz, directSlam, `HIT ${CAR_SPECS[ai.key].name.toUpperCase()}`);
            break;
          }
        }
      }
    }

    // Also collide cleanly with Parked Vehicles (so you don't drive through cars you exited!)
    for (const pv of parkedVehicles) {
      const dx = playerPos.x - pv.pos.x;
      const dz = playerPos.z - pv.pos.z;
      const dist = Math.hypot(dx, dz);
      const minSep = spec.radius + pv.radius + 0.12;
      if (dist < minSep) {
        const nx = dist > 0.02 ? dx / dist : _right.x;
        const nz = dist > 0.02 ? dz / dist : _right.z;
        const overlap = minSep - dist + 0.25;
        playerPos.x += nx * overlap * 0.7;
        playerPos.z += nz * overlap * 0.7;
        pv.pos.x -= nx * overlap * 0.3;
        pv.pos.z -= nz * overlap * 0.3;
        pv.mesh.position.copy(pv.pos);

        const pVx = _fwd.x * forwardVel + _right.x * lateralVel;
        const pVz = _fwd.z * forwardVel + _right.z * lateralVel;
        const closing = pVx * nx + pVz * nz;
        if (closing < 0) {
          if (spec.isBike && !isBikeCrashed && bikeCrashGrace <= 0 && (-closing) >= 22.0) {
            triggerBikeFall(nx, nz, -closing, `HIT PARKED ${CAR_SPECS[pv.key].name.toUpperCase()}`);
            break;
          }
          const bounce = -closing * 1.25;
          const nvx = pVx + nx * bounce;
          const nvz = pVz + nz * bounce;
          forwardVel = nvx * _fwd.x + nvz * _fwd.z;
          lateralVel = nvx * _right.x + nvz * _right.z;
          window.horizonAudio.playCrash();
          shakeTimer = 0.18;
        }
      }
    }

    // === 3. Suspension, Slope Pitch & Roll ===
    const bumpAmp = isOffRoad ? 0.048 : isMuglinGravel ? 0.022 : 0.008;
    const roadBump = Math.sin(roadTime * Math.max(8, absSpeed * 1.05)) * bumpAmp * Math.min(1, absSpeed / 18);
    suspVel += (-85 * suspY - 11 * suspVel) * dt;
    suspY += suspVel * dt;

    const roadSlopePitch = Math.asin(Math.max(-0.35, Math.min(0.35, slopeSin)));
    const accelPitch = Math.max(-0.065, Math.min(0.065, (longAccel / 12) * spec.pitchFactor));
    bodyPitch += (roadSlopePitch + accelPitch - bodyPitch) * (1 - Math.exp(-9 * dt));

    const targetRoll = spec.isBike
      ? Math.max(-0.46, Math.min(0.46, -steerAngle * spec.rollFactor * Math.min(1.5, absSpeed / 16) * 2.1))
      : Math.max(-0.13, Math.min(0.13, yawRate * (absSpeed / 22) * spec.rollFactor));
    bodyRoll += (targetRoll - bodyRoll) * (1 - Math.exp(-9 * dt));

    // Bike Wheelie Physics + Exhaust Backfire Pop + Dynamic Red Brake Lights!
    const targetWheelie = (spec.isBike && isNitro && speedKmh > 25 && speedKmh < 140) ? 0.34 : 0;
    wheeliePitch += (targetWheelie - wheeliePitch) * (1 - Math.exp(-7 * dt));
    if (spec.isBike && wheeliePitch > 0.16) {
      addSkill(135 * dt, 'KATHMANDU WHEELIE! 🏍️');
    }
    if (wasNitroPrev && !isNitro && spec.isBike && speedKmh > 45) {
      window.horizonAudio.playExhaustPop();
    }
    wasNitroPrev = isNitro;
    brakeGlowMat.opacity = (keys.brake || isDrifting) ? 0.85 : 0.0;

    playerRoot.position.copy(playerPos);
    playerRoot.rotation.set(0, heading + slipAngle, 0);
    playerBody.position.y = suspY + roadBump;
    playerBody.rotation.set(bodyPitch + wheeliePitch, 0, bodyRoll);

    const wheelDelta = (forwardVel / spec.wheelRadius) * dt;
    for (const w of playerWheelMeshes) w.rotation.x -= wheelDelta;

    // Nitro, Dust & Skill Chains
    if (isNitro) {
      nitro = Math.max(0, nitro - 24 * dt);
      shakeTimer = Math.max(shakeTimer, 0.04);
    } else {
      nitro = Math.min(100, nitro + (isDrifting ? 15 : 5) * dt);
    }
    nitroVignette.classList.toggle('active', isNitro);
    nitroFlames.forEach((fl) => {
      fl.visible = isNitro;
      if (isNitro) fl.scale.y = 0.8 + Math.random() * 0.65;
    });

    window.horizonAudio.updateEngine(rpmNorm, isDrifting, isNitro, spec.audioType);

    if (isDrifting) {
      if (Math.random() < 0.65) spawnWheelDust(isOffRoad || isMuglinGravel);
      const driftLbl = frame.region === 'sindhuli' ? 'SINDHULI HAIRPIN DRIFT! 🏔️' : isOffRoad ? 'MUGLIN DIRT DRIFT! 🪨' : 'RING ROAD DRIFT! 💨';
      addSkill(160 * dt, driftLbl);
    } else if (isOffRoad && speedKmh > 40) {
      if (Math.random() < 0.45) spawnWheelDust(true);
      const offLbl = frame.region === 'sindhuli' ? 'SINDHULI OFF-ROAD! 🏔️' : frame.region === 'muglin' ? 'MUGLIN OFF-ROAD! 🪨' : 'SHOULDER RALLY! 💨';
      addSkill(85 * dt, offLbl);
    } else if (speedKmh > spec.maxSpeedKmh * 0.92) {
      addSkill(80 * dt, 'TOP SPEED CRUISE! ⚡');
    }

    if (skillTimer > 0) {
      skillTimer -= dt;
      if (skillTimer <= 0) bankSkillChain();
    }

    odometerKm += (absSpeed * dt) / 1000;
    score += absSpeed * dt * 0.8;

    if (hornCooldown > 0) hornCooldown -= dt;
    if (shakeTimer > 0) shakeTimer -= dt;

    // === Critically-Damped Chase Camera + ZERO-LAG 3D Nepal RHD Cockpit First-Person View ===
    // CRITICAL: Update playerRoot world matrix FIRST so playerBody.matrixWorld is NEVER 1 frame stale!
    playerRoot.updateMatrixWorld(true);

    const mode = CAM_MODES[camIndex];
    const isCockpit = mode === 'COCKPIT';
    cockpitGroup.visible = isCockpit && !spec.isBike;
    if (activeVehicleMesh) activeVehicleMesh.visible = !isCockpit || spec.isBike;

    if (driveOrbitIdle > 0) {
      driveOrbitIdle -= dt;
    } else if (Math.abs(forwardVel) >= 1.5 || !isMouseLocked) {
      driveOrbitYaw *= Math.exp(-4.5 * dt);
      driveOrbitPitch += (0.14 - driveOrbitPitch) * (1 - Math.exp(-4.5 * dt));
    }

    if (isCockpit) {
      const headYaw = Math.max(-1.45, Math.min(1.45, driveOrbitYaw));
      const headPitch = Math.max(-0.36, Math.min(0.46, driveOrbitPitch - 0.14));
      if (spec.isBike) {
        // Motorcycle Helmet First-Person View (leaning into turns + free mouse head-look!)
        const eyeOffset = _toP.set(0, 1.56 + suspY * 0.35, -0.34);
        camera.position.copy(eyeOffset).applyMatrix4(playerBody.matrixWorld);
        const lookLocal = _lookTarget.set(
          steerAngle * 4.0 - Math.sin(headYaw) * 32,
          1.44 - bodyPitch * 1.8 - Math.sin(headPitch) * 26,
          -0.34 - Math.cos(headYaw) * 32
        );
        lookLocal.applyMatrix4(playerBody.matrixWorld);
        camera.lookAt(lookLocal);
      } else {
        if (steeringWheelMesh) {
          steeringWheelMesh.rotation.z = -steerAngle * 3.4;
        }
        // Locked 0.000mm inside the 3D RHD driver's seat + free mouse head-look!
        const eyeOffset = _toP.set(0.36 + bodyRoll * 0.18, 1.43 + suspY * 0.35, -0.20);
        camera.position.copy(eyeOffset).applyMatrix4(playerBody.matrixWorld);
        const lookLocal = _lookTarget.set(
          0.36 + steerAngle * 3.5 - Math.sin(headYaw) * 32,
          1.33 - bodyPitch * 1.8 - Math.sin(headPitch) * 26,
          -0.20 - Math.cos(headYaw) * 32
        );
        lookLocal.applyMatrix4(playerBody.matrixWorld);
        camera.lookAt(lookLocal);
      }

      const cockpitFov = 64 + (speedKmh / 260) * 6 + (isNitro ? 2.5 : 0);
      camera.fov += (cockpitFov - camera.fov) * (1 - Math.exp(-8 * dt));
      camera.updateProjectionMatrix();
    } else {
      const targetFov = 61 + (speedKmh / 260) * 16 + (isNitro ? 6 : 0);
      camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-7 * dt));
      camera.updateProjectionMatrix();

      const distMult = mode === 'FAR' ? 1.32 : 1.0;
      if (Math.abs(driveOrbitYaw) > 0.015 || Math.abs(driveOrbitPitch - 0.14) > 0.015) {
        const orbitR = spec.camDist * distMult;
        const orbAng = heading + driveOrbitYaw;
        _camTarget.set(
          playerPos.x + Math.sin(orbAng) * orbitR,
          playerPos.y + (spec.camHeight + 0.65) * distMult + Math.sin(driveOrbitPitch) * 2.8,
          playerPos.z + Math.cos(orbAng) * orbitR
        );
        _lookTarget.copy(playerPos);
        _lookTarget.y += 1.4;
      } else {
        _camTarget.copy(playerPos).addScaledVector(_fwd, -spec.camDist * distMult);
        _camTarget.y += (spec.camHeight + 0.65) * distMult + suspY * 0.25;
        _lookTarget.copy(playerPos).addScaledVector(_fwd, 26);
        _lookTarget.y += 1.8;
      }

      if (shakeTimer > 0) {
        _camTarget.x += (Math.random() - 0.5) * 0.2;
        _camTarget.y += (Math.random() - 0.5) * 0.16;
      }

      const camSmooth = 1 - Math.exp(-10.5 * dt);
      camera.position.lerp(_camTarget, camSmooth);
      camera.lookAt(_lookTarget);
    }

    sunLight.position.set(
      playerPos.x + currentSunDir.x * 135,
      playerPos.y + Math.max(25, currentSunDir.y * 135),
      playerPos.z + currentSunDir.z * 135
    );
    sunLight.target.position.copy(playerPos);

    // === HUD Updates ===
    hudScore.textContent = Math.floor(score).toLocaleString();
    hudRupees.textContent = `Rs. ${rupees.toLocaleString()}`;
    hudDist.textContent = `${odometerKm.toFixed(2)} km`;
    hudSpeed.textContent = String(Math.round(speedKmh));
    hudGear.textContent = String(currentGear);

    // === Live Chowk / Highway Zone Pill, Provincial Plate & Active Region ===
    const curChowk = getNearestChowk(playerPos);
    if (useExtraRoad && extraHit.road && !extraHit.road.isHighway) {
      zonePill.textContent = `${extraHit.road.name} · ${extraHit.road.np}`;
    } else if (inKtmValley && absLat > 16 && !onExtraRoad) {
      zonePill.textContent = 'CENTRAL KATHMANDU · FREE ROAM';
    } else {
      zonePill.textContent = `${curChowk.en} · ${curChowk.np}`;
    }
    document.querySelectorAll('.ft-btn').forEach((b) => b.classList.toggle('active', b.dataset.region === activeRegion));

    // Animate & check active Quest
    beaconRing.rotation.z += dt * 2.2;
    const q = QUESTS[activeQuestIdx % QUESTS.length];
    if (q.type === 'goto') {
      const target = getChowkById(q.targetChowk);
      const distM = playerPos.distanceTo(target.worldPos);
      questDescEl.textContent = `Drive to ${target.en} (${(distM / 1000).toFixed(2)} km)`;
      questBarFill.style.width = `${Math.max(5, Math.min(100, (1 - distM / 900) * 100))}%`;
      if (distM < 24) completeCurrentQuest();
    } else if (q.type === 'speed') {
      const target = getChowkById(q.targetChowk);
      const distM = playerPos.distanceTo(target.worldPos);
      const reqKmh = Math.round(spec.maxSpeedKmh * 0.75);
      questDescEl.textContent = `Pass ${target.en} at ${reqKmh}+ km/h (${(distM / 1000).toFixed(2)} km)`;
      questBarFill.style.width = `${Math.min(100, (speedKmh / reqKmh) * 100)}%`;
      if (distM < 32 && speedKmh >= reqKmh) completeCurrentQuest();
    } else if (q.type === 'drift') {
      if (activeRegion === q.targetRegion && isDrifting) {
        questProgress += 160 * dt;
      }
      questDescEl.textContent = `Drift on Sindhuli BP Hwy: ${Math.round(questProgress)} / ${q.goal} pts`;
      questBarFill.style.width = `${Math.min(100, (questProgress / q.goal) * 100)}%`;
      if (questProgress >= q.goal) completeCurrentQuest();
    }

    if (isOffRoad) {
      surfacePill.textContent = 'OFF-ROAD DIRT';
      surfacePill.classList.add('offroad');
    } else if (isMuglinGravel) {
      surfacePill.textContent = 'MUGLIN GRAVEL';
      surfacePill.classList.add('offroad');
    } else {
      surfacePill.textContent = 'ASPHALT';
      surfacePill.classList.remove('offroad');
    }

    tachArc.style.strokeDasharray = `${(rpmNorm * 348).toFixed(1)} 465`;
    tachArc.style.stroke = rpmNorm > 0.85 ? '#f5b700' : spec.isEV ? '#38bdf8' : '#e11d48';
    nitroArc.style.strokeDasharray = `${((nitro / 100) * 273).toFixed(1)} 365`;
    if (mobileSpeedEl) {
      mobileSpeedEl.textContent = `${Math.round(speedKmh)}`;
    }
    if (asphaltNitroFill) {
      asphaltNitroFill.style.width = `${Math.max(0, Math.min(100, nitro)).toFixed(1)}%`;
      asphaltNitroFill.classList.toggle('shockwave', isNitro || nitro >= 98);
    }
    if (asphaltNitroLbl) {
      asphaltNitroLbl.textContent = isNitro ? 'SHOCKWAVE ACTIVE' : nitro >= 98 ? 'SHOCKWAVE READY' : `NITRO ${Math.round(nitro)}%`;
    }

    if (skillPts > 0) {
      skillLabelEl.textContent = skillLabel;
      skillPointsEl.textContent = Math.round(skillPts).toLocaleString();
      skillMultEl.textContent = skillMult.toFixed(1);
      skillBarFill.style.width = `${Math.max(0, (skillTimer / 3.2) * 100)}%`;
    }

    try { drawMiniMap(); } catch (_) {}
    renderer.render(scene, camera);
  }

  animate();
})();
