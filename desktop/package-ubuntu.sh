#!/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ELECTRON="${ELECTRON_DIST:?Set ELECTRON_DIST to the verified Linux Electron 45.4.1 distribution}"
test "$(cat "$ELECTRON/version")" = 45.4.1
test "$(uname -m)" = x86_64
STAGE="$ROOT/.local-release/debian-stage"
OUT="$ROOT/.local-release/groundsurf-gpr_1.0.0~beta2_amd64.deb"
rm -rf "$STAGE"
R="$STAGE/usr/lib/groundsurf-gpr"
mkdir -p "$R/app" "$STAGE/DEBIAN" "$STAGE/usr/bin" "$STAGE/usr/share/applications" "$STAGE/usr/share/icons/hicolor/scalable/apps" "$STAGE/usr/share/doc/groundsurf-gpr"
cp -a "$ELECTRON"/. "$R/"
cp "$ROOT"/desktop/{main.cjs,package.json} "$ROOT"/{GroundSurf-GPR.html,favicon.svg} "$R/app/"
cp "$ROOT/favicon.svg" "$STAGE/usr/share/icons/hicolor/scalable/apps/groundsurf-gpr.svg"
cat > "$STAGE/usr/bin/groundsurf-gpr" <<'LAUNCH'
#!/bin/sh
set -eu
exec /usr/lib/groundsurf-gpr/electron /usr/lib/groundsurf-gpr/app "$@"
LAUNCH
chmod 755 "$STAGE/usr/bin/groundsurf-gpr"
cat > "$STAGE/usr/share/applications/groundsurf-gpr.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Application
Name=GroundSurf GPR Processing
Comment=Offline ground-penetrating radar processing
Exec=groundsurf-gpr
Icon=groundsurf-gpr
Terminal=false
Categories=Science;Education;
StartupNotify=true
DESKTOP
cat > "$STAGE/DEBIAN/control" <<'CONTROL'
Package: groundsurf-gpr
Version: 1.0.0~beta2
Architecture: amd64
Maintainer: GroundSurf project
Section: science
Priority: optional
Depends: libc6, libgtk-3-0t64, libnss3, libgbm1, libasound2t64, libatk1.0-0t64, libatk-bridge2.0-0t64, libcups2t64, libdrm2, libxkbcommon0, libx11-6, libxcomposite1, libxdamage1, libxfixes3, libxrandr2, libdbus-1-3, libglib2.0-0t64, libpango-1.0-0, libcairo2
Description: GroundSurf GPR Processing (public beta)
 Offline radargram processing, scientific review, diffraction fitting and
 parallel survey compilation, with a bundled Electron runtime.
CONTROL
cat > "$STAGE/usr/share/doc/groundsurf-gpr/README.Debian" <<'DOC'
GroundSurf GPR Processing 1.0 Public Beta 2
Ubuntu 24.04 amd64. Free to use. Original user data remain the user's.
Experimental scientific software: independently review timing, geometry,
processing and velocity. Local files, no account, no online activation.
Start GroundSurf GPR Processing from the app menu or run grounds urf-gpr
(without the space). Save results and review JSON before closing.
Electron and Chromium licences are supplied in /usr/lib/groundsurf-gpr.
DOC
sed -i 's/grounds urf-gpr/groundsurf-gpr/' "$STAGE/usr/share/doc/groundsurf-gpr/README.Debian"
chmod 4755 "$R/chrome-sandbox"
dpkg-deb --root-owner-group -Zxz -z1 --build "$STAGE" "$OUT"
dpkg-deb --info "$OUT"
sha256sum "$OUT"
