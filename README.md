# AURA Desktop Pet

![A pink pixel robot roaming across a pastel desktop](docs/aura.gif)

AURA is a transparent Windows desktop companion. Let it wander above the taskbar, tuck it behind your apps, or right-click it to start a focus timer, read a screenshot or dictate a command.

[Setup guide](docs/INSTALL.md) · [User manual](docs/MANUAL.md) · [Download source ZIP](https://github.com/vaishnavi-ctrl-jpg/desktop-pet/archive/refs/heads/main.zip)

## Local Pilot preview

[Explore the Windows preview](https://github.com/vaishnavi-ctrl-jpg/desktop-pet/tree/preview/local-pilot) · [Setup](https://github.com/vaishnavi-ctrl-jpg/desktop-pet/blob/preview/local-pilot/docs/INSTALL.md) · [Test results](https://github.com/vaishnavi-ctrl-jpg/desktop-pet/blob/preview/local-pilot/docs/LOCAL-RESULTS.md)

The separate preview combines OpenUltron and OpenJarvis with AURA. With your approval, it can open Calculator or Notepad, type in a temporary AURA pad, and save or clear local notes. Live microphone transcription and local model inference remain unverified. No paid model is configured. Wallpaper mode was intermittent during repeated Win + D tests.

## First run

On Windows 11 with Node.js 22 and npm, extract the ZIP and double-click **Start-AURA.cmd**. The first run downloads dependencies. Look near the lower-right corner and right-click AURA to open the workbench. Try sending **focus 5**.

| Gesture on the pet | Result |
| --- | --- |
| Tap once, then drag | Wake, stop roaming and move |
| Double-tap | Start or stop roaming |
| Triple-tap | Sleep or wake |
| Alt + tap | Switch between overlay and wallpaper mode |
| Right-click | Open or close the workbench |

**Lost the pet?** Double-click the tray icon or choose **Restore AURA on top**. In wallpaper mode try **Ctrl + Alt + Shift + F9**.

## What runs locally

- Start a 1–180 minute timer. Open Calculator or Notepad after confirmation.
- Capture one frame of the primary display on request. Windows OCR reads it locally.
- Push to talk creates an editable draft. Review it before sending.

Windows desktop testing covered gestures, work-area bounds, wallpaper recovery, local screenshot OCR and synthetic speech input. Live microphone transcription remains unverified. The optional [NOCA connector](NOCA-SETUP.md) has mock tests only. AURA ships without a model, agent sandbox or connected target. General computer automation is unverified.

The animation uses the app’s pixel sprite on a synthetic background. See [OCR credits](ocr/NOTICE.txt) for bundled third-party software.
