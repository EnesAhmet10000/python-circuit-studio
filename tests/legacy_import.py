"""Smoke-test a wheel from outside the source directory."""
from circuitflow import Circuit as Legacy
from python_circuit import Circuit

assert Legacy is Circuit
assert Circuit.example("airStation").run_sketch([1020])[0]["serial"]==["PM2.5 = 15 / VOC = 100 / CO2 = 420"]
assert Circuit.example("roomCompare").run_sketch([16])[0]["serial"]==["A - B = 6"]
assert Circuit.example("carbonMeter").run_sketch([5001])[0]["serial"]==["CO2 = 420"]
assert Circuit.example("humidityAlert").run_sketch([10])[0]["serial"]==["RH = 50 / Limit = 60"]
assert Circuit.example("spiMixer").run_sketch([0])[0]["serial"]==["CH0 = 205","CH1 = 819","CH2 = 614","CH3 = 410"]
assert Circuit.example("bridgeMeter").run_sketch([0])[0]["serial"]==["CH0 - CH1 = -2048"]
assert Circuit.example("read_mcp3202",board="uno").run_sketch([0])[0]["serial"]==["ch0 = 2048","ch1 = 0"]
assert Circuit.example("imuLevel").run_sketch([0])[0]["serial"]==["Roll = 30 / Pitch = 0"]
assert Circuit.example("imuCompass").run_sketch([0])[0]["serial"]==["45"]
assert Circuit.example("read_bmi270",board="uno").run_sketch([0])[0]["serial"][2]=="az = 1"
pair = Circuit.example("servoBank").run_sketch([0])[0]["states"]
assert (pair["M1"]["value"],pair["M2"]["value"]) == (45,135)
assert Circuit.example("shaftFollow").run_sketch([0, 50])[1]["serial"] == ["AS5600 deg = 45"]
assert Circuit.example("twinWeather").run_sketch([0,750])[1]["states"]["X1"]["mask"]==2
assert Circuit.example("depthOLED").run_sketch([0])[0]["serial"]==["Nearest mm = 450"]
assert Circuit.example("read_ina219",board="uno").run_sketch([0])[0]["serial"][1]=="currentMa = 11"
assert Circuit.example("read_ads1115").run_sketch([0])[0]["serial"][6]=="code01 = 26400"
assert set(Circuit.board_pins("nano_xl_link", "I²C")) == {"D26","D27"}
assert Circuit.example("read_bme280",board="m5stack_core2").run_sketch([0])[0]["serial"][2] == "pressure = 1013"
assert Circuit.example("pixelChain").run_sketch([1200])[0]["states"]["P2"]["value"] == 2
assert Circuit.example("read_mq2",board="xiao_esp32c6").run_sketch([0])[0]["serial"][-1] == "DO = 1"
assert Circuit.example("read_bme280",board="xiao_esp32c6").run_sketch([0])[0]["serial"][0] == "celsius = 24"
assert Circuit.example("stepperDrive").run_sketch([550])[0]["states"]["M1"]["angle"] == 90
assert len(Circuit.catalog()) == 952
assert len(Circuit.examples()) == 865
assert Circuit.example("read_dht22").run_sketch([0])[0]["serial"] == ["celsius = 24","humidity = 50"]
assert Circuit.example("scanI2C").run_sketch([0])[0]["serial"] == ["0x23", "0x76"]
assert Circuit.example("parkingGate").run_sketch([0, 50])[1]["serial"] == ["45 cm / 0"]
assert Circuit.example("serialLamp").run_sketch([0, 50], serial_input={10: "1"})[1]["outputs"]["D5"] == 5
assert Circuit.example("read_mhz19b").run_sketch([100])[0]["serial"] == ["carbon = 420"]
assert Circuit.example("read_max31855").run_sketch([0])[0]["serial"] == ["probeC = 125", "junctionC = 25"]
print("Wheel imports and sensor sketch OK")
