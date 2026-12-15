import http from 'node:http';
import { serveStatic } from '../server/static.js';
const port = Number(process.env.PORT || 5173);
http.createServer((req, res) => { if (!serveStatic(req, res)) { res.writeHead(404); res.end('404'); } }).listen(port, () => console.log('http://localhost:' + port));
