"""Launch the editable sound circuit. Use --wav to export a single cycle instead."""
from argparse import ArgumentParser
from circuitflow import Circuit

if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--wav", metavar="OUTPUT", help="Write a mono WAV file using Node.js")
    options = parser.parse_args()
    demo = Circuit.example("soundDemo")
    if options.wav:
        print(demo.render_audio(options.wav))
    else:
        demo.show()
