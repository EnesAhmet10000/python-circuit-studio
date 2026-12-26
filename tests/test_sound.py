import array
from pathlib import Path
import shutil
import tempfile
import unittest
import wave
from circuitflow import Circuit


class SoundTests(unittest.TestCase):
    def test_audio_demo(self):
        c = Circuit.example("soundDemo")
        self.assertIn("tone(speaker, 440, 360)", c.sketch)
        self.assertEqual(len(c.wires), 6)
        self.assertEqual(c.parts[1]["props"]["volume"], 70)
        with self.assertRaises(ValueError):
            c.buzzer("B", volume=110)
        with self.assertRaises(ValueError):
            c.render_audio("bad.wav", -1)

    @unittest.skipUnless(shutil.which("node"), "WAV export requires Node.js")
    def test_waveform(self):
        c = Circuit.example()
        with tempfile.TemporaryDirectory() as folder:
            dest = Path(folder) / "tones.wav"
            c.render_audio(dest)
            with wave.open(str(dest), "rb") as f:
                self.assertEqual(f.getnchannels(), 1)
                rate = f.getframerate()
                self.assertEqual(rate, 44100)
                data = array.array("h", f.readframes(f.getnframes()))
            for start, end, hz in [(.02,.32,440),(.39,.43,0),(.46,.76,554),(.9,1.3,659),
                                   (1.4,1.52,0),(1.6,1.84,880),(1.9,2,0),(2.04,2.32,1047),(2.5,3.2,0)]:
                block = data[round(start*rate):round(end*rate)]
                if hz == 0:
                    self.assertEqual(max(map(abs,block)), 0)
                else:
                    self.assertGreater(max(block), 500)
                    cycles = sum(a <= 0 < b for a, b in zip(block, block[1:]))
                    self.assertAlmostEqual(cycles/(end-start), hz, delta=5)
            c.wires.clear()
            c.render_audio(dest, .5)
            with wave.open(str(dest), "rb") as f:
                self.assertEqual(set(f.readframes(f.getnframes())), {0})
