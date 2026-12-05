100 Web & Three.js Optimisations for High‑Poly Geometry
🧊 1. HIGH‑POLY / MESH GEOMETRY OPTIMISATIONS
Decimate and retopologise your high‑poly source models to create multiple LOD (Level of Detail) meshes for every asset.
Implement automatic LOD switching: render the full high‑resolution mesh only when the object is very close to the camera.
Use normal maps, height maps and occlusion maps to bake fine surface detail onto low‑poly meshes instead of modelling that detail physically.
Bake ambient occlusion, curvature, scratches and surface wear into textures rather than calculating them in real‑time.
Merge all completely static meshes that never move into a single combined geometry to drastically reduce draw calls.
Use THREE.InstancedMesh for repeated objects such as trees, fence posts, windows and hedges, rather than creating many separate meshes.
Split extremely large meshes into smaller, manageable chunks so frustum culling can hide distant sections of the model.
Delete all hidden internal geometry — faces, polygons and vertices that the player will never be able to see.
Strip duplicate vertices, unused UV sets, empty bone groups and unused colour data from all exported model files.
Compress all GLB / GLTF geometry data using Draco compression.
Use quantized mesh data to reduce the precision of vertex positions, normals and UVs wherever the difference is imperceptible to the human eye.
Immediately dispose of unused geometries, vertex buffers and textures as soon as objects are removed from the scene to free GPU memory.
Avoid dynamically modifying vertex buffers during runtime whenever possible — pre‑animate everything inside your 3D modelling software.
Always use simplified, low‑poly collision meshes — never use the full high‑poly mesh for physics, raycasting or intersection tests.
Pre‑compute all bounding boxes and bounding spheres offline during export, rather than calculating them at load time.
Remove tiny, insignificant floating geometry fragments that are far too small for the player to ever notice.
Weld overlapping vertices together to clean up messy imported mesh data.
Convert complex boolean‑modelled shapes back into clean, efficient quad‑based topology before export.
Separate dynamic, moving parts of a model from fully static parts so only the dynamic section gets updated each frame.
Use simplified proxy meshes for the initial loading preview while the full high‑quality asset streams in.
💡 2. LIGHTING, SHADERS & RENDERING
Bake all static lighting and shadows into lightmaps, only reserving real‑time lights for dynamic, moving objects.
Strictly limit the total number of real‑time lights present in your scene at any given moment.
Reduce shadow map resolution for distant, less important lights.
Use baked light probes for static ambient lighting instead of expensive real‑time indirect illumination.
Minimise expensive if conditional branching inside GLSL fragment shaders wherever you possibly can.
Simplify heavy shader math: replace costly trigonometric functions with pre‑computed lookup tables.
Use alpha‑test and alpha‑mask materials very sparingly — they are substantially more expensive to render than opaque geometry.
Always render all transparent objects last, and keep the total number of transparent objects to an absolute minimum.
Use GPU instancing for particle systems instead of spawning hundreds of individual meshes.
Dynamically lower the render resolution automatically on weaker mobile devices.
Use tone‑mapping carefully and avoid extremely expensive post‑processing effects unless absolutely necessary.
Disable backface culling only when it is genuinely required — leaving it enabled saves huge amounts of rendering work.
Use vertex colours to store simple baked detail instead of adding extra texture maps.
Pre‑compute all procedural noise patterns offline and bake them into textures rather than calculating them inside the shader.
Use cheaper Lambert or Phong shaders for distant objects, reserving physically‑based rendering only for close‑up assets.
📦 3. ASSETS, TEXTURES & FILES
Compress all textures using GPU‑ready formats such as Basis Universal, ASTC or ETC2 instead of raw PNG or JPG.
Generate proper mipmaps for every single texture to improve both rendering speed and visual quality at distance.
Combine many small individual textures into a single large texture atlas to drastically reduce draw calls.
Downscale every texture to the exact maximum resolution it will ever be displayed at in the final scene.
Remove all unused materials, textures, animations and bone data from exported GLB and GLTF files.
Use WebP for all 2D UI elements, background images and sprites.
Use only WOFF2 fonts, and strip unused glyphs from font files.
Inline tiny SVGs directly inside your HTML to eliminate separate network HTTP requests.
Split huge asset bundles and lazy‑load regions of the world only as the player travels close to them.
Compress all text‑based files such as HTML, CSS and JavaScript using Brotli compression.
Use lossy texture compression for textures where tiny visual imperfections are acceptable.
Convert large uncompressed TIFF or BMP source textures directly into GPU‑friendly compressed formats before deployment.
Remove all embedded preview images, creator metadata and unused comments from exported 3D model files.
Use separate low‑resolution placeholder textures for the initial loading screen.
Reuse identical texture maps across multiple different models wherever possible.
⚙️ 4. JAVASCRIPT, LOGIC & ANIMATION
Minify, mangle and tree‑shake all of your JavaScript code to remove dead code and shorten variable names.
Use async and defer for all script tags to avoid blocking the initial page render.
Debounce and throttle event handlers for drag, camera rotation, resize and scroll events.
Never allocate new vectors, matrices or objects inside requestAnimationFrame — always reuse pre‑allocated ones.
Pre‑compute all heavy mathematical calculations offline or during the loading screen.
Prefer baked skeletal animations over computationally expensive runtime procedural animation.
Simplify AI and world simulation updates: run complex logic far less often than the 60fps render loop.
Offload all heavy calculations to Web Workers, so they never block the main rendering thread.
Reuse every single Three.js material wherever possible, rather than creating duplicate copies.
Implement object pooling for all temporary spawned objects such as particles and debris.
Cache frequently‑accessed DOM and Three.js object references instead of repeatedly querying them every frame.
Use lightweight alternatives to huge frameworks whenever a simple custom function will do the job.
Avoid heavy array operations inside the animation loop; pre‑sort and pre‑filter data in advance.
Batch together many small DOM updates so the browser does not repeatedly recalculate layout.
Use requestIdleCallback for non‑urgent background tasks.
Use typed arrays for geometry and simulation data rather than regular JavaScript arrays.
Disable console logging in the final production build.
Use lightweight WebAssembly modules for extremely heavy number‑crunching tasks.
Limit the total number of active event listeners present at any time.
Preload only the most essential critical assets during the very first page load.
🌐 5. DEPLOYMENT, CACHING & LOADING
Implement progressive streaming for large GLB models so the scene can begin rendering before the entire file has finished downloading.
Set proper long‑lived cache headers for all static, unchanged assets.
Use a CDN to deliver shared libraries and large asset files to users around the world.
Implement loading screens and progressive asset streaming by world region.
Continuously profile your build on real low‑end mobile hardware — desktop performance is never a reliable test for mobile.
Use service workers to cache frequently‑used assets locally on the user’s device.
Split your JavaScript code into smaller, separate chunks so the initial download stays extremely lightweight.
Prioritise loading critical visible assets first, and push non‑essential background assets to load later.
Use HTTP/2 or HTTP/3 to allow multiple parallel asset downloads.
Monitor real‑world download sizes and load times regularly.
🧪 6. PROFILE, TEST & ITERATE
Use Chrome DevTools Performance tab to profile every frame of your application.
Use Three.js Stats and Lighthouse to continuously measure frame rate, memory usage and load performance.
Keep a close eye on GPU memory consumption, especially on mobile.
Test on multiple different phone manufacturers, not just one powerful device.
Set a strict target frame rate and never allow background systems to eat into that budget.
Create a lightweight debug overlay that shows draw call count, triangle count, memory and frame time.
Regularly audit your project for forgotten, unused assets that have accidentally been left inside the build folder.
Compare the visual difference before and after each optimisation to ensure quality is preserved.
Profile after every major new feature is added, rather than trying to fix everything at the very end.
Keep a documented performance budget for your project and stick to it.
✨ 7. WORLD‑SPECIFIC PARADISIO‑3D TIPS
Use billboards for very distant trees, reeds and marsh vegetation.
Bake all of Paradisio’s garden, street and beach static scenery lighting.
Use silhouette sprites for characters such as Bo Staff wherever full 3D is not strictly required.
Lazy‑load the marsh, beach and outer‑edge districts only as the player travels toward them.
Keep the number of dynamic, moving objects across the garden city to a minimum.
Reuse identical garden hedge, fence and flower bed InstancedMesh assets everywhere across the city.
Use simplified low‑poly proxy buildings for the far background skyline.
Keep Breeze Radio, Edenshell and all ambient simulation logic running on a much slower update cycle than the renderer.
Pre‑bake all of the gentle dawn, midday and dusk colour grading for the garden city.
Always remember: in Paradisio, atmosphere comes first, and performance makes that atmosphere feel calm and smooth.