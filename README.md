# Révision

> **Révision’s application code was built entirely with ChatGPT.**

Review flashcards locally on any subject in any language. The interface uses French study labels.

## Why use Révision?

- **Version your deck with Git.** Anki stores cards in a [collection database](https://docs.ankiweb.net/manual/files). Révision stores each card, its FSRS schedule and review history in one readable JSON file. Use Git to inspect diffs and restore individual cards.
- **Practise French with optional text-to-speech.** The included [script](voices.py) generates audio locally using separately installed Piper and the SIWIS Medium model. Replay answers at your own speed.

## Quick start

With Git and Node.js 22 or newer installed, run these commands in a terminal.

```sh
git clone https://github.com/SebastianMusic/revision.git
cd revision
node review.mjs
```

Open the local URL printed in the terminal. Keep the server running until you finish, then press **Ctrl+C**.

On first launch, Révision creates a separate deck in `~/.revision/`. Replace the starter card in `~/.revision/cards/example.json` before reviewing it.

```json
{"front":"What is the chemical symbol for gold?","back":"Au"}
```

Refresh the page. Press **Space** to reveal, then **1** Again, **2** Hard, **3** Good or **4** Easy. Ratings save immediately. Add cards as separate JSON files with unique, stable filenames. When editing reviewed cards, change only `front` and `back`.

## Version your deck

Use a separate Git repository in `~/.revision/`. Track `cards/` and `parameters.json` together. Leave `.voices/` untracked. Choose a private GitHub repository for personal decks. To use another folder, set `REVISION_DATA` to its absolute path outside the app before launching.

[GPL-3.0-only for original code](LICENSE) · [ts-fsrs MIT license](vendor/LICENSE) · [Third-party notices](NOTICES.md)
