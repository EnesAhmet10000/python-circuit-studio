"""Interpret declarative Python Circuit statements without executing user Python."""
import ast
import json
import operator

from circuitflow import Circuit, _PARTS

_METHODS = {name: getattr(Circuit, name) for name in (*_PARTS, "add", "connect", "auto_layout")}
_ARITHMETIC = {
    ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
    ast.Div: operator.truediv, ast.FloorDiv: operator.floordiv, ast.Mod: operator.mod,
}


def scalar(value):
    if value is None or type(value) is bool:
        return value
    if type(value) in (int, float) and abs(value) <= 1e12:
        return value
    if type(value) is str and len(value) <= 60000:
        return value
    raise ValueError("Expected a short string, finite number, boolean or None")


class Diagram:
    def __init__(self):
        self.names = {}
        self.circuit = None
        self.steps = 0
        self.line = 1
        self.size = 0

    def tick(self, node):
        self.line = node.lineno
        self.steps += 1
        if self.steps > 100000:
            raise ValueError("Too many operations. Simplify your code.")

    def value(self, node):
        self.tick(node)
        if isinstance(node, ast.Constant):
            return scalar(node.value)
        if isinstance(node, ast.Name):
            if node.id not in self.names:
                raise ValueError(f"Unknown variable: {node.id}")
            return self.names[node.id]
        if isinstance(node, (ast.List, ast.Tuple)):
            if len(node.elts) > 500:
                raise ValueError("Lists are limited to 500 entries")
            return [self.value(el) for el in node.elts]
        if isinstance(node, ast.Subscript):
            seq, key = self.value(node.value), self.value(node.slice)
            if type(seq) in (list, str) and type(key) is int:
                return seq[key]
        if isinstance(node, ast.JoinedStr):
            fragments = []
            for item in node.values:
                if isinstance(item, ast.FormattedValue):
                    if item.format_spec or item.conversion != -1:
                        raise ValueError("Use simple f-strings without formatting options")
                    text = str(scalar(self.value(item.value)))
                else:
                    text = self.value(item)
                fragments.append(text)
                self.size += len(text)
                if self.size > 2_000_000:
                    raise ValueError("Generated text is too large")
            return scalar("".join(fragments))
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.UAdd, ast.USub)):
            n = self.value(node.operand)
            if type(n) in (int, float):
                return -n if isinstance(node.op, ast.USub) else n
        if isinstance(node, ast.BinOp) and type(node.op) in _ARITHMETIC:
            a, b = self.value(node.left), self.value(node.right)
            if type(a) in (int, float) and type(b) in (int, float):
                return scalar(_ARITHMETIC[type(node.op)](a, b))
            if isinstance(node.op, ast.Add) and type(a) is str and type(b) is str:
                return scalar(a + b)
        if isinstance(node, ast.Call):
            return self.call(node)
        raise ValueError(f"Unsupported expression: {type(node).__name__}")

    def call(self, node):
        if any(kw.arg is None for kw in node.keywords):
            raise ValueError("Use explicit named arguments")
        args = [self.value(a) for a in node.args]
        kwargs = {kw.arg: self.value(kw.value) for kw in node.keywords}
        if len(kwargs) != len(node.keywords):
            raise ValueError("Repeated argument name")
        self.line = node.lineno
        f = node.func
        if (isinstance(f, ast.Attribute) and isinstance(f.value, ast.Name)
                and f.value.id == "Circuit" and f.attr == "example"):
            if self.circuit is not None:
                raise ValueError("Use one circuit per project")
            if len(args) != 1 or type(args[0]) is not str or set(kwargs) - {"board"} or (
                    "board" in kwargs and type(kwargs["board"]) is not str):
                raise ValueError("Use Circuit.example(name) with an optional board name")
            self.circuit = Circuit.example(args[0], **kwargs)
            return self.circuit
        if isinstance(f, ast.Name) and f.id == "Circuit" and not args and not kwargs:
            if self.circuit is not None:
                raise ValueError("Use one Circuit() per project")
            self.circuit = Circuit()
            return self.circuit
        if isinstance(f, ast.Attribute) and isinstance(f.value, ast.Name) and (
            self.circuit is not None and self.names.get(f.value.id) is self.circuit
        ):
            if f.attr == "show" and not args and not kwargs:
                return None
            if f.attr in _METHODS:
                for key, arg in [*enumerate(args), *kwargs.items()]:
                    if type(arg) is list and f.attr == "connect" and key in (3, "points"):
                        if len(arg) > 150 or not all(
                            type(point) is list and len(point) == 2 and
                            all(type(n) in (float, int) for n in point)
                            for point in arg
                        ):
                            raise ValueError("Use up to 150 numeric [x, y] waypoints per wire")
                        continue
                    scalar(arg)
                    if type(arg) is str:
                        self.size += len(arg)
                if self.size > 2_000_000:
                    raise ValueError("Generated text is too large")
                result = _METHODS[f.attr](self.circuit, *args, **kwargs)
                if len(self.circuit.parts) > 200 or len(self.circuit.wires) > 500:
                    raise ValueError("Maximum 200 parts and 500 wires")
                return result
        raise ValueError("Use Circuit(), a component helper, add(), connect(), auto_layout() or show()")

    def read(self, statements):
        for node in statements:
            self.tick(node)
            if isinstance(node, ast.ImportFrom) and node.module in ("circuitflow", "python_circuit") and not node.level:
                if len(node.names) == 1 and node.names[0].name == "Circuit" and not node.names[0].asname:
                    continue
            if isinstance(node, ast.Expr):
                self.value(node.value)
                continue
            if isinstance(node, ast.Assign) and len(node.targets) == 1:
                target = node.targets[0]
                value = self.value(node.value)
                if isinstance(target, ast.Name):
                    self.names[target.id] = value
                    continue
                if isinstance(target, ast.Attribute) and isinstance(target.value, ast.Name) and (
                    target.attr == "sketch" and self.circuit is not None
                    and self.names.get(target.value.id) is self.circuit and type(value) is str
                ):
                    self.circuit.sketch = value
                    continue
            if isinstance(node, ast.For) and isinstance(node.target, ast.Name) and not node.orelse:
                it = node.iter
                if isinstance(it, ast.Call) and isinstance(it.func, ast.Name) and (
                    it.func.id == "range" and not it.keywords
                ):
                    values = range(*(self.value(a) for a in it.args))
                else:
                    values = self.value(it)
                if type(values) not in (range, list) or len(values) > 500:
                    raise ValueError("Use a list or range of up to 500 values")
                for value in values:
                    self.names[node.target.id] = value
                    self.read(node.body)
                continue
            raise ValueError(f"Unsupported statement: {type(node).__name__}")


def parse_json(source):
    diagram = Diagram()
    try:
        if len(source) > 256000:
            raise ValueError("Project source is too large")
        diagram.read(ast.parse(source, filename="circuit.py").body)
        if diagram.circuit is None:
            raise ValueError("Create a circuit with c = Circuit()")
        return json.dumps({"project": diagram.circuit.to_dict()}, allow_nan=False)
    except SyntaxError as exc:
        return json.dumps({"error": f"Line {exc.lineno}: {exc.msg}"})
    except (ValueError, TypeError, ArithmeticError, IndexError, RecursionError) as exc:
        return json.dumps({"error": f"Line {diagram.line}: {exc}"})
