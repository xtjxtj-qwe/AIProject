import {CARTOON} from './theme';

export const CartoonLighting = () => (
  <>
    <hemisphereLight args={[CARTOON.skyBottom, '#b79a78', 1.5]} />
    <ambientLight intensity={0.55} />
    <directionalLight
      castShadow
      color="#fff0cf"
      intensity={2.4}
      position={[-12, 28, 18]}
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-left={-28}
      shadow-camera-right={28}
      shadow-camera-top={28}
      shadow-camera-bottom={-28}
      shadow-camera-near={1}
      shadow-camera-far={90}
      shadow-bias={-0.0008}
    />
    <directionalLight color="#9fd8e8" intensity={0.7} position={[18, 10, -26]} />
  </>
);
