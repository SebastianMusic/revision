# Révision

A local English-to-French flashcard reviewer. Run `node review.mjs` with Node 22+ and open the printed loopback URL. On macOS add `--open` to launch your browser. Stop with Control-C. No package install is needed for review.

## Private data

The first launch creates a sample card and FSRS defaults under `~/.revision`. Choose another external directory with `REVISION_DATA="$HOME/my-deck" node review.mjs`. Keep that folder private. Back up its cards and parameters.json together.

Add a uniquely named UTF-8 file such as `cards/weather.json` containing `{"front":"It is raining.","back":"Il pleut."}`. Keep filenames stable. Edit only front and back, preserving schedule and history. Refresh after edits. Reviews use atomic file replacement and reject stale ratings. Use one writer at a time.

## Practice

Press Space to reveal. Press R or click Listen for SIWIS Medium after generating clips. Change speed to replay, starting at 0.8×. Choose 1 Again, 2 Hard, 3 Good or 4 Easy outside the menus. New cards count as due.

## Optional SIWIS Medium pronunciation

The reviewer works offline without audio. To render French answers locally, first launch the reviewer to create a deck. Use Python 3.10+ and install the external Piper CLI in a private environment. For macOS or Linux, run the following in the app directory, adjusting the data folder if necessary.

```sh
export REVISION_DATA="$HOME/.revision"
cache="$REVISION_DATA/.voices"
mkdir -p "$cache"
python3 -m venv "$cache/env"
"$cache/env/bin/python" -m pip install piper-tts==1.9.2
base=https://huggingface.co/rhasspy/piper-voices/resolve/main/fr/fr_FR/siwis/medium/fr_FR-siwis-medium
curl -fL "$base.onnx" -o "$cache/medium.onnx"
curl -fL "$base.onnx.json" -o "$cache/medium.onnx.json"
PIPER="$cache/env/bin/piper" python3 voices.py
```

Repeat the final command after editing French answers and refresh the browser. Clips are keyed by the SHA-256 of each answer. Old recordings remain private in the cache. No online synthesis is used.

Run `node test.mjs` for isolated synthetic tests. See [third-party notices](NOTICES.md). Keep data, generated audio and virtual environments outside the source tree.

## License

Révision’s original source code is licensed under the [GNU General Public License, version 3 only](LICENSE) (SPDX identifier `GPL-3.0-only`).

The bundled ts-fsrs module retains its [MIT license](vendor/LICENSE). External tools, model weights, datasets, personal decks and generated recordings are outside this license grant. See [third-party notices](NOTICES.md).
