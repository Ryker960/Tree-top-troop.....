# Tree-top Troop — Godot conversion

This folder contains the Godot 4 map conversion and an initial port of the original arm-push locomotion from the Three.js game.

## Included
- Procedural conversion of the original map layout and its solid map collisions.
- Player controller using the original hand-push approach: tracked left/right controller positions, push opposite the hand's motion while the hand sphere overlaps solid map geometry, and gravity/inertia when hands are not touching.
- A small head collision sphere; no visible body capsule is used.
- Green hand markers and a desktop keyboard/mouse preview fallback.

## OpenXR / Quest setup
1. Open this godot folder as a Godot 4 project.
2. Use a Godot build with OpenXR support and configure the Android export for your Quest target.
3. Enable and configure the OpenXR runtime/action map for left and right controller tracking. The controller tracker names expected by this project are left_hand and right_hand.
4. Run on a compatible OpenXR headset. The desktop fallback is for preview only.

The project uses Godot's Mobile renderer for standalone headset compatibility. OpenXR initialization and controller tracking still need to be checked on the actual headset/runtime.

## Important status
This is an initial GDScript port of the original movement algorithm, not a byte-for-byte copy of the Three.js implementation. The original source uses a custom collision resolver; this port uses Godot physics shape overlap queries and CharacterBody3D movement. It has not yet been compiled or tested in Godot or on Quest 3S, so expect possible tuning/fixes after the first import.

The original Three.js game files remain unchanged. Multiplayer, the original skinned gorilla avatar, cosmetics, shop UI, roles, and other game systems are not yet fully ported.
