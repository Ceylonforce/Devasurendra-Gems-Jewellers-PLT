"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

interface GoldenSparkleCanvasProps {
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

const MOTION_PERMISSION_EVENT = "dgj-motion-permission-granted";
let motionPermissionAttempted = false;

type PermissionCapableEvent = {
  requestPermission?: () => Promise<"granted" | "denied">;
};

export function hasAttemptedMotionPermission(): boolean {
  return motionPermissionAttempted;
}

export function needsDeviceMotionPermission(): boolean {
  if (typeof window === "undefined") return false;
  const doe = window.DeviceOrientationEvent as unknown as PermissionCapableEvent | undefined;
  const dme = window.DeviceMotionEvent as unknown as PermissionCapableEvent | undefined;
  return (
    typeof doe?.requestPermission === "function" ||
    typeof dme?.requestPermission === "function"
  );
}

export async function requestDeviceMotionPermission(): Promise<"granted" | "denied"> {
  if (typeof window === "undefined") return "denied";
  motionPermissionAttempted = true;

  const doe = window.DeviceOrientationEvent as unknown as PermissionCapableEvent | undefined;
  const dme = window.DeviceMotionEvent as unknown as PermissionCapableEvent | undefined;

  let anyGranted = false;
  const requests: Promise<void>[] = [];

  // Invoke both requestPermission() calls synchronously inside the user gesture
  if (typeof doe?.requestPermission === "function") {
    try {
      requests.push(
        doe.requestPermission().then((res) => {
          if (res === "granted") anyGranted = true;
        })
      );
    } catch {
      // Ignore orientation permission error
    }
  } else if ("DeviceOrientationEvent" in window) {
    anyGranted = true;
  }

  if (typeof dme?.requestPermission === "function") {
    try {
      requests.push(
        dme.requestPermission().then((res) => {
          if (res === "granted") anyGranted = true;
        })
      );
    } catch {
      // Ignore motion permission error
    }
  } else if ("DeviceMotionEvent" in window) {
    anyGranted = true;
  }

  if (requests.length > 0) {
    await Promise.allSettled(requests);
  }

  if (anyGranted) {
    window.dispatchEvent(new CustomEvent(MOTION_PERMISSION_EVENT));
    return "granted";
  }
  return "denied";
}

const NEBULA_VERT = `
attribute vec2 aQuad;
varying vec2 vUv;
void main() {
  vUv = aQuad * 0.5 + 0.5;
  gl_Position = vec4(aQuad, 0.0, 1.0);
}
`;

const NEBULA_FRAG = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uShake;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float v = 0.0;
  v += 0.62 * noise(p);
  p = p * 2.03 + vec2(17.1, 31.7);
  v += 0.38 * noise(p);
  return v;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 uv = (vUv - 0.5) * aspect + 0.5;
  vec2 drift = vec2(uTime * 0.018, -uTime * 0.012);
  vec2 pShift = uPointer * 0.065;

  float mistA = fbm2((uv + drift + pShift) * 2.1);
  float mistB = fbm2((uv * 1.5 - drift * 0.7 + vec2(4.2, 1.9)) * 2.4);

  // Diagonal warm golden haze inspired by macro gemstone photography
  float diag = smoothstep(0.15, 0.95, 1.0 - abs((vUv.x * 0.85 + vUv.y * 0.65) - 0.82));
  float nebula = smoothstep(0.28, 0.88, mistA * 0.65 + mistB * 0.35);

  vec3 obsidian = vec3(0.016, 0.012, 0.005);
  vec3 darkBronze = vec3(0.169, 0.118, 0.031);
  vec3 antiqueGold = vec3(0.361, 0.263, 0.078);
  vec3 warmGlow = vec3(0.549, 0.404, 0.141);

  vec3 col = mix(obsidian, darkBronze, nebula * 0.58 + diag * 0.22);
  col = mix(col, antiqueGold, smoothstep(0.45, 0.92, mistA * diag) * 0.62);
  col += warmGlow * smoothstep(0.62, 0.98, mistA * mistB) * (0.28 + diag * 0.25 + uShake * 0.18);

