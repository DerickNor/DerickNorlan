import { Environment, Lightformer } from "@react-three/drei";

/**
 * Environment map built in-scene from Lightformers. No HDR download, so the
 * scene renders immediately and does not depend on a third-party CDN.
 */
export default function StudioLights() {
  return (
    <Environment resolution={256}>
      <group rotation={[-Math.PI / 3, 0, 1]}>
        <Lightformer form="circle" intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
        <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
        <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={2} />
        <Lightformer form="circle" intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={8} />
        <Lightformer form="ring" color="#7c5cff" intensity={6} rotation-y={-Math.PI / 2} position={[6, -2, -4]} scale={3} />
      </group>
    </Environment>
  );
}
