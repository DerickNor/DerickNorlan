import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Text, useCursor } from "@react-three/drei";
import { MathUtils, type Group } from "three";
import type { Skill } from "@/types";

const KEY = 1; // ukuran 1 tombol
const GAP = 0.12; // jarak antar tombol
const COLS = 4; // tombol per baris
const ACCENT = "#7c5cff";

interface KeyProps {
  label: string;
  position: [number, number, number];
  width?: number;
  selected?: boolean;
  onPress: () => void;
}

function Key({ label, position, width = KEY, selected = false, onPress }: KeyProps) {
  const cap = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const [down, setDown] = useState(false);
  useCursor(hovered);

  // animasi naik/turun tombol yang halus
  useFrame((_, dt) => {
    if (!cap.current) return;
    const target = down ? -0.16 : selected ? -0.07 : hovered ? 0.06 : 0;
    cap.current.position.y = MathUtils.damp(cap.current.position.y, target, 18, dt);
  });

  return (
    <group position={position}>
      <group ref={cap}>
        <RoundedBox
          args={[width, 0.4, KEY]}
          radius={0.1}
          smoothness={4}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={() => {
            setHovered(false);
            setDown(false);
          }}
          onPointerDown={(e) => {
            e.stopPropagation();
            setDown(true);
            onPress();
          }}
          onPointerUp={() => setDown(false)}
        >
          <meshStandardMaterial
            color={selected ? ACCENT : hovered ? "#2a2a31" : "#19191c"}
            emissive={selected ? ACCENT : "#000000"}
            emissiveIntensity={selected ? 0.35 : 0}
            roughness={0.35}
            metalness={0.25}
          />
        </RoundedBox>
        <Text
          position={[0, 0.205, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.22}
          color={selected ? "#ffffff" : "#a1a1aa"}
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      </group>
    </group>
  );
}

interface KeyboardProps {
  skills: Skill[];
  selected: number;
  onSelect: (index: number) => void;
  onSpace: () => void;
}

export default function Keyboard({ skills, selected, onSelect, onSpace }: KeyboardProps) {
  const tilt = useRef<Group>(null);
  const rows = Math.ceil(skills.length / COLS);
  const width = COLS * KEY + (COLS - 1) * GAP;
  const depth = (rows + 1) * KEY + rows * GAP; // +1 baris untuk spacebar
  const startX = -width / 2 + KEY / 2;
  const startZ = -depth / 2 + KEY / 2;

  // keyboard sedikit miring mengikuti mouse
  useFrame((state, dt) => {
    if (!tilt.current) return;
    tilt.current.rotation.y = MathUtils.damp(tilt.current.rotation.y, state.pointer.x * 0.15, 3, dt);
    tilt.current.rotation.x = MathUtils.damp(tilt.current.rotation.x, -state.pointer.y * 0.08, 3, dt);
  });

  return (
    <group ref={tilt}>
      {/* badan keyboard */}
      <RoundedBox args={[width + 0.5, 0.3, depth + 0.5]} radius={0.15} smoothness={4} position={[0, -0.3, 0]}>
        <meshStandardMaterial color="#0d0d10" roughness={0.6} metalness={0.4} />
      </RoundedBox>

      {skills.map((s, i) => (
        <Key
          key={s.name}
          label={s.label}
          selected={selected === i}
          onPress={() => onSelect(i)}
          position={[startX + (i % COLS) * (KEY + GAP), 0, startZ + Math.floor(i / COLS) * (KEY + GAP)]}
        />
      ))}

      <Key label="SPACE  ·  let's talk" width={width} position={[0, 0, startZ + rows * (KEY + GAP)]} onPress={onSpace} />
    </group>
  );
}
