import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<number>(0);
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    // 1. Setup Three.js Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf5f5f0, 0.02);

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 2, 12);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // 2. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xc2b280, 2.5);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x8fbc8f, 2, 15);
    pointLight.position.set(-4, 3, -2);
    scene.add(pointLight);

    // 3. 3D Architectural / Luxury Emblem Geometry
    const group = new THREE.Group();

    // Outer Octagonal Arch
    const ringGeo = new THREE.TorusGeometry(2.2, 0.08, 16, 8);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0x5a5a40,
      metalness: 0.8,
      roughness: 0.2,
    });
    const ringMesh = new THREE.Mesh(ringGeo, goldMat);
    group.add(ringMesh);

    // Inner Emblem Diamond
    const diamondGeo = new THREE.OctahedronGeometry(1.2, 0);
    const emeraldMat = new THREE.MeshStandardMaterial({
      color: 0x424b35,
      metalness: 0.4,
      roughness: 0.1,
      transparent: true,
      opacity: 0.9,
    });
    const diamondMesh = new THREE.Mesh(diamondGeo, emeraldMat);
    diamondMesh.position.set(0, 0, 0);
    group.add(diamondMesh);

    // Architectural Pedestal Platform
    const pedestalGeo = new THREE.CylinderGeometry(3.5, 4, 0.4, 32);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xeae9e1, roughness: 0.6 });
    const pedestal = new THREE.Mesh(pedestalGeo, stoneMat);
    pedestal.position.set(0, -2.5, 0);
    group.add(pedestal);

    scene.add(group);

    // 4. Floating Atmospheric Particles
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 20;
      positions[i + 1] = (Math.random() - 0.5) * 15;
      positions[i + 2] = (Math.random() - 0.5) * 20;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xc2b280,
      size: 0.08,
      transparent: true,
      opacity: 0.6,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Rotate 3D emblem
      group.rotation.y = elapsedTime * 0.4;
      diamondMesh.rotation.x = elapsedTime * 0.3;

      // Slow cinematic camera movement
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, 7, 0.02);
      camera.position.y = Math.sin(elapsedTime * 0.5) * 0.3 + 0.5;

      // Floating particles rotation
      particles.rotation.y = elapsedTime * 0.05;

      renderer.render(scene, camera);
    };

    animate();

    // Stage Transitions for Typography & Light Sweep
    const t1 = setTimeout(() => setStage(1), 800);   // Environment reveal
    const t2 = setTimeout(() => setStage(2), 1800);  // Title reveal
    const t3 = setTimeout(() => setStage(3), 2800);  // Tagline reveal
    const t4 = setTimeout(() => {
      onComplete();
    }, 4200);

    // Handle Window Resize
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [onComplete]);

  const handleSkip = () => {
    setSkipped(true);
    onComplete();
  };

  if (skipped) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F5F5F0] overflow-hidden select-none">
      {/* 3D Canvas Mount */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Atmospheric Radial Gradient Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_30%,#F5F5F0_90%)]" />

      {/* Typography Overlay */}
      <div className="relative z-10 text-center px-6 max-w-xl pointer-events-none">
        <div
          className={`transition-all duration-1000 transform ${
            stage >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#7A7D6D] bg-white/60 px-4 py-1.5 rounded-full border border-[#D1D1C6] backdrop-blur-sm shadow-sm inline-block mb-3">
            Aptech ADSE eProject
          </span>
        </div>

        <h1
          className={`text-4xl md:text-6xl font-serif text-[#424B35] font-semibold tracking-tight transition-all duration-1000 transform ${
            stage >= 2 ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-95'
          }`}
        >
          LUXURYSTAY
          <span className="block text-2xl md:text-3xl font-light italic text-[#5A5A40] tracking-widest mt-1">
            HOSPITALITY
          </span>
        </h1>

        <p
          className={`text-sm md:text-base font-serif italic text-[#7A7D6D] mt-4 tracking-wide transition-all duration-1000 transform ${
            stage >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          &ldquo;Where Luxury Meets Unrivaled Botanical Elegance&rdquo;
        </p>

        {/* Cinematic Progress Line */}
        <div className="w-36 h-0.5 bg-[#D1D1C6] mx-auto mt-8 rounded-full overflow-hidden">
          <div className="h-full bg-[#5A5A40] animate-pulse rounded-full w-full" />
        </div>
      </div>

      {/* Skip Button */}
      <button
        onClick={handleSkip}
        className="absolute bottom-8 right-8 z-20 text-xs font-semibold uppercase tracking-widest text-[#7A7D6D] hover:text-[#424B35] bg-white/80 hover:bg-white px-5 py-2.5 rounded-full border border-[#D1D1C6] shadow-sm transition-all duration-200"
      >
        Skip Intro &rarr;
      </button>
    </div>
  );
};
