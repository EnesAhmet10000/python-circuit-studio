"""Portable Windows application. Its browser frontend uses only loopback requests."""
import sys
from pathlib import Path
from threading import Thread
import tkinter as tk
import webbrowser

from circuitflow import Circuit
from circuitflow._server import make_server


def verify(server):
    """Check resources and the actual embedded server from a frozen distribution."""
    import http.client
    catalog = Circuit.catalog()
    assert len(catalog) == 952
    assert len(Circuit.examples()) == 865
    assert sum("controller" in spec for spec in catalog.values()) == 536
    assert sum("imu" in spec.get("sensor", {}) for spec in catalog.values()) == 51
    assert Circuit.resolve_board("arduino:sam:arduino_due_x") == "due"
    assert sum("adc" in spec.get("sensor", {}) for spec in catalog.values()) == 11
    assert sum("ambient" in spec.get("sensor", {}) for spec in catalog.values()) == 38
    assert "Wire.requestFrom" in Circuit.example("airStation").sketch
    assert "SPI.transfer" in Circuit.example("spiMixer").sketch
    assert "Wire.requestFrom" in Circuit.example("imuLevel").sketch
    assert "Adafruit_NeoPixel" in Circuit.example("pixelWheel").sketch
    assert "tone(" in Circuit.example().sketch
    assert Circuit.example("driveDemo").parts[1]["type"] == "h_bridge"
    assert tk.Tcl().eval("info patchlevel")
    for asset, marker in [("/", b"Python Circuit"), ("/studio.js", b"sensorRead"), ("/studio.js", b"selectionBox"),
                          ("/studio.css", b"font-face"), ("/api.py", b"buzzer"),
                          ("/worker.js", b"loadPyodide"), ("/pyodide.asm.wasm", b"\x00asm"),
                          ("/python_stdlib.zip", b"PK"), ("/examples.json", b"noTone")]:
        conn = http.client.HTTPConnection(*server.server_address, timeout=8)
        conn.request("GET", asset)
        res = conn.getresponse()
        assert res.status == 200 and marker in res.read(), asset
        conn.close()
    return 0


def run():
    check = "--verify" in sys.argv
    try:
        server = make_server(port=0 if check else 48175)
    except OSError:
        server = make_server(port=0)
    host, port = server.server_address
    base = f"http://{host}:{port}/"
    thread = Thread(target=server.serve_forever, kwargs={"poll_interval": 0.1}, daemon=True)
    thread.start()
    try:
        if check:
            return verify(server)
        window = tk.Tk()
        window.title("Python Circuit")
        icon = Path(__file__).with_name("CircuitFlow.ico")
        if icon.exists():
            window.iconbitmap(str(icon))
        window.configure(bg="#f6f7fc")
        window.resizable(False, False)
        window.option_add("*Font", "{Segoe UI} 10")
        tk.Label(window, text="Python Circuit", font=("Segoe UI", 17, "bold"),
                 bg="#f6f7fc", fg="#31043f").pack(padx=48, pady=(22, 4))
        tk.Label(window, text="●  Local   ·   v0.21.1", fg="#008367", bg="#f6f7fc").pack()
        tk.Label(window, text="Keep this window open while using the editor.",
                 bg="#f6f7fc", fg="#505478").pack(padx=28, pady=(14, 10))
        for label, route, primary in [("Open editor", "", True),
                                      ("Circuit library", "#library", False),
                                      ("Try prompts", "#prompts", False),
                                      ("Digital spirit level", "?demo=imuLevel", False),
                                      ("ESP32 weather station", "?demo=read_bme280", False),
                                      ("Arduino Nano + DHT22", "?demo=read_dht22", False),
                                      ("Automatic night light", "?demo=nightDemo", False)]:
            tk.Button(window, text=label, bg="#6545de" if primary else "#e8e5ff",
                      fg="white" if primary else "#4935a0", cursor="hand2", relief="flat",
                      command=lambda url=base+route: webbrowser.open(url)).pack(fill="x", padx=24, pady=4, ipady=6)
        url = tk.Entry(window, bd=0, justify="center", readonlybackground="#f6f7fc", fg="#606581")
        url.insert(0, base)
        url.configure(state="readonly")
        url.pack(pady=(8, 16))
        window.after(250, lambda: webbrowser.open(base+"#library"))
        window.mainloop()
    finally:
        server.shutdown()
        server.server_close()
        thread.join()
    return 0


if __name__ == "__main__":
    try:
        sys.exit(run())
    except Exception:
        # A windowed PyInstaller error dialog blocks unattended verification.
        if "--verify" not in sys.argv or sys.stderr is not None:
            raise
        sys.exit(1)
