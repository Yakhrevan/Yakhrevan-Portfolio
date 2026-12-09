# V10 portfolio experience and release gate

## Design brief
Existing robotics R&D portfolio for recruiters and engineering peers. Preserve profile, CV, identity, eight project pages, technical case studies and all simulation functionality. Use existing React/Tailwind/Lucide system. Restrained motion, structured technical editorial hierarchy and on-demand engineering workspaces. Taste design direction: variance 6, motion 3, density 4. No template replacement, paid assets or Meshy generation.

## Verified baseline
Main at 8d541e19a17f58dbc8240a7bd9c117991f78d0d8, PR #12 merged and Pages deployment 48120201883 succeeded. PR validation 48113371414 passed 92/92 deterministic tests, type-check and production build but failed the PickBot high-quality framebuffer assertion (line 141). Two decorative PNGs totaling 3,171,526 bytes produced WebP derivatives totaling 224,144 bytes. Earlier 48110031895 passed all eight project desktop/mobile smoke tests, but does not qualify the later revision.

## Changes in this branch
- Explicit renderer pixel-ratio synchronization; tests continue to require actual low/high framebuffer ratios, not just selector state.
- Lightweight engineering directory, compact desktop navigation, full mobile and footer lab links, lazy project route.
- Project section anchors, sharing for all projects, simulation scope disclosure, keyboard focus restoration on return, deterministic contact anchor.
- Welcome dialog keyboard focus and Escape dismissal; skip link; clear third-party contact form disclosure and anti-spam challenge.
- Deployment now requires reusable validation to pass first. Browser binaries cached; expanded browser checks and screenshot artifacts.
- Existing identity, profile, CV, mechanical geometry, kinematics and all eight project labs retained.

## Evidence boundaries
Current design assessment is source-grounded. Live screenshot capture from the working container was blocked by DNS; no claim of fresh manually inspected visual audit. New CI must be checked on the exact head, and deployment must succeed on main. Contact form delivery/activation was not tested by sending mail. Physical-device FPS/GPU memory, native Morphobot SolidWorks conversion/calibration, independent CAN FD reference traces and full protocol conformance remain unverified. Existing teaching simulations are not certified hardware implementations.
