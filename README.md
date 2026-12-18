# CoSoft-Acode

**CoSoft Runner + CoSoft CLI** — build and run code directly in Acode on Android using its Alpine terminal.

Independent project by Gilson Chariguaman (CoSoft).

## Downloads / Descargas

| Product | Version | Download |
|---|---|---|
| CoSoft CLI | 0.16.1 | [CoSoft-CLI-v0.16.1.tar.gz](https://github.com/gilson97cm/CoSoft-Acode/releases/download/v0.1.3/CoSoft-CLI-v0.16.1.tar.gz) |
| CoSoft Runner | 0.1.3 | [CoSoft-Runner-v0.1.3.zip](https://github.com/gilson97cm/CoSoft-Acode/releases/download/v0.1.3/CoSoft-Runner-v0.1.3.zip) |
| Integrity / Integridad | SHA-256 | [SHA256SUMS](https://github.com/gilson97cm/CoSoft-Acode/releases/download/v0.1.3/SHA256SUMS) |

[Release notes / Notas de la versión](RELEASE_NOTES.md)

Runner supports stable CLI 0.16.x patch releases; CLI 0.16.1 is recommended. The CLI package is unchanged from the previous release.
The named Release assets are the installable packages. GitHub's automatically generated Source code archives are not installers.

## Requirements / Requisitos

- Acode on Android with a functioning Alpine terminal.
- Shared-storage access granted to Acode's terminal.
- Bash, apk, flock and internet access for package installation.
- Projects under `/sdcard/develop/projects/<project>/`.

## Instalación

1. Descarga los tres archivos de la Release. En la terminal Alpine, abre la carpeta que los contiene y verifica su integridad:

   ```sh
   sha256sum -c SHA256SUMS
   ```

2. Extrae el TAR de CLI en una carpeta temporal. Entra en la carpeta extraída que contiene `scripts/install.sh`. Lee `docs/CoSoft_Acode_Guia_Tecnica.md`, la guía pública incluida.
3. Revisa primero la simulación. Si es correcta, ejecuta el instalador dentro de la terminal Alpine de Acode:

   ```sh
   bash scripts/install.sh --core --dry-run
   bash scripts/install.sh --core
   ```

4. Cierra y vuelve a abrir la terminal. Verifica `cos --version` y `cos lang doctor-selected`. Si ya tienes CLI 0.16.1, no es necesario reinstalarlo por esta actualización.
5. Importa el ZIP del Runner en el gestor de plugins de Acode (Settings → Plugins → + → LOCAL). Reinicia Acode después de instalar o actualizar.
6. Habilita los lenguajes desde CoSoft Runner. Los no seleccionados indican SKIP. Si Alpine necesita interacción al iniciar, introduce cualquier contraseña de SSH únicamente en la terminal real; el Runner volverá a la configuración cuando esté preparado.

## English quick start

Verify the three downloaded assets with `sha256sum -c SHA256SUMS`.
Extract the CLI archive, read its public guide and run the core installation commands above from its extracted directory.
Reopen the terminal, check the CLI version and selected-language inventory, then import the Runner ZIP in Acode's plugin manager and restart Acode. Enable the desired languages in Runner.
If the shell needs interaction during startup, complete it in the actual terminal. Runner never collects SSH passwords.

## Supported languages

C, C++, Python, JavaScript, TypeScript, Go, Rust, PHP, Bash, Java, Kotlin, C#, Lua, Ruby and Zig, subject to their CLI providers and prerequisites.
Kotlin requires a verified compiler archive when provisioning is needed; TypeScript uses the project compiler.
See the public guide bundled with CLI.

Deselection preserves installed packages. Recovery is manual and must not run while other language/package operations are active.

## Open source / Código fuente

The editable MIT-licensed source of **CoSoft Runner v0.1.3** is in [runner/](https://github.com/gilson97cm/CoSoft-Acode/tree/v0.1.3/runner), including its manifest, locked dependencies, build scripts, icon and notices.

Rebuild the plugin:

```sh
git clone --branch v0.1.3 --depth 1 https://github.com/gilson97cm/CoSoft-Acode.git
cd CoSoft-Acode/runner
npm ci
npm run build
```

The build creates `plugin.zip`. The release was verified by independently rebuilding and comparing the ZIP entries, not by assuming ZIP container timestamps are identical. Use the published SHA256SUMS to verify downloaded release assets. See the release notes for the tested toolchain. The CLI is distributed as a separate MIT-licensed source archive.

## License and attribution

Both distributed packages include MIT license terms.
CoSoft Runner is derived from Acode Runner by Raunak (bajrangCoder) / Acode Foundation, with original notices preserved in the source and ZIP.
This independent project is not an official Acode Foundation product.
