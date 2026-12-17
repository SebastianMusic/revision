"""Render missing SIWIS Medium clips with an external Piper executable."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
import wave

data = Path(os.getenv('REVISION_DATA', '~/.revision')).expanduser().resolve()
if data.is_relative_to(Path(__file__).resolve().parent):
    raise SystemExit('Choose a data folder outside the app')
cache = data / '.voices'
model = cache / 'medium.onnx'
if not (data / 'cards').is_dir() or not model.is_file() or not (cache / 'medium.onnx.json').is_file():
    raise SystemExit('Check the deck and SIWIS Medium files. See README.md.')
if hashlib.sha256(model.read_bytes()).hexdigest() != 'b1d946fd68d0347155fa59bce0a018924abbef3c1561181db45ca463d83963ef':
    raise SystemExit('Unexpected SIWIS Medium weights. Check the download.')
for card in sorted((data / 'cards').glob('*.json')):
    text = json.loads(card.read_text(encoding='utf-8'))['back']
    dest = cache / ('medium-' + hashlib.sha256(text.encode()).hexdigest() + '.wav')
    if dest.exists():
        continue
    with tempfile.TemporaryDirectory(dir=cache) as folder:
        tmp = Path(folder) / 'clip.wav'
        subprocess.run([os.getenv('PIPER','piper'), '-m', str(model), '-f', str(tmp)],
                       input=' '.join(text.splitlines()).encode(), check=True)
        with wave.open(str(tmp)) as audio:
            if not audio.getnframes():
                raise ValueError('Empty recording')
        tmp.replace(dest)
