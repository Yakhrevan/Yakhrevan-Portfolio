# Refined Original — design QA

## Evidence and state

- **Source visual truth:** `/workspace/scratch/9299bd7b08f2/generated_images/exec-dde83f4e-4f21-4c53-8aec-41fc91c515ad.png` (selected third concept, generated 2026-11-30).
- **Intended viewport:** desktop 1440 × 1024; original concept is a full desktop web screenshot.
- **Source dimensions:** 1487 × 1058 pixels; aspect ratio approximately 1.406. Implementation should be compared at a matching ratio and normalized density.
- **Implementation screenshot:** a live desktop browser screenshot was visually reviewed after GitHub Pages publication, but no file was exported or saved for a same-size pixel comparison.
- **State:** portfolio homepage, initial intro dismissed; normal light theme, three featured project cards in view.
- **Full-view comparison:** live visual inspection completed at a desktop browser viewport. Exact 1440 × 1024 pixel-density comparison to the source concept remains outstanding.
- **Focused-region comparison:** the compact hero, square portrait, free-floating technology icons, motto strip, three featured cards and five original cards were visually reviewed live. Mobile/tablet rendering remains unverified.

## Verified checks

- `npm run build`: passed (TypeScript + production Vite build).
- `npm run lint`: passed (TypeScript no-emit check).
- All five test scripts: **43/43 passed** again with the published skill-icon fallback patch.
- GitHub PR validation: **passed** ([Actions run 46479559194](https://github.com/Yakhrevan/Yakhrevan-Portfolio/actions/runs/46479559194)), including type-check, 43 tests and production build.
- Source inspection: retained the original real profile image, CV PDF, skippable intro, full-home floating technology icons, motto image, three featured demos and five other projects, case-study/evidence panels and downstream sections.
- GitHub Pages deploy after the redesign: **passed** ([Actions run 46497938332](https://github.com/Yakhrevan/Yakhrevan-Portfolio/actions/runs/46497938332)); live site: <https://yakhrevan.github.io/Yakhrevan-Portfolio/>.
- Live desktop browser interactions were verified as recorded below. The browser console and real mobile hamburger have **not** been checked.

## Published live browser QA — 2026-11-30

- **Homepage:** professional two-column hero, real square portrait, full-hero technology icons, motto card, direct contact and CV link visibly present. Exactly three featured project cards plus the five retained secondary cards appeared below.
- **Featured evidence:** navigation evidence preview opened. It identifies the still as an *illustrative interface diagram*, distinct from actual simulation evidence; its live demo link opened the correct route.
- **Navigation Lab:** live P6 route opened, `Run mission` advanced pose and ROS-style telemetry; the default warehouse goal reached with **26.37 m travelled, 0.32 m goal error and 32.2 s simulated time**. This is one browser run, not a benchmark or hardware result.
- **Robot Control Center:** live P2 route opened; dispatch started JOB-101, robot position and log updated; simulated E-stop latched, zeroed velocity and required an explicit reset. Reset left the system **operator-paused**, with no automatic restart.
- **PickBot:** live V6 route opened; virtual `Close & grasp → Lift → Move to drop bay → Lower → Release` completed with support-plane release feedback. Mecanum tab displayed FL/FR/RL/RR RPM and trajectory controls. Full 3D rendering was **not verified** because the cloud browser reported WebGL unavailable and showed the intended static fallback.
- **CV:** the original `Yakhrevan_S_Resume.pdf` link remains exposed in the homepage and recruiter briefs, and its URL opened in the browser; the browser's PDF viewer stayed blank, so rendered PDF contents were **not** visually verified in this session. The repository test validates a non-placeholder PDF file.
- **Visual issue found and addressed:** some skill-icon CDN images showed as broken in the cloud browser. Added a local Lucide fallback on image load error and increased dark-card fallback contrast; TypeScript, production build and all 43 tests passed. Post-deployment live visual confirmation of the fix is still required.

## Historical local-preview blocker

- **[Resolved for live desktop inspection, unresolved for local preview]** `sites-preview start` reported a preview address, but `http://terminal.local:4173/` returned `Site Unavailable` with HTTP 403, and local Chromium was absent. Published GitHub Pages allowed a live browser inspection; the local preview error was not an app failure.

## Required fidelity surfaces — remaining checks

- **Typography:** Desktop headline was inspected live, but precise spacing against the concept screenshot has not been compared at an identical viewport.
- **Layout:** Hero and compact three-card grid were visually checked live on desktop. At ~390px and ~834px, mobile/tablet overflow, nav and controls have not been browser-inspected.
- **Colors:** Existing cobalt/navy branding and pale blue project band are visibly present, but formal contrast measurement remains outstanding.
- **Imagery:** Original real profile image and existing project stills remain intact. PickBot 3D requires a WebGL-capable browser for visual QA.
- **Copy:** Real user data and original CV links remain in source. The concept mock's invented project thumbnails and background details are not reproduced as claimed hardware evidence.

## Next acceptance steps

1. Inspect the latest icon-fallback deployment in a live browser and confirm no broken skill image icons remain.
2. Capture the homepage at 1440 × 1024 after intro and compare with the selected concept at matched density.
3. Capture mobile at ~390px and tablet at ~834px; test navigation, card toggles, overflow and accessibility.
4. Open the PDF in a viewer that supports PDF rendering, inspect a WebGL-capable PickBot 3D session and the remaining secondary project detail buttons, then check the browser console.
5. Repeat the screenshots and update this report to `passed` only when these unverified cases are covered.

**final result: partial — deployed desktop QA and featured simulation interactions passed; mobile/tablet, PDF render, WebGL and console checks remain unverified.**
