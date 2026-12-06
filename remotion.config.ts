// Cấu hình CLI Remotion (studio, still, render).
// WebGL cho cảnh 3D (three.js / @remotion/three): Chromium chạy ngầm cần trình dựng OpenGL "angle",
// nếu không <ThreeCanvas> render ra khung đen hoặc lỗi "WebGL context". Cảnh SVG không bị ảnh hưởng.
import { Config } from '@remotion/cli/config';

Config.setChromiumOpenGlRenderer('angle');
