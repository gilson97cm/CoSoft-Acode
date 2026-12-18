# CoSoft Runner

Build and run source files and projects directly in Acode on Android.

**Required companion:** CoSoft CLI v0.16.x (v0.16.1 recommended) and Acode's working Alpine terminal.
Install CoSoft CLI before using Play. Grant Acode terminal access to shared storage. Restart Acode after updating the plugin. CoSoft Runner does not install the CLI
automatically. The plugin is free; the companion and setup guide are available
via [CoSoft-Acode](https://github.com/gilson97cm/CoSoft-Acode/releases) when the public release is published.

- One-click Play with configurable build/run and file/project scope.
- Reusable console and language selection/diagnostics.
- C, C++, Python, JavaScript, TypeScript, Go, Rust, PHP, Bash, Java, Kotlin,
  C#, Lua, Ruby and Zig through CoSoft CLI.
- Kotlin needs a provisioned compiler; TypeScript needs a project compiler.
- Save files under /sdcard/develop/projects. Languages must be enabled first.

## Español
Compila y ejecuta archivos o proyectos desde Acode. Instala CoSoft CLI v0.16.1
en la terminal Alpine, concede acceso al almacenamiento, reinicia Acode después de actualizar el plugin y habilita los lenguajes necesarios y guarda tus archivos
en /sdcard/develop/projects. Consulta la guía y los archivos de la versión en
[CoSoft-Acode](https://github.com/gilson97cm/CoSoft-Acode/releases).

## Interactive terminal startup / Inicio interactivo

If Alpine needs interaction, Runner displays the actual terminal. Unlock SSH using your passphrase only in that terminal if asked. Runner never collects credentials. Once the normal shell prompt is ready, Runner resumes the requested command and restores settings. You can cancel the startup wait before any command is sent and refresh again.

Si Alpine solicita interacción, el Runner muestra la terminal real. Introduce allí la contraseña de tu clave SSH solo si se solicita. El plugin no recopila credenciales. Al estar listo el prompt, continúa la consulta y vuelve a la configuración. Puedes cancelar la espera antes de enviar comandos y reintentar.

## Source code / Código fuente

The published Runner source is available in [CoSoft-Acode / runner](https://github.com/gilson97cm/CoSoft-Acode/tree/v0.1.3/runner).
Development repositories and unreleased work remain private. The released source is licensed under MIT with original credits preserved.

To build this version, check out the public release tag, enter `runner/`, install locked dependencies with `npm ci` and run `npm run build`. The build creates `plugin.zip`. See the release notes for the tested toolchain and use the official checksums to verify downloads.

## Credits and license
Gilson Chariguaman (CoSoft). Independent plugin derived from
[Acode Runner](https://github.com/Acode-Foundation/acode-runner-plugin),
original author Raunak (bajrangCoder). MIT; see LICENSE and NOTICE.md.
Not an official Acode Foundation product.
