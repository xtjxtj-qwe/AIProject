import {Config} from '@remotion/cli/config';

/**
 * 骨架阶段的渲染配置。只解决“能确定性出帧”，不做画质调优。
 * 注意：本阶段不渲染 15 秒成片，这些配置仅用于静帧技术验证与后续风格版本复用。
 */
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);

/**
 * Windows 无独立 GPU / 无头 Chrome 环境下 WebGL 走软件实现，避免 still 渲染黑屏。
 * 有 GPU 的机器可改为 'angle'；切换后必须重新跑静帧验证。
 */
Config.setChromiumOpenGlRenderer('swiftshader');

/** 骨架阶段优先确定性：单并发。正式渲染时再按机器调整。 */
Config.setConcurrency(1);
