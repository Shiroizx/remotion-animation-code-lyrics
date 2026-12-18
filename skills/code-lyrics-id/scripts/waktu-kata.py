# Membaca waktu tiap kata pada potongan lagu dengan faster-whisper, dikelompokkan per baris data.json.
# Pakai: python waktu-kata.py public/lagu.mp3 src/data.json [--lrc lirik.lrc] [--bahasa en] [--model small]
# Hasilnya DRAF: nyanyian sering salah dibaca, jadi cocokkan dengan lirik asli.
import argparse
import json
import re
import sys

from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio

parser = argparse.ArgumentParser()
parser.add_argument('lagu')
parser.add_argument('data')
parser.add_argument('--lrc', help='lirik berwaktu, dipakai sebagai contekan kata')
parser.add_argument('--bahasa', help='kode bahasa lagu, mis. en atau id (bawaan: dideteksi)')
parser.add_argument('--model', default='small')
args = parser.parse_args()
sys.stdout.reconfigure(encoding='utf-8')

with open(args.data, encoding='utf-8') as file:
    data = json.load(file)
start, lines = data['audioStart'], data['lines']
end = start + lines[-1]['end'] + 1
audio = decode_audio(args.lagu, sampling_rate=16000)[int(start * 16000):int(end * 16000)]

prompt = None
if args.lrc:
    with open(args.lrc, encoding='utf-8-sig') as file:
        marks = re.findall(r'^\[(\d+):(\d+(?:\.\d+)?)\](.*)$', file.read(), re.M)
    prompt = ' '.join(text.strip() for m, s, text in marks if text.strip() and start - 1 <= int(m) * 60 + float(s) < end)

model = WhisperModel(args.model, device='cpu', compute_type='int8')
segments, _ = model.transcribe(audio, language=args.bahasa, word_timestamps=True, initial_prompt=prompt, beam_size=5, condition_on_previous_text=False)

# tiap kata masuk ke baris terakhir yang sudah mulai pada pertengahan kata itu
groups = [[] for _ in lines]
for word in (w for segment in segments for w in (segment.words or [])):
    middle = (word.start + word.end) / 2
    started = [i for i, line in enumerate(lines) if line['start'] - 0.25 <= middle]
    if started:
        groups[started[-1]].append(word)

print('Waktu dalam detik dari awal potongan (sama dengan data.json). Tanda ? = Whisper ragu.')
for number, (line, words) in enumerate(zip(lines, groups), 1):
    print(f"\nbaris {number}  ({line['start']:.2f}-{line['end']:.2f})  {line['code']}")
    print('    ' + (' | '.join(f"{w.word.strip()} {w.start:.2f}-{w.end:.2f}{'?' if w.probability < 0.5 else ''}" for w in words) or '(tidak ada kata terbaca)'))
