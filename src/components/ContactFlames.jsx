import { useEffect, useRef } from 'react';
import { hexColorChannels, readThemeColor } from '../theme';
import { startWhenVisible } from '../startWhenVisible';

// Original heat simulation + WebGL glyph rendering inspired by the supplied video.
// Tuned from the reference for the contact section's taller layout and palette.
export const contactFlameSettings = {
  glyphSize: 11, spacing: 1, height: 0.92, fuel: 1.2, turbulence: 1,
  wind: 0.15, flicker: 0.5, sparks: 0.55, smoke: 0.35, pulse: 0,
  speed: 1, glow: 0.22, intensity: 0.82, snuffRadius: 70, snuffStrength: 0.8,
  stokeStrength: 1,
};

const glyphs = '.,:;+*icoseatxZ2D8%#MW@';
const mix = (a, b, t) => a + (b - a) * t;
const random = (min, max) => min + Math.random() * (max - min);

export default function ContactFlames() {
  const canvasRef = useRef(null);
  useEffect(() => startWhenVisible(canvasRef.current, () => {
    const canvas = canvasRef.current;
    const root = canvas.closest('.contact__stage') || canvas.closest('#contact');
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) { canvas.dataset.state = 'unavailable'; return; }
    const s = contactFlameSettings;
    const body = hexColorChannels(readThemeColor('effect', canvas));
    const core = hexColorChannels(readThemeColor('effect-highlight', canvas));
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const atlas = document.createElement('canvas');
    const paint = atlas.getContext('2d');
    if (!paint) return;
    let width = 0, height = 0, columns = 0, rows = 0;
    let heat, next, raf = 0, last = 0, lastRender = 0, time = 0, visible = false, alive = true, contextLost = false;
    let plumes = [], drafts = [], bed;
    let pointer = null;
    const bursts = [];
    const cellW = 7 * s.spacing, cellH = s.glyphSize;
    const tileW = 12, tileH = 16, shades = 32;

    function createPlume() {
      return {
        x: random(-30, width + 30), radius: random(22, 58) * Math.max(0.72, Math.min(1.4, width / 1050)),
        strength: random(0.34, 1.03), age: 0, duration: random(0.8, 2.7), drift: random(-40, 40),
      };
    }

    function updateBed() {
      const baseHeat = 0.27;
      bed.fill(baseHeat);
      for (const plume of plumes) {
        const envelope = Math.sin(Math.PI * plume.age / plume.duration) ** 0.65;
        const start = Math.max(0, Math.ceil((plume.x - plume.radius) / cellW));
        const end = Math.min(columns - 1, Math.floor((plume.x + plume.radius) / cellW));
        for (let x = start; x <= end; x++) {
          const distance = (x * cellW - plume.x) / plume.radius;
          const fuel = plume.strength * envelope * (1 - distance * distance) ** 2;
          bed[x] = Math.max(bed[x], baseHeat + fuel);
        }
      }
    }

    // All glyph/color combinations are rasterized once, never blurred individually.
    atlas.width = tileW * glyphs.length;
    atlas.height = tileH * shades;
    paint.font = `${s.glyphSize}px "Courier New", monospace`;
    paint.textBaseline = 'top';
    for (let shade = 0; shade < shades; shade++) {
      const value = shade / (shades - 1);
      const hot = Math.max(0, (value - 0.24) / 0.76);
      const color = body.map((c, i) => Math.round(mix(c * (0.32 + value * 0.68), core[i], hot)));
      paint.fillStyle = `rgb(${color.join(',')})`;
      for (let g = 0; g < glyphs.length; g++) paint.fillText(glyphs[g], g * tileW, shade * tileH);
    }

    const compile = (type, source) => {
      const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, 'attribute vec2 position; varying vec2 uv; void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}');
    const fragment = compile(gl.FRAGMENT_SHADER, `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      varying vec2 uv;
      uniform sampler2D field, atlas;
      uniform vec2 size, grid, cell, atlasSize;
      uniform vec3 bodyColor, coreColor;
      uniform float time, glowStrength, smoke;
      float hash(vec2 p) {
        vec3 n = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
        n += dot(n, n.yzx + 33.33);
        return fract((n.x + n.y) * n.z);
      }
      void main(){
        vec2 p=vec2(uv.x,1.-uv.y)*size;
        vec2 c=floor(p/cell), local=mod(p,cell);
        float thermal=texture2D(field,(c+.5)/grid).r;
        float base=exp(-max(0.,size.y-(c.y+.5)*cell.y)/40.);
        float heat=min(1.,thermal+.65*base);
        float seed=hash(c);
        float flicker=floor(time*${(12 * s.flicker).toFixed(2)}+seed*11.);
        float glyph=min(${glyphs.length - 1}.,floor(heat*${glyphs.length - 5}.)+floor(hash(c+vec2(flicker,0.))*5.));
        float shade=min(31.,floor(heat*32.));
        vec4 ink=texture2D(atlas,(vec2(glyph*12.,shade*16.)+local+.5)/atlasSize);
        float alpha=ink.a*min(1.,heat*1.95)*smoothstep(.025,.12,heat);
        vec2 coord=p/cell/grid;
        float blurHeat=texture2D(field,coord).g;
        blurHeat=min(1.,blurHeat+.8*exp(-(size.y-p.y)/61.));
        vec3 light=mix(bodyColor*.5,coreColor,pow(blurHeat,2.))*pow(blurHeat,1.55)*glowStrength*1.27;
        float lane=floor(p.x/34.);
        float rise=26.+hash(vec2(lane,4.))*40.;
        vec2 sp=vec2(p.x+sin(time*1.2+p.y*.017)*6.,p.y+time*rise);
        vec2 sparkSize=vec2(34.,46.);
        vec2 sparkCell=floor(sp/sparkSize);
        vec2 sparkCenter=(.24+.52*vec2(hash(sparkCell+7.),hash(sparkCell+13.)))*sparkSize;
        float distance=length(mod(sp,sparkSize)-sparkCenter);
        float sparkle=.65+.35*sin(time*5.+hash(sparkCell)*18.);
        float spark=step(${(1 - 0.13 * s.sparks).toFixed(4)},hash(sparkCell))*sparkle*(.72*exp(-distance*1.15)+.16*exp(-distance*.33));
        float haze=smoke*smoothstep(.03,.13,blurHeat)*(1.-smoothstep(.13,.3,blurHeat))*.1;
        vec3 color=ink.rgb*alpha+light+coreColor*spark+bodyColor*.35*haze;
        gl_FragColor=vec4(color*${s.intensity.toFixed(2)},min(1.,alpha+max(max(light.r,light.g),light.b)+spark+haze));
      }`);
    if (!vertex || !fragment) { if (vertex) gl.deleteShader(vertex); if (fragment) gl.deleteShader(fragment); canvas.dataset.state = 'unavailable'; return; }
    const program = gl.createProgram(); gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment); canvas.dataset.state = 'unavailable'; return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position'); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uniforms = Object.fromEntries(['field','atlas','size','grid','cell','atlasSize','time','glowStrength','smoke','bodyColor','coreColor'].map(name=>[name,gl.getUniformLocation(program,name)]));
    const texture = unit => {
      const t=gl.createTexture(); gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;
    };
    const atlasTexture=texture(1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
    const heatTexture=texture(0);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(uniforms.field,0);gl.uniform1i(uniforms.atlas,1);
    gl.uniform2f(uniforms.cell,cellW,cellH);gl.uniform2f(uniforms.atlasSize,atlas.width,atlas.height);
    gl.uniform1f(uniforms.glowStrength,s.glow);gl.uniform1f(uniforms.smoke,s.smoke);
    gl.uniform3fv(uniforms.bodyColor, body.map(channel => channel / 255));
    gl.uniform3fv(uniforms.coreColor, core.map(channel => channel / 255));
    let heatPixels;

    function resize() {
      const rect = root.getBoundingClientRect();
      if (Math.abs(width - rect.width) < 1 && Math.abs(height - rect.height) < 1) return;
      width = rect.width; height = rect.height;
      // The 11px glyph grid supplies detail without a full device-pixel-ratio surface.
      const ratio = Math.min(devicePixelRatio || 1, width < 600 ? 1 : 1.25);
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      gl.viewport(0,0,canvas.width,canvas.height);
      columns = Math.ceil(width / cellW); rows = Math.ceil(height / cellH);
      heat = new Float32Array(columns * rows); next = new Float32Array(heat.length);
      bed = new Float32Array(columns);
      plumes = Array.from({ length: Math.max(6, Math.ceil(width / 85)) }, () => {
        const plume = createPlume();
        plume.age = random(0.12, 0.92) * plume.duration;
        return plume;
      });
      const draftPoints = Array.from({ length: Math.ceil(columns / 9) + 1 }, () => random(-1, 1));
      drafts = Float32Array.from({ length: columns }, (_, x) => {
        const left = Math.floor(x / 9);
        return mix(draftPoints[left], draftPoints[left + 1], (x % 9) / 9);
      });
      heatPixels = new Uint8Array(heat.length * 4);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,heatTexture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,columns,rows,0,gl.RGBA,gl.UNSIGNED_BYTE,heatPixels);
      gl.uniform2f(uniforms.size,width,height);gl.uniform2f(uniforms.grid,columns,rows);
      updateBed();
      for (let y = 0; y < rows; y++) {
        const altitude = (rows - 1 - y) / Math.max(1, rows - 1);
        const offset = Math.round(Math.sin(altitude * 8) * altitude * 4);
        for (let x = 0; x < columns; x++) {
          const source = bed[Math.max(0, Math.min(columns - 1, x + offset))];
          heat[y * columns + x] = s.fuel * Math.max(0, source * Math.exp(-altitude * 1.6) - altitude / s.height * 0.46);
        }
      }
      draw();
    }

    function simulate(dt) {
      const step = Math.min(dt * 38 * s.speed, 1.6);
      const cooling = s.fuel / Math.max(rows * s.height, 1) * step * 0.68;
      for (let i = 0; i < plumes.length; i++) {
        const plume = plumes[i];
        plume.age += dt * s.speed;
        plume.x += plume.drift * dt;
        if (plume.age >= plume.duration) plumes[i] = createPlume();
      }
      updateBed();
      for (let y = 0; y < rows - 1; y++) {
        const altitude = (rows - 1 - y) / Math.max(1, rows - 1);
        const sy = Math.min(rows - 1, y + step * (1.12 - altitude * 0.38));
        const y0 = Math.floor(sy), y1 = Math.min(rows - 1, y0 + 1), fy = sy - y0;
        const swirl = (Math.sin(y * 0.14 + time * 2.1) + 0.38 * Math.sin(y * 0.31 + time)) * s.turbulence;
        const loss = Math.exp(-step * (0.008 + altitude * 0.01));
        for (let x = 0; x < columns; x++) {
          const sx = Math.max(0, Math.min(columns - 1, x - (s.wind + swirl * drafts[x]) * step));
          const x0 = Math.floor(sx), x1 = Math.min(columns - 1, x0 + 1), fx = sx - x0;
          let value = mix(mix(heat[y0 * columns + x0], heat[y0 * columns + x1], fx), mix(heat[y1 * columns + x0], heat[y1 * columns + x1], fx), fy) * loss - cooling;
          if (pointer) {
            const dx=x*cellW-pointer.x,dy=y*cellH-pointer.y;
            if (Math.abs(dx)<s.snuffRadius&&Math.abs(dy)<s.snuffRadius) {
              const distance=Math.hypot(dx,dy);
              if(distance<s.snuffRadius)value*=Math.max(0,1-(1-distance/s.snuffRadius)*s.snuffStrength*step*.3);
            }
          }
          next[y * columns + x] = Math.max(0, value);
        }
      }
      for (let x = 0; x < columns; x++) {
        let fuel = s.fuel * bed[x];
        for (const burst of bursts) fuel += Math.max(0, 1 - Math.abs(x * cellW - burst.x) / 100) * burst.life * s.stokeStrength;
        next[(rows - 1) * columns + x] = Math.max(0, fuel);
      }
      [heat, next] = [next, heat];
      for (let i = bursts.length - 1; i >= 0; i--) { bursts[i].life -= dt; if (bursts[i].life <= 0) bursts.splice(i, 1); }
    }

    function draw() {
      if (!heat || gl.isContextLost()) return;
      for (let i = 0; i < heat.length; i++) {
        heatPixels[i * 4] = Math.min(255, Math.max(0, Math.round(heat[i] / s.fuel * 255)));
      }
      // Cache the bloom on the small heat grid instead of sampling its neighbours
      // separately for every screen pixel. The green channel carries the blur.
      for (let y = 0; y < rows; y++) {
        const row = y * columns;
        const above2 = Math.max(0, y - 2) * columns;
        const above3 = Math.max(0, y - 3) * columns;
        const below2 = Math.min(rows - 1, y + 2) * columns;
        const below3 = Math.min(rows - 1, y + 3) * columns;
        for (let x = 0; x < columns; x++) {
          const index = (row + x) * 4;
          const horizontal = (
            heatPixels[(row + Math.max(0, x - 3)) * 4] +
            heatPixels[(row + Math.min(columns - 1, x + 3)) * 4]
          ) * 0.75 + (
            heatPixels[(row + Math.max(0, x - 4)) * 4] +
            heatPixels[(row + Math.min(columns - 1, x + 4)) * 4]
          ) * 0.25;
          const vertical = (
            heatPixels[(above2 + x) * 4] + heatPixels[(above3 + x) * 4] +
            heatPixels[(below2 + x) * 4] + heatPixels[(below3 + x) * 4]
          ) * 0.5;
          heatPixels[index + 1] = Math.round(heatPixels[index] * 0.32 + (horizontal + vertical) * 0.17);
        }
      }
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,heatTexture);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,columns,rows,gl.RGBA,gl.UNSIGNED_BYTE,heatPixels);
      gl.uniform1f(uniforms.time,time);
      gl.drawArrays(gl.TRIANGLES,0,6);
    }

    const compact = matchMedia('(max-width: 700px), (pointer: coarse)');
    function tick(now) {
      raf = 0;
      const interval = 1000 / (compact.matches ? 30 : 60);
      const elapsed = now - lastRender;
      if (lastRender && elapsed < interval) {
        raf = requestAnimationFrame(tick);
        return;
      }
      lastRender = now - elapsed % interval;
      const dt = last ? Math.min((now - last) / 1000, 0.04) : 1 / 60;
      last = now; time += dt * s.speed;
      simulate(dt); draw();
      raf = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(raf); raf = 0; last = 0; lastRender = 0;
      if (contextLost) { canvas.dataset.state = 'unavailable'; return; }
      const active = alive && visible && !document.hidden && !motion.matches;
      canvas.dataset.state = active ? 'running' : 'static';
      if (active) raf = requestAnimationFrame(tick); else draw();
    }
    const onPointer = event => {
      if (motion.matches || event.pointerType === 'touch') return;
      const rect = root.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const onLeave = () => { pointer = null; };
    const onClick = event => {
      if (motion.matches || event.target.closest('a, button')) return;
      const rect = root.getBoundingClientRect();
      bursts.push({ x: event.clientX - rect.left, life: 1 });
      if (bursts.length > 8) bursts.shift();
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const onContextLost = () => { contextLost = true; sync(); };
    canvas.addEventListener('webglcontextlost', onContextLost);
    observer.observe(root);
    const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(root);
    root.addEventListener('pointermove', onPointer, { passive: true });
    root.addEventListener('pointerleave', onLeave); root.addEventListener('click', onClick);
    document.addEventListener('visibilitychange', sync); motion.addEventListener('change', sync);
    resize(); sync();
    return () => {
      alive = false; cancelAnimationFrame(raf); observer.disconnect(); resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      root.removeEventListener('pointermove', onPointer); root.removeEventListener('pointerleave', onLeave); root.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', sync); motion.removeEventListener('change', sync);
      gl.deleteTexture(heatTexture); gl.deleteTexture(atlasTexture); gl.deleteBuffer(buffer);
      gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment);
    };
  }, '120px'), []);
  return <canvas ref={canvasRef} className="contact__flames" aria-hidden="true" />;
}
