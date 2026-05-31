import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (!canvasRef.current) return;

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#2c1a0e'); // tc-espresso

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // --- Camera Path (CatmullRomCurve3) ---
    const points = [
      new THREE.Vector3(0, 1.6, 8),    // Stage 1 Start (0%)
      new THREE.Vector3(0, 1.6, 3),    // Stage 1 End (15%)
      new THREE.Vector3(3, 2.1, -2),   // Stage 2: Dining Hall (30%)
      new THREE.Vector3(0, 1.6, -8),   // Stage 3: Menu (50%)
      new THREE.Vector3(-5, 1.6, -15), // Stage 4: Courtyard (68%)
      new THREE.Vector3(-5, 6, -18),   // Stage 5: Rooftop (82%)
      new THREE.Vector3(0, 1.6, 5),    // Stage 6: Host Desk (95%)
      new THREE.Vector3(0, 1.6, 8),    // Stage 7: Exit (100%)
    ];
    const curve = new THREE.CatmullRomCurve3(points);

    // --- Placeholder Geometry ---
    // Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(100, 100),
      new THREE.MeshStandardMaterial({ color: '#ede8e0' }) // tc-linen
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Entrance Arch placeholder
    const archGroup = new THREE.Group();
    const archLeft = new THREE.Mesh(
      new THREE.BoxGeometry(1, 5, 0.5),
      new THREE.MeshStandardMaterial({ color: '#8b3a1e' })
    );
    archLeft.position.set(-2, 2.5, 5);

    const archRight = new THREE.Mesh(
      new THREE.BoxGeometry(1, 5, 0.5),
      new THREE.MeshStandardMaterial({ color: '#8b3a1e' })
    );
    archRight.position.set(2, 2.5, 5);

    const archTop = new THREE.Mesh(
      new THREE.BoxGeometry(5, 1, 0.5),
      new THREE.MeshStandardMaterial({ color: '#8b3a1e' })
    );
    archTop.position.set(0, 5, 5);

    archGroup.add(archLeft, archRight, archTop);
    scene.add(archGroup);

    // Murals (Parallax)
    const murals = new THREE.Group();
    const muralLeft = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 10),
      new THREE.MeshStandardMaterial({ color: '#4a6741', side: THREE.DoubleSide }) // tc-olive
    );
    muralLeft.position.set(-5, 2.5, 0);
    muralLeft.rotation.y = Math.PI / 2;
    murals.add(muralLeft);

    const muralRight = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 10),
      new THREE.MeshStandardMaterial({ color: '#4a6741', side: THREE.DoubleSide }) // tc-olive
    );
    muralRight.position.set(5, 2.5, 0);
    muralRight.rotation.y = -Math.PI / 2;
    murals.add(muralRight);

    scene.add(murals);

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffccaa, 1.2);
    sunLight.position.set(10, 5, 5); // 5:30 PM sun angle from right
    sunLight.castShadow = true;
    scene.add(sunLight);

    // Warm atmosphere
    scene.fog = new THREE.FogExp2('#2c1a0e', 0.02);

    // --- Lenis Smooth Scroll ---
    const lenis = new Lenis();
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // --- Scroll Mapping ---
    const proxy = { progress: 0 };
    gsap.to(proxy, {
      progress: 1,
      scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
      },
      onUpdate: () => {
        const p = proxy.progress;
        setScrollProgress(p);
        const pos = curve.getPointAt(p);
        camera.position.copy(pos);

        // Look ahead / direction
        const lookAtPos = curve.getPointAt(Math.min(p + 0.01, 1));
        camera.lookAt(lookAtPos);

        // Parallax for murals
        murals.position.z = p * 10 * 0.3; // Simple parallax relative to scroll

        // Adjust camera rotation for specific stages if needed
        if (p > 0.15 && p < 0.3) {
          // Stage 2: Camera turns slightly right to reveal dining hall
          camera.rotateY(-0.2 * ((p - 0.15) / 0.15));
        }
      }
    });

    // --- Resize Handling ---
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // --- Animation Loop ---
    const animate = () => {
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    // --- Fake Loading ---
    const loadingInterval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(loadingInterval);
          setIsLoading(false);
          return 100;
        }
        return prev + 5;
      });
    }, 10);

    return () => {
      window.removeEventListener('resize', handleResize);
      lenis.destroy();
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <div className="relative bg-tc-espresso min-h-screen">
      {/* Loading Screen */}
      {isLoading && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-tc-espresso transition-opacity duration-1000">
          <div className="text-center animate-fade-in">
            <h1 className="text-6xl md:text-8xl text-tc-cream font-serif mb-4">Tuscany Courtyard</h1>
            <p className="text-tc-linen tracking-[0.2em] uppercase text-sm">Islamabad</p>
          </div>

          {/* Loading bar at bottom */}
          <div className="fixed bottom-0 left-0 w-full h-1 bg-tc-espresso border-t border-tc-stone/20">
            <div
              className="h-full bg-tc-terracotta transition-all duration-300 ease-out"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* 3D Canvas */}
      <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full outline-none z-0" />

      {/* UI Overlays */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {/* Stage 1: Entrance */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-500"
          style={{
            opacity: scrollProgress < 0.15 ? 1 : 0,
            display: scrollProgress < 0.15 ? 'flex' : 'none'
          }}
        >
          <div className="text-center p-8">
            <p className="text-[#c4873b] tracking-[0.3em] uppercase text-sm mb-4">
              EST. 2012 · KOHSAR MARKET
            </p>
            <h2 className="text-7xl md:text-9xl text-[#f7f3ed] font-serif">
              Step Inside.
            </h2>
          </div>
        </div>
      </div>

      {/* Scrollable Content (height for ScrollTrigger) */}
      <div className="relative z-10 h-[800vh]">
        {/* Placeholder sections for scroll height */}
        <section className="h-screen flex items-center justify-center pointer-events-none">
        </section>
        <section className="h-screen flex items-center justify-center pointer-events-none">
           {/* Stage 2 Content */}
        </section>
        <section className="h-[200vh] pointer-events-none">
           {/* Stage 3 Content */}
        </section>
        <section className="h-screen pointer-events-none">
           {/* Stage 4 Content */}
        </section>
        <section className="h-screen pointer-events-none">
           {/* Stage 5 Content */}
        </section>
        <section className="h-screen pointer-events-none">
           {/* Stage 6 Content */}
        </section>
        <section className="h-screen pointer-events-none">
           {/* Stage 7 Content */}
        </section>
      </div>
    </div>
  );
};

export default App;
