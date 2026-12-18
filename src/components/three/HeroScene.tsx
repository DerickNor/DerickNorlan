import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, MeshTransmissionMaterial, Sparkles } from "@react-three/drei";
import { type Mesh } from "three";
import Avatar from "./Avatar";

function GlassKnot() {
  const ref = useRef<Mesh>(null);
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.z += dt * 0.15;
    ref.current.rotation.y += dt * 0.1;
  });

  return (
    <mesh ref={ref}>
      <torusKnotGeometry args={[1, 0.34, 220, 32]} />
      <MeshTransmissionMaterial
        resolution={512}
        samples={6}
        thickness={0.6}
        roughness={0.05}
        ior={1.4}
        chromaticAberration={0.12}
        anisotropy={0.2}
        distortion={0.25}
        distortionScale={0.4}
        temporalDistortion={0.1}
        backside
        backsideThickness={0.3}
        color="#ffffff"
      />
    </mesh>
  );
}

/** Bola berwarna di belakang kaca — supaya pembiasan (refraksi) terlihat. */
function Orbs() {
  return (
    <group position={[0, 0, -1.5]}>
      <mesh position={[0.9, 0.5, 0]}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshBasicMaterial color="#7c5cff" />
      </mesh>
      <mesh position={[-0.8, -0.5, 0]}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshBasicMaterial color="#ff5ca8" />
      </mesh>
    </group>
  );
}

export default function HeroScene({ frameloop = "always" }: { frameloop?: "always" | "never" }) {
  return (
    <Canvas frameloop={frameloop} camera={{ position: [0, 0.2, 7], fov: 38 }} dpr={[1, 1.5]}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[-3, 4, 5]} intensity={2.2} />
      {/* rim light ungu dari belakang → karakter menyatu dengan glow halaman */}
      <pointLight position={[1.5, 1.5, -2]} color="#7c5cff" intensity={25} distance={8} />
      <pointLight position={[-2, 0, -1.5]} color="#ff5ca8" intensity={10} distance={6} />

      {/* Objek kaca di belakang, kanan-atas */}
      <group position={[1.6, 1.3, -2.5]} scale={0.6}>
        <Float speed={1.5} rotationIntensity={0.4} floatIntensity={1.2}>
          <GlassKnot />
        </Float>
        <Orbs />
      </group>

      <Avatar position={[0, -1.75, 0]} />
      <ContactShadows position={[0, -1.75, 0]} opacity={0.6} scale={4} blur={2.4} far={2} color="#000000" />

      <Sparkles count={60} scale={[8, 6, 4]} size={2} speed={0.4} color="#c9bbff" opacity={0.7} />
      <Environment preset="city" />
    </Canvas>
  );
}
