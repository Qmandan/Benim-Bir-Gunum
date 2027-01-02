# Character source provenance

- MPFB2 / MakeHuman Team: `mpfb-head.obj` is a head-only subset of the MakeHuman hm08 base mesh (CC0 1.0).
- Source: https://github.com/makehumancommunity/mpfb2/blob/3527e72fdb70c4f2669ba8456e906bcc01eea982/src/mpfb/data/3dobjs/base.obj
- Source blob SHA: d26635e9326e3cca30778fd7b9c00062b03cce09.
- License: https://github.com/makehumancommunity/mpfb2/blob/3527e72fdb70c4f2669ba8456e906bcc01eea982/LICENSE.ASSETS.md (local MPFB2-CC0.md).
- Only faces in the body mesh above the head/neck crop were retained; no whole-body MPFB mesh, helper mesh, add-on code, texture, or real-person likeness is included. The cropped head was decimated and combined with original clothed geometry.
- `rig-reference.json`: 51 joint names/rest positions from existing Ajian Motion portable rig in this project, MIT; see dist/src/engine/animation/ajian/NOTICE.md.
- `human-rig.glb`: original clothed Blender model, with the above CC0 geometry and compatible rig. Rebuild via scripts/assets/create-character.py.
