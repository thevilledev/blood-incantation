// Run in a scratch directory. Each pair must come from one process.
const { writeHeapSnapshot } = require('node:v8');
const mode = process.argv[2];
const sessions = new Map();

class SessionRecord {
  constructor(id) {
    this.id = id;
    this.payload = Array(512).fill(id);
  }
}

async function exercise() {
  const app = require('express')();
  app.get('/', (req, res) => {
    const id = Number(req.query.id);
    sessions.set(id, new SessionRecord(id));
    if (mode === 'fixed') sessions.delete(id);
    res.end();
  });
  const server = app.listen(0, '127.0.0.1');
  await require('node:events').once(server, 'listening');
  try {
    for (let id = 1; id <= 2200; id++) {
      const response = await fetch(`http://127.0.0.1:${server.address().port}/?id=${id}`);
      await response.text();
      if (id === 200 || id === 2200) {
        writeHeapSnapshot(`${mode}-${id}.heapsnapshot`);
      }
    }
  } finally {
    server.close();
  }
}

if (mode === 'leak' || mode === 'fixed') {
  exercise().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
} else if (mode === 'typescript') {
  const ts = require('typescript');
  const program = ts.createProgram([require.resolve('typescript/lib/typescript.d.ts')], {});
  program.getSemanticDiagnostics();
  writeHeapSnapshot('typescript.heapsnapshot');
  console.log(program.getSourceFiles().length);
} else if (mode === 'sessions') {
  for (let id = 0; id < 400000; id++) {
    sessions.set(id, Array.from({ length: 14 }, (_, index) => ({ id, index })));
  }
  writeHeapSnapshot('sessions.heapsnapshot');
  console.log(sessions.size);
} else {
  throw Error('Expected leak, fixed, typescript or sessions');
}
