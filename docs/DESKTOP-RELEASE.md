# GroundSurf GPR Processing 1.0 Public Beta

## Ubuntu 24.04, x86-64

Download the .deb package from the release. In the directory containing it, use:

    sudo apt install ./groundsurf-gpr_1.0.0-beta.1_amd64.deb

Or open the package in the system software installer. Start GroundSurf GPR Processing from the application menu or run groundsurf-gpr. To remove it, use the normal package manager (package name groundsurf-gpr). Original measurement files and exported products are not removed. Local recipe and theme storage may remain in the user profile.

No mandatory account, telemetry, online activation or AI service. The standalone Electron host loads the same HTML as the browser edition. It uses sandboxed, context-isolated renderers with Node integration disabled; embedded network requests are blocked. Explicit GroundSurf links open in the external system browser. Native file chooser and save dialogs are supplied by Chromium/Electron. Save the original measurements, exported products, recipes and review manifests: a full survey-project save/reopen mechanism is not yet implemented. The desktop warns before closing.

The sample interval is displayed in ns. Internal milliseconds, historical recipe JSON, the Studio time CSV and fractional microsecond SEG-Y conversion remain unchanged. The tutorial video may show the former ms field.

## Verification status

- Scientific Node regression suite and Chromium browser field workflow passed.
- Native Electron runtime 45.4.1 on Ubuntu 24.04: launched the exact staged app payload with the already installed byte-identical Studio Electron runtime and trusted sandbox helper. Renderer NoNewPrivs=1 and Seccomp=2. No sandbox-disabling flags.
- Both public field datasets imported and processed with their historical recipes. Podgrodzie numerical time CSV and IFSTTAR two-line survey SEG-Y matched prior browser exports byte-for-byte. The measured fit reproduced 0.1495907691 m/ns with 0.331 ns RMS. No French velocity was assigned to Podgrodzie.
- Native save dialog was reached but cancelled. A separate QA-only copy used a deterministic save destination instead of the interactive dialog; actual Electron downloads completed and were checked. No test hooks or data included in the release.
- Debian package archive extracted and verified against every staged file. Package includes standard root-owned Chromium sandbox helper (mode 4755), menu entry and declared runtime dependencies. All declared dependencies were present and apt install simulation succeeded.
- A privileged installation/upgrade/removal on the live workstation was NOT executed. This is a public beta with staged installation verification, not a fully installed-system-certified release. The normal system package installation remains a local administrative action.
- Native WebKit host was rejected because Ubuntu blocked its sandbox setup. No sandbox was disabled.
- Windows and macOS: no verified installer published. Use the offline HTML in a modern browser for now.

Free to use, as experimental scientific software; preserve data attribution and independently review all results. Electron and Chromium licence notices accompany the bundled runtime. No changes to rights in users' data or third-party licences. Teaching datasets are separate downloads.

