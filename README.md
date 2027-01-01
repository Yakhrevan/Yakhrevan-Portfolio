# Yakhrevan — Robotics & Mechatronics Portfolio

<div align="center">

[![Deploy Portfolio](https://github.com/Yakhrevan/Yakhrevan-Portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/Yakhrevan/Yakhrevan-Portfolio/actions/workflows/deploy.yml)
[![ROS 2](https://img.shields.io/badge/ROS%202-Robotics-1F6FEB?style=for-the-badge&logo=ros&logoColor=white)](https://www.ros.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![C++](https://img.shields.io/badge/C%2B%2B-00599C?style=for-the-badge&logo=cplusplus&logoColor=white)](https://isocpp.org/)
[![Embedded](https://img.shields.io/badge/Embedded-STM32%20%7C%20ESP32-0F766E?style=for-the-badge)](https://www.st.com/)

</div>

An interactive portfolio for **Yakhrevan, a Junior Robotics Engineer with a Mechatronics background**. The recruiter-first homepage spotlights three inspectable engineering case studies, public source, and a one-click PDF CV; the 3D robot lab remains available below the fold.

**Live website:** https://yakhrevan.github.io/Yakhrevan-Portfolio/  
**Source repository:** https://github.com/Yakhrevan/Yakhrevan-Portfolio

### Review the engineering work in 30 seconds

| Interactive demonstration | Proof you can inspect | What it does **not** prove |
| --- | --- | --- |
| [PickBot — four-wheel mobile manipulation](https://yakhrevan.github.io/Yakhrevan-Portfolio/?project=pickbot) | [Kinematics and drive tests](tests/pickbot-v6.test.mjs) · [Evidence index](docs/ENGINEERING_CASE_STUDIES.md) | Physical calibration, payload performance or a real hardware grasp |
| [Autonomous Navigation P6](https://yakhrevan.github.io/Yakhrevan-Portfolio/?project=navigation-lab) | [Deterministic planning tests](tests/navigationCore.test.mjs) · live run/JSON export | A running ROS 2/Nav2 stack or collision-safe physical robot |
| [Robot Control Center P2](https://yakhrevan.github.io/Yakhrevan-Portfolio/?project=robot-control-center) | [Task and E-stop state tests](tests/controlCore.test.mjs) · live run/JSON export | Certified safety circuitry or real robot telemetry |

For an evidence-first walkthrough, see the [recruiter verification guide](docs/RECRUITER_VERIFICATION.md). The images for P2/P6 are labeled interface illustrations, **not** recorded runtime screenshots.

---

## Overview

The portfolio combines a robotics-focused project showcase with an animated robot companion. Its visual direction uses a clean white/off-white base, blue and sky-blue highlights, orange accents, dark navy text, responsive layouts, and interface animation.

The website is built with:
- React 18
- TypeScript
- Vite
- Three.js
- React Three Fiber
- Drei
- Framer Motion
- Tailwind CSS
- Lucide React icons

## Portfolio Experience

The application is organized into these main sections:

1. **Welcome + Hero** — skippable classic robot intro, subtle floating technology logos distributed across the full home background, square optimized portrait, “Think. Build. Repeat.” illustration, engineering focus, contact and downloadable original PDF CV.
2. **Projects** — PickBot, P6 and P2 first, each with contribution, test and validation boundaries, source and live case study. Remaining work follows.
3. **About** — engineering background and interests.
4. **Skills** — technical areas and tools.
5. **Experience** — professional experience section.
6. **GitHub** — repository discovery.
7. **Robot Lab** — interactive 3D robot experience.
8. **Contact** — professional contact links.
9. **Footer** — navigation and profile details.

The application also includes responsive navigation and a scroll-aware robot companion, loaded only after desktop scroll engagement. The WebGL lab waits until the visitor approaches its section.

### V7 — Mobile layout and scroll polish

- The classic homepage remains intact. Phone-sized viewports use fluid headline sizing and full-width project/CV actions; the hero stays stacked through tablet and smaller laptop widths, with a two-column layout on larger desktops.
- Navigation uses a touch-friendly menu up to the desktop breakpoint, closes on Escape, and scrolls without animation for people requesting reduced motion.
- Three featured projects form a two-column tablet grid and a three-column wide-desktop grid. The older project cards have staggered, one-time scroll reveals and keyboard focus highlighting alongside hover feedback.
- The Skills panel gives mobile visitors full width until larger desktop screens and exposes filter selection to assistive technology. All older sections, the original CV, loader, floating icons, robot illustrations and simulations remain present.

### V8 — Inspectable featured project showcase

- Each of the three existing featured cards now has a **Preview project evidence** action in addition to its original live-demo/case-study and source links. The preview switches between a media gallery and an evidence-led recruiter brief without loading the 3D simulation prematurely.
- Shared `src/data/showcaseEvidence.ts` describes individual contributions, technology proof, validation limits and existing media. `ProjectEvidenceGallery`, `ProjectRecruiterView` and `EvidenceStatusBadges` are reused on the homepage preview and inside the five-chapter engineering case studies.
- **Media honesty:** PickBot has virtual simulation stills from existing `public/projects/pickbot-sim-*.webp` assets; P6 Navigation and P2 Control Center currently have existing illustrative SVG interface diagrams, explicitly labeled as illustrations. Their genuine runtime behavior is available only through the respective interactive browser demos and exported run evidence. No physical robot photos or hardware-tested claims have been invented.
- The original full project gallery (3 featured + 5 secondary cards), case-study chapters, live simulations, old CV, loading sequence, hero, square photo, full-home floating icons and slogan illustration are preserved. The new preview uses touch targets, keyboard-operable media selectors and reduced-motion-aware scroll-to-preview behavior.

### Recruiter-ready CV and homepage (P4)

- **Classic identity preserved:** the skippable animated robot welcome, low-opacity floating technology logos across the entire home section, square portrait, illustrated “Think. Build. Repeat.” motto and original full-image project cards are restored. PickBot, P6 Navigation and P2 Control Center remain the three first featured evidence cards; every other project remains visible in a full-size card with tags and a details button. Reduced-motion visitors and project deep links skip the welcome scene. All case studies, simulations, sections and the original uploaded CV remain accessible.
- **Download:** [original uploaded 3-page CV](public/Yakhrevan_S_Resume.pdf), restored byte-for-byte and linked in the homepage hero. Its public URL remains unchanged.
- **Editable Canva alternative:** https://www.canva.com/d/T6LC-1YO3Jk3vAN (separate 1-page design draft, not the currently published CV).
- **Optional alternate CV draft:** `python3 scripts/generate_resume.py` (requires ReportLab) writes to `tmp/Yakhrevan_S_Resume_generated_draft.pdf` without overwriting the uploaded original. **Review current employer/title, dates, education completion, PickBot joint count and project claims before using either CV for applications**.
- **Honest ownership:** the owner supplied PickBot arm CAD, project scope, feature requirements and review; the current portfolio simulations were developed with AI assistance. Source and test results are inspectable. No hardware-tested claim is made for these browser demos.
- **Performance:** restored the requested classic welcome with a short timeout and Skip button; bypassed it for reduced-motion visitors and project deep links. The first-view portrait uses WebP instead of JPG; below-fold WebGL lab and scroll companion remain deferred. `npm run test:portfolio` checks the recruiter routes and restored original design elements.

## Interactive Robot System

The robot is a central part of the portfolio rather than a static decoration.

The repository includes robot components for:
- 3D scene rendering and lighting
- Robot model display
- Procedural rendering fallback
- GLTF/GLB model loading
- Robot expressions and animation control
- Interactive robot controls and speech elements
- A dedicated Robot Lab experience

The documented robot controller supports 16 named states: Idle, Blink, Happy, Excited, Curious, Thinking, Focused, Confused, Sad, Sleepy, Waving, Walking, Working, Celebrating, Error, and Wake Up.

**Model note:** the repository includes a public/models/robot.glb asset path. Animation availability depends on the model's embedded clips and the controller/model integration; not every named state should be assumed to be a skeletal animation clip.

## Project Showcase

The portfolio emphasizes robotics and mechatronics, with software projects presented alongside the systems they are intended to support. Core areas include ROS 2, embedded integration, mobile-robot navigation concepts, sensor interfaces, and engineering visualization.

The portfolio's project data includes the following engineering themes:

### P2 — Robot Control Center (Interactive Browser Simulation)
An independent AMR-operations teaching demo: dispatch jobs and watch a virtual robot traverse a schematic warehouse while battery estimates, pose, velocity, progress and event log update from one deterministic TypeScript state machine. Test task failures, operator pauses, synthetic encoder faults and a latched E-stop (manual release never resumes motion automatically). Export the resulting run as JSON.

- **Live project:** https://yakhrevan.github.io/Yakhrevan-Portfolio/?project=robot-control-center
- **Editable Canva concept:** https://canva.link/4c0ha93p9ss414j
- **Source:** [`src/components/ControlCenter/`](src/components/ControlCenter/)
- **Verification:** `npm run test:control` exercises task completion, dispatch order, E-stop/fault interlocks and export evidence. Requires Node.js 22.6+ for type stripping.
- **Scope:** synthetic browser-local data only. There is no ROS 2 backend, physical emergency-stop circuit, sensor stream, obstacle avoidance/collision guarantee or hardware-tested battery estimate.

### P3 — Professional Engineering Case Studies
The **PickBot**, **P6 Navigation**, and **P2 Control Center** project pages now include a consistent Problem → Architecture → Implementation → Testing → Results engineering case study, an original code-native architecture flow, linked implementation/test sources, simulation outcome evidence, and a claim-level matrix separating source-backed, simulation-tested and still-pending assertions.

- **Evidence index:** [`docs/ENGINEERING_CASE_STUDIES.md`](docs/ENGINEERING_CASE_STUDIES.md)
- **Implementation:** [`src/components/CaseStudy/`](src/components/CaseStudy/)
- **Canva case-study presentation:** https://www.canva.com/d/epHLpVJfvFrEnJF (8 pages, imported from an original editable HTML design; source: [`docs/canva-case-studies-source.html`](docs/canva-case-studies-source.html)).
- **Entry:** Open any of the three project pages and choose **Engineering Case Study**.
- **Boundary:** these case studies do not assert hardware testing or production ROS operation.

### P6 — Autonomous Navigation Lab (Interactive Browser Simulation)
A standalone, **executing** TypeScript navigation experiment with a clickable occupancy grid, a 2.5D/isometric virtual warehouse, footprint-aware 8-connected A*, differential-drive control, simulated 360° LiDAR raycasting, route replanning, simulated topic telemetry, and browser-local emergency stop.

- **Live project:** https://yakhrevan.github.io/Yakhrevan-Portfolio/?project=navigation-lab
- **Source:** [`src/components/NavLab/`](src/components/NavLab/)
- **Try:** choose a map, select **Run mission**, use 5× or 10× speed to reach the goal faster, switch **World view / 2D map**, add an obstacle to force replanning, and **Download run JSON** to inspect achieved distance, final pose, goal error, and trajectory.
- **Verification:** `npm run test:nav` checks pathfinding, no-collision goal arrivals across three maps, map edits, range readings, goal rejection, emergency-stop behavior, mission-report evidence, trajectory reset and acceleration determinism. This test command requires Node.js 22.6+ (Node 24 recommended).
- **Scope:** the lab uses a deterministic browser-side simulator and ROS 2-inspired topic labels. It does **not** execute ROS 2, Nav2, SLAM Toolbox, Gazebo, or physical robot hardware. These remain possible future integration stages.

See [`docs/PORTFOLIO_ROADMAP.md`](docs/PORTFOLIO_ROADMAP.md) for the next workstream priorities: ROS 2/Gazebo integration, robot control dashboard, evidence-led case studies, recruiter-focused polish, and an independent fleet demo.

### Morphobot — Hybrid Rover/Drone Concept
A transformable robotics concept exploring ground and aerial mobility, ROS 2-based autonomy, embedded-controller integration, and simulation/perception/navigation technologies.

### Autonomous Differential-Drive Robot
A mobile-robot project centered on ROS 2 Humble, Nav2, mapping/navigation concepts, obstacle avoidance, and integration of wheel encoders, IMU, and LiDAR.

### PickBot — Mecanum Mobile Robot with Arm
A mobile manipulation concept combining a mecanum-wheel base, a multi-degree-of-freedom arm, ESP32 control, and environmental sensors.

**PickBot V6 interactive engineering studio** adds:

- Drag-to-target analytic IK for four arm joints, automatic reach/limit checks, a simplified chassis collision envelope, and a virtual grasp that attaches only after gripper closure and tool-target contact.
- Two-axis mecanum joystick plus `linear.x`, `linear.y`, `angular.z` inputs; computed FL/FR/RL/RR wheel RPM from a 91 mm concept wheel radius and a plotted open-loop trajectory.
- An initial ROS 2 Humble `pickbot_description` package with simplified URDF/Xacro, RViz display launch, controller YAML template, and MoveIt 2 SRDF arm-group starting point.
- Eight additional mathematical regression tests. The original V5 calibrated playback remains available in its own studio tab.

**Try it:** https://yakhrevan.github.io/Yakhrevan-Portfolio/?project=pickbot

**Source:** [`src/components/PickBot/`](src/components/PickBot/) and [`ros2/pickbot_description/`](ros2/pickbot_description/).

**Important limits:** the browser is a kinematic/illustrative simulator, not full rigid-body physics. The ROS files have not been run on a ROS machine; the MoveIt setup still requires solver, self-collision and controller configuration. See the [ROS 2 handoff README](ros2/pickbot_description/README.md).

### Morphobot Ground Station
A web-based ground-control interface concept for commands and telemetry, with WebSocket communication and a WebRTC video-streaming path described in the project data.

### EV Fleet and Health Monitoring
A React Native application concept for fleet telemetry, GPS information, task management, and integration with STM32 CAN data.

### Smart Irrigation Monitoring
A web-dashboard project for precision-agriculture monitoring.

Project descriptions in the portfolio communicate the intended scope and technologies. Check each project's implementation and validation status before interpreting every listed feature as production-complete.

## Repository Structure

The source code is organized by interface components, page sections, data, and types. The main application composes navigation, a deferred scroll companion and robot lab, portfolio sections, project-detail view, and footer.

    Yakhrevan-Portfolio/
    ├── .github/
    │   └── workflows/
    │       └── deploy.yml
    ├── public/
    │   ├── brand/
    │   ├── models/
    │   ├── projects/
    │   └── ...
    ├── src/
    │   ├── components/
    │   │   ├── Robot/
    │   │   ├── Navbar.tsx
    │   │   ├── Footer.tsx
    │   │   └── ...
    │   ├── pages/
    │   ├── sections/
    │   ├── data/
    │   │   └── portfolioData.ts
    │   ├── types/
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── index.css
    ├── index.html
    ├── package.json
    └── vite.config.ts

## Run Locally

### Requirements
- Node.js 20 recommended (the GitHub Actions workflow uses Node.js 20)
- npm
- Git

### Setup

    git clone https://github.com/Yakhrevan/Yakhrevan-Portfolio.git
    cd Yakhrevan-Portfolio
    npm ci
    npm run dev

Vite prints the local development URL in the terminal.

### Quality checks

    npm run lint
    npm run test:nav
    npm run test:control
    npm run test:pickbot
    npm run test:pickbot-v6
    npm run test:portfolio
    npm run build
    npm run preview

- **npm run lint** runs TypeScript's no-emit check.
- **npm run build** runs the TypeScript check and creates the production build.
- **npm run test:nav** requires Node.js 22.6+ for built-in TypeScript type stripping; the deployed website and `npm run build` remain compatible with the CI Node.js 20 runtime.
- **npm run test:control** requires Node.js 22.6+ for built-in TypeScript type stripping.
- **npm run test:pickbot-v6** requires Node.js 22.6+ for type stripping (Node 24 recommended).
- **npm run test:portfolio** validates the recruiter homepage routes, CV asset and evidence labels.
- **npm run preview** serves the built output locally for inspection.

## Deployment

The repository includes a GitHub Actions workflow at .github/workflows/deploy.yml that:
1. Runs on pushes to main or manual dispatch.
2. Installs dependencies using npm ci.
3. Runs npm run build.
4. Uploads the dist directory as the Pages artifact.
5. Deploys the artifact to GitHub Pages.

Live site: https://yakhrevan.github.io/Yakhrevan-Portfolio/

## Engineering Notes

### Robotics technology map

| Area | Technologies represented in project work or study |
|---|---|
| Robotics middleware | ROS 2 Humble, TF2, URDF/Xacro, Nav2 concepts |
| Navigation and perception | SLAM concepts, LiDAR, IMU, wheel encoders, obstacle avoidance |
| Embedded integration | STM32, ESP32, C/C++, CAN, UART, SPI, I²C |
| Development environment | Ubuntu/Linux, Docker, Git, CMake, colcon |
| Visualization and interfaces | RViz, Gazebo, React, TypeScript, Three.js |

These labels describe the technologies associated with the projects and ongoing study; they are not a claim that every subsystem is complete or hardware-validated.


- Keep project descriptions aligned with the actual implementation status.
- Avoid publishing private credentials, tokens, or personal data in source files.
- Test the build and the live site after changes.
- Verify asset paths, especially model and image URLs, on the deployed GitHub Pages URL.
- Check responsive navigation, robot loading, animation controls, project detail views, and contact links on desktop and mobile.
- Prefer targeted changes that preserve working portfolio functionality.

## Author

**Yakhrevan S**  
Junior Robotics Engineer · Mechatronics · ROS 2 · Embedded Systems

- GitHub: https://github.com/Yakhrevan
- LinkedIn: https://www.linkedin.com/in/yakhrevans
- Portfolio: https://yakhrevan.github.io/Yakhrevan-Portfolio/

---

*Always learning. Always building. Think. Build. Repeat.*

---
*Maintained by **Yakhrevan Sriramkumar** (**LYRA Technologies**) • Brand System: [LYRA-Brand-System](https://github.com/Yakhrevan/LYRA-Brand-System)*
