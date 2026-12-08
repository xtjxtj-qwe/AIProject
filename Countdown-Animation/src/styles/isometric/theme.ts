/**
 * VISUAL-02 等距 3D 的固定美术 token。
 * 等距版刻意走“建筑模型 / 沙盘”配色：低饱和色块 + 暖色窗光 + 冷灰底板，
 * 与 2.5D 的电影暖冷雾气区分开；不改剧情、时间轴和声音数据。
 */
export const ISO = {
  /** 底板（等距相机朝下，地面铺满画面，不出现天空）。 */
  board: '#20262c',
  haze: '#7d8992',
  /**
   * 雾按“到摄影机的距离”计算，而正交摄影机固定在焦点后方 320m，
   * 所以 near/far 必须以 320 为基准，否则整幅画面会被雾糊死。
   */
  fogNear: 330,
  fogFar: 480,

  ground: '#2b323a',
  groundLine: '#3d454e',
  road: '#464d55',
  roadShoulder: '#4f565e',
  lane: '#c6bfae',
  crosswalk: '#d8d1c0',
  sidewalk: '#7b7f84',
  sidewalkLine: '#8d9196',
  curb: '#9a9da0',
  plaza: '#71757a',

  buildingRoof: '#4a5158',
  buildingRoofWarm: '#585044',
  windowDark: '#1e262d',
  windowLit: '#ffcd8c',
  shopGlow: '#ffb877',
  awningA: '#7c4a3c',
  awningB: '#3c5c56',
  awningC: '#5a5f74',

  keyLight: '#ffd8ae',
  rimLight: '#9dc0d8',
  skyFill: '#93a6b4',
  groundBounce: '#3a3630',

  carGlass: '#1d2a33',
  lamp: '#ffd7a2',

  /** 两个“必须一眼认出”的角色色：主角深蓝灰，目标女性暖陶土。 */
  protagonistCoat: '#4a5663',
  protagonistBottom: '#343d45',
  targetCoat: '#a8654c',
  targetBottom: '#453630',

  hudInk: '#f7f2e6',
  hudAccent: '#ffcf8c',
  hudPlate: 'rgba(10, 14, 18, 0.78)',
  hudStroke: 'rgba(255, 207, 140, 0.42)',
  subtitle: '#f6f1e7',
} as const;
