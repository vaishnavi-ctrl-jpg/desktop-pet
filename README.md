# AURA Desktop Pet

![AURA, a pink pixel robot with blue eyes and a speech bubble, on a synthetic pastel background](docs/aura.png)

AURA is a transparent Windows desktop companion. Let it wander above the taskbar, tuck it behind your apps, or right-click it to start a focus timer, read a screenshot or dictate a command.

[Setup guide](docs/INSTALL.md) · [User manual](docs/MANUAL.md) · [Download source ZIP](https://github.com/vaishnavi-ctrl-jpg/desktop-pet/archive/refs/heads/main.zip)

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

The banner uses the app’s own rendered window on a synthetic background. See [OCR credits](ocr/NOTICE.txt) for bundled third-party software.
