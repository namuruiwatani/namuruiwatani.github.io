import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface OpticalImagePlateProps {
  src: string;
  alt: string;
  aspectClassName?: string;
  className?: string;
  fallbackKanji?: string;
  fallbackTitle?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  frameClassName?: string;
}

const CANVAS_PAD = 1.08;
const INTRO_DURATION = 1.55;

function easeIntroProgress(t: number): number {
  const s = t * t * (3.0 - 2.0 * t);
  const c = t < 0.5 ? 4.0 * t * t * t : 1.0 - Math.pow(-2.0 * t + 2.0, 3.0) / 2.0;
  return s * 0.45 + c * 0.55;
}

function smoothstepJs(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function detectSoftwareGl(): boolean {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2') || probe.getContext('webgl');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const rendererName = String(gl.getParameter(param) || '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  varying float vBend;

  uniform vec2 uPtr;
  uniform vec2 uVel;
  uniform float uHover;
  uniform float uAspect;
  uniform float uIntroProgress;
  uniform float uIntroActive;
  uniform float uIntroStrength;

  float introCurve(float perp, float prog) {
    return -0.095 * perp * perp
      + 0.022 * sin(perp * 4.2 + prog * 2.8)
      + 0.008 * cos(perp * 7.1 - prog * 2.0);
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    vec2 aspect = vec2(uAspect, 1.0);
    vec2 delta = (uv - uPtr) * aspect;
    float dist = length(delta);
    float lens = exp(-dist * dist * 5.0) * uHover;

    vec2 direction = dist > 0.0001 ? delta / dist : vec2(0.0);
    vec2 velocity = clamp(uVel, vec2(-1.5), vec2(1.5));
    float speed = length(velocity);
    vec2 velocityDir = speed > 0.0001 ? normalize(velocity) : vec2(0.0);
    float facing = dot(direction, velocityDir);

    float lensEdge = exp(-pow(dist - 0.22, 2.0) * 95.0);
    float edgeDepth = lensEdge * uHover * 0.004;

    pos.xy += direction * (lens * 0.008);
    pos.xy -= velocityDir * (lens * speed * 0.002);
    pos.z += lens * (0.016 + speed * 0.004) + edgeDepth + facing * lens * speed * 0.0006;

    float diag = (1.0 - uv.x) * 0.54 + uv.y * 0.46;
    float perp = (uv.x - 0.5) * 0.46 + (uv.y - 0.5) * 0.54;
    float front = mix(-0.22, 1.24, uIntroProgress);
    float s = (diag + introCurve(perp, uIntroProgress)) - front;

    float frontSheet = exp(-pow(s / 0.115, 2.0));
    float wakeSheet = exp(-pow((s + 0.14) / 0.22, 2.0)) * smoothstep(0.10, -0.05, s);
    float introLift = (frontSheet * 0.036 + wakeSheet * 0.012) * uIntroActive * uIntroStrength;

    pos.z += introLift;

    vBend = lens * 0.016 + edgeDepth + introLift * 0.55;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;
  varying float vBend;

  uniform sampler2D uTex;
  uniform vec2 uRes;
  uniform vec2 uTexRes;
  uniform vec2 uPtr;
  uniform vec2 uVel;
  uniform float uHover;
  uniform float uIntroProgress;
  uniform float uIntroActive;
  uniform float uIntroStrength;

  vec2 coverUv(vec2 uv, vec2 res, vec2 texRes) {
    float rs = res.x / max(res.y, 1.0);
    float ts = texRes.x / max(texRes.y, 1.0);
    vec2 scale = rs > ts ? vec2(1.0, ts / rs) : vec2(rs / ts, 1.0);
    return (uv - 0.5) * scale + 0.5;
  }

  vec2 safeUv(vec2 uv) {
    return clamp(uv, vec2(0.001), vec2(0.999));
  }

  vec2 evaluateIntroRefraction(
    vec2 uv,
    float aspectX,
    out float crestHighlight,
    out float chromaMask
  ) {
    float diag = (1.0 - uv.x) * 0.54 + uv.y * 0.46;
    float perp = (uv.x - 0.5) * 0.46 + (uv.y - 0.5) * 0.54;

    float phase = uIntroProgress * 2.8;
    float curve = -0.095 * perp * perp
      + 0.022 * sin(perp * 4.2 + phase)
      + 0.008 * cos(perp * 7.1 - uIntroProgress * 2.0);

    float dCurve = -0.19 * perp
      + 0.0924 * cos(perp * 4.2 + phase)
      - 0.0568 * sin(perp * 7.1 - uIntroProgress * 2.0);

    float front = mix(-0.22, 1.24, uIntroProgress);
    float s = (diag + curve) - front;

    vec2 gradS = vec2(-0.54, 0.46) + vec2(0.46, 0.54) * dCurve;
    float gradLen = max(length(gradS), 0.0001);
    vec2 normalDir = gradS / gradLen;
    vec2 tangentDir = vec2(-normalDir.y, normalDir.x);

    float wPrimary = 0.095;
    float sn = s / wPrimary;
    float ridge = exp(-sn * sn);
    float slopePrimary = -2.0 * sn * ridge;

    float wInner = 0.042;
    float si = s / wInner;
    float innerEdge = exp(-si * si);
    float slopeInner = -2.0 * si * innerEdge;

    float trailingMask = smoothstep(0.08, -0.06, s);
    float wake = exp(-pow((s + 0.145) / 0.21, 2.0)) * trailingMask;
    float unevenGlass = sin(perp * 5.8 + s * 7.5 + phase) * 0.35 + cos(perp * 3.1 - s * 4.0) * 0.25;

    float edgeFade =
      smoothstep(0.0, 0.035, uv.x) *
      smoothstep(0.0, 0.035, 1.0 - uv.x) *
      smoothstep(0.0, 0.035, uv.y) *
      smoothstep(0.0, 0.035, 1.0 - uv.y);

    float env = uIntroActive * uIntroStrength * mix(0.28, 1.0, edgeFade);

    float normalShift = (slopePrimary * 0.0175 + slopeInner * 0.0095 - wake * 0.0065) * env;
    float tangentShift = (ridge * unevenGlass * 0.0085 + wake * unevenGlass * 0.0045) * env;

    vec2 rawDisp = normalDir * normalShift + tangentDir * tangentShift;
    vec2 isoScale = vec2(1.0 / max(aspectX, 0.6), 1.0);

    crestHighlight = (innerEdge * 0.038 + ridge * 0.014 - wake * 0.010) * env;
    chromaMask = pow(clamp(abs(slopePrimary) * 0.72 + abs(slopeInner) * 0.58, 0.0, 1.0), 1.35) * env;

    return rawDisp * isoScale;
  }

  void main() {
    float aspectX = uRes.x / max(uRes.y, 1.0);
    vec2 aspect = vec2(aspectX, 1.0);
    vec2 baseUv = coverUv(vUv, uRes, uTexRes);

    vec2 delta = (vUv - uPtr) * aspect;
    float dist = length(delta);
    vec2 direction = dist > 0.0001 ? delta / dist : vec2(0.0);

    vec2 velocity = clamp(uVel, vec2(-1.5), vec2(1.5));
    float speed = length(velocity);
    vec2 velocityDir = speed > 0.0001 ? normalize(velocity) : vec2(0.0);

    float lens = exp(-dist * dist * 5.0) * uHover;
    float lensEdge = exp(-pow(dist - 0.22, 2.0) * 95.0) * uHover;

    float radial = lens * 0.013;
    float facing = dot(direction, velocityDir);
    float directional = facing * lens * speed * 0.0055;
    float trailing = max(0.0, -dot(delta, velocityDir));
    float wake = exp(-trailing * trailing * 13.0) * lens * speed * 0.0028;

    vec2 lensDisp = direction * (radial + directional + lensEdge * 0.002) - velocityDir * wake;

    float introHighlight = 0.0;
    float introChromaMask = 0.0;
    vec2 introDisp = uIntroActive > 0.0005
      ? evaluateIntroRefraction(vUv, aspectX, introHighlight, introChromaMask)
      : vec2(0.0);

    vec2 totalDisp = lensDisp + introDisp;
    vec2 refractedUv = baseUv + totalDisp;

    float lensChroma = lensEdge * 0.0014 + lens * speed * 0.0006;
    vec2 introDir = normalize(vec2(-0.54, 0.46));
    vec2 chromaOffset = direction * lensChroma + introDir * (introChromaMask * 0.0026 / max(aspectX, 0.6));

    float red = texture2D(uTex, safeUv(refractedUv + chromaOffset)).r;
    float green = texture2D(uTex, safeUv(refractedUv)).g;
    float blue = texture2D(uTex, safeUv(refractedUv - chromaOffset)).b;

    vec3 color = vec3(red, green, blue);

    float luma = dot(color, vec3(0.299, 0.587, 0.114));
    float sheenScale = mix(1.0, 0.36, smoothstep(0.65, 0.96, luma));

    float lensHighlight = (lensEdge * 0.022 + lens * speed * 0.002) * sheenScale;
    color += vec3(lensHighlight + introHighlight * sheenScale + vBend * 0.08 * sheenScale);

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

export const OpticalImagePlate: React.FC<OpticalImagePlateProps> = ({
  src,
  alt,
  aspectClassName = 'aspect-[16/10]',
  className = '',
  fallbackKanji = '作',
  fallbackTitle = 'Work Plate',
  width = 1600,
  height = 1000,
  priority = false,
  frameClassName = '',
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const introRef = useRef({
    active: false,
    raw: 0,
  });
  const pointerRef = useRef({
    x: 0.5,
    y: 0.5,
    tx: 0.5,
    ty: 0.5,
    vx: 0,
    vy: 0,
    svx: 0,
    svy: 0,
    lastTx: 0.5,
    lastTy: 0.5,
    active: 0,
  });
  const startLoopRef = useRef<(() => void) | null>(null);
  const [imgError, setImgError] = useState(false);
  const [glReady, setGlReady] = useState(false);
  const [effectVisible, setEffectVisible] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  useEffect(() => {
    if (imgError) return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const wrap = wrapRef.current;
    const mount = mountRef.current;
    if (!wrap || !mount) return;

    const isSoftwareGl = detectSoftwareGl();

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'default',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
    const canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    mount.appendChild(canvas);

    const scene = new THREE.Scene();
    const fov = 34;
    const camera = new THREE.PerspectiveCamera(fov, 16 / 10, 0.1, 20);
    const camZ = (0.5 * CANVAS_PAD) / Math.tan(THREE.MathUtils.degToRad(fov * 0.5));
    camera.position.set(0, 0, camZ);

    const uTex = { value: null as THREE.Texture | null };
    const uRes = { value: new THREE.Vector2(1, 1) };
    const uTexRes = { value: new THREE.Vector2(16, 10) };
    const uPtr = { value: new THREE.Vector2(0.5, 0.5) };
    const uVel = { value: new THREE.Vector2(0, 0) };
    const uHover = { value: 0 };
    const uAspect = { value: 1.6 };
    const uIntroProgress = { value: 0 };
    const uIntroActive = { value: 0 };
    const uIntroStrength = { value: 1.0 };

    const geometry = new THREE.PlaneGeometry(1, 1, 64, 40);
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTex,
        uRes,
        uTexRes,
        uPtr,
        uVel,
        uHover,
        uAspect,
        uIntroProgress,
        uIntroActive,
        uIntroStrength,
      },
    });
    materialRef.current = material;

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let disposed = false;
    let texLoaded = false;
    let loadedTexture: THREE.Texture | null = null;

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(src, (texture) => {
      if (disposed) {
        texture.dispose();
        return;
      }
      texture.colorSpace = THREE.NoColorSpace;
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      loadedTexture = texture;
      uTex.value = texture;
      const img = texture.image as HTMLImageElement | undefined;
      uTexRes.value.set(img?.naturalWidth || 16, img?.naturalHeight || 10);
      texLoaded = true;
      setGlReady(true);
      if (pointerRef.current.active > 0 || introRef.current.active) {
        startLoop();
      }
    });

    const syncSize = () => {
      const r = wrap.getBoundingClientRect();
      const w = Math.max(Math.floor(r.width), 1);
      const h = Math.max(Math.floor(r.height), 1);
      const aspect = w / h;
      const mountW = Math.max(Math.floor(w * CANVAS_PAD), 1);
      const mountH = Math.max(Math.floor(h * CANVAS_PAD), 1);
      renderer.setSize(mountW, mountH, false);
      camera.aspect = mountW / mountH;
      camera.updateProjectionMatrix();
      mesh.scale.set(aspect, 1, 1);
      uAspect.value = aspect;
      const dpr = renderer.getPixelRatio();
      uRes.value.set(w * dpr, h * dpr);
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);

    let rafId = 0;
    let timeoutId = 0;
    let running = false;
    let hoverSmooth = 0;
    let lastVisible = false;
    let lastNow = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            timeoutId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            timeoutId = window.setTimeout(cb, 80);
          }
        };
        timeoutId = window.setTimeout(poll, 5);
      } else {
        timeoutId = window.setTimeout(cb, 80);
      }
    };

    const render = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(Math.max((now - lastNow) * 0.001, 0.001), 0.05);
      lastNow = now;
      const p = pointerRef.current;

      const stiffness = 36.0;
      const damping = 10.8;
      const ax = (p.tx - p.x) * stiffness - p.svx * damping;
      const ay = (p.ty - p.y) * stiffness - p.svy * damping;
      p.svx += ax * dt;
      p.svy += ay * dt;
      p.x += p.svx * dt;
      p.y += p.svy * dt;

      const rawVx = (p.tx - p.lastTx) / Math.max(dt, 0.008);
      const rawVy = (p.ty - p.lastTy) / Math.max(dt, 0.008);
      p.lastTx = p.tx;
      p.lastTy = p.ty;

      const velAlpha = 1.0 - Math.exp(-dt * 7.5);
      p.vx += (Math.max(-1.5, Math.min(1.5, rawVx * 0.28)) - p.vx) * velAlpha;
      p.vy += (Math.max(-1.5, Math.min(1.5, rawVy * 0.28)) - p.vy) * velAlpha;

      const target = p.active;
      const hoverRate = target > hoverSmooth ? 3.8 : 2.6;
      hoverSmooth += (target - hoverSmooth) * (1.0 - Math.exp(-dt * hoverRate));
      if (Math.abs(target - hoverSmooth) < 0.002) hoverSmooth = target;

      const intro = introRef.current;
      if (intro.active) {
        intro.raw = Math.min(1, intro.raw + dt / INTRO_DURATION);
        const eased = easeIntroProgress(intro.raw);
        const fadeIn = smoothstepJs(0.0, 0.14, intro.raw);
        const fadeOut = 1.0 - smoothstepJs(0.70, 1.0, intro.raw);
        uIntroProgress.value = eased;
        uIntroActive.value = fadeIn * fadeOut;

        if (intro.raw >= 1) {
          intro.active = false;
          intro.raw = 0;
          uIntroProgress.value = 1;
          uIntroActive.value = 0;
        }
      }

      if (texLoaded && (hoverSmooth > 0.001 || intro.active || uIntroActive.value > 0.001)) {
        uPtr.value.set(p.x, 1.0 - p.y);
        uVel.value.set(p.vx, -p.vy);
        uHover.value = hoverSmooth;
        renderer.render(scene, camera);
      }

      const shouldShow =
        texLoaded &&
        (p.active > 0 || hoverSmooth > 0.002 || intro.active || uIntroActive.value > 0.002);
      if (shouldShow !== lastVisible) {
        lastVisible = shouldShow;
        setEffectVisible(shouldShow);
      }

      const keepAlive =
        p.active > 0 ||
        intro.active ||
        uIntroActive.value > 0.001 ||
        hoverSmooth > 0.002 ||
        Math.abs(p.vx) > 0.003 ||
        Math.abs(p.vy) > 0.003 ||
        Math.abs(p.svx) > 0.003 ||
        Math.abs(p.svy) > 0.003;

      if (keepAlive) {
        if (isSoftwareGl) {
          afterDraw(render);
        } else {
          rafId = requestAnimationFrame(render);
        }
      } else {
        hoverSmooth = 0;
        uIntroActive.value = 0;
        p.vx = 0;
        p.vy = 0;
        p.svx = 0;
        p.svy = 0;
        running = false;
        if (lastVisible) {
          lastVisible = false;
          setEffectVisible(false);
        }
      }
    };

    const startLoop = () => {
      if (disposed || running || !texLoaded) return;
      running = true;
      lastNow = performance.now();
      rafId = requestAnimationFrame(render);
    };
    startLoopRef.current = startLoop;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      disposed = true;
      running = false;
      startLoopRef.current = null;
      introRef.current.active = false;
      introRef.current.raw = 0;
      setGlReady(false);
      setEffectVisible(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    return () => {
      disposed = true;
      running = false;
      startLoopRef.current = null;
      setGlReady(false);
      setEffectVisible(false);
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      introRef.current.active = false;
      introRef.current.raw = 0;
      materialRef.current = null;
      geometry.dispose();
      material.dispose();
      loadedTexture?.dispose();
      renderer.dispose();
      if (canvas.parentElement === mount) {
        mount.removeChild(canvas);
      }
    };
  }, [src, imgError]);

  const updatePointer = (e: React.PointerEvent<HTMLDivElement>, snap = false) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(rect.width, 1)));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(rect.height, 1)));
    const p = pointerRef.current;
    p.tx = nx;
    p.ty = ny;

    if (snap) {
      p.x = nx;
      p.y = ny;
      p.lastTx = nx;
      p.lastTy = ny;
      p.vx = 0;
      p.vy = 0;
      p.svx = 0;
      p.svy = 0;
    }
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const intro = introRef.current;
    if (!intro.active || intro.raw >= 0.72) {
      intro.active = true;
      intro.raw = 0;
      if (materialRef.current) {
        materialRef.current.uniforms.uIntroProgress.value = 0;
        materialRef.current.uniforms.uIntroActive.value = 0;
      }
    }
    pointerRef.current.active = 1;
    updatePointer(e, true);
    startLoopRef.current?.();
  };

  return (
    <div
      ref={wrapRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch') return;
        pointerRef.current.active = 1;
        updatePointer(e, false);
        startLoopRef.current?.();
      }}
      onPointerLeave={() => {
        pointerRef.current.active = 0;
        startLoopRef.current?.();
      }}
      className={`relative ${aspectClassName} ${
        glReady && effectVisible ? 'z-20' : ''
      } ${className}`}
    >
      {!imgError ? (
        <>
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover object-center transition-opacity duration-150 ${frameClassName} ${
              glReady && effectVisible
                ? 'opacity-0'
                : glReady
                  ? 'opacity-100'
                  : 'opacity-100 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]'
            }`}
          />
          <div
            ref={mountRef}
            className={`pointer-events-none absolute inset-[-4%] h-[108%] w-[108%] transition-opacity duration-150 ${
              glReady && effectVisible ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-graphite p-6 text-center text-paper-white">
          <span className="font-kanji text-5xl text-celadon">{fallbackKanji}</span>
          <span className="mt-3 font-display text-lg font-bold">{fallbackTitle}</span>
        </div>
      )}
    </div>
  );
};
