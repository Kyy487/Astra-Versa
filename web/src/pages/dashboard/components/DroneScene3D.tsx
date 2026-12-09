import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

type Props = {
  reducedMotion: boolean;
  armed: boolean;
};

function DroneModel({ reducedMotion, armed }: Props) {
  const group = useRef<THREE.Group>(null);
  const rotors = useRef<THREE.Group[]>([]);
  const elapsed = useRef(0);
  const baseYaw = Math.PI * 0.18;

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    elapsed.current += d;
    if (group.current && !reducedMotion) {
      group.current.position.y = 0.9 + Math.sin(elapsed.current * 1.1) * 0.03;
      group.current.rotation.y = baseYaw + Math.sin(elapsed.current * 0.35) * 0.05;
      group.current.rotation.x = Math.sin(elapsed.current * 0.7) * 0.008;
      group.current.rotation.z = Math.sin(elapsed.current * 0.5) * 0.006;
    } else if (group.current) {
      group.current.position.y = 0.9;
      group.current.rotation.set(0, baseYaw, 0);
    }
    const speed = armed ? 18 : 1.4;
    rotors.current.forEach((rotor, index) => {
      if (!rotor) return;
      const dir = index % 2 === 0 ? 1 : -1;
      rotor.rotation.y += d * speed * dir;
    });
  });

  const armPositions: [number, number, number][] = [
    [1.05, 0.1, 1.0],
    [-1.05, 0.1, 1.0],
    [-1.05, 0.1, -1.0],
    [1.05, 0.1, -1.0],
  ];

  return (
    <group ref={group} position={[0, 0.9, 0]} rotation={[0, baseYaw, 0]}>
      {/* badan utama drone */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.52, 0.24, 0.86]} />
        <meshStandardMaterial color="#2f5f95" roughness={0.42} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.13, 0]} castShadow>
        <boxGeometry args={[1.36, 0.02, 0.74]} />
        <meshStandardMaterial color="#264e7a" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.18, 0]} castShadow>
        <boxGeometry args={[0.78, 0.1, 0.52]} />
        <meshStandardMaterial color="#dbe7f3" roughness={0.32} metalness={0.18} />
      </mesh>

      {/* hidung depan merah */}
      <mesh position={[0, -0.01, 0.84]} castShadow>
        <boxGeometry args={[0.5, 0.18, 0.38]} />
        <meshStandardMaterial color="#d64541" roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.03, 0.96]} castShadow>
        <boxGeometry args={[0.34, 0.1, 0.14]} />
        <meshStandardMaterial color="#b83b37" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.02, 1.01]} castShadow>
        <boxGeometry args={[0.3, 0.08, 0.04]} />
        <meshStandardMaterial color="#a83431" roughness={0.55} metalness={0.18} />
      </mesh>

      {/* kamera / sensor depan */}
      <mesh position={[0, -0.11, 0.97]} castShadow>
        <boxGeometry args={[0.16, 0.12, 0.08]} />
        <meshStandardMaterial color="#2f3f52" roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh position={[0, -0.12, 1.01]} castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.03, 18]} />
        <meshStandardMaterial color="#1f2937" roughness={0.4} metalness={0.35} />
      </mesh>
      <mesh position={[0, -0.12, 1.03]} castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.038, 0.038, 0.015, 18]} />
        <meshStandardMaterial color="#6ea7d8" roughness={0.15} metalness={0.3} emissive="#1e3a5f" emissiveIntensity={0.25} />
      </mesh>

      {/* antena belakang */}
      <mesh position={[0, 0.18, -0.68]} castShadow>
        <cylinderGeometry args={[0.03, 0.04, 0.22, 10]} />
        <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.31, -0.68]} castShadow>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.0, -0.82]} castShadow>
        <boxGeometry args={[0.36, 0.16, 0.12]} />
        <meshStandardMaterial color="#355f8a" roughness={0.5} metalness={0.2} />
      </mesh>

      {/* mechanism chamber di bawah badan */}
      <group position={[0, -0.42, 0]}>
        {/* top mount / lid */}
        <mesh position={[0, 0.27, 0]} castShadow>
          <boxGeometry args={[1.12, 0.06, 0.78]} />
          <meshStandardMaterial color="#7f93a8" roughness={0.5} metalness={0.22} />
        </mesh>
        <mesh position={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[1.04, 0.02, 0.7]} />
          <meshStandardMaterial color="#93a6b9" roughness={0.55} metalness={0.18} />
        </mesh>

        {/* pilar sudut */}
        {([
          [0.5, 0.35],
          [-0.5, 0.35],
          [0.5, -0.35],
          [-0.5, -0.35],
        ] as [number, number][]).map(([x, z], i) => (
          <group key={`pillar-${i}`} position={[x, 0.01, z]}>
            <mesh castShadow>
              <boxGeometry args={[0.08, 0.46, 0.08]} />
              <meshStandardMaterial color="#7f93a8" roughness={0.55} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0.24, 0]} castShadow>
              <boxGeometry args={[0.1, 0.03, 0.1]} />
              <meshStandardMaterial color="#6f8398" roughness={0.6} metalness={0.2} />
            </mesh>
            <mesh position={[0, -0.24, 0]} castShadow>
              <boxGeometry args={[0.1, 0.03, 0.1]} />
              <meshStandardMaterial color="#6f8398" roughness={0.6} metalness={0.2} />
            </mesh>
          </group>
        ))}

        {/* dinding chamber */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.98, 0.4, 0.64]} />
          <meshStandardMaterial color="#e8eef5" roughness={0.34} metalness={0.16} />
        </mesh>

        {/* panel transparan berframe */}
        <mesh position={[0.495, 0.01, 0]} castShadow>
          <boxGeometry args={[0.018, 0.32, 0.56]} />
          <meshStandardMaterial color="#bfd0df" roughness={0.16} metalness={0.18} transparent opacity={0.34} />
        </mesh>
        <mesh position={[-0.495, 0.01, 0]} castShadow>
          <boxGeometry args={[0.018, 0.32, 0.56]} />
          <meshStandardMaterial color="#bfd0df" roughness={0.16} metalness={0.18} transparent opacity={0.34} />
        </mesh>
        <mesh position={[0, 0.01, 0.325]} castShadow>
          <boxGeometry args={[0.84, 0.32, 0.018]} />
          <meshStandardMaterial color="#bfd0df" roughness={0.16} metalness={0.18} transparent opacity={0.4} />
        </mesh>
        <mesh position={[0, 0.01, -0.325]} castShadow>
          <boxGeometry args={[0.84, 0.32, 0.018]} />
          <meshStandardMaterial color="#bfd0df" roughness={0.16} metalness={0.18} transparent opacity={0.4} />
        </mesh>

        {/* sekat dalam */}
        {[-0.22, 0.22].map((z) => (
          <group key={`divider-${z}`} position={[0, -0.01, z]}>
            <mesh castShadow>
              <boxGeometry args={[0.78, 0.22, 0.04]} />
              <meshStandardMaterial color="#9fb2c6" roughness={0.7} metalness={0.1} />
            </mesh>
            <mesh position={[0, -0.13, 0]} castShadow>
              <boxGeometry args={[0.72, 0.02, 0.06]} />
              <meshStandardMaterial color="#89a0b7" roughness={0.6} metalness={0.12} />
            </mesh>
          </group>
        ))}

        {/* hopper miring */}
        {[-0.16, 0.16].map((x) => (
          <mesh key={`hopper-${x}`} position={[x, -0.13, 0]} rotation={[0, 0, x > 0 ? -0.5 : 0.5]} castShadow>
            <boxGeometry args={[0.28, 0.03, 0.48]} />
            <meshStandardMaterial color="#9aaec1" roughness={0.65} metalness={0.08} />
          </mesh>
        ))}

        {/* poros agitator */}
        <mesh position={[0, -0.11, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.62, 12]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.35} />
        </mesh>
        {[-0.2, 0, 0.2].map((z) => (
          <mesh key={`agit-${z}`} position={[0, -0.11, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <boxGeometry args={[0.09, 0.02, 0.12]} />
            <meshStandardMaterial color="#73879b" roughness={0.55} metalness={0.2} />
          </mesh>
        ))}

        {/* bottom plate */}
        <mesh position={[0, -0.23, 0]} castShadow>
          <boxGeometry args={[0.94, 0.04, 0.62]} />
          <meshStandardMaterial color="#8ea2b8" roughness={0.5} metalness={0.2} />
        </mesh>
        <mesh position={[0, -0.28, 0]} castShadow>
          <boxGeometry args={[0.44, 0.05, 0.34]} />
          <meshStandardMaterial color="#7f93a8" roughness={0.55} metalness={0.2} />
        </mesh>

        {/* corong / dispenser downward */}
        <mesh position={[0, -0.35, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.1, 0.16, 8]} />
          <meshStandardMaterial color="#64748b" roughness={0.55} metalness={0.25} />
        </mesh>
        <mesh position={[0, -0.44, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.07, 0.08, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.6} metalness={0.22} />
        </mesh>

        {/* gate / outlet */}
        <mesh position={[0, -0.5, 0]} castShadow>
          <boxGeometry args={[0.2, 0.05, 0.2]} />
          <meshStandardMaterial color="#5d7086" roughness={0.6} metalness={0.22} />
        </mesh>
        <mesh position={[0, -0.535, 0]} castShadow>
          <boxGeometry args={[0.16, 0.035, 0.16]} />
          <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.25} />
        </mesh>
        <mesh position={[0, -0.555, 0.01]} castShadow>
          <boxGeometry args={[0.11, 0.015, 0.13]} />
          <meshStandardMaterial color="#d64541" roughness={0.5} metalness={0.2} />
        </mesh>
        <mesh position={[0, -0.545, 0.085]} castShadow>
          <boxGeometry args={[0.07, 0.02, 0.02]} />
          <meshStandardMaterial color="#aebdcb" roughness={0.45} metalness={0.25} />
        </mesh>

        {/* side mounts */}
        {[-0.4, 0.4].map((x) => (
          <group key={`mount-${x}`} position={[x, 0.24, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.09, 0.1, 0.26]} />
              <meshStandardMaterial color="#64748b" roughness={0.6} metalness={0.25} />
            </mesh>
            <mesh position={[0, -0.07, 0]} castShadow>
              <cylinderGeometry args={[0.018, 0.018, 0.06, 10]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.45} metalness={0.4} />
            </mesh>
          </group>
        ))}
        {([
          [0.46, 0.29],
          [-0.46, 0.29],
          [0.46, -0.29],
          [-0.46, -0.29],
        ] as [number, number][]).map(([x, z], i) => (
          <mesh key={`bolt-${i}`} position={[x, -0.23, z]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 0.045, 8]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.45} metalness={0.45} />
          </mesh>
        ))}
      </group>

      {/* arms + motors + legs + rotors */}
      {armPositions.map((pos, index) => {
        const [x, y, z] = pos;
        const angle = Math.atan2(x, z);
        const len = Math.hypot(x, z);
        return (
          <group key={index}>
            <mesh position={[x * 0.22, y - 0.02, z * 0.22]} castShadow>
              <boxGeometry args={[0.16, 0.1, 0.16]} />
              <meshStandardMaterial color="#5f7288" roughness={0.6} metalness={0.25} />
            </mesh>
            <mesh position={[x / 2, y, z / 2]} rotation={[0, -angle + Math.PI / 2, 0]} castShadow>
              <boxGeometry args={[len, 0.09, 0.14]} />
              <meshStandardMaterial color="#7e8a96" roughness={0.55} metalness={0.35} />
            </mesh>
            <mesh position={[x / 2, y - 0.045, z / 2]} rotation={[0, -angle + Math.PI / 2, 0]} castShadow>
              <boxGeometry args={[len * 0.72, 0.02, 0.1]} />
              <meshStandardMaterial color="#6f7f92" roughness={0.6} metalness={0.2} />
            </mesh>
            <mesh position={[x, y + 0.1, z]} castShadow>
              <cylinderGeometry args={[0.11, 0.13, 0.16, 18]} />
              <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.35} />
            </mesh>
            <mesh position={[x, y + 0.19, z]} castShadow>
              <cylinderGeometry args={[0.085, 0.1, 0.04, 18]} />
              <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.35} />
            </mesh>
            <mesh position={[x, y - 0.26, z]} castShadow>
              <cylinderGeometry args={[0.028, 0.02, 0.58, 10]} />
              <meshStandardMaterial color="#64748b" roughness={0.6} metalness={0.25} />
            </mesh>
            <mesh position={[x, y - 0.42, z]} castShadow>
              <cylinderGeometry args={[0.04, 0.04, 0.05, 10]} />
              <meshStandardMaterial color="#55657a" roughness={0.6} metalness={0.2} />
            </mesh>
            <mesh position={[x, y - 0.56, z]} castShadow>
              <cylinderGeometry args={[0.09, 0.1, 0.04, 14]} />
              <meshStandardMaterial color="#334155" roughness={0.7} metalness={0.15} />
            </mesh>
            <mesh position={[x, y - 0.585, z]} castShadow>
              <cylinderGeometry args={[0.095, 0.095, 0.018, 14]} />
              <meshStandardMaterial color="#1f2937" roughness={0.85} metalness={0.05} />
            </mesh>
            <group position={[x, y + 0.2, z]} ref={(node) => { if (node) rotors.current[index] = node; }}>
              <mesh castShadow>
                <cylinderGeometry args={[0.05, 0.05, 0.06, 12]} />
                <meshStandardMaterial color="#1f2937" roughness={0.4} metalness={0.35} />
              </mesh>
              <mesh position={[0, 0.04, 0]} castShadow>
                <cylinderGeometry args={[0.034, 0.04, 0.025, 12]} />
                <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.3} />
              </mesh>
              <mesh position={[0, 0.012, 0]} castShadow>
                <boxGeometry args={[0.98, 0.014, 0.1]} />
                <meshStandardMaterial color="#d7e2ee" roughness={0.35} metalness={0.2} />
              </mesh>
              <mesh position={[0, 0.012, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
                <boxGeometry args={[0.98, 0.014, 0.1]} />
                <meshStandardMaterial color="#d7e2ee" roughness={0.35} metalness={0.2} />
              </mesh>
              <mesh position={[0.39, 0.014, 0]} castShadow>
                <boxGeometry args={[0.1, 0.012, 0.085]} />
                <meshStandardMaterial color={index % 2 === 0 ? "#d64541" : "#c8d6e3"} roughness={0.45} metalness={0.18} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* status LEDs */}
      <mesh position={[0.34, -0.02, -0.44]}>
        <sphereGeometry args={[0.03, 10, 10]} />
        <meshStandardMaterial color={armed ? "#f97316" : "#65a879"} emissive={armed ? "#f97316" : "#65a879"} emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[-0.34, -0.02, -0.44]}>
        <sphereGeometry args={[0.03, 10, 10]} />
        <meshStandardMaterial color={armed ? "#f97316" : "#65a879"} emissive={armed ? "#f97316" : "#65a879"} emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[0, -0.04, 0.45]}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshStandardMaterial color={armed ? "#fb7185" : "#86b8db"} emissive={armed ? "#fb7185" : "#86b8db"} emissiveIntensity={0.9} />
      </mesh>
    </group>
  );
}

