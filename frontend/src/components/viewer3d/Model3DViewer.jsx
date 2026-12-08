import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { RotateCcw, Grid, AlertTriangle, Loader2, Download } from 'lucide-react';

export default function Model3DViewer({ model3d }) {
  const containerRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const initialCamPosRef = useRef(new THREE.Vector3(0, 0, 120));
  const meshRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wireframe, setWireframe] = useState(false);

  const format = (model3d?.format || '').toLowerCase();
  const stlUrl = format === 'stl' ? model3d?.secureUrl : null;

  useEffect(() => {
    if (!stlUrl || !containerRef.current) {
      setLoading(false);
      return;
    }

    const container = containerRef.current;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 10000);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controlsRef.current = controls;

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);
    const dir1 = new THREE.DirectionalLight(0xffffff, 1.1);
    dir1.position.set(100, 150, 100);
    scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0xfbbf24, 0.45);
    dir2.position.set(-100, -80, -100);
    scene.add(dir2);

    const grid = new THREE.GridHelper(200, 20, 0x334155, 0x1e293b);
    scene.add(grid);

    const loader = new STLLoader();
    let cancelled = false;
    let animationFrameId = null;

    setLoading(true);
    setError(null);

    loader.load(
      stlUrl,
      (geometry) => {
        if (cancelled) {
          geometry.dispose();
          return;
        }
        geometry.computeBoundingBox();
        geometry.center();

        const box = geometry.boundingBox;
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 80 / maxDim;

        const material = new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          metalness: 0.2,
          roughness: 0.45,
          wireframe: false,
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.scale.setScalar(scale);
        // Place bottom on grid
        const scaledHeight = size.y * scale;
        mesh.position.y = scaledHeight / 2;
        scene.add(mesh);
        meshRef.current = mesh;

        const dist = 120;
        camera.position.set(dist * 0.85, dist * 0.65, dist);
        initialCamPosRef.current.copy(camera.position);
        controls.target.set(0, scaledHeight / 2, 0);
        controls.update();

        setLoading(false);
      },
      undefined,
      (err) => {
        if (cancelled) return;
        console.error('[3D Viewer] Failed to load STL:', err);
        setError('Unable to load the 3D STL model preview. The file may be corrupted or blocked by CORS.');
        setLoading(false);
      }
    );

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      controls.dispose();
      if (meshRef.current) {
        meshRef.current.geometry.dispose();
        meshRef.current.material.dispose();
      }
      renderer.dispose();
    };
  }, [stlUrl]);

  useEffect(() => {
    if (meshRef.current && meshRef.current.material) {
      meshRef.current.material.wireframe = wireframe;
    }
  }, [wireframe]);

  const handleResetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.copy(initialCamPosRef.current);
      controlsRef.current.update();
    }
  };

  if (!model3d?.available) {
    return null;
  }

  if (format === 'step' || format === 'stp') {
    return (
      <div className="bg-slate-900 text-slate-100 rounded-xl p-6 border border-slate-800">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-white">CAD File Attached ({format.toUpperCase()})</h4>
            <p className="text-sm text-slate-300 mt-1">
              Original file <span className="font-mono text-xs">{model3d.originalFilename}</span> is stored for
              manufacturing. Interactive browser preview is currently supported for STL files; STEP/STP browser
              preview requires a separate GLB conversion pipeline.
            </p>
            {model3d.secureUrl && (
              <a
                href={model3d.secureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-300"
              >
                <Download className="w-3.5 h-3.5" /> Download CAD Reference
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950 border-b border-slate-800 text-xs text-slate-300">
        <span className="font-mono">Interactive 3D Preview ({model3d.originalFilename || 'STL'})</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWireframe((w) => !w)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded ${
              wireframe ? 'bg-amber-500 text-slate-950 font-semibold' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            <Grid className="w-3.5 h-3.5" /> Wireframe
          </button>
          <button
            type="button"
            onClick={handleResetCamera}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset View
          </button>
        </div>
      </div>

      <div className="relative w-full h-[380px] sm:h-[440px]">
        <div ref={containerRef} className="w-full h-full" />
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 text-slate-200">
            <Loader2 className="w-7 h-7 animate-spin text-amber-400 mb-2" />
            <span className="text-xs">Loading 3D geometry...</span>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 p-6 text-center text-rose-300">
            <AlertTriangle className="w-8 h-8 mb-2" />
            <p className="text-sm max-w-md">{error}</p>
          </div>
        )}
      </div>

      <div className="px-4 py-2 bg-slate-950 border-t border-slate-800 text-[11px] text-slate-400">
        Drag to rotate • Scroll to zoom • Right-drag to pan • Visual preview only (not a dimensional certification)
      </div>
    </div>
  );
}
