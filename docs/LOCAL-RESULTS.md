# Windows review results

- Tested local startup via Start-AURA.cmd. The separate Electron window responded and was closed after verification.
- The native UI rejected an unclear request. Cancelling did not open the app. After approval, Windows started CalculatorApp. Two rapid approvals produced one pad with exactly AURA 42. Synthetic notes persisted across worker invocations and were cleared. Windows OCR processed the bundled sample.
- Command safety tests covered expiry, stop, replay, malformed and multi-action requests, model output isolation and a forced worker timeout. Voice tests substituted synthetic speech, exercised OpenUltron silence detection and obtained "Open calculator" via Windows Speech. Live microphone capture requires a user test.
- The local Ollama endpoint was absent. The unavailable path and a mock protocol response were tested. No model was downloaded. Language inference remains unverified.
- Pet gestures, panel, focus tests, boundaries and the existing mocked NOCA suite passed. Wallpaper testing passed a three-cycle Win + D run but was intermittent on repeat runs. Windows sometimes failed to minimize the test app, and Electron logged GPU process exit 34. The original window-layer implementation was retained. Use tray restore if needed.
- Tests do not establish multi-monitor or third-party shell compatibility. Screen input remains a single explicit primary-display capture or synthetic sample.
