"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { prefersReducedMotion } from "@/lib/motion";

function heartGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.9);
  s.bezierCurveTo(-1.6, 0.1, -0.9, 1.4, 0, 0.6);
  s.bezierCurveTo(0.9, 1.4, 1.6, 0.1, 0, -0.9);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: true, bevelSize: 0.22, bevelThickness: 0.22, bevelSegments: 4, curveSegments: 14 });
  g.center();
  return g;
}

type Body = {
  mesh: THREE.Mesh;
  home: THREE.Vector3;
  vel: THREE.Vector3;
  spin: THREE.Vector3;
  phase: number;
  r: number;
};

/**
 * Glossy, iridescent pink bubbles and puffy hearts floating behind the hero.
 * They drift on their own, scatter away from the pointer and spring back home.
 * Pauses offscreen; a single still frame for reduced motion.
 */
export function BubbleField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // No WebGL: the CSS gradient behind still looks fine.
    }
    // Capped resolution: the bubbles are soft, so extra pixels cost a lot and show little.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 16);

    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 5, 6);
    scene.add(key, new THREE.AmbientLight(0xffe0ef, 0.6));

    const mats = [
      new THREE.MeshPhysicalMaterial({ color: 0xff4fa3, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1, iridescence: 0.6, iridescenceIOR: 1.4 }),
      new THREE.MeshPhysicalMaterial({ color: 0xffc8e1, roughness: 0.12, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6 }),
      // Pearl instead of glass: transmission would render the whole scene a second time every frame.
      new THREE.MeshPhysicalMaterial({ color: 0xfff5fa, roughness: 0.08, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.3 }),
      new THREE.MeshPhysicalMaterial({ color: 0xe0287f, roughness: 0.25, clearcoat: 1, sheen: 1, sheenColor: new THREE.Color(0xffc8e1) }),
    ];
    const sphere = new THREE.SphereGeometry(1, 28, 20);
    const heart = heartGeometry();

    const bodies: Body[] = [];
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const COUNT = window.innerWidth < 640 ? 7 : 12;
    for (let i = 0; i < COUNT; i++) {
      const isHeart = i % 4 === 0;
      const r = isHeart ? rand(0.55, 0.9) : rand(0.3, 1.1);
      const mesh = new THREE.Mesh(isHeart ? heart : sphere, mats[i % mats.length]);
      mesh.scale.setScalar(r);
      // Keep the middle (where the name sits) a bit emptier.
      const side = i % 2 ? 1 : -1;
      const home = new THREE.Vector3(side * rand(1.5, 8), rand(-4, 4), rand(-4, 2));
      mesh.position.copy(home);
      mesh.rotation.set(rand(0, 6), rand(0, 6), isHeart ? rand(-0.4, 0.4) : 0);
      scene.add(mesh);
      bodies.push({
        mesh,
        home,
        vel: new THREE.Vector3(),
        spin: new THREE.Vector3(rand(-0.3, 0.3), rand(-0.4, 0.4), 0),
        phase: rand(0, Math.PI * 2),
        r,
      });
    }

    const pointer = new THREE.Vector2(9, 9);
    const pointerWorld = new THREE.Vector3(99, 99, 0);
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    let scrollY = 0;

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / Math.max(h, 1);
      // Pull back on narrow screens so bubbles stay in frame.
      camera.position.z = camera.aspect < 1 ? 22 : 16;
      camera.updateProjectionMatrix();
    };
    resize();

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(pointer, camera);
      ray.ray.intersectPlane(plane, pointerWorld);
    };
    const onLeave = () => pointerWorld.set(99, 99, 0);
    const onScroll = () => (scrollY = window.scrollY);

    const timer = new THREE.Timer();
    let raf = 0;
    let visible = true;
    const tmp = new THREE.Vector3();

    const frame = (now = performance.now()) => {
      timer.update(now);
      const dt = Math.min(timer.getDelta(), 0.05);
      const t = timer.getElapsed();
      for (const b of bodies) {
        const p = b.mesh.position;
        // Spring toward a drifting home.
        tmp.copy(b.home);
        tmp.y += Math.sin(t * 0.6 + b.phase) * 0.5 + scrollY * 0.004 * (b.home.z + 5);
        tmp.x += Math.cos(t * 0.4 + b.phase) * 0.3;
        b.vel.addScaledVector(tmp.sub(p), 2.2 * dt);
        // Push away from the pointer.
        tmp.copy(p).sub(pointerWorld);
        tmp.z = 0;
        const d = tmp.length();
        const reach = 2.6 + b.r;
        if (d < reach) b.vel.addScaledVector(tmp.normalize(), (reach - d) * 18 * dt);
        b.vel.multiplyScalar(0.93);
        p.addScaledVector(b.vel, dt * 4);
        b.mesh.rotation.x += b.spin.x * dt + b.vel.y * 0.02;
        b.mesh.rotation.y += b.spin.y * dt + b.vel.x * 0.02;
      }
      camera.position.x += (pointer.x * 0.6 - camera.position.x) * 0.03;
      camera.position.y += (pointer.y * 0.4 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      if (visible && !reduced) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduced) {
        timer.update(performance.now()); // drop the time spent offscreen
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(host);
    if (reduced) frame();

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) frame();
    });
    ro.observe(host);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      sphere.dispose();
      heart.dispose();
      mats.forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      timer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={ref} aria-hidden className={className} />;
}
