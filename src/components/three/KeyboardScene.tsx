import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import Keyboard from "./Keyboard";
import type { ComponentProps } from "react";

type Props = ComponentProps<typeof Keyboard> & { frameloop?: "always" | "never" };

export default function KeyboardScene({ frameloop = "always", ...keyboard }: Props) {
  return (
    <Canvas
      frameloop={frameloop}
      camera={{ position: [0, 6, 5.5], fov: 38 }}
      dpr={[1, 2]}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 6, 4]} intensity={1.5} />
      <pointLight position={[0, 1.5, 0]} color="#7c5cff" intensity={6} distance={6} />
      <Keyboard {...keyboard} />
      <Environment preset="city" />
    </Canvas>
  );
}
