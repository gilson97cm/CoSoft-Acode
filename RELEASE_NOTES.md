# CoSoft Runner v0.1.3 + CoSoft CLI v0.16.1

## Changes

- Public Runner source and build instructions under MIT in the CoSoft-Acode repository; plugin metadata now includes the repository link.
- Interactive Alpine startup is visible when a shell or SSH prompt needs input. Users can cancel the startup wait before commands are sent; settings are restored when the prompt is ready.
- Fix Bash command substitution for Build, Run, Play and project dependencies. Disabled or unavailable required languages are rejected before execution.
- Preserve the plugin ID, original credits, icon, free price and stable CLI 0.16.x compatibility. CLI 0.16.1 is unchanged and recommended.

## Verification

- 10 simulated startup and integration cases passed.
- 41 real Bash executions with a simulated CLI covered enabled/disabled languages, file and project operations, and error handling.
- Physical Android tests reported 7/7 pass for inventory, deselection/reselection, C/Python/Lua Play and project execution. Interactive SSH startup and cancellation were physically checked during the preceding candidate; that code is unchanged.
- Independent source rebuild reproduced all entries of the final ZIP.

Tested build toolchain: Node.js v22.23.5 / npm 10.9.1

## Installation / Instalación

Download the CLI TAR, Runner ZIP and SHA256SUMS, verify the hashes and follow the repository README. If CLI 0.16.1 is already installed, retain it and update Runner. After importing the ZIP, restart Acode.

Descarga los tres archivos, verifica sus hashes y sigue el README. El CLI 0.16.1 no cambia. El Runner muestra la terminal si se solicita interacción y corrige Play para lenguajes seleccionados.

GitHub Source code archives are not the installable packages.
