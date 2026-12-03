"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function createDotTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const gradient = context.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.72)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export default function ThreeBackground({
  variant = "hero",
  className = "",
}) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const viewWidth = () => Math.max(container.clientWidth, 1);
    const viewHeight = () => Math.max(container.clientHeight, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      46,
      viewWidth() / viewHeight(),
      0.1,
      120
    );
    camera.position.set(0, 0, variant === "catalog" ? 8.6 : 9);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(viewWidth(), viewHeight());
    container.appendChild(renderer.domElement);

    const field = new THREE.Group();
    scene.add(field);

    const shapes = [];
    const spinners = [];
    let wave = null;
    let dotTexture = null;

    const addWire = (
      geometry,
      { color, opacity, position, spin = { x: 0, y: 0 }, bob = 0.22 }
    ) => {
      const material = new THREE.MeshBasicMaterial({
        color,
        wireframe: true,
        transparent: true,
        opacity,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(position[0], position[1], position[2]);
      mesh.rotation.set(
        Math.random() * 0.7,
        Math.random() * 0.7,
        Math.random() * 0.7
      );
      mesh.userData = {
        baseY: position[1],
        spin,
        bob,
        floatSpeed: 0.35 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      };
      field.add(mesh);
      shapes.push(mesh);
      return mesh;
    };

    const addParticles = (count, color, size, opacity, spreadX, spreadY) => {
      if (!dotTexture) dotTexture = createDotTexture();
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * spreadX;
        positions[i * 3 + 1] = (Math.random() - 0.5) * spreadY;
        positions[i * 3 + 2] = -7 + Math.random() * 8.5;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
      );
      const material = new THREE.PointsMaterial({
        color,
        size,
        map: dotTexture || null,
        transparent: true,
        opacity,
        depthWrite: false,
        sizeAttenuation: true,
      });
      const points = new THREE.Points(geometry, material);
      field.add(points);
      return points;
    };

    if (variant === "catalog") {
      addWire(new THREE.BoxGeometry(0.95, 0.95, 0.95), {
        color: 0x0caaa4,
        opacity: 0.3,
        position: [-4.8, 1.2, -0.9],
        spin: { x: 0.06, y: 0.08 },
      });
      addWire(new THREE.BoxGeometry(0.55, 0.55, 0.55), {
        color: 0x7464e8,
        opacity: 0.32,
        position: [4.7, -1.4, 0.4],
        spin: { x: -0.07, y: 0.06 },
      });
      addWire(new THREE.OctahedronGeometry(0.6, 0), {
        color: 0x0caaa4,
        opacity: 0.28,
        position: [-3.3, -2.4, -0.9],
        spin: { x: 0.05, y: -0.07 },
      });
      addWire(new THREE.BoxGeometry(0.4, 0.4, 0.4), {
        color: 0x8b9ab3,
        opacity: 0.34,
        position: [3.6, 2.5, -1.8],
        spin: { x: -0.05, y: 0.08 },
      });

      const orbit = addWire(new THREE.TorusGeometry(1.5, 0.01, 8, 140), {
        color: 0x8b9ab3,
        opacity: 0.38,
        position: [4.2, 0.4, -2],
        spin: { x: 0, y: 0 },
      });
      orbit.rotation.set(Math.PI / 2.3, 0.28, 0);

      const dust = addParticles(420, 0x8494ad, 0.09, 0.55, 24, 12);
      dust.rotation.z = 0.02;

      const cols = 34;
      const rows = 7;
      const total = cols * rows;
      const positions = new Float32Array(total * 3);
      const base = new Float32Array(total);
      let index = 0;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const x = (col / (cols - 1) - 0.5) * 21;
          const z = -1.2 - row * 0.5;
          const y = -2.9 + Math.abs(x) * 0.07;
          positions[index * 3] = x;
          positions[index * 3 + 1] = y;
          positions[index * 3 + 2] = z;
          base[index] = y;
          index += 1;
        }
      }

      const gridGeometry = new THREE.BufferGeometry();
      gridGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
      );
      const gridPoints = new THREE.Points(
        gridGeometry,
        new THREE.PointsMaterial({
          color: 0x2bb8b1,
          size: 0.075,
          map: dotTexture || null,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
          sizeAttenuation: true,
        })
      );
      field.add(gridPoints);
      wave = { geometry: gridGeometry, base };
    } else if (variant === "studio") {
      const planet = addWire(new THREE.SphereGeometry(2.1, 22, 16), {
        color: 0x7464e8,
        opacity: 0.18,
        position: [3.4, 0.4, -1.6],
        spin: { x: 0.01, y: 0.025 },
        bob: 0.1,
      });
      planet.rotation.set(0.2, 0.3, 0.1);

      const ringA = addWire(
        new THREE.TorusGeometry(3.15, 0.012, 8, 180),
        {
          color: 0x0caaa4,
          opacity: 0.32,
          position: [3.4, 0.4, -1.6],
          spin: { x: 0.004, y: -0.007 },
          bob: 0.1,
        }
      );
      ringA.rotation.set(Math.PI / 2.6, 0.25, 0.1);

      const ringB = addWire(
        new THREE.TorusGeometry(2.66, 0.01, 8, 160),
        {
          color: 0x2bb8b1,
          opacity: 0.2,
          position: [3.4, 0.4, -1.6],
          spin: { x: -0.003, y: 0.005 },
          bob: 0.1,
        }
      );
      ringB.rotation.set(Math.PI / 2.2, -0.3, 0.2);

      const orbiters = new THREE.Group();
      const nodeGeometry = new THREE.IcosahedronGeometry(0.07, 0);
      const nodeMaterialA = new THREE.MeshBasicMaterial({
        color: 0x0caaa4,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      });
      const nodeMaterialB = new THREE.MeshBasicMaterial({
        color: 0x8b7cf6,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      });
      for (let i = 0; i < 16; i += 1) {
        const angle = (i / 16) * Math.PI * 2;
        const radius = 2.65 + (i % 3) * 0.14;
        const node = new THREE.Mesh(
          nodeGeometry,
          i % 2 === 0 ? nodeMaterialA : nodeMaterialB
        );
        node.position.set(
          Math.cos(angle) * radius,
          Math.sin(angle * 2) * 0.4,
          Math.sin(angle) * radius * 0.6
        );
        orbiters.add(node);
      }
      orbiters.position.set(3.4, 0.4, -1.6);
      orbiters.rotation.x = 0.45;
      field.add(orbiters);
      spinners.push({ object: orbiters, speed: 0.055, axis: "y" });

      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 16, 16),
        new THREE.MeshBasicMaterial({
          color: 0x14b8b2,
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
        })
      );
      core.position.set(3.4, 0.4, -1.6);
      field.add(core);

      addParticles(460, 0x8494ad, 0.09, 0.5, 24, 13);
    } else {
      addWire(new THREE.IcosahedronGeometry(1.55, 1), {
        color: 0x0caaa4,
        opacity: 0.3,
        position: [-4.9, 1.5, -1.2],
        spin: { x: 0.05, y: 0.08 },
      });
      addWire(new THREE.IcosahedronGeometry(0.9, 0), {
        color: 0x7464e8,
        opacity: 0.32,
        position: [4.9, -1.7, 0.4],
        spin: { x: -0.07, y: 0.06 },
      });
      addWire(new THREE.TorusKnotGeometry(0.6, 0.16, 96, 12), {
        color: 0xf18468,
        opacity: 0.26,
        position: [4.3, 2.5, -2.2],
        spin: { x: 0.045, y: 0.065 },
      });
      addWire(new THREE.OctahedronGeometry(0.8, 0), {
        color: 0x7464e8,
        opacity: 0.26,
        position: [-3.1, -2.9, -0.8],
        spin: { x: 0.055, y: -0.08 },
      });
      addWire(new THREE.IcosahedronGeometry(0.55, 0), {
        color: 0x0caaa4,
        opacity: 0.36,
        position: [2.6, 3.15, -3],
        spin: { x: -0.05, y: 0.09 },
      });

      const ring = addWire(new THREE.TorusGeometry(1.45, 0.012, 8, 140), {
        color: 0x8b9ab3,
        opacity: 0.32,
        position: [-5.2, -2.1, -1.6],
        spin: { x: 0.02, y: -0.03 },
      });
      ring.rotation.set(Math.PI / 2.6, 0.2, 0);

      const glowGeo = new THREE.SphereGeometry(0.09, 16, 16);
      const tealGlow = new THREE.Mesh(
        glowGeo,
        new THREE.MeshBasicMaterial({
          color: 0x14b8b2,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        })
      );
      tealGlow.position.set(-4.9, 1.5, -1.2);
      field.add(tealGlow);

      const violetGlow = new THREE.Mesh(
        glowGeo,
        new THREE.MeshBasicMaterial({
          color: 0x8b7cf6,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
        })
      );
      violetGlow.position.set(4.9, -1.7, 0.4);
      field.add(violetGlow);

      addParticles(520, 0x8494ad, 0.1, 0.55, 22, 13);
      addParticles(240, 0x2bb8b1, 0.08, 0.4, 18, 11);
    }

    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (event) => {
      pointer.x = event.clientX / Math.max(window.innerWidth, 1) - 0.5;
      pointer.y = event.clientY / Math.max(window.innerHeight, 1) - 0.5;
    };
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });

    const renderStatic = () => renderer.render(scene, camera);

    const handleResize = () => {
      camera.aspect = viewWidth() / viewHeight();
      camera.updateProjectionMatrix();
      renderer.setSize(viewWidth(), viewHeight());
      field.scale.setScalar(window.innerWidth < 768 ? 0.72 : 1);
      if (reducedMotion) renderStatic();
    };
    window.addEventListener("resize", handleResize);
    handleResize();

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    }

    const tuning =
      variant === "hero"
        ? { z: 6.9, x: 0.16, y: 0.42, scrub: 1.4 }
        : variant === "catalog"
          ? { z: 7.5, x: 0.07, y: 0.2, scrub: 1.2 }
          : { z: 7.8, x: 0.09, y: 0.22, scrub: 1.2 };

    const ctx = gsap.context(() => {
      if (reducedMotion) return;

      gsap.to(camera.position, {
        z: tuning.z,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "max",
          scrub: 1.1,
        },
      });

      gsap.to(field.rotation, {
        x: tuning.x,
        y: tuning.y,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "max",
          scrub: tuning.scrub,
        },
      });
    });

    let frameId = null;
    let running = true;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (time) => {
      if (!running) return;
      frameId = requestAnimationFrame(renderFrame);

      const delta = Math.min(Math.max((time - lastTime) / 1000, 0), 0.05);
      lastTime = time;
      elapsed += delta;

      shapes.forEach((mesh) => {
        const data = mesh.userData;
        mesh.rotation.x += data.spin.x * delta;
        mesh.rotation.y += data.spin.y * delta;
        mesh.position.y =
          data.baseY +
          Math.sin(elapsed * data.floatSpeed + data.phase) * data.bob;
      });

      spinners.forEach(({ object, speed, axis }) => {
        object.rotation[axis] += speed * delta;
      });

      if (wave) {
        const attribute = wave.geometry.getAttribute("position");
        const array = attribute.array;
        for (let i = 0; i < wave.base.length; i += 1) {
          const x = array[i * 3];
          array[i * 3 + 1] =
            wave.base[i] + Math.sin(elapsed * 0.9 + x * 0.5) * 0.13;
        }
        attribute.needsUpdate = true;
      }

      const targetX = pointer.x * 0.7;
      const targetY = -pointer.y * 0.5;
      camera.position.x += (targetX - camera.position.x) * 0.04;
      camera.position.y += (targetY - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderStatic();
    } else {
      frameId = requestAnimationFrame(renderFrame);
    }

    const handleVisibility = () => {
      if (document.hidden) {
        running = false;
        if (frameId) cancelAnimationFrame(frameId);
        frameId = null;
      } else if (!reducedMotion && !running) {
        running = true;
        lastTime = performance.now();
        frameId = requestAnimationFrame(renderFrame);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      running = false;
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (resizeObserver) resizeObserver.disconnect();
      ctx.revert();

      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      if (dotTexture) dotTexture.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  return (
    <div
      ref={mountRef}
      className={`threeBackground ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