  // Soft edge vignette so centered gold typography reads effortlessly
  float dist = length((vUv - 0.5) * vec2(1.15, 1.05));
  float vignette = smoothstep(0.98, 0.18, dist);
  col *= mix(0.46, 1.0, vignette);

  gl_FragColor = vec4(col, 1.0);
}
`;

const PARTICLE_VERT = `
attribute vec2 aPos;
attribute float aSeed;
attribute float aDepth;
attribute float aSize;
attribute float aColorMix;
attribute float aKind;

uniform float uTime;
uniform float uPixelRatio;
uniform vec2 uPointer;
uniform float uShake;

varying float vTwinkle;
varying float vColorMix;
varying float vKind;
varying float vSeed;

void main() {
  float speed = 0.014 + aDepth * 0.026;
  float phase = aSeed * 6.2831853;

  // Organic upward + slight lateral drift with seamless wrap [-1.12, 1.12]
  float rawY = aPos.y + uTime * speed + sin(uTime * 0.35 + phase) * 0.02;
  float y = mod(rawY + 1.12, 2.24) - 1.12;

  float rawX = aPos.x + sin(uTime * (0.25 + aDepth * 0.2) + phase) * (0.04 + aDepth * 0.05) + uTime * 0.004 * (aSeed - 0.5);
  float x = mod(rawX + 1.12, 2.24) - 1.12;

  // Depth-scaled parallax from mouse hover or phone tilt + swirl displacement on shake
  float swirlAngle = phase * 1.3 + uTime * 3.2;
  vec2 shakeSwirl = vec2(cos(swirlAngle), sin(swirlAngle)) * uShake * (0.04 + aDepth * 0.11);
  vec2 pos = vec2(x, y) + uPointer * (0.04 + aDepth * 0.14) + shakeSwirl;

  // Twinkle curve: sharper sparkle peaks for dust/glints, calmer pulse for bokeh, boosted on shake
  float wave = 0.5 + 0.5 * sin(uTime * (1.2 + aSeed * 2.9) + phase * 1.7);
  float baseShimmer = aKind > 0.5 && aKind < 1.5
    ? mix(0.35, 0.85, wave)
    : pow(wave, 2.2);
  float shimmer = clamp(baseShimmer + uShake * 0.45, 0.0, 1.25);

  vTwinkle = shimmer;
  vColorMix = aColorMix;
  vKind = aKind;
  vSeed = aSeed;

  gl_Position = vec4(pos, 0.0, 1.0);
  gl_PointSize = max(1.5, aSize * uPixelRatio * mix(0.82, 1.22, shimmer));
}
`;

const PARTICLE_FRAG = `
precision mediump float;

varying float vTwinkle;
varying float vColorMix;
varying float vKind;
varying float vSeed;

vec3 getPaletteColor(float mixVal, float kind) {
  vec3 antiqueGold = vec3(0.898, 0.776, 0.471);   // #e5c678
  vec3 warmChampagne = vec3(1.0, 0.941, 0.761);   // #fff0c2
  vec3 amberGold = vec3(0.722, 0.518, 0.157);     // #b88428
  vec3 deepBronze = vec3(0.549, 0.384, 0.125);    // #8c6220
  vec3 roseGold = vec3(0.761, 0.557, 0.408);      // #c28e68
  vec3 warmWhite = vec3(1.0, 0.976, 0.910);       // #fff9e8

  if (kind > 1.5) {
    return mix(warmChampagne, warmWhite, 0.55 + 0.45 * mixVal);
  }
  if (kind > 0.5) {
    if (mixVal < 0.55) return mix(amberGold, antiqueGold, mixVal / 0.55);
    if (mixVal < 0.85) return mix(antiqueGold, roseGold, (mixVal - 0.55) / 0.30);
    return mix(roseGold, warmChampagne, (mixVal - 0.85) / 0.15);
  }
  if (mixVal < 0.35) return mix(deepBronze, amberGold, mixVal / 0.35);
  if (mixVal < 0.75) return mix(amberGold, antiqueGold, (mixVal - 0.35) / 0.40);
  return mix(antiqueGold, warmChampagne, (mixVal - 0.75) / 0.25);
}

