const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// 3D: self-contained binary glTF models and HDR environment maps ship as assets.
config.resolver.assetExts.push("glb", "hdr");

// three.js runs on WebGPU (components/three): every bare `three` import, addons included, gets the WebGPU build.
// Resolved per import, not when Metro starts: an app can lack three, and Metro keeps running when three is installed.
const resolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) =>
  (resolveRequest ?? context.resolveRequest)(context, moduleName === "three" ? "three/webgpu" : moduleName, platform);

// inlineRem 16 keeps Tailwind on the 4 pt grid on device (NativeWind defaults to 14, so p-4 would be 14 pt) and matches web.
module.exports = withNativeWind(config, { input: "./global.css", inlineRem: 16 });
