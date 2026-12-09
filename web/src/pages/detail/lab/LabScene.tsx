import { Canvas } from "@react-three/fiber";
import { WORKSHOP_TEAM, type WorkshopMember } from "../../../data/workshopTeam";
import type { LandingTheme } from "../../landing/scene/theme";
import { AssemblyBay } from "./AssemblyBay";
import { DeveloperBay } from "./DeveloperBay";
import { FabricationCorner } from "./FabricationCorner";
import { LabCameraInteractions } from "./LabCameraInteractions";
import { LabCameraRig } from "./LabCameraRig";
import { LabExterior } from "./LabExterior";
import { LabRoom } from "./LabRoom";
import { LAB_THEMES, type LabThemePreset } from "./labTheme";
import { Technician } from "./Technician";
import { Workbench } from "./Workbench";
import { WorkshopDrone } from "./WorkshopDrone";
import type { LabCameraRef } from "./useLabCamera";

type LabSceneProps = {
  selected: WorkshopMember | null;
  hoveredId: string | null;
  paused: boolean;
  reducedMotion: boolean;
  theme: LandingTheme;
  hint: string;
  detailBadge: string;
  cameraDesired: LabCameraRef;
  onHover: (id: string | null) => void;
  onSelect: (member: WorkshopMember) => void;
};

function LabCeilingLights({ preset }: { preset: LabThemePreset }) {
  if (!preset.lightsOn) return null;

  return (
    <group>
      {[-6, 0, 6].map((x, index) => (
        <pointLight
          key={x}
          position={[x, 4.62, index === 1 ? 1.2 : -0.8]}
          intensity={preset.lampIntensity}
          distance={14}
          decay={2}
          color={preset.lampColor}
        />
      ))}
    </group>
  );
}

export function LabScene({
  selected,
  hoveredId,
  paused,
  reducedMotion,
  theme,
  hint,
  detailBadge,
  cameraDesired,
  onHover,
  onSelect,
}: LabSceneProps) {
  const preset = LAB_THEMES[theme];

  return (
    <div className="lab-canvas" data-testid="lab-canvas">
      <Canvas
        shadows
        dpr={[1, 2]}
        frameloop={paused ? "never" : "always"}
        camera={{ position: [7, 17, 22], fov: 38, near: 0.1, far: 200 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[preset.background]} />
        <fog attach="fog" args={[preset.fogColor, preset.fogNear, preset.fogFar]} />
        <ambientLight intensity={preset.ambient.intensity} color={preset.ambient.color} />
        <directionalLight
          castShadow
          position={preset.sun.position}
          intensity={preset.sun.intensity}
          color={preset.sun.color}
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={16}
          shadow-camera-bottom={-16}
        />
        <directionalLight
          position={preset.fill.position}
          intensity={preset.fill.intensity}
          color={preset.fill.color}
        />
        <LabCeilingLights preset={preset} />
        <LabCameraRig selected={selected} reducedMotion={reducedMotion} desired={cameraDesired} />
        <LabCameraInteractions desired={cameraDesired} enabled={!paused} />
        <LabExterior horizon={preset.horizon} />
        <LabRoom paused={paused} reducedMotion={reducedMotion} />
        <AssemblyBay paused={paused} reducedMotion={reducedMotion} />
        <FabricationCorner paused={paused} reducedMotion={reducedMotion} />
        <DeveloperBay paused={paused} reducedMotion={reducedMotion} />
        <Workbench
          position={[0.8, -2.2]}
          facing={0}
          variant={3}
          paused={paused}
          reducedMotion={reducedMotion}
        />
        <group position={[-0.6, 0.03, 2.4]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.52, 0.62, 28]} />
            <meshBasicMaterial color="#e6a817" transparent opacity={0.45} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
            <ringGeometry args={[0.18, 0.22, 24]} />
            <meshBasicMaterial color="#f7f8f2" transparent opacity={0.35} />
          </mesh>
        </group>
        <WorkshopDrone
          variant="assembly"
          position={[-0.6, 0.62, 2.4]}
          paused={paused}
          reducedMotion={reducedMotion}
        />
        <group position={[4.0, 0.03, 2.4]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.52, 0.62, 28]} />
            <meshBasicMaterial color="#e6a817" transparent opacity={0.45} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
            <ringGeometry args={[0.18, 0.22, 24]} />
            <meshBasicMaterial color="#f7f8f2" transparent opacity={0.35} />
          </mesh>
        </group>
        <WorkshopDrone
          variant="assembly"
          position={[4.0, 0.62, 2.4]}
          paused={paused}
          reducedMotion={reducedMotion}
        />
        {WORKSHOP_TEAM.map((member) => (
          <Technician
            key={`technician-${member.id}`}
            member={member}
            hovered={hoveredId === member.id}
            selected={selected?.id === member.id}
            paused={paused}
            reducedMotion={reducedMotion}
            hint={hint}
            detailBadge={detailBadge}
            onHover={onHover}
            onSelect={onSelect}
          />
        ))}
      </Canvas>
    </div>
  );
}

