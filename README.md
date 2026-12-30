# AURA Local Pilot · Windows preview

![AURA roams, naps, wakes up and thinks](docs/aura.gif)

This review build keeps AURA as the desktop UI. The command path works without a model. OpenJarvis supplies local fact storage and local inference request options. OpenUltron supplies Pilot command parsing and one-shot audio capture. No second assistant, startup service, account, WSL, Docker or NOCA is needed.

**Preview limits.** Pilot can launch Calculator or Notepad, type into a new AURA pad, and manage local notes. Changes require one-time approval. Live microphone transcription and local model inference remain unverified. No paid model is configured. Wallpaper mode was intermittent in repeated Win + D tests. Use the tray to restore AURA.

[Setup](docs/INSTALL.md) · [Windows test results](docs/LOCAL-RESULTS.md) · [How it works](bridge/PROVENANCE.md) · [Pet controls](docs/MANUAL.md)

![Local Pilot in AURA](docs/local-workbench.png)

## Install and launch

On Windows 11 x64 use Node.js 22 with npm, CPython 3.11–3.13 x64 on PATH, and Windows PowerShell 5.1. Tested with Python 3.13.3. From the extracted preview folder, run setup once and then start AURA. On later launches use **Start-AURA.cmd**. The setup command creates a local Python environment and installs the locked Node dependencies. Electron downloads its runtime at first launch. Do not mix the main branch ZIP with this build.

~~~powershell
.\Setup-Local.cmd
.\Start-AURA.cmd
~~~

No administrator step. A fresh install needs npm and Python wheel downloads. Setup does not fetch models. Quit the old pet first if you prefer one visible pet. The new one starts further left to avoid overlapping it. Right-click the robot to check for **Local Pilot**. Quit via the tray. The preview has its own Electron profile in %APPDATA%\AURA-Local-Pilot. Removing the preview folder also removes its notes. Export any notes you need before removing it.

## Try the workbench

1. Enter **could you please open the calculator?** and choose Send. Review the exact Windows app. Choose **Cancel** for a dry run, or **Allow once** within 30 seconds to launch. Notepad works the same way. “Launch requested” confirms a process start, not the result of operating that app.
2. Enter **type "AURA 42" in test pad** using straight quotes. Approval creates a separate unsaved pad and inserts that literal text there. It never types in the active window, presses Enter or uses the clipboard. Use up to 120 printable ASCII characters excluding double quotes and backslashes.
3. Send **remember buy tea** and approve the plaintext save. Send **show notes** to recall, or **clear notes** to review deleting all notes. Store up to 50 short notes of 240 characters each. Oldest notes roll off. Do not enter secrets. The file is .runtime/notes.jsonl and is excluded from Git.
4. **Dictate once** starts OpenUltron silence detection only when clicked. Wait for “Speak now”. Speak one short English command and pause. Capture ends after silence or nine seconds. Windows transcribes the in-memory WAV. Edit the draft, then click Review draft. The original **Push to talk** further down uses Windows dictation directly. Check Windows microphone permissions, default input and English speech pack if unavailable. Neither path auto-sends. Synthetic speech was tested. A human microphone test needs consent.
5. **Screen** opens a one-shot primary-display capture. Hide sensitive windows first. Choose Try sample or Capture once, then Read & help. Verify the text before using it. Clear it afterwards. No automatic screenshots or OCR-triggered actions. For **focus 5**, **stop focus**, gestures, wallpaper and tray recovery see the linked manual.
6. **Stop · Esc** cancels a pending proposal or worker. Esc works in the focused workbench. The tray offers **Stop local task** when another window is active. Closing the panel cancels the review. Stop cannot undo an action already dispatched. Check the result before retrying an interrupted operation. NOCA has its own separate Stop task control.

## Optional local questions

Only use **Ask locally** if you trust the Ollama process at 127.0.0.1 port 11434 and have qwen2.5:0.5b available locally. No runtime or model is bundled. With an existing authorized local installation, check **ollama list** before using it. A missing service or model returns an unavailable message. There is no automatic download or cloud retry. Enter a question and click **Ask locally**, not Send. Optionally select the first 1,500 characters of reviewed OCR or last 750 characters of notes for this question. The checkboxes reset after use. The service receives text only and may have its own logging policy. Answers display as plain text and cannot invoke Pilot. This path has not been tested with a running language model.

## Checks

~~~powershell
npm.cmd run check
node test.cjs
node test-main.cjs
node test-noca.cjs
node test-safety.cjs
node test-dictate.cjs
.venv\Scripts\python.exe -I test-protocol.py
node_modules\.bin\electron.cmd test-companion.cjs
node_modules\.bin\electron.cmd test-taps.cjs
node_modules\.bin\electron.cmd test-bounds.cjs
node_modules\.bin\electron.cmd test-layer.cjs
~~~

The dictation test synthesizes PCM locally and replaces the microphone stream. The UI test opens a disposable pad, uses separate synthetic notes, reads the sample and asks the loopback endpoint a synthetic question. Run it only on a trusted machine. Append **--calculator** to also approve an actual Calculator launch. The layer test temporarily toggles Win + D three times in pairs. Save work before testing. The NOCA suite uses mocks. No live NOCA, unrestricted desktop agent, or general language understanding is claimed.
