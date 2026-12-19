// libheif-js ships no types for its WebAssembly bundle: the part used by heic.ts
declare module 'libheif-js/libheif-wasm/libheif-bundle.mjs' {
  const factory: () => Promise<unknown>;
  export default factory;
}
