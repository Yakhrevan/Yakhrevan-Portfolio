# Engineering Studio checkpoint — Meshy-free project laboratories
Baseline main: 91d766d94b9d4dc61b7560ad78e34d3d705d3de8 (Classical CAN, FD and transmission state modules present).
Branch: feature/v9-articulated-project-studios.
Owner instruction: no Meshy generation or expenditure. Preserve PickBot's existing calibrated parts. Prefer authorized original CAD or deterministic procedural models; label unmeasured geometry.
## This increment
- Differential drive project: separate wheel and shaft geometry, integrated wheel angles, exact constant-twist kinematics, exploded inspection, stop interlock, telemetry export.
- EV fleet: schematic vehicle, SOC/thermal/charging experiment.
- Smart irrigation: schematic pump/tank/soil/pipe visualization, synthetic moisture and water balance.
- Existing navigation and robot control center: optional live-state 3D robot views, nearby obstacles/racks and mission route; existing map and reducers preserved. Distance-based wheel rotation in these two views is illustrative.
- Morphobot and GCS: deterministic seven-stage obstacle demo, manual-mode interlock, original design-inspired model retained. Not a collision-certified or physical flight model.
- Existing PickBot untouched.
- Six new project-core tests and one Morphobot mission regression test. CI and browser QA must be checked against actual results.
## Subsequent increment
- Six protocol groups implemented: UART, SPI, I2C, RS485/Modbus RTU, USB full-speed DATA packets, ROS 2/DDS QoS. Logical analyzer and deterministic fault experiments; not complete protocol stacks. Six tests including standard CRC vectors.
- Added desktop/mobile Chromium smoke test workflow with screenshots. CI results must be read from the matching head.
- Morphobot mechanical detail refined: tire treads, wheel hubs, fasteners, gears and electronics. Still procedural, not exact CAD or photorealistic verification.
## Next
Independent CAN FD reference trace conformance, complete CAN physical/fault model; expand UART/SPI/I2C, RS485/Modbus/USB and DDS beyond teaching subset; implement Ethernet/TCP/IP, embedded/motor labs; improve mechanical detail using authorized local CAD exports and full browser QA. Original private CAD files have not been copied into public repo. No Meshy calls, merge or deployment.

## Further work
- Added IPv4/UDP checksum and MQTT 3.1.1 QoS0 packet builder, stepper STEP/DIR/EN ramp experiment and computed PID trajectory; four additional deterministic tests.
- Added private browser-local self-contained GLB preview to Morphobot; it does not export native SolidWorks or automatically articulate original geometry. Owner-approved original GLB with named parts and calibrated axes is needed for accurate CAD replacement.
- Chromium smoke passed on commit 3b24800a99a46a09a4210ea151a5bd1eccad4ec8: 80 tests, build, protocol and three project studios at desktop and mobile; run 47883724756, screenshot artifact 16088174206. New all-eight-page smoke coverage and later commits must be checked separately. No claim of manual screenshot visual inspection or physical validation.
- Remaining: native CAD conversion and precise joint calibration, independent ISO CAN FD conformance, complete advanced protocol coverage (e.g. Ethernet/TCP, USB enumeration, CANopen/J1939/ISO-TP/UDS and real ROS middleware), photorealistic validation. Do not publish original private files. Production deployment not yet performed.

## Latest increment
- Corrected expanded browser test: PickBot requires explicit Launch interactive 3D before canvas exists; the earlier full-page run failed at that selector.
- Added Classical ISO-TP segmentation/reassembly, CANopen SDO read request, J1939 PGN decoding, UDS read DID example, Intel DBC decoding, Ethernet II FCS and TCP handshake experiments; six further tests. Each is a documented teaching subset, not complete protocol certification.
- Added private offline STEP/STL → GLB conversion utility and export guide. No native SolidWorks conversion executed; calibrated manifest and approved source exports remain necessary.
- Existing run 47884171342 passed type-check, build, tests and initial browser coverage on commit 6062835. New full-page smoke and latest tests need actual CI results. No production deployment or Meshy expenditure.

## Consolidated performance release (V9.5)
- PR #10 merged and deployed; 90 deterministic tests and all eight desktop/mobile project checks passed (48110031895). Warm mobile runs had no frames above 50 ms; desktop retained intermittent slow frames.
- PR #11 merged during the current session at 0642066eb7d24caebe908074b3622a37d62aa902. Its type-check, deterministic tests and build passed; browser validation run 48112060930 must be checked separately.
- Subsequent changes on the same feature branch: lightweight default greeting (optional original 3D greeting), session-only intro, build-time WebP derivatives for two large decorative PNGs, hidden-tab clock suspension for navigation/control/Morphobot/PickBot/other project and protocol simulations, and memoization of packet and PID calculations. Fixed simulation steps are retained; no original CAD file was modified. No Meshy usage.
- New browser checks cover startup without GLB download, session-only greeting, WebP decoding, hidden-tab simulation pause, manual quality selection and existing full-project smoke suite. New CI must pass on the exact head before treating this as release-qualified.
- Pending external verification: physical-device FPS/heap profiling, original private SolidWorks export and calibration, independent CAN FD reference traces, broader protocol certification. Do not claim 100% completion or release without this evidence.
