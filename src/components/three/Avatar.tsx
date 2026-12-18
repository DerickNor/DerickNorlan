import { useEffect, useRef, useState } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox, useCursor } from "@react-three/drei";
import { DoubleSide, MathUtils, type Group, type Mesh } from "three";

// Palet mengikuti foto: kemeja putih, celana abu-abu, rambut hitam, kacamata
const C = {
  skin: "#eec3a0",
  hair: "#151515",
  shirt: "#f4f4f5",
  pants: "#5f6673",
  shoe: "#fafafa",
  dark: "#1f1f23",
};

/** Material "clay" — matte & lembut, khas ilustrasi 3D modern. */
function Clay({ color, roughness = 0.6 }: { color: string; roughness?: number }) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={0.05} />;
}

/** Posisi mouse global (-1…1) supaya kepala bisa mengikuti kursor di mana pun di halaman. */
function useGlobalPointer() {
  const p = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      p.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      p.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return p;
}

export default function Avatar(props: ThreeElements["group"]) {
  const body = useRef<Group>(null);
  const torso = useRef<Group>(null);
  const head = useRef<Group>(null);
  const armR = useRef<Group>(null);
  const armL = useRef<Group>(null);
  const eyeL = useRef<Mesh>(null);
  const eyeR = useRef<Mesh>(null);
  const pointer = useGlobalPointer();

  const [hovered, setHovered] = useState(false);
  const waveUntil = useRef(3); // melambai 3 detik pertama
  useCursor(hovered);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (hovered) waveUntil.current = Math.max(waveUntil.current, t + 1.5);
    const waving = t < waveUntil.current;

    // napas & sedikit bergoyang
    if (body.current) body.current.position.y = Math.sin(t * 1.6) * 0.02;
    if (torso.current) torso.current.scale.y = 1 + Math.sin(t * 1.6) * 0.012;

    // kepala menoleh ke arah kursor
    if (head.current) {
      head.current.rotation.y = MathUtils.damp(head.current.rotation.y, pointer.current.x * 0.6, 4, dt);
      head.current.rotation.x = MathUtils.damp(head.current.rotation.x, -pointer.current.y * 0.25, 4, dt);
      head.current.rotation.z = Math.sin(t * 0.8) * 0.03;
    }

    // lambaian tangan kanan
    if (armR.current) {
      const target = waving ? -2.5 + Math.sin(t * 10) * 0.35 : -0.12;
      armR.current.rotation.z = MathUtils.damp(armR.current.rotation.z, target, 8, dt);
    }
    if (armL.current) armL.current.rotation.z = 0.12 + Math.sin(t * 1.6) * 0.02;

    // kedip tiap ~4 detik
    const blink = (t + 2) % 4 < 0.12 ? 0.1 : 1;
    eyeL.current?.scale.set(1, blink, 0.6);
    eyeR.current?.scale.set(1, blink, 0.6);
  });

  return (
    <group {...props}>
      <group
        ref={body}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        {/* Sepatu */}
        {[-0.15, 0.15].map((x) => (
          <RoundedBox key={x} args={[0.22, 0.14, 0.36]} radius={0.06} position={[x, 0.07, 0.05]}>
            <Clay color={C.shoe} roughness={0.4} />
          </RoundedBox>
        ))}

        {/* Kaki / celana */}
        {[-0.15, 0.15].map((x) => (
          <mesh key={x} position={[x, 0.7, 0]}>
            <capsuleGeometry args={[0.12, 0.85, 8, 16]} />
            <Clay color={C.pants} />
          </mesh>
        ))}
        <RoundedBox args={[0.56, 0.28, 0.32]} radius={0.12} position={[0, 1.22, 0]}>
          <Clay color={C.pants} />
        </RoundedBox>

        {/* Badan / kemeja */}
        <group ref={torso} position={[0, 1.25, 0]}>
          <mesh position={[0, 0.42, 0]} scale={[1.12, 1, 0.72]}>
            <capsuleGeometry args={[0.3, 0.38, 8, 24]} />
            <Clay color={C.shirt} roughness={0.5} />
          </mesh>
          {/* kerah terbuka */}
          {[-1, 1].map((s) => (
            <RoundedBox key={s} args={[0.16, 0.05, 0.12]} radius={0.02} position={[s * 0.09, 0.84, 0.15]} rotation={[0.5, 0, s * -0.5]}>
              <Clay color={C.shirt} roughness={0.5} />
            </RoundedBox>
          ))}
          {/* V leher */}
          <mesh position={[0, 0.8, 0.17]} rotation={[0.2, 0, Math.PI]}>
            <coneGeometry args={[0.07, 0.16, 3]} />
            <Clay color={C.skin} />
          </mesh>
        </group>

        {/* Lengan kanan (melambai) & kiri — pivot di bahu */}
        {[
          { ref: armR, x: -0.4 },
          { ref: armL, x: 0.4 },
        ].map(({ ref, x }) => (
          <group key={x} ref={ref} position={[x, 1.98, 0]}>
            <mesh position={[0, -0.18, 0]}>
              <capsuleGeometry args={[0.115, 0.18, 8, 16]} />
              <Clay color={C.shirt} roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.55, 0]}>
              <capsuleGeometry args={[0.08, 0.34, 8, 16]} />
              <Clay color={C.skin} />
            </mesh>
            <mesh position={[0, -0.82, 0]}>
              <sphereGeometry args={[0.095, 16, 16]} />
              <Clay color={C.skin} />
            </mesh>
          </group>
        ))}

        {/* Leher */}
        <mesh position={[0, 2.14, 0]}>
          <cylinderGeometry args={[0.08, 0.09, 0.2, 16]} />
          <Clay color={C.skin} />
        </mesh>

        {/* Kepala — pivot di leher supaya menoleh dengan natural */}
        <group ref={head} position={[0, 2.22, 0]}>
          <group position={[0, 0.36, 0]}>
            <mesh>
              <sphereGeometry args={[0.38, 48, 48]} />
              <Clay color={C.skin} roughness={0.55} />
            </mesh>

            {/* Telinga */}
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.37, -0.03, 0]} scale={[0.5, 1, 0.8]}>
                <sphereGeometry args={[0.08, 16, 16]} />
                <Clay color={C.skin} />
              </mesh>
            ))}

            {/* Rambut: tutup bola yang dimiringkan ke belakang → poni di depan, menutup belakang kepala */}
            <mesh rotation={[-0.4, 0, 0]} position={[0, 0.02, -0.01]}>
              <sphereGeometry args={[0.41, 48, 48, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshStandardMaterial color={C.hair} roughness={0.45} side={DoubleSide} />
            </mesh>
            {/* Poni lurus di atas kacamata, sedikit menyamping seperti di foto */}
            <mesh position={[0.02, 0.17, 0.24]} rotation={[0.35, 0, -0.08]} scale={[1.75, 0.55, 0.9]}>
              <sphereGeometry args={[0.2, 32, 32]} />
              <meshStandardMaterial color={C.hair} roughness={0.45} />
            </mesh>

            {/* Mata */}
            <mesh ref={eyeL} position={[-0.13, -0.04, 0.345]}>
              <sphereGeometry args={[0.042, 16, 16]} />
              <meshStandardMaterial color={C.dark} roughness={0.2} />
            </mesh>
            <mesh ref={eyeR} position={[0.13, -0.04, 0.345]}>
              <sphereGeometry args={[0.042, 16, 16]} />
              <meshStandardMaterial color={C.dark} roughness={0.2} />
            </mesh>

            {/* Kacamata */}
            <group position={[0, -0.04, 0.37]}>
              {[-0.13, 0.13].map((x) => (
                <mesh key={x} position={[x, 0, 0]}>
                  <torusGeometry args={[0.085, 0.012, 12, 32]} />
                  <meshStandardMaterial color={C.dark} metalness={0.6} roughness={0.3} />
                </mesh>
              ))}
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.008, 0.008, 0.09, 8]} />
                <meshStandardMaterial color={C.dark} metalness={0.6} roughness={0.3} />
              </mesh>
            </group>

            {/* Senyum */}
            <mesh position={[0, -0.18, 0.335]} rotation={[0.15, 0, Math.PI]}>
              <torusGeometry args={[0.05, 0.01, 8, 24, Math.PI]} />
              <meshStandardMaterial color="#9c5a4a" roughness={0.5} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
