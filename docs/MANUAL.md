# AURA user manual

[Home](../README.md) · [Installation](INSTALL.md)

For Pilot approvals, local notes, dictation and model controls, see the [preview recipes](../README.md#try-the-workbench) and [known limitations](LOCAL-RESULTS.md).

## Meet the pet

A tap means a primary mouse click on the robot. Keep successive taps less than 340 ms apart. AURA waits briefly before acting so a third tap can complete the sequence.

| Action | What happens |
| --- | --- |
| Single tap | Stops roaming, wakes AURA and shows “Drag me!” |
| Hold and drag | Moves the pet. Release to place it. Moving more than six screen units cancels the tap. |
| Double tap | Toggles roaming. Starting a walk closes the workbench, so save drafts first. |
| Triple tap | Sleeps or wakes AURA and stops roaming |
| Hold Alt and tap | Toggles wallpaper mode without triggering a normal tap |
| Right-click | Opens or closes the workbench. Drag its header to reposition it. |

The pet stays in the monitor work area above the taskbar. A display change can stop roaming. Wallpaper mode places the window near the desktop layer without editing your wallpaper. Other windows can cover it. Press **Win + D** to show the desktop and again to restore windows.

## Tray and recovery

Open the hidden icons arrow near the Windows clock. Double-click AURA or right-click its icon and choose **Restore AURA on top**. The tray also offers Wallpaper only, Stop roaming and Quit AURA. While wallpaper mode is active, **Ctrl + Alt + Shift + F9** restores the overlay if the shortcut is available. Hover over the tray icon to check. Desktop widgets and alternative shells may change window ordering.

Closing the workbench leaves the pet running and clears its command draft and capture. To exit completely, choose **Quit AURA**. Reopen with **Start-AURA.cmd**. Avoid launching duplicate instances.

## Workbench recipes

- **Focus.** Send **focus 25** for 25 minutes. Choose 1–180 minutes or send **focus** for the default 25. Send **stop focus** or **cancel timer** to end early. Leave the app running.
- **Local apps.** Send **open calculator** or **open notepad**. Review the proposed launch and approve or cancel. These two Windows shortcuts work separately from NOCA.
- **Voice input.** Choose a default input in Windows Sound settings. If you want voice input, allow desktop microphone access under Settings → Privacy & security → Microphone. Install English speech recognition under Time & language if necessary. Click **Push to talk**, wait for **Speak now**, then say one short command. Click again to stop. Review or edit the draft before **Send**. The local helper has a 15-second timeout. Voice output is a separate toggle requiring a local English voice.
- **Screen reading.** Hide sensitive material on your primary display first. Open screen capture and choose the synthetic sample to practice, or **Capture once** for one real snapshot. Select **Read & help** to extract text locally. Check OCR for errors before using it. Clear the image or close the panel when finished. Copied text remains on the Windows clipboard. AURA does not continuously record your screen or microphone.

## If something goes wrong

| Symptom | Try this |
| --- | --- |
| No pet | Restore from the tray, then check the launcher for errors. Run npm.cmd ci and npm.cmd start from the extracted folder if dependencies are missing. |
| Missed taps | Click the robot itself, keep the mouse still and tap a little faster. |
| No transcript | Check the selected microphone and English speech pack. Wait for readiness or type the command. Live microphone accuracy is unverified. |
| Empty OCR | Try the sample, check Windows language support, increase text size and capture again. Protected windows may be blank. |
| Computer tasks unavailable | The optional connector needs a separate signed runtime, vision model and authorized test target. See the [NOCA setup notes](../NOCA-SETUP.md). |

Use the desktop launcher for offline speech. The separate browser preview can offer a browser speech provider that may process audio remotely. NOCA has a separate privacy boundary and may send target observations to its configured model. Only the connector’s simulated tests have run.
