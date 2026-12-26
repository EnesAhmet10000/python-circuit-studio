"""Smoke-test a wheel from outside the source directory."""
from circuitflow import Circuit as Legacy
from python_circuit import Circuit

assert Legacy is Circuit
assert Circuit.example("stepperDrive").run_sketch([550])[0]["states"]["M1"]["angle"] == 90
assert len(Circuit.catalog()) == 337
assert len(Circuit.examples()) == 208
assert Circuit.example("read_dht22").run_sketch([0])[0]["serial"] == ["celsius = 24","humidity = 50"]
assert Circuit.example("scanI2C").run_sketch([0])[0]["serial"] == ["0x23", "0x76"]
assert Circuit.example("parkingGate").run_sketch([0, 50])[1]["serial"] == ["45 cm / 0"]
assert Circuit.example("serialLamp").run_sketch([0, 50], serial_input={10: "1"})[1]["outputs"]["D5"] == 5
assert Circuit.example("read_mhz19b").run_sketch([100])[0]["serial"] == ["carbon = 420"]
assert Circuit.example("read_max31855").run_sketch([0])[0]["serial"] == ["probeC = 125", "junctionC = 25"]
print("Wheel imports and sensor sketch OK")
