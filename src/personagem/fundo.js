// A luz atrás do lutador nas telas de menu: a arena escurece na cor dele e um clarão macio, sem moldura, separa o corpo do fundo.
import * as T from 'three';

const VERT = 'varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
/** `uEscuro` cobre a arena; `uClaro` é o clarão. Os dois passam da cor de quem saiu para a de quem entrou. */
const FRAG = `
varying vec2 v; uniform vec3 uClaro, uEscuro; uniform float uForca, uLuz;
void main(){
  float noite = uForca * smoothstep(-.2, 2.2, v.y), r = length((v - vec2(0., 2.1)) * vec2(1., .82)), luz = uLuz * exp(-r * r * .16) * smoothstep(-.1, 1.4, v.y);
  gl_FragColor = vec4(mix(uEscuro, uClaro, luz), max(noite, luz * .9));
  #include <colorspace_fragment>
}`;

/** Um fundo. `mostra(alvo, camera, cores, dt)` o põe atrás de `alvo`, de frente para a câmera; `cores` são as três da foto de perfil. */
export function criarFundo(cena, { atras = 1.6, forca = 0.66, luz = 0.5 } = {}) {
  const u = { uClaro: { value: new T.Color() }, uEscuro: { value: new T.Color() }, uForca: { value: forca }, uLuz: { value: luz } }, claro = new T.Color(), escuro = new T.Color();
  const g = new T.Mesh(new T.PlaneGeometry(90, 44), new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, transparent: true, depthWrite: false }));
  g.renderOrder = -3; g.visible = false; cena.add(g); let atual = '';
  return {
    grupo: g,
    some() { g.visible = false; atual = ''; },
    mostra(alvo, camera, cores, dt) {
      const chave = cores.join(), k = atual ? 1 - Math.exp(-dt * 7) : 1; if (chave !== atual) { claro.set(cores[0]); escuro.set(cores[1]).multiplyScalar(0.3); atual = chave; }
      u.uClaro.value.lerp(claro, k); u.uEscuro.value.lerp(escuro, k); g.visible = true;
      const x = alvo.x - camera.position.x, z = alvo.z - camera.position.z, d = Math.hypot(x, z) || 1; g.position.set(alvo.x + x / d * atras, 0, alvo.z + z / d * atras); g.rotation.y = Math.atan2(-x, -z);
    },
  };
}
