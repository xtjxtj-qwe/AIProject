import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Atmosphere} from '../Atmosphere';
import {CinematicLighting} from '../CinematicLighting';
import {CityStatics} from '../CityStatics';
import {CINEMA} from '../theme';
import {CameraRig09} from './CameraRig09';
import {Cctv09} from './Cctv09';
import {Clerk09, Crowd09, Protagonist09, Target09} from './Characters09';
import {FreezeVignette, Weather09} from './Weather09';
import {Hud09} from './Hud09';
import {Props09} from './Props09';
import {sampleCamera09} from './camera09';
import {shotForFrame09} from './shots09';
import {Store09, StoreLighting} from './Store09';
import {Subtitles09} from './Subtitles09';
import {Taxi09, Traffic09} from './Vehicles09';

const Audio09 = () => (
  <Audio src={staticFile('audio/09/countdown-09-master.wav')} volume={1} />
);

const SPARSE_CROWD_SHOTS = new Set([
  'S09-15', 'S09-19', 'S09-21', 'S09-22', 'S09-23', 'S09-26', 'S09-27',
  'S09-28', 'S09-30', 'S09-31', 'S09-41', 'S09-43', 'S09-45',
  'S09-37', 'S09-38', 'S09-39', 'S09-40',
  'S09-46', 'S09-47', 'S09-48',
]);

const NO_CROWD_SHOTS = new Set([
  'S09-13', 'S09-14', 'S09-16', 'S09-17', 'S09-20', 'S09-24',
  'S09-25', 'S09-29', 'S09-36', 'S09-42', 'S09-44', 'S09-47',
]);

const crowdModeFor = (shotId: string): 'full' | 'sparse' | 'none' => {
  if (NO_CROWD_SHOTS.has(shotId)) return 'none';
  if (SPARSE_CROWD_SHOTS.has(shotId)) return 'sparse';
  return 'full';
};

const StreetScene = ({frame, shotId}: {frame: number; shotId: string}) => (
  <>
    <CinematicLighting />
    <CityStatics />
    <Traffic09 frame={frame} />
    <Weather09 frame={frame} />
    <Crowd09 frame={frame} mode={crowdModeFor(shotId)} />
    <Protagonist09 frame={frame} />
    <Target09 frame={frame} />
    <Taxi09 frame={frame} />
    <Props09 frame={frame} />
  </>
);

const StoreScene = ({frame, shotId}: {frame: number; shotId: string}) => (
  <>
    <StoreLighting />
    <Store09 />
    <Clerk09 frame={frame} />
    {shotId === 'S09-07' ? null : <Protagonist09 frame={frame} />}
  </>
);

export const Countdown09 = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const shot = shotForFrame09(frame);
  const startPose = sampleCamera09(0);

  if (shot.sceneMode === 'cctv') {
    return (
      <AbsoluteFill style={{backgroundColor: '#040706'}}>
        <Cctv09 />
        <Atmosphere />
        <Hud09 frame={frame} />
        <Subtitles09 />
        <FreezeVignette />
        <Audio09 />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{backgroundColor: shot.sceneMode === 'store' ? '#0b0d0c' : CINEMA.skyHorizon}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{
          fov: startPose.fov,
          near: 0.08,
          far: 320,
          position: [startPose.position[0], startPose.position[1], startPose.position[2]],
        }}
        style={{position: 'absolute', inset: 0}}
      >
        <color attach="background" args={[shot.sceneMode === 'store' ? '#0b0d0c' : CINEMA.fog]} />
        <fog
          attach="fog"
          args={shot.sceneMode === 'store' ? ['#0b0d0c', 7, 34] : [CINEMA.fog, CINEMA.fogNear, CINEMA.fogFar]}
        />
        <CameraRig09 />
        {shot.sceneMode === 'street' ? <StreetScene frame={frame} shotId={shot.id} /> : <StoreScene frame={frame} shotId={shot.id} />}
      </ThreeCanvas>

      <Atmosphere />
      <Hud09 frame={frame} />
      <Subtitles09 />
      <FreezeVignette />
      <Audio09 />
    </AbsoluteFill>
  );
};