void main() {
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  if (d > 0.5) discard;

  float alpha = 0.0;

  if (vKind < 0.5) {
    // Micro gold dust speck: bright core + soft golden halo
    float core = smoothstep(0.24, 0.0, d);
    float halo = smoothstep(0.5, 0.05, d) * 0.42;
    alpha = (core + halo) * (0.28 + 0.72 * vTwinkle);
  } else if (vKind < 1.5) {
    // Creamy depth-of-field macro bokeh orb
    float softCore = exp(-d * d * 14.0);
    float outerFade = smoothstep(0.5, 0.08, d);
    alpha = (softCore * 0.14 + outerFade * 0.08) * (0.35 + 0.55 * vTwinkle);
  } else {
    // Crisp 4-point diamond star glint
    float rotAngle = vSeed * 0.785;
    float c = cos(rotAngle);
    float s = sin(rotAngle);
    vec2 rp = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    float flareH = exp(-abs(rp.y) * 26.0) * smoothstep(0.5, 0.0, abs(rp.x));
    float flareV = exp(-abs(rp.x) * 26.0) * smoothstep(0.5, 0.0, abs(rp.y));
    float center = smoothstep(0.18, 0.0, d);
    alpha = (center * 0.9 + (flareH + flareV) * 0.8) * (0.25 + 0.75 * vTwinkle);
  }

  vec3 col = getPaletteColor(vColorMix, vKind);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

// Deterministic pseudo-random generator for stable visual composition
function createSeededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface FallbackParticle {
  x: number;
  y: number;
  seed: number;
  depth: number;
  radius: number;
  kind: number;
  color: string;
}

export function GoldenSparkleCanvas({
  paused = false,
  className,
  style,
}: GoldenSparkleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const resumeTriggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) {
      resumeTriggerRef.current?.();
    }
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let rafId = 0;
    let elapsedTime = 0;
    let lastTimestamp = 0;
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let shakeOffsetX = 0;
    let shakeOffsetY = 0;
    let shakeVelX = 0;
    let shakeVelY = 0;
    let shakeEnergy = 0;
    let lastGyroAt = 0;
    let baseGamma: number | null = null;
    let baseBeta: number | null = null;
    let gravX = 0;
    let gravY = 0;
    let gravZ = 0;
    let hasGravInit = false;
    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.75 : 2);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      pointerTargetX = Math.max(-1, Math.min(1, nx));
      pointerTargetY = Math.max(-1, Math.min(1, ny));
    };

    const handleTouchMove = (e: TouchEvent) => {
      // Fallback on phones if gyro isn't active/permitted
      if (performance.now() - lastGyroAt < 1200) return;
      const touch = e.touches[0];
      if (!touch) return;
      const nx = (touch.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((touch.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      pointerTargetX = Math.max(-1, Math.min(1, nx));
      pointerTargetY = Math.max(-1, Math.min(1, ny));
    };

    const clampValue = (v: number, min: number, max: number) =>
      Math.max(min, Math.min(max, v));

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma !== "number" || typeof e.beta !== "number") return;
      if (!Number.isFinite(e.gamma) || !Number.isFinite(e.beta)) return;

      lastGyroAt = performance.now();

      // Auto-calibrate resting holding angle on first reading, then adapt very slowly
      if (baseGamma === null || baseBeta === null) {
        baseGamma = e.gamma;
        baseBeta = e.beta;
      } else {
        baseGamma += (e.gamma - baseGamma) * 0.0015;
        baseBeta += (e.beta - baseBeta) * 0.0015;
      }

      const dGamma = e.gamma - baseGamma;
      const dBeta = e.beta - baseBeta;

      const angle =
        typeof window.screen?.orientation?.angle === "number"
          ? window.screen.orientation.angle
          : typeof (window as unknown as { orientation?: number }).orientation === "number"
          ? ((window as unknown as { orientation?: number }).orientation ?? 0)
          : 0;

      let tiltX = dGamma;
      let tiltY = -dBeta;

      if (angle === 90) {
        tiltX = dBeta;
        tiltY = dGamma;
      } else if (angle === -90 || angle === 270) {
        tiltX = -dBeta;
        tiltY = -dGamma;
      } else if (angle === 180) {
        tiltX = -dGamma;
        tiltY = dBeta;
      }

      // ±18° tilt maps smoothly to [-1.5, 1.5] for crisp parallax
      pointerTargetX = clampValue(tiltX / 18, -1.5, 1.5);
      pointerTargetY = clampValue(tiltY / 18, -1.5, 1.5);
    };

    const handleDeviceMotion = (e: DeviceMotionEvent) => {
      let ax = 0;
      let ay = 0;
      let az = 0;

      if (
        e.acceleration &&
        typeof e.acceleration.x === "number" &&
        typeof e.acceleration.y === "number"
      ) {
        ax = e.acceleration.x || 0;
        ay = e.acceleration.y || 0;
        az = e.acceleration.z || 0;
      } else if (
        e.accelerationIncludingGravity &&
        typeof e.accelerationIncludingGravity.x === "number" &&
        typeof e.accelerationIncludingGravity.y === "number"
      ) {
        const gx = e.accelerationIncludingGravity.x || 0;
        const gy = e.accelerationIncludingGravity.y || 0;
        const gz = e.accelerationIncludingGravity.z || 0;
        if (!hasGravInit) {
          gravX = gx;
          gravY = gy;
          gravZ = gz;
          hasGravInit = true;
        }
        const alpha = 0.82;
        gravX = alpha * gravX + (1 - alpha) * gx;
        gravY = alpha * gravY + (1 - alpha) * gy;
        gravZ = alpha * gravZ + (1 - alpha) * gz;
        ax = gx - gravX;
        ay = gy - gravY;
        az = gz - gravZ;
      } else {
        return;
      }

      if (!Number.isFinite(ax) || !Number.isFinite(ay) || !Number.isFinite(az)) {
        return;
      }

      const magnitude = Math.sqrt(ax * ax + ay * ay + az * az);
      if (magnitude > 2.2) {
        const strength = Math.min(1, (magnitude - 2.2) / 14);
        shakeVelX = clampValue(shakeVelX + ax * 0.14, -4.5, 4.5);
        shakeVelY = clampValue(shakeVelY + ay * 0.14, -4.5, 4.5);
        shakeEnergy = Math.min(1.0, Math.max(shakeEnergy, strength * 1.15));
      }
    };

    let motionListenersAttached = false;
    const attachMotionListeners = () => {
      if (motionListenersAttached) return;
      motionListenersAttached = true;
      window.addEventListener("deviceorientation", handleDeviceOrientation, {
        passive: true,
      });
      window.addEventListener("devicemotion", handleDeviceMotion, {
        passive: true,
      });
    };

    // Always attach immediately so Android and already-permitted sessions work with zero tap
    attachMotionListeners();

    const handlePermissionGranted = () => {
      attachMotionListeners();
    };

    // Silent iOS Safari unlock on the user's first natural tap/interaction (no button needed)
    let silentUnlockAttempted = false;
    const detachSilentUnlock = () => {
      window.removeEventListener("touchend", handleSilentUnlock, true);
      window.removeEventListener("click", handleSilentUnlock, true);
    };
    const handleSilentUnlock = () => {
      if (silentUnlockAttempted || motionPermissionAttempted) {
        detachSilentUnlock();
        return;
      }
      silentUnlockAttempted = true;
      detachSilentUnlock();
      requestDeviceMotionPermission().catch(() => {});
    };

    if (
      window.isSecureContext &&
      needsDeviceMotionPermission() &&
      !motionPermissionAttempted
    ) {
      window.addEventListener("touchend", handleSilentUnlock, {
        capture: true,
        passive: true,
      });
      window.addEventListener("click", handleSilentUnlock, {
        capture: true,
        passive: true,
      });
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener(MOTION_PERMISSION_EVENT, handlePermissionGranted);

    // ─── Try WebGL First ───
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });

    let useFallback2D = !gl;
    let cleanupWebGL: (() => void) | null = null;
    let drawWebGLFrame:
      | ((t: number, px: number, py: number, shake: number) => void)
      | null = null;
    let fallbackParticles: FallbackParticle[] = [];
    let ctx2d: CanvasRenderingContext2D | null = null;

    const init2DFallback = () => {
      useFallback2D = true;
      ctx2d = canvas.getContext("2d");
      const count = width < 768 ? 220 : 380;
      const rand = createSeededRandom(1971);
      const colors = ["#e5c678", "#fff0c2", "#b88428", "#8c6220", "#c28e68"];
      fallbackParticles = Array.from({ length: count }, () => {
        const roll = rand();
        const kind = roll < 0.72 ? 0 : roll < 0.92 ? 1 : 2;
        return {
          x: rand(),
          y: rand(),
          seed: rand(),
          depth: rand(),
          radius:
            kind === 0
              ? 0.9 + rand() * 1.9
              : kind === 1
              ? 6 + rand() * 16
              : 2.2 + rand() * 3.5,
          kind,
          color: colors[Math.floor(rand() * colors.length)],
        };
      });
    };

    if (gl) {
      const nebulaProgram = createProgram(gl, NEBULA_VERT, NEBULA_FRAG);
      const particleProgram = createProgram(gl, PARTICLE_VERT, PARTICLE_FRAG);

      if (!nebulaProgram || !particleProgram) {
        if (nebulaProgram) gl.deleteProgram(nebulaProgram);
        if (particleProgram) gl.deleteProgram(particleProgram);
        init2DFallback();
      } else {
        // Fullscreen quad buffer
        const quadBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW
        );

        // Particle attribute buffer (posX, posY, seed, depth, size, colorMix, kind)
        const particleCount = width < 768 ? 520 : 950;
        const stride = 7;
        const data = new Float32Array(particleCount * stride);
        const rand = createSeededRandom(1971);

        for (let i = 0; i < particleCount; i++) {
          const offset = i * stride;
          const roll = rand();
          // 72% micro dust, 20% soft bokeh orbs, 8% diamond glints
          const kind = roll < 0.72 ? 0 : roll < 0.92 ? 1 : 2;
          const depth = rand();
          const baseSize =
            kind === 0
              ? 2.2 + rand() * 3.8 + depth * 1.8
              : kind === 1
              ? 14 + rand() * 30 + depth * 12
              : 8 + rand() * 11 + depth * 4;

          data[offset] = rand() * 2.24 - 1.12;
          data[offset + 1] = rand() * 2.24 - 1.12;
          data[offset + 2] = rand();
          data[offset + 3] = depth;
          data[offset + 4] = baseSize;
          data[offset + 5] = rand();
          data[offset + 6] = kind;
        }

        const particleBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

        // Cache attribute & uniform locations
        const aQuad = gl.getAttribLocation(nebulaProgram, "aQuad");
        const uNebTime = gl.getUniformLocation(nebulaProgram, "uTime");
        const uNebRes = gl.getUniformLocation(nebulaProgram, "uResolution");
        const uNebPtr = gl.getUniformLocation(nebulaProgram, "uPointer");
        const uNebShake = gl.getUniformLocation(nebulaProgram, "uShake");

        const aPos = gl.getAttribLocation(particleProgram, "aPos");
        const aSeed = gl.getAttribLocation(particleProgram, "aSeed");
        const aDepth = gl.getAttribLocation(particleProgram, "aDepth");
        const aSize = gl.getAttribLocation(particleProgram, "aSize");
        const aColorMix = gl.getAttribLocation(particleProgram, "aColorMix");
        const aKind = gl.getAttribLocation(particleProgram, "aKind");
        const uPartTime = gl.getUniformLocation(particleProgram, "uTime");
        const uPartDpr = gl.getUniformLocation(particleProgram, "uPixelRatio");
        const uPartPtr = gl.getUniformLocation(particleProgram, "uPointer");
        const uPartShake = gl.getUniformLocation(particleProgram, "uShake");

        drawWebGLFrame = (t: number, px: number, py: number, shake: number) => {
          gl.viewport(0, 0, canvas.width, canvas.height);

          // Pass 1: Opaque Golden Nebula Quad
          gl.disable(gl.BLEND);
          gl.useProgram(nebulaProgram);
          gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
          gl.enableVertexAttribArray(aQuad);
          gl.vertexAttribPointer(aQuad, 2, gl.FLOAT, false, 0, 0);
          gl.uniform1f(uNebTime, t);
          gl.uniform2f(uNebRes, canvas.width, canvas.height);
          gl.uniform2f(uNebPtr, px, py);
          gl.uniform1f(uNebShake, shake);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

          // Pass 2: Additive Sparkle & Bokeh Point Field
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE);
          gl.useProgram(particleProgram);
          gl.bindBuffer(gl.ARRAY_BUFFER, particleBuffer);

          const bytesPerFloat = 4;
          const strideBytes = stride * bytesPerFloat;

          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, strideBytes, 0);
          gl.enableVertexAttribArray(aSeed);
          gl.vertexAttribPointer(aSeed, 1, gl.FLOAT, false, strideBytes, 2 * bytesPerFloat);
          gl.enableVertexAttribArray(aDepth);
          gl.vertexAttribPointer(aDepth, 1, gl.FLOAT, false, strideBytes, 3 * bytesPerFloat);
          gl.enableVertexAttribArray(aSize);
          gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, strideBytes, 4 * bytesPerFloat);
          gl.enableVertexAttribArray(aColorMix);
          gl.vertexAttribPointer(aColorMix, 1, gl.FLOAT, false, strideBytes, 5 * bytesPerFloat);
          gl.enableVertexAttribArray(aKind);
          gl.vertexAttribPointer(aKind, 1, gl.FLOAT, false, strideBytes, 6 * bytesPerFloat);

          gl.uniform1f(uPartTime, t);
          gl.uniform1f(uPartDpr, dpr);
          gl.uniform2f(uPartPtr, px, py);
          gl.uniform1f(uPartShake, shake);
          gl.drawArrays(gl.POINTS, 0, particleCount);
        };

        cleanupWebGL = () => {
          gl.deleteBuffer(quadBuffer);
          gl.deleteBuffer(particleBuffer);
          gl.deleteProgram(nebulaProgram);
          gl.deleteProgram(particleProgram);
        };
      }
    }

    const draw2DFrame = (t: number, px: number, py: number, shake: number) => {
      if (!ctx2d) return;
      ctx2d.save();
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Base warm obsidian + ambient golden gradient
      ctx2d.fillStyle = "#060401";
      ctx2d.fillRect(0, 0, width, height);

      const grad = ctx2d.createRadialGradient(
        width * (0.58 + px * 0.04),
        height * (0.36 - py * 0.04),
        width * 0.05,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      grad.addColorStop(0, `rgba(140, 103, 36, ${0.34 + shake * 0.14})`);
      grad.addColorStop(0.45, "rgba(70, 48, 12, 0.22)");
      grad.addColorStop(1, "rgba(4, 3, 1, 0)");
      ctx2d.fillStyle = grad;
      ctx2d.fillRect(0, 0, width, height);

      ctx2d.globalCompositeOperation = "lighter";

      for (let i = 0; i < fallbackParticles.length; i++) {
        const pt = fallbackParticles[i];
        const speed = 0.014 + pt.depth * 0.025;
        const phase = pt.seed * Math.PI * 2;
        const rawY = pt.y - t * speed;
        const ny = ((rawY % 1) + 1) % 1;
        const nx =
          (((pt.x + Math.sin(t * 0.3 + phase) * 0.02) % 1) + 1) % 1;

        const swirlAngle = phase * 1.3 + t * 3.2;
        const sx = Math.cos(swirlAngle) * shake * (12 + pt.depth * 28);
        const sy = Math.sin(swirlAngle) * shake * (12 + pt.depth * 28);

        const cx = nx * width + px * (16 + pt.depth * 36) + sx;
        const cy = ny * height - py * (16 + pt.depth * 36) + sy;
        const twinkle = Math.min(
          1,
          0.3 +
            0.7 *
              Math.pow(
                0.5 + 0.5 * Math.sin(t * (1.3 + pt.seed * 2.5) + phase),
                2
              ) +
            shake * 0.35
        );

        ctx2d.globalAlpha = pt.kind === 1 ? twinkle * 0.14 : twinkle * 0.85;
        ctx2d.fillStyle = pt.color;
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, pt.radius, 0, Math.PI * 2);
        ctx2d.fill();
      }

      ctx2d.restore();
    };

    const syncCanvasSize = (): boolean => {
      const layoutW = canvas.clientWidth || window.innerWidth;
      const layoutH = canvas.clientHeight || window.innerHeight;
      width = Math.max(1, Math.round(layoutW));
      height = Math.max(1, Math.round(layoutH));
      dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.75 : 2);
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (
        Math.abs(canvas.width - targetW) >= 2 ||
        Math.abs(canvas.height - targetH) >= 2
      ) {
        canvas.width = targetW;
        canvas.height = targetH;
        return true;
      }
      return false;
    };

    syncCanvasSize();

    const renderSingleFrame = () => {
      const effectiveX = pointerX + shakeOffsetX;
      const effectiveY = pointerY + shakeOffsetY;
      if (useFallback2D) {
        draw2DFrame(elapsedTime, effectiveX, effectiveY, shakeEnergy);
      } else {
        drawWebGLFrame?.(elapsedTime, effectiveX, effectiveY, shakeEnergy);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTimestamp = 0;
    };

    const tick = (now: number) => {
      if (disposed || pausedRef.current || document.visibilityState === "hidden") {
        stopLoop();
        return;
      }

      if (lastTimestamp === 0) {
        lastTimestamp = now;
      }
      const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;
      elapsedTime += dt;

      // Smooth pointer / phone-tilt interpolation
      const followRate = 1 - Math.exp(-dt * 8.0);
      pointerX += (pointerTargetX - pointerX) * followRate;
      pointerY += (pointerTargetY - pointerY) * followRate;

      // Damped spring physics for phone-shake impulses
      shakeVelX += -shakeOffsetX * 28 * dt;
      shakeVelY += -shakeOffsetY * 28 * dt;
      const damping = Math.exp(-dt * 6.5);
      shakeVelX *= damping;
      shakeVelY *= damping;
      shakeOffsetX = clampValue(shakeOffsetX + shakeVelX * dt, -1.4, 1.4);
      shakeOffsetY = clampValue(shakeOffsetY + shakeVelY * dt, -1.4, 1.4);
      shakeEnergy *= Math.exp(-dt * 2.6);
      if (shakeEnergy < 0.002) shakeEnergy = 0;

      renderSingleFrame();

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        stopLoop();
      }
    };

    const startLoop = () => {
      if (
        disposed ||
        rafId ||
        pausedRef.current ||
        document.visibilityState === "hidden"
      ) {
        return;
      }
      if (reducedMotion) {
        renderSingleFrame();
        return;
      }
      lastTimestamp = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    resumeTriggerRef.current = startLoop;

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleMotionChange = () => {
      reducedMotion = motionQuery.matches;
      if (reducedMotion) {
        stopLoop();
        renderSingleFrame();
      } else {
        startLoop();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
      cleanupWebGL?.();
      cleanupWebGL = null;
      drawWebGLFrame = null;
      init2DFallback();
      startLoop();
    };

    const resizeObserver = new ResizeObserver(() => {
      const didResize = syncCanvasSize();
      if (didResize || reducedMotion || pausedRef.current) {
        renderSingleFrame();
      }
    });
    resizeObserver.observe(canvas);

    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);
    canvas.addEventListener("webglcontextlost", handleContextLost);

    // Draw first frame immediately and begin animation loop
    renderSingleFrame();
    startLoop();

    return () => {
      disposed = true;
      resumeTriggerRef.current = null;
      stopLoop();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener(MOTION_PERMISSION_EVENT, handlePermissionGranted);
      detachSilentUnlock();
      if (motionListenersAttached) {
        window.removeEventListener("deviceorientation", handleDeviceOrientation);
        window.removeEventListener("devicemotion", handleDeviceMotion);
      }
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotionChange);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      cleanupWebGL?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none select-none block bg-[#090602]", className)}
      style={style}
    />
  );
}
