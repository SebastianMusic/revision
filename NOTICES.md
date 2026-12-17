# Third-party notices

## Distributed with this repository

[ts-fsrs 5.2.3](https://registry.npmjs.org/ts-fsrs/-/ts-fsrs-5.2.3.tgz), copyright (c) 2025 Open Spaced Repetition, MIT. The unmodified ES module is included under vendor with the [complete copyright and permission notice](vendor/LICENSE). Retain that notice with copies.

## Optional external tools and data

- [Piper 1.9.2](https://pypi.org/project/piper-tts/1.9.2/) reports GPL-3.0-or-later in package metadata. The generator invokes its separately installed CLI via standard input and a WAV output file. [Piper source and license](https://github.com/OHF-Voice/piper1-gpl/tree/d38c23a6bfcd8f35341a01f44136883a622402bd).
- [SIWIS Medium](https://huggingface.co/rhasspy/piper-voices/blob/main/fr/fr_FR/siwis/medium/MODEL_CARD) is hosted in a [repository marked MIT](https://huggingface.co/rhasspy/piper-voices). The model card specifies the dataset license and describes fine-tuning from hifi_tts_92. It does not separately state a weights license. Verify terms before distributing weights or recordings.
- Junichi Yamagishi, Pierre-Edouard Honnet, Philip Garner and Alexandros Lazaridis (2017), [The SIWIS French Speech Synthesis Database, 2016](https://doi.org/10.7488/ds/1705), University of Edinburgh, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The model was trained using this dataset. The local generator synthesizes new readings of user text.

No speech engine, model weights, datasets or audio clips are distributed here. These notices apply to the listed third-party materials only.
