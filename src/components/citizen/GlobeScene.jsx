import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, Stars } from "@react-three/drei";

const MODEL = `${import.meta.env.BASE_URL}earth/earth.gltf`;
function GlobeModel() {
  const ref = useRef();
  const { scene } = useGLTF(MODEL, false, false);
  // Turns at the same speed on every screen, whatever its refresh rate.
  useFrame((_, delta) => { ref.current.rotation.y += Math.min(delta, 0.05) * 0.18; });
  return <primitive ref={ref} object={scene} scale={2.5} rotation={[0.2, 0, 0]} />;
}

export default function GlobeScene() {
  const box = useRef(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <div ref={box} className="w-full h-full relative" role="img" aria-label="Turning globe">
      <Canvas camera={{ position: [0, 0, 2], fov: 30 }} dpr={[1, 1.5]} frameloop={visible && !still ? "always" : "demand"} gl={{ powerPreference: "low-power" }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <Stars radius={100} depth={50} count={1200} factor={4} fade />
        <GlobeModel />
      </Canvas>
    </div>
  );
}
