# START LOOK — Windows release setup

## What this repository can build today

The Windows project at `windows-app/START-LOOK.csproj` is a real .NET 8 WPF desktop release companion. It includes a Windows system-tray icon, latest GitHub release lookup, release notes, and an installer download flow that verifies `SHA256SUMS.txt` before asking the user to launch setup. The NSIS package supports per-user installation, optional desktop and startup shortcuts, Add/Remove Programs registration, and clean uninstall.

**Scope limitation:** the original Explorer file-preview engine is not present in this source checkout. The desktop companion does not implement shell hooks or claim to preview files. Its UI states this limitation explicitly. Add the real preview engine to this project before advertising the complete preview functionality.

## Release process

1. Push a semantic version tag such as `v3.0.1`, or run **Actions → Windows release** and provide a release tag. The Windows runner builds the website and publishes the desktop companion as a self-contained single-file `win-x64` executable.
2. The workflow generates an ICO from the included brand PNG, builds the NSIS installer, computes the setup SHA-256, and creates a GitHub Release with `START-LOOK-Setup.exe`, `SHA256SUMS.txt`, generated notes and quick-start instructions.
3. Test on clean Windows 10 and Windows 11 VMs. Validate tray behavior, checksum-verified download, optional startup registration, installer UI and uninstall. Windows 11 DWM rounds windows where supported; OS policy can override the hint.
4. For trusted Authenticode signing, add Actions secrets `WINDOWS_PFX_BASE64` (base64-encoded PFX) and `WINDOWS_PFX_PASSWORD`. The workflow signs the app and installer with SHA-256 and a public RFC 3161 timestamp when both secrets exist. Otherwise the artifacts are unsigned and the workflow warns.

A self-signed certificate is intentionally not generated as a fallback: it does not establish public trust or reduce SmartScreen warnings for users who have not installed that certificate. Use a certificate issued by a trusted code-signing CA; never commit a PFX or password.

## Safety notes

The desktop update companion does not silently execute downloaded files. It downloads the setup and published checksum, verifies SHA-256, then requires the user to confirm before launching the installer. This protects against accidental corruption and unverified releases; it is not a substitute for a trusted Authenticode signature or a trusted release channel.
