// Only these bundled scripts run in the interpreter. Pasted text is data.
let parser;
async function initialize() {
  const base = new URL('./', self.location.href).href;
  importScripts(base + 'pyodide.js');
  async function source(filename) {
    const response = await fetch(base + filename);
    if (!response.ok) throw Error('Cannot load ' + filename);
    return response.text();
  }
  const [py, api, grammar] = await Promise.all([
    loadPyodide({ indexURL: base, fullStdLib: false }),
    source('api.py'),
    source('parse.py'),
  ]);
  py.FS.writeFile('circuitflow.py', api);
  py.runPython(grammar);
  return py.globals.get('parse_json');
}
self.onmessage = async ({ data }) => {
  try {
    if (typeof data?.source !== 'string' || data.source.length > 256000)
      throw Error('Expected up to 256,000 characters of Python.');
    parser ??= initialize();
    const parse = await parser;
    self.postMessage(JSON.parse(parse(data.source)));
  } catch (error) {
    self.postMessage({ error: String(error.message || error) });
  }
};