function SceneContents({ reducedMotion, armed }: Props) {
  return (
    <>
      <ambientLight intensity={0.78} />
      <directionalLight position={[5, 8, 4]} intensity={1.35} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <directionalLight position={[-4, 3, -3]} intensity={0.45} color="#dbeafe" />
      <DroneModel reducedMotion={reducedMotion} armed={armed} />
      <ContactShadows position={[0, -0.01, 0]} opacity={0.34} scale={8.5} blur={2.3} far={3.8} resolution={512} frames={1} />
      <OrbitControls enablePan={false} minDistance={3.8} maxDistance={7.4} minPolarAngle={Math.PI / 5} maxPolarAngle={Math.PI / 2.05} target={[0, 0.45, 0]} />
    </>
  );
}

export function DroneScene3D({ reducedMotion, armed }: Props) {
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = canvasRef.current;
    if (!node) return;
    const prevent = (event: Event) => event.preventDefault();
    node.addEventListener("wheel", prevent, { passive: false });
    return () => node.removeEventListener("wheel", prevent);
  }, []);

  return (
    <div ref={canvasRef} className="dp-drone-visual" aria-label="Visualisasi drone 3D">
      <Canvas
        shadows
        dpr={[1, 1.8]}
        camera={{ position: [4.6, 3.2, 5.2], fov: 34, near: 0.1, far: 30 }}
        gl={{ antialias: true, alpha: true }}
      >
        <SceneContents reducedMotion={reducedMotion} armed={armed} />
      </Canvas>
    </div>
  );
}
