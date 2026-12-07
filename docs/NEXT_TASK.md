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
