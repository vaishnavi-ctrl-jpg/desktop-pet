# NOCA integration handover — AURA v0.3
**Status:** Desktop bridge implemented and mock-tested. The runtime, target and model are not provisioned. No actual task has been run.

## 1. Prepare a safe test environment
On Windows, follow the official NOCA documentation for its Linux operator CLI in WSL2 with systemd/user services and a Linux Docker engine. Keep NOCA on its signed official releases. Register an isolated test desktop target whose controller services are accessible to the WSL operator and sandbox; the official Windows/WSL2 quickstart uses a separate Ubuntu desktop. Windows targets are supported by controller packages too, but require compatible Windows setup and a dedicated authorized session. Do not expose the controller services to the public internet.

References:
- https://docs.nvidia.com/noca/docs/quickstart/requirements
- https://docs.nvidia.com/noca/docs/quickstart/installation
- https://docs.nvidia.com/noca/docs/quickstart

The target is **not automatically your laptop screen**. NOCA observes and controls the registered target; the AURA overlay can run on your operator Windows machine. AURA's browser screenshot is not uploaded to NOCA.

## 2. Verify prerequisites in WSL
Open the intended WSL distro. Use the official installer instructions; keep signature verification enabled and do not ignore certificate/SSH checks.
Check the following in your WSL terminal:
```bash
noca version
noca vm list
noca sandbox list
```
Configure compatible inference routes for `noca/planning` and `noca/general` according to https://docs.nvidia.com/noca/docs/quickstart. Vision inputs must be supported. Inspect provider pricing or local hardware compatibility before making calls. There is no model or API key in AURA.

After an isolated desktop is registered and its controller health verified, create a **native regular** sandbox using official steps, then link the exact test VM:
```bash
noca sandbox create --name aura-test
noca sandbox link aura-test YOUR_TEST_VM_ID
noca sandbox info aura-test --output json
noca router probe aura-test
```
Use the actual `sandbox.id` / `sandbox.name` and `sandbox.linked_vm` from the info response. AURA requires `agent_runtime: native`, `interface: regular`, a ready/running state, exact linked VM, and signature verification not skipped. The router probe checks the router route, not successful end-to-end model inference or target permissions.

## 3. Connect AURA
- Start the extracted Windows app.
- Open AURA > Computer tasks · NOCA. Enter your WSL distro name, native sandbox name, and expected linked test VM ID. Check connection.
- First task: "Identify which application is in the foreground. Do not click, type, change, or send anything." Review and start. No tools are pre-approved. AURA forwards your task to NOCA with bounded instructions.
- Open `noca tui` in WSL to inspect each actual tool approval, including action, target and arguments. Deny anything you did not intend. NOCA may need a resume after a decision; follow the official UI.
- Use Refresh status or wait for status polling. NOCA reports start separately from completion; actual result can contain mistakes and should be checked against target evidence. Use Stop task for cooperative cancellation and verify the terminal state. If it cannot be confirmed, use TUI and inspect the target. Stop cannot undo effects already completed.

Only after this read-only test succeeds, try a harmless reversible task in the isolated target, for example opening its calculator. Do not test with real accounts, live payments, external messages, credentials, grading, destructive actions or sensitive files.

Official task documentation: https://docs.nvidia.com/noca/docs/cua-task-management
