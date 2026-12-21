# MIDI adapter

Maps notes and CC from a footswitch or controller using a JSON file. Example: `config/midi-mapping.example.json`. Note `63` in that example cuts to the `Screen` scene.

Uses `easymidi`. If the native module or device is missing, the adapter logs and stays idle.

macOS notes: [setups/mac.md](../setups/mac.md).
