"""Smoke-test a wheel from outside the source directory."""
from circuitflow import Circuit as Legacy
from python_circuit import Circuit

assert Legacy is Circuit
assert len(Circuit.catalog()) == 226
assert len(Circuit.examples()) == 94
assert Circuit.example("read_dht22").run_sketch([0])[0]["serial"] == ["celsius = 24","humidity = 50"]
print("Wheel imports and sensor sketch OK")
