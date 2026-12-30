# Install AURA on Windows

[Home](../README.md) · [Controls and troubleshooting](MANUAL.md)

## Requirements

Install [CPython 3.11–3.13 x64](https://www.python.org/downloads/windows/) with the python command on PATH. Use Windows 11 x64 with an interactive desktop, Windows PowerShell 5.1, and [Node.js](https://nodejs.org/) with npm. The tested setup used Node 22.14, Electron 45.8.2 and 125% display scaling. Internet access is needed for initial package and Electron downloads. Basic pet features require no API key, Docker or WSL.

English dictation needs an installed English Windows speech recognizer and a microphone. Local screen reading needs a Windows OCR language. These features are optional.

## Download without Git

1. Choose **Code → Download ZIP** on the [preview branch](https://github.com/vaishnavi-ctrl-jpg/desktop-pet/tree/preview/local-pilot).
2. Choose **Extract All** into a writable folder. Open the folder containing package.json.
3. Review the code before running it. Run **Setup-Local.cmd** first, then **Start-AURA.cmd** and allow time for downloads. Keep the launcher open while using AURA.
4. Right-click the pet, type **hello** and press **Send**. Close the workbench with its X.

## Reproduce the locked install

Run in a PowerShell terminal with Git installed.

~~~powershell
git clone --branch preview/local-pilot --single-branch https://github.com/vaishnavi-ctrl-jpg/desktop-pet.git
cd desktop-pet
node --version
npm.cmd --version
.\Setup-Local.cmd
.\Start-AURA.cmd
~~~

Setup creates a project-local Python environment and runs npm ci. The launcher expects that environment. Electron may fetch its binary on first launch. Opening index.html directly runs a limited browser preview with different controls.

## Verify changes

~~~powershell
npm.cmd run check
node test.cjs
node test-main.cjs
node test-noca.cjs
~~~

The last command uses a simulated NOCA runtime. For interactive Windows checks, quit other AURA instances and run each command individually. The layer test sends Win + D three times in pairs, temporarily minimizing and restoring windows. Save work first and leave the keyboard alone during that test.

~~~powershell
node_modules\.bin\electron.cmd test-taps.cjs
node_modules\.bin\electron.cmd test-bounds.cjs
node_modules\.bin\electron.cmd smoke.cjs
node_modules\.bin\electron.cmd test-layer.cjs
~~~

The smoke check substitutes synthesized speech for the microphone. Look for a ready event and a draft reading Hello. To regenerate the banner, run node_modules\.bin\electron.cmd render.cjs.

## Updates and removal

Quit AURA from its tray menu. Download a fresh copy into a separate folder or update a clean Git checkout with git pull --ff-only and repeat Setup-Local.cmd. To remove the app, delete only the extracted project folder after saving any changes. Electron and npm may retain local caches. No Windows startup task is required.
