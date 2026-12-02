// Hearth Ledger Sync — Tasker JavaScriptlet, step 1 of a push from `dgm desk` (Digitomancy's Mac editor).
// dgm desk adb-pushes a packed request ({previous, next}) to the file below and runs this task through
// DGM Dispatch. This hands it to storage.js (the next action, the same code as Hearth Ledger Storage)
// as hl_request, so a desk push goes through the same compare-and-set as a save from the phone.
// No file: storage.js just loads, and dgm desk sees the reply's value differ from what it sent.
var hl_request = '';
try { hl_request = String(readFile('/sdcard/Download/digitomancy/desk-hearth.txt') || '').trim(); } catch (e) { hl_request = ''; }
