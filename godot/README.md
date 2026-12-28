# Tree-top Troop — Godot map conversion

This folder contains a Godot 4 project that reconstructs the original Tree-top Troop map from the geometry in the original Three.js game.

## Included map areas
- 170 × 170 ground
- Pond and stepping stones
- Great Tree trunk, crown, spiral branches
- Eight canopy trees and connecting bridges
- Outer tree ring
- East rock stair climb
- South cliff ledges
- West cave
- Northern floating parkour
- Scattered boulders
- Arena boundary
- Hidden secret room, pedestal, glow markers, and light

Solid map pieces receive StaticBody3D collision shapes. Decorative pieces remain visual-only, as in the source map where applicable.

## Open on Android / Quest workflow
1. Open the repository in GitHub.
2. Open the `godot` folder and use **Add file → Create new file** only if you want to edit files manually; these files are already committed here.
3. Download the repository's `godot` folder using GitHub's file interface or download the repository ZIP.
4. Open the folder in Godot 4 on a supported computer/editor. The original map script is procedural and builds the scene at runtime.

## Important
This is a map conversion, not yet the complete game port. It does not include the original multiplayer, avatar/cosmetic binary assets, shop UI, roles, or the original hand-push movement controller. Those need separate Godot conversions. The original Three.js game remains unchanged.
