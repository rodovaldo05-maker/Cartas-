// Monta ArenaPersonagem.apk: o ArenaPersonagem.html dentro de um app Android (android/), assinado e pronto para instalar.
// Uso: npm run apk        (gera a página de novo antes; --sem-pagina usa a que já existe)
// Precisa de Java 11+ e das ferramentas do Android; no Ubuntu: apt install aapt apksigner zipalign dalvik-exchange
// A chave fica em android/chave/ (fora do git). Guarde essa pasta: só com a mesma chave um APK novo atualiza o app instalado.
import { execFileSync } from 'node:child_process';
import { randomBytes, createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), app = path.join(raiz, 'android'), obra = path.join(app, 'obra'), chave = path.join(app, 'chave'), saida = path.join(raiz, 'ArenaPersonagem.apk');
const MIN = '24', ALVO = '34'; // Android 7 em diante; feito para o 14
// O Android 14 inteiro num jar (projeto Robolectric, Maven Central): serve só para compilar, não vai no app
const JAR = 'android-all-14-robolectric-10818077.jar', JAR_URL = 'https://repo1.maven.org/maven2/org/robolectric/android-all/14-robolectric-10818077/' + JAR, JAR_SHA = '6be2218c6a53fe3c57bc22ebdc723edcb7270a8a6f187545708aa5c0ed813977';
const roda = (cmd, args, op = {}) => { try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28, ...op }); } catch (e) { throw new Error(e.code === 'ENOENT' ? `falta a ferramenta "${cmd}" (veja o começo de scripts/apk.mjs)` : `${cmd} falhou:\n${e.stdout || ''}${e.stderr || ''}`); } };
const lista = (dir, fim) => readdirSync(dir, { recursive: true }).map((f) => path.join(dir, f)).filter((f) => f.endsWith(fim));

if (!process.argv.includes('--sem-pagina')) roda(process.execPath, [path.join(raiz, 'scripts/personagem.mjs')], { cwd: raiz });
rmSync(obra, { recursive: true, force: true }); for (const d of ['assets', 'gen', 'classes']) mkdirSync(path.join(obra, d), { recursive: true });
copyFileSync(path.join(raiz, 'ArenaPersonagem.html'), path.join(obra, 'assets/index.html'));

const jar = process.env.ANDROID_JAR || path.join(raiz, 'node_modules/.cache', JAR);
if (!existsSync(jar)) { console.log('baixando o Android para compilar (131 MB)…'); mkdirSync(path.dirname(jar), { recursive: true }); const r = await fetch(JAR_URL); if (!r.ok) throw new Error(`${JAR_URL}: ${r.status}`); writeFileSync(jar, Buffer.from(await r.arrayBuffer())); }
if (!process.env.ANDROID_JAR && createHash('sha256').update(readFileSync(jar)).digest('hex') !== JAR_SHA) { rmSync(jar); throw new Error('o jar do Android veio diferente do esperado; rode de novo'); }

if (!existsSync(path.join(chave, 'arena.keystore'))) {
  mkdirSync(chave, { recursive: true }); const senha = randomBytes(18).toString('base64url'); writeFileSync(path.join(chave, 'senha.txt'), senha, { mode: 0o600 });
  roda('keytool', ['-genkeypair', '-keystore', path.join(chave, 'arena.keystore'), '-storetype', 'PKCS12', '-storepass:file', path.join(chave, 'senha.txt'), '-alias', 'arena', '-keyalg', 'RSA', '-keysize', '3072', '-validity', '18250', '-dname', 'CN=Arena do Personagem']);
  console.log('chave nova em android/chave/: guarde essa pasta');
}

// cada montagem vale mais que a anterior (minutos desde 1970), para o Android aceitar como atualização
const agora = new Date(), codigo = String(Math.floor(agora / 60000)), nome = agora.toISOString().slice(0, 10).replaceAll('-', '.'), cru = path.join(obra, 'cru.apk'), reto = path.join(obra, 'alinhado.apk');
roda('aapt', ['package', '-f', '-m', '-J', path.join(obra, 'gen'), '-M', path.join(app, 'AndroidManifest.xml'), '-S', path.join(app, 'res'), '-A', path.join(obra, 'assets'), '-I', jar, '-F', cru, '--min-sdk-version', MIN, '--target-sdk-version', ALVO, '--version-code', codigo, '--version-name', nome]);
roda('javac', ['--release', '8', '-Xlint:-options', '-encoding', 'UTF-8', '-classpath', jar, '-d', path.join(obra, 'classes'), ...lista(path.join(app, 'src'), '.java'), ...lista(path.join(obra, 'gen'), '.java')]);
roda('dalvik-exchange', ['--dex', '--min-sdk-version=' + MIN, '--output=' + path.join(obra, 'classes.dex'), path.join(obra, 'classes')]);
roda('aapt', ['add', cru, 'classes.dex'], { cwd: obra });
roda('zipalign', ['-f', '-p', '4', cru, reto]);
roda('apksigner', ['sign', '--ks', path.join(chave, 'arena.keystore'), '--ks-pass', 'file:' + path.join(chave, 'senha.txt'), '--ks-key-alias', 'arena', '--min-sdk-version', MIN, '--v4-signing-enabled', 'false', '--out', saida, reto]);
roda('apksigner', ['verify', '--min-sdk-version', MIN, saida]); rmSync(obra, { recursive: true });
console.log('ArenaPersonagem.apk', (statSync(saida).size / 1048576).toFixed(2), 'MB, versão', nome, `(${codigo})`);
