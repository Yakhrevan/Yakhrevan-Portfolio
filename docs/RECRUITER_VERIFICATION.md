# Recruiter verification — robotics portfolio

This is a short guide to **independent, public demonstration software**. It separates observable browser behavior and repeatable tests from aspirational robotics features. None of the three demos is described as verified on physical hardware.

## First review (5–10 minutes)

| Project | Interactive proof | Source/test proof | Honest limit |
| --- | --- | --- | --- |
| [PickBot](https://yakhrevan.github.io/Yakhrevan-Portfolio/?project=pickbot) | Move a virtual target and inspect the arm/drive response | `tests/pickbot-v6.test.mjs`, `src/components/PickBot/` | Virtual geometry only; assembled hardware calibration is pending |
| [Navigation P6](https://yakhrevan.github.io/Yakhrevan-Portfolio/?project=navigation-lab) | Set a destination, introduce obstacles and export a mission JSON | `tests/navigationCore.test.mjs`, `src/components/NavLab/` | Synthetic world; no physical LiDAR or Nav2 execution |
| [Control Center P2](https://yakhrevan.github.io/Yakhrevan-Portfolio/?project=robot-control-center) | Dispatch tasks, engage/release E-stop and export the event trace | `tests/controlCore.test.mjs`, `src/components/ControlCenter/` | Synthetic telemetry; no safety-rated E-stop circuit |

The [engineering case studies](ENGINEERING_CASE_STUDIES.md) provide problem, architecture, implementation, testing, results and claim-level labels. The project-preview SVGs for P2/P6 are **illustrations**, not runtime captures. PickBot stills are also from a virtual concept sequence; none should be misread as a real robot photo.

## Reproduce the source checks

```bash
npm ci
npm run lint
node --experimental-strip-types --test tests/*.mjs
npm run build
npm audit --omit=dev --audit-level=high
```

The PR validation workflow performs the same static checks, regression tests, production build and audit. A successful Pages deployment only proves the site build/publish job completed; it does not replace these engineering tests.

## Scope and provenance

- The robotics requirements, design input and review came from the portfolio owner. AI-assisted implementation is disclosed in the main README.
- Interactive projects use browser-local synthetic data; exported traces can be inspected but are not external robot measurements.
- No employer-private code, telemetry, internal configurations, credentials or non-public project material should be added to this repository or its media.
- This guide deliberately avoids a snapshot pass count. Inspect the [latest CI runs](https://github.com/Yakhrevan/Yakhrevan-Portfolio/actions/workflows/validate.yml) and run the commands above for current results.

## Open evidence work

- Capture actual **browser runtime** screenshots for Navigation P6 and Control Center P2 when a supported browser capture environment is available. Until then, preserve the illustration labels rather than presenting synthetic artwork as observed runtime evidence.
- Provide physical test logs and calibrated hardware measurements before changing any project to a hardware-validated status.
