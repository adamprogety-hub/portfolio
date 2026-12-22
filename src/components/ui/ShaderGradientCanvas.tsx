'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

export interface ShaderGradientProps {
  color1?: string;
  color2?: string;
  color3?: string;
  speed?: number;
  grain?: number;
  noiseStrength?: number;
  warp?: number;
  className?: string;
  style?: CSSProperties;
}

const VERTEX = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// Authentic ShaderGradient-style 3D flowing organic mesh gradient with tactile film grain
const FRAGMENT = `#version 300 es
precision highp float;

in vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform float uGrain;
uniform float uNoiseStrength;
uniform float uWarp;
uniform vec2 uPointer;

out vec4 outColor;

// Simplex 3D noise
vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * aspect;
  float t = uTime;

  // Interactive soft cursor pull
  p += (uPointer - 0.5) * 0.12;

  // Sweeping diagonal 3D cloth/ribbon fold (iconic ShaderGradient Halo look)
  float n1 = snoise(vec3(p * (1.15 * uNoiseStrength) + vec2(t * 0.16, -t * 0.12), t * 0.18));
  float n2 = snoise(vec3(p * (1.85 * uNoiseStrength) - vec2(t * 0.11, t * 0.14), t * 0.22 + 4.2));

  vec2 warped = p + vec2(n1, n2) * 0.34 * uWarp;
  float diag = warped.x * 0.85 - warped.y * 0.62 + n1 * 0.45;

  // Soft sculptural specular ridge across the diagonal fold
  float fold = smoothstep(-0.85, 0.85, diag);
  float band = exp(-pow((warped.x * 0.72 + warped.y * 0.58 + n2 * 0.32), 2.0) * 3.8);
  float edgeSheen = smoothstep(0.55, 0.92, warped.x * 0.9 + warped.y * 0.45 + n1 * 0.18);

  vec3 col = mix(uColor3, uColor1, smoothstep(0.08, 0.88, fold));
  col = mix(col, uColor2, clamp(band * 0.82 + edgeSheen * 0.28, 0.0, 1.0));

  // Subtle 3D lighting specular highlight
  float highlight = pow(clamp(0.5 + 0.5 * n2, 0.0, 1.0), 2.6) * 0.14;
  col += highlight;

  // Iconic ShaderGradient tactile fine film grain
  float grain = (hash12(gl_FragCoord.xy + fract(t) * 100.0) - 0.5) * uGrain;
  col = clamp(col + grain, 0.0, 1.0);

  outColor = vec4(col, 1.0);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [1, 0.26, 0.04];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export default function ShaderGradientCanvas({
  color1 = '#FF430A',
  color2 = '#FF90A8',
  color3 = '#FF9A4D',
  speed = 1,
  grain = 0.14,
  noiseStrength = 1.0,
  warp = 1.0,
  className = '',
  style,
}: ShaderGradientProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({ color1, color2, color3, speed, grain, noiseStrength, warp });
  propsRef.current = { color1, color2, color3, speed, grain, noiseStrength, warp };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, 'aPos');
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const vao = gl.createVertexArray();
    const buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const locRes = gl.getUniformLocation(prog, 'uResolution');
    const locTime = gl.getUniformLocation(prog, 'uTime');
    const locC1 = gl.getUniformLocation(prog, 'uColor1');
    const locC2 = gl.getUniformLocation(prog, 'uColor2');
    const locC3 = gl.getUniformLocation(prog, 'uColor3');
    const locGrain = gl.getUniformLocation(prog, 'uGrain');
    const locNS = gl.getUniformLocation(prog, 'uNoiseStrength');
    const locWarp = gl.getUniformLocation(prog, 'uWarp');
    const locPtr = gl.getUniformLocation(prog, 'uPointer');

    const curC1 = hexToRgb(propsRef.current.color1);
    const curC2 = hexToRgb(propsRef.current.color2);
    const curC3 = hexToRgb(propsRef.current.color3);
    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    let raf = 0;
    let time = Math.random() * 10;
    let last = 0;
    let visible = true;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(parent.clientHeight * dpr));
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ptr.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      ptr.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;

      const p = propsRef.current;
      time += dt * p.speed;

      // Smoothly interpolate color presets (just like ShaderGradient preset transitions!)
      const t1 = hexToRgb(p.color1);
      const t2 = hexToRgb(p.color2);
      const t3 = hexToRgb(p.color3);
      const lerp = 1 - Math.exp(-dt * 4.5);
      for (let i = 0; i < 3; i++) {
        curC1[i] += (t1[i] - curC1[i]) * lerp;
        curC2[i] += (t2[i] - curC2[i]) * lerp;
        curC3[i] += (t3[i] - curC3[i]) * lerp;
      }
      ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 3));
      ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 3));

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform2f(locRes, canvas.width, canvas.height);
      gl.uniform1f(locTime, time);
      gl.uniform3fv(locC1, curC1);
      gl.uniform3fv(locC2, curC2);
      gl.uniform3fv(locC3, curC3);
      gl.uniform1f(locGrain, p.grain);
      gl.uniform1f(locNS, p.noiseStrength);
      gl.uniform1f(locWarp, p.warp);
      gl.uniform2f(locPtr, ptr.x, ptr.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible && !raf) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(canvas);

    window.addEventListener('pointermove', onMove, { passive: true });
    resize();
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        ...style,
      }}
    />
  );
}
