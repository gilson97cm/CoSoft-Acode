# CoSoft-Acode

**CoSoft Runner + CoSoft CLI** — build and run code directly in Acode on Android using its Alpine terminal.

Independent project by Gilson Chariguaman (CoSoft).

## Downloads / Descargas

| Product | Version | Download |
|---|---|---|
| CoSoft CLI | 0.16.1 | [CoSoft-CLI-v0.16.1.tar.gz](https://github.com/gilson97cm/CoSoft-Acode/releases/download/v0.1.2/CoSoft-CLI-v0.16.1.tar.gz) |
| CoSoft Runner | 0.1.2 | [CoSoft-Runner-v0.1.2.zip](https://github.com/gilson97cm/CoSoft-Acode/releases/download/v0.1.2/CoSoft-Runner-v0.1.2.zip) |
| Integrity / Integridad | SHA-256 | [SHA256SUMS](https://github.com/gilson97cm/CoSoft-Acode/releases/download/v0.1.2/SHA256SUMS) |

[Release notes / Notas de la version](RELEASE_NOTES.md)

Runner supports stable CLI 0.16.x patch releases; CLI 0.16.1 is recommended.
The named Release assets are the installable packages. GitHub's automatically generated Source code archives are not installers.

## Requirements / Requisitos

- Acode on Android with a functioning Alpine terminal.
- Shared-storage access granted to Acode's terminal.
- Bash, apk, flock and internet access for package installation.
- Projects under `/sdcard/develop/projects/<project>/`.

## Instalacion

1. Descarga los tres archivos de la Release. En la terminal Alpine, abre la carpeta que los contiene y verifica su integridad:

   ```sh
   sha256sum -c SHA256SUMS
   ```

2. Extrae el TAR de CLI en una carpeta temporal. Entra en la carpeta extraida que contiene `scripts/install.sh`. Lee `docs/CoSoft_Acode_Guia_Tecnica.md`, la guia publica incluida.
3. Revisa primero la simulacion. Si es correcta, ejecuta el instalador dentro de la terminal Alpine de Acode:

   ```sh
   bash scripts/install.sh --core --dry-run
   bash scripts/install.sh --core
   ```

4. Cierra y vuelve a abrir la terminal. Verifica `cos --version` (debe indicar 0.16.1) y `cos lang doctor-selected`.
5. Importa el ZIP de Runner en el gestor de plugins de Acode (Settings → Plugins → + → LOCAL). Reinicia Acode despues de instalar o actualizar.
6. Habilita los lenguajes desde CoSoft Runner. La instalacion del nucleo no habilita todos los proveedores; los no seleccionados indican SKIP.

## English quick start

Verify the three downloaded assets with `sha256sum -c SHA256SUMS`.
Extract the CLI archive, read its public guide and run the core installation commands above from its extracted directory.
Reopen the terminal, check the CLI version and selected-language inventory, then import the Runner ZIP in Acode's plugin manager and restart Acode. Enable the desired languages in Runner.

## Supported languages

C, C++, Python, JavaScript, TypeScript, Go, Rust, PHP, Bash, Java, Kotlin, C#, Lua, Ruby and Zig, subject to their CLI providers and prerequisites.
Kotlin requires a verified compiler archive when provisioning is needed; TypeScript uses the project compiler.
For detailed instructions, consult the public guide bundled with CLI.

Deselection preserves installed packages. Recovery is manual and must not run while other language/package operations are active.

## License and attribution

Both distributed packages include MIT license terms.
CoSoft Runner is derived from Acode Runner by Raunak (bajrangCoder) / Acode Foundation, with original notices preserved in the ZIP.
This is an independent project and is not an official Acode Foundation product.
CoSoft CLI's distribution archive includes its own MIT license.
