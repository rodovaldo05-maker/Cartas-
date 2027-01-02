var Or = (a46, e) => (t = {}) => ({ acabamento: "fosco", provoca: "propria", vitoria: "propria", ...Object.fromEntries(Object.entries({ ...a46, ...st0 }).map(([o, r]) => [o, { op: null, cor: null, ...t[o] ? { op: t[o][0], cor: t[o][1] || null } : r && t[o] !== null ? { op: r } : {} }])), ...e, ...Object.fromEntries(Object.entries(t).filter(([, o]) => typeof o == "string")) }), st0 = { topo: null, dorso: null, flanco: null, emblema: null, pintura: null, aura: null }, Fr = ["#8a4660", "#ffb070", "#2a0f1c"], Xc = Or({ mascara: null, peito: null, ombros: null, bracos: null, cintura: null, pernas: null, pes: null }, { pele: "#dcb98a", rosto: "#735845", junta: "#80553a", energia: A0.energia }), a2 = Or({ cinturao: "aco", tanga: "tasseta", placas: "saiote", cravos: "cristais" }, { pele: "#474f3b", rosto: "#8fa63c", junta: "#54413c", energia: "#f6e01c" }), o2 = Or({ cinturao: "pedra", tanga: "dupla", placas: "duplas", cravos: "piramide" }, { pele: "#50555c", rosto: "#5f6266", junta: "#85533f", energia: "#ff9a45" }), r2 = Or({ escudo: "torre", frisos: "bronze", cinturao: "fivelas", placas: "tassetas", joelheiras: "facetadas" }, { pele: "#435265", rosto: "#715b48", junta: "#34312d", energia: "#6fe6ff" }), Yp = Or({ lanca: "imperial", capa: "imperial", penacho: "leque", ombreiras: "leao", cinturao: "leao", saiote: "tiras", placas: "tassetas", joelheiras: "leoes" }, { pele: "#2d3238", rosto: "#a08350", junta: "#453029", energia: "#ff9234", pano: "#561b25" }), W1 = Or({ canos: "escapamentos", engrenagens: "dentadas", alcas: "couro" }, { pele: "#7d6142", rosto: "#647c6c", junta: "#474541", energia: "#ff9d30" }), fA = Or({ chapeu: "fedora", ombreiras: "basalto", sobretudo: "alfaiate", gravata: "seda", charuto: "brasa" }, { pele: "#4e4b4d", rosto: "#9a5a2d", junta: "#262529", energia: "#ff9226", pano: "#232938", carne: "#c9c1b6" }), N1 = Or({ laminas: "gemeas", ombreiras: "pontas", placas: "duplas", aletas: "grevas" }, { pele: "#424148", rosto: "#5f2629", junta: "#2d2221", energia: "#ff4a4f" }), Kp = Or({ chifres: "oni", flor: "lotus", ombreiras: "petala", cinturao: "oni", placas: "tassetas", saiote: "panos", joelheiras: "lord", katana: "demoniaca" }, { pele: "#8d939c", rosto: "#7a2422", junta: "#3f2f2a", energia: "#ff4a1c", pano: "#5e1a1f" }), $c = Or({ mascara: "nucleo", coleira: "espinhos", algemas: "jade", cinto: "tanga", tornozeleiras: "bronze", orelhas: null, cauda: null }, { pele: "#48446a", rosto: "#998058", junta: "#8a8aa6", energia: "#b440ff", nucleo: "#3fe0e4" }), mA = Or({ nemes: "listrado", colar: "wesekh", ombreira: "escaravelho", bracal: "folha", faixas: "mumia", cinturao: "losango", saiote: "linho", tabardo: "ankh", grevas: "losango", lanca: "tahtib" }, { pele: "#b3aea4", rosto: "#a07a48", junta: "#64564a", energia: "#2fe0d0", pano: "#3a3452", carne: "#38373e" }), it0 = (a46 = {}) => Object.fromEntries(["Cabeca", "Rosto", "Pescoco", "Peito", "Costas", "Cauda", "Patas", "Pelo", "Mancha", "Brasa"].map((e) => {
  let t = a46[e] === void 0 ? [{ Pescoco: "sino", Peito: "estopa" }[e]] : /Mancha|Brasa/.test(e) ? [null, a46[e]] : a46[e] || [];
  return ["g" + e, { op: t[0] || null, cor: t[1] || null }];
})), ct0 = Or({ cartola: "chifres", colar: "estopa", cruz: "corda", ombreira: "espigoes", bracal: "tabuas", cinturao: "corda", saiote: "estopa", grevas: "espigoes", capa: "cinzas" }, { pele: "#40413d", rosto: "#7d3b12", junta: "#ac8e5f", energia: "#ff7a1e" }), ti = (a46 = {}) => ({ ...ct0(a46), ...it0(a46.gato) }), Qp = Or({ ombreira: "amonita", bracal: "fossil", colar: null, cinturao: null, tanga: null }, { pele: "#423c40", rosto: "#e0b886", junta: "#963a20", energia: "#ffb428" }), Zp = Or({ cartola: "boticario", colar: "penas", cruz: "marfim", ombreira: "espigoes", bracal: "faixas", cinturao: "frascos", saiote: "sobretudo" }, { pele: "#363339", rosto: "#ded0ba", junta: "#b01018", energia: "#ff2c1e" }), Jp = Or({ cachecol: "indigo", ombreira: "laminas", bracal: "bobina", faixa: "raio", costas: "gerador", grevas: "bobina" }, { pele: "#312f40", rosto: "#d67a3e", junta: "#3a2884", energia: "#3d90ff" }), eu = Or({ crina: "laminas", ombreira: "caveira", cinturao: "adaga", placas: "tassetas", tabardo: "chamas", capa: "rasgada", joelheiras: "cunha" }, { pele: "#505967", rosto: "#566070", junta: "#312f2f", energia: "#4aa0ff", pano: "#28467e", carne: "#e6b496" }), tu = Or({ ombreira: "traje", manto: "traje", cinto: "traje", cordao: "traje", saiote: "traje", bracal: "traje", joelheira: "traje", topo: null, costas: null }, { pele: "#3a363e", rosto: "#d6cbc6", junta: "#76349e", energia: "#b44cff" }), au = Or({ capuz: "manto", ombreiras: "aro", cinturao: "vertice", placas: "tassetas", tabardo: "estandarte", saiote: "rasgado", joelheiras: "bloco", espada: "sombra", escudo: "sombra", machado: "sombra" }, { pele: "#343d4b", rosto: "#8494a8", junta: "#282c37", energia: "#a850ff", pano: "#1e2631", carne: "#c6d8ec" }), ou = Or({ crista: "fogo", ombreiras: "cranio", cinturao: "bola", tanga: "rasgada", placas: "saiote", correntes: "ferro" }, { pele: "#56504f", rosto: "#8f8a88", junta: "#704a36", energia: "#ff7a1e" }), ru = Or({ eclipse: "sol", coroa: "chamas", halo: "ouro", ombreira: "dragao", argola: "runas", bracal: "correntes", cinto: "solar", faixa: "carmesim", tassetas: "basalto", joelheira: "losango" }, { pele: "#3a3035", rosto: "#d9a441", junta: "#8e1c22", energia: "#ff7a1e" }), gA = Or({ cabelo: "juba", brincos: "cones", broche: "estrela", colar: "corrente", casaco: "bordado", corrente: "pendulo", aneis: "runas", topo: null, ombreira: null, punhos: null, cinto: null, costas: null, joelheira: null }, { pele: "#232023", rosto: "#cfc8c4", junta: "#4a342e", energia: "#ff2a1e", carne: "#e2dfe1" }), r4 = ["#6fe6ff", "#ff9a45", "#ffd76a", "#ff5a4f", "#a8ff7a", "#b48aff", "#ff8ad0", "#ffffff"], ea = { original: { traje: "Carvalho", nome: "Cerne", apelido: "Cora\xE7\xE3o de Carvalho", tipo: "Madeira \xB7 Equil\xEDbrio", passiva: ["An\xE9is de Carvalho", "cada golpe que entra e cada golpe defendido engrossa a casca: at\xE9 tr\xEAs An\xE9is, que fazem brotar galhos no corpo dele e tiram at\xE9 15% do dano que ele leva. Com os tr\xEAs, o pr\xF3ximo golpe pesado ou a habilidade solta a Florada: ra\xEDzes estouram no rival (240 de dano a mais e passo lento) e a seiva devolve 400 de vida ao Cerne. Oito segundos sem trocar golpes e os An\xE9is se fecham."], ativa: ["Ra\xEDzes Vivas", "espalma o ch\xE3o e as ra\xEDzes correm at\xE9 9 metros atr\xE1s do rival. Se o pegam, enrolam-se nas pernas dele e o prendem; ent\xE3o o Cerne se levanta com o punho erguido, e um punho gigante de carvalho rompe o piso e joga o rival para o alto. S\xE3o 1.040 de dano. Pular ou esquivar na hora escapa."], efeitos: ["raizes"], carga: ["#a6e04a", "#8a6a4c", "#e9ffc0"], vida: 9600, mitiga: 0.12, velocidade: 1, armadura: false, raio: 0.64, alcance: 0, aneis: { max: 6, dura: 8, casca: 0.025, florada: 240, cura: 400 }, raizes: { alcance: 9, prende: 0.62, primeiro: 0.27, lanca: 10.5, erra: 1.35 }, terror: { nome: "A Mata Acorda", cena: "floresta", lume: "#a6e04a", cam: { r: 10.2, y: 0.8, mira: 2.6 }, crava: 0.42, cresce: 0.5, abre: 1.56, solta: 3.7, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "fogo", guarda: { com: "raizes", reduz: 0.93, sobe: 6, aparo: 6, folga: 10 }, esquiva: { quadros: 20, dist: 3.5, livre: 16, solta: true }, agarra: "varre", acoes: () => mo(fP, Ea.original), conjuntos: { Carvalho: Xc(), B\u00E9tula: Xc({ pele: "#e2d3b8", rosto: "#d9d3c6", junta: "#8a6a4c" }), Nogueira: Xc({ pele: "#8f6242", rosto: "#33261f", junta: "#4a2f22" }), \u00C9bano: Xc({ pele: "#4b3b36", rosto: "#241d1c", junta: "#8a5a38", energia: "#ffcf5a" }), Primavera: Xc({ pele: "#e2cba0", rosto: "#7d6350", energia: "#ff9ac4", topo: ["copa", "#e58ab0"], peito: ["cipos"], cintura: ["folhas"], pernas: ["musgo"], aura: ["folhas", "#ffb3d0"], provoca: "reverencia" }), Outono: Xc({ pele: "#c08a56", rosto: "#54382c", junta: "#8a4f2e", energia: "#ffb84a", topo: ["galhada"], ombros: ["orelhas"], cintura: ["folhas", "#c9702c"], pes: ["raizes"], dorso: ["asas", "#d08a35"], aura: ["folhas", "#e07a3a"] }), Totem: Xc({ mascara: ["totem"], peito: ["contas"], ombros: ["cascas"], cintura: ["ripas"], bracos: ["cordas"], pes: ["cepos"], provoca: "peito" }), Andarilho: Xc({ pele: "#d8b98c", rosto: "#5b4a3e", topo: ["chapeu"], mascara: ["olhos"], bracos: ["cordas"], cintura: ["corda"], pernas: ["bambu"], pes: ["sandalias"], dorso: ["lenha"], provoca: "reverencia" }), Tanoeiro: Xc({ pele: "#b5794a", rosto: "#4a3428", junta: "#5a3a28", energia: "#ffc45a", peito: ["tabuas"], bracos: ["aduelas"], cintura: ["ripas"], dorso: ["rodela"], ombros: ["toras"] }), Raposa: Xc({ pele: "#e2d3b8", rosto: "#8a5a40", junta: "#a34a35", energia: "#4fe3ff", mascara: ["raposa"], peito: ["contas"], bracos: ["cordas", "#b23a35"], cintura: ["corda"], pes: ["sandalias"], aura: ["folhas", "#ffb070"], provoca: "chamar" }), Anci\u00E3o: Xc({ pele: "#a8a08c", rosto: "#4d5a3c", junta: "#5d6b4a", energia: "#a8ff7a", topo: ["coroa"], mascara: ["barba"], ombros: ["galhos"], pernas: ["musgo"], pes: ["raizes"], dorso: ["arvore"], provoca: "pescoco" }) }, rival: { ...Xc({ pele: "#8c4a2f", rosto: "#33201b", junta: "#c0703c", energia: "#ffa13d", topo: ["coroa"], ombros: ["cascas"], provoca: "chamar" }), contra: Fr }, abas: { pele: "Madeira", rosto: "Casca", junta: "Juntas", energia: "Seiva", mascara: "M\xE1scara", peito: "Peito", ombros: "Ombros", bracos: "Bra\xE7os", cintura: "Cintura", pernas: "Pernas", pes: "P\xE9s" }, paletas: { pele: ["#dcb98a", "#e2d3b8", "#b98452", "#8f6242", "#9c4f34", "#4b3b36", "#a8a08c", "#c98a5a"], rosto: ["#735845", "#d9d3c6", "#33261f", "#6b5a44", "#4d5a3c", "#7a3f2c", "#8a8478"], junta: ["#80553a", "#4a2f22", "#8a6a4c", "#33241f", "#a8623a", "#5d6b4a"], energia: ["#46e4ff", "#5cffd0", "#a8ff7a", "#ffc53d", "#ff8a3a", "#d58aff", "#ffffff"], "": ["#dcb98a", "#735845", "#80553a", "#e2d3b8", "#6f9a45", "#a33f35", "#c9a04e", "#3f6f7a"] } }, bruto: { traje: "Rocha", nome: "Bruto", apelido: "Punho da Montanha", tipo: "Impacto \xB7 Rocha", passiva: ["Massa Inercial", "golpes leves n\xE3o o interrompem enquanto ele ataca, e ferem s\xF3 60%. Anda 15% mais devagar."], ativa: ["Impacto Terrestre", "um soco em martelo ergue um cone de espinhos de pedra, que lan\xE7a e derruba. De novo: arranca uma laje e a explode para a frente. Mais uma vez: os dois punhos descem e a pedra se levanta em toda a volta."], efeitos: ["impacto", "laje", "desaba"], abre: [0, 1], carga: [A0.argila, A0.golpe, A0.rocha], vida: 12400, mitiga: 0.18, cancela: { SS: "agarrar" }, velocidade: 0.85, armadura: true, raio: 0.78, alcance: 0.14, cone: { alcance: 6.4, abertura: 0.62, empurra: 6, lanca: 9 }, desaba: { alcance: 3.6 }, terror: { nome: "Arranca-Montanha", cena: "rochedo", cam: { r: 9.6, y: 0.7, mira: 2.4 }, crava: 0.4, cresce: 0.5, abre: 1.5, solta: 3.7, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "pedra", guarda: { com: "pedra", reduz: 0.94, sobe: 8, aparo: 6, folga: 12, cor: A0.argila }, esquiva: { quadros: 22, dist: 2.7, livre: 6, encara: true, efeito: "arrasta" }, agarra: "giro", acoes: () => mo(gP, Ea.bruto), conjuntos: { Rocha: o2(), Basalto: o2({ pele: "#45464f", junta: "#c2542c" }), Arenito: o2({ pele: "#93826c", junta: "#a04a2c" }), M\u00E1rmore: o2({ pele: "#b9b6b0", junta: "#8a5a46" }), "Rei da Montanha": o2({ pele: "#565b66", junta: "#5a4a6a", energia: "#8ad0ff", topo: ["coroa"], dorso: ["geodo"], flanco: ["cristais"], cinturao: ["campeao"], placas: ["cristais"], cravos: ["cristais"] }), Vulc\u00E3o: o2({ pele: "#3f3d42", rosto: "#4a4648", junta: "#c2542c", energia: "#ff8a3a", topo: ["cratera"], dorso: ["vulcao"], cinturao: ["magma"], tanga: ["lajes"], placas: ["degraus"], cravos: ["magma"], pintura: ["veios"], aura: ["brasas"] }), Jardim: o2({ pele: "#7b8074", junta: "#5d4a38", energia: "#a8ff7a", topo: ["broto"], dorso: ["jardim"], flanco: ["pilhas"], tanga: ["hera"], aura: ["folhas", "#8fc25a"], provoca: "pescoco" }), Ancestral: o2({ pele: "#8a7f6e", rosto: "#a3967f", junta: "#6b4a34", energia: "#7ff0e0", topo: ["dolmen"], dorso: ["obeliscos"], flanco: ["espigoes"], tanga: ["lajes"], placas: ["degraus"], provoca: "reverencia" }), Acorrentado: o2({ pele: "#5d5552", rosto: "#7a6d66", junta: "#7d3b34", energia: "#ff6a4a", topo: ["carneiro"], dorso: ["fossil"], flanco: ["grilhoes"], cinturao: ["corrente"], tanga: ["cortina"], cravos: ["ferro"], provoca: "peito" }) }, rival: { ...o2({ pele: "#5b4742", junta: "#cf6a30", topo: ["carneiro"], flanco: ["espigoes"], provoca: "peito" }), contra: Fr }, abas: { pele: "Pedra", junta: "Argila", energia: "Brilho", cinturao: "Cintur\xE3o", tanga: "Tanga", placas: "Quadril", cravos: "Punhos" }, paletas: { pele: ["#5c5a5b", "#45464f", "#93826c", "#b9b6b0", "#5f6b72", "#7a5c50", "#5d6656", "#2f3038"], junta: ["#9a5f46", "#c2542c", "#a04a2c", "#8a5a46", "#c98a3f", "#7d3b34", "#5f7f98"], tanga: ["#5a504a", "#3d3a40", "#7a3f2e", "#8c6a3f", "#4a5a4c", "#2f4a5f"], "": ["#5c5a5b", "#45464f", "#8f8780", "#b98a4a", "#8a5a46", "#2f3038", "#b9b6b0"] } }, behemoth: { skinDe: "bruto", traje: "F\xF3ssil", nome: "Behemoth", apelido: "Ancestral", tipo: "Impacto \xB7 Press\xE3o", passiva: ["Instinto Primordial", "correr, investir e esquivar em quatro apoios juntam \xCDmpeto, at\xE9 6 cargas. Cada carga soma 4,5% de dano, e os golpes pesados estilha\xE7am o ch\xE3o. Parado, o \xCDmpeto se perde aos poucos."], ativa: ["Investida Jur\xE1ssica", "desaba nos quatro membros e dispara em linha reta com o chifre abaixado. Rompe a guarda, arremessa quem encontrar, e nada o interrompe no caminho. Cada carga de \xCDmpeto aumenta o dano. Espera de 14 s."], efeitos: ["jurassica"], carga: ["#ffb428", "#ffe08a", "#6b3a24"], brilho: ["#ffb428", "#ffe08a", "#fff3cf"], vida: 12200, mitiga: 0.17, esperaH: 14, escala: [1, 0.85, 0.71, 0.59, 0.47, 0.34], cancela: { SS: "agarrar" }, velocidade: 0.9, armadura: true, raio: 0.78, alcance: 0.14, quatro: { veloc: 1.38, longe: 3.4, embala: 0.42 }, impeto: { max: 6, dano: 0.045, metros: 2.3, dura: 2.6, perde: 1.1, apara: 2, esquiva: 1 }, jurassica: { veloc: 13.5, dura: 0.92, contato: 1.5, largura: 1.15, cheio: 1.5, empurra: 17 }, terror: { nome: "A Era Acorda", cena: "era", lume: "#ffb42a", brilho: "#ffe08a", cam: { r: 11.4, y: 0.7, mira: 3 }, crava: 0.42, cresce: 0.4, abre: 1.5, solta: 3, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "fossil", guarda: { com: "carapaca", reduz: 0.78, sobe: 7, aparo: 6, folga: 12, cor: "#ffc45a" }, esquiva: { quadros: 23, dist: 3.4, livre: 10, encara: true, efeito: "galope" }, agarra: "extincao", braco: 0.8, acoes: () => mo(XP, Ea.behemoth), conjuntos: { F\u00F3ssil: Qp(), \u00C2mbar: Qp({ ombreira: ["cristais", null], dorso: ["geodo", null], pele: "#4a3a2a", rosto: "#f0c878", junta: "#a8541c", energia: "#ffd23a" }), Glacial: Qp({ dorso: ["geodo", "#9fe4ff"], bracal: ["grilhao", "#6a7a8a"], pele: "#3c4a5a", rosto: "#d8e6ee", junta: "#4a6a8a", energia: "#7ad8ff", acabamento: "perolado" }), Turfa: Qp({ dorso: ["jardim", null], ombreira: ["menir", null], pele: "#2f3a2e", rosto: "#c0b088", junta: "#5a6a2a", energia: "#c8ff4a" }), Obsidiana: Qp({ ombreira: ["cristais", "#c86aff"], colar: ["presas", "#b8b0c4"], pele: "#1f1c24", rosto: "#8a8494", junta: "#5a2a6a", energia: "#c86aff", acabamento: "polido" }), "Cinza Vulc\xE2nica": Qp({ bracal: ["grilhao", null], topo: ["argola", "#8a5a3a"], tanga: ["pele", "#4a3028"], pele: "#55504e", rosto: "#e6d8c4", junta: "#a02a1a", energia: "#ff5a1e", pintura: ["desgaste", "#2a2424"], aura: ["brasas"] }), Calc\u00E1rio: Qp({ colar: ["presas", null], cinturao: ["cacada", null], tanga: ["pele", null], topo: ["penas", null], pele: "#a89c88", rosto: "#f0e6d0", junta: "#8a5a3a", energia: "#ffb428" }) }, rival: { ...Qp({ pele: "#3a2c2c", rosto: "#c89a7a", junta: "#7a1c1c", energia: "#ff4a2a" }), contra: Fr }, abas: { pele: "Basalto", rosto: "Osso", junta: "M\xFAsculo", energia: "\xC2mbar", ombreira: "Ombros", bracal: "Bra\xE7os", colar: "Colar", cinturao: "Cinto", tanga: "Tanga" }, paletas: { pele: ["#423c40", "#1f1c24", "#4a3a2a", "#3c4a5a", "#2f3a2e", "#55504e", "#a89c88", "#3a2c2c"], rosto: ["#e0b886", "#f0e6d0", "#f0c878", "#d8e6ee", "#c0b088", "#8a8494", "#c89a7a", "#7a5a42"], junta: ["#963a20", "#a8541c", "#7a1c1c", "#4a6a8a", "#5a6a2a", "#5a2a6a", "#8a5a3a", "#3a2c2c"], energia: ["#ffb428", "#ffd23a", "#ff5a1e", "#7ad8ff", "#c8ff4a", "#c86aff", "#ff4a6a", "#ffffff"], "": ["#e0b886", "#423c40", "#963a20", "#f0e6d0", "#7a5a42", "#3c4a5a", "#5a6a2a", "#1f1c24"] } }, septico: { traje: "P\xE2ntano", nome: "S\xE9ptico", apelido: "Garra do P\xE2ntano", tipo: "Bio \xB7 \xC1cido", passiva: ["Toque Corrosivo", "golpes marcam o alvo com \xE1cido por 3 segundos: ele perde 1,8% da vida por segundo, e a defesa cai 10%. Na terceira marca, o \xE1cido estoura."], ativa: ["Disparo de Lodo", "a garra varre a frente e deixa uma po\xE7a que fere e atrasa. De novo: tr\xEAs agulhas dorsais. Se acertarem, mais uma vez: uma coluna de veneno sob o alvo."], efeitos: ["lodo", "agulhas", "coluna"], abre: [0], carga: [A0.acido, A0.bile, A0.lodo], vida: 8900, mitiga: 0.1, cancela: { SS: "habilidade" }, velocidade: 1, armadura: false, raio: 0.7, alcance: 0.04, garra: 0.4, acido: { max: 3, dura: 3, ritmo: 0.5, dano: 0.018, defesa: 0.1, ruptura: 90 }, varredura: { alcance: 3, abertura: 1.25 }, poca: { dist: 2.2, raio: 1.6, dura: 4, dano: 30, ritmo: 0.5, lento: 0.75 }, terror: { nome: "Garra do P\xE2ntano", cena: "pantano", lume: "#c4d650", cam: { r: 9.6, y: 0.8, mira: 2.4 }, crava: 0.42, cresce: 0.4, abre: 1.5, solta: 3.72, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "acido", guarda: { com: "membrana", reduz: 0.93, sobe: 7, aparo: 5, folga: 10, reflete: 0.05, cor: A0.bile }, esquiva: { quadros: 19, dist: 3.5, livre: 16, efeito: "desliza" }, agarra: "injeta", acoes: () => mo(vP, Ea.septico), conjuntos: { T\u00F3xico: a2(), P\u00E2ntano: a2({ pele: "#2f3f39", rosto: "#617f33", junta: "#4a3a48", energia: "#b8ff4a" }), Enxofre: a2({ pele: "#5b5138", rosto: "#ab8f1f", junta: "#6a3f34", energia: "#ffcf3a" }), Peste: a2({ pele: "#45414e", rosto: "#8f8a3c", junta: "#6b2f4a", energia: "#ffe45c" }), Escaravelho: a2({ pele: "#23343f", rosto: "#3f7f8a", junta: "#3a3048", energia: "#7ff0ff", topo: ["besouro"], dorso: ["elitros"], flanco: ["carapaca"], placas: ["escamas"], acabamento: "perolado" }), Fungo: a2({ pele: "#4d5230", rosto: "#8a7a34", junta: "#6a4a5a", energia: "#c8ff5a", topo: ["fungo"], dorso: ["cogumelos"], cravos: ["fungos"], cinturao: ["tendoes"], tanga: ["tentaculos"], placas: null, aura: ["vapor", "#b8d060"], provoca: "gargalhada" }), Vespa: a2({ pele: "#2f2c2a", rosto: "#d0a020", junta: "#4a3428", energia: "#ffd23a", topo: ["antenas"], dorso: ["asas"], flanco: ["esporoes"], cinturao: ["centopeia"], placas: ["patas"], pintura: ["tigre", "#1f1c1a"] }), Escorpi\u00E3o: a2({ pele: "#5e4630", rosto: "#b0763a", junta: "#5a2f2a", energia: "#ffb03a", dorso: ["cauda"], flanco: ["carapaca"], cinturao: ["mandibula"], tanga: ["membrana", "#a5713e"], cravos: ["ossos"], provoca: "chamar" }), Vi\u00FAva: a2({ pele: "#33303c", rosto: "#5a4a6a", junta: "#7a2f45", energia: "#ff5a7a", topo: ["olhos"], dorso: ["patas"], flanco: ["bolsas", "#a34a66"], cinturao: ["mandibula"], tanga: ["membrana", "#6a4a6a"], cravos: ["pustulas"], provoca: "pescoco" }) }, rival: { ...a2({ pele: "#5a4636", rosto: "#a8782a", junta: "#6e2f35", energia: "#ffb03a", dorso: ["cauda"], flanco: ["esporoes"], provoca: "gargalhada" }), contra: Fr }, abas: { pele: "Couro", rosto: "\xC1cido", junta: "Carne", energia: "Olhos", cinturao: "Cinto", tanga: "Tanga", placas: "Quadril", cravos: "Bra\xE7os" }, paletas: { pele: ["#3c473b", "#2f3f39", "#5b5138", "#45414e", "#3f4a52", "#5a4636", "#2c312b", "#6d7360"], rosto: ["#787e38", "#617f33", "#ab8f1f", "#8f8a3c", "#4f9a6a", "#a8782a", "#b0b48a"], junta: ["#56433f", "#4a3a48", "#6a3f34", "#6b2f4a", "#6e2f35", "#3d3a40"], energia: ["#f6e01c", "#b8ff4a", "#ffcf3a", "#7ff0ff", "#ff8a3a", "#ffffff"], cravos: ["#787e38", "#617f33", "#ab8f1f", "#4f9a6a", "#a8782a", "#7d6aa0"], "": ["#2b2c2e", "#4a4f57", "#5c4630", "#6b5a3a", "#3b3044", "#8b8f96"] } }, peste: { skinDe: "septico", traje: "M\xE9dico", nome: "Doutor", apelido: "Da Peste", tipo: "Controle \xB7 Alquimia", passiva: ["Triagem Carmim", "a garra, o agarr\xE3o e os frascos aplicam Infec\xE7\xE3o, at\xE9 4 cargas por 9 s. Cada carga baixa a defesa do rival e queima a vida dele aos poucos. Na Destila\xE7\xE3o Rubra, cada carga vira uma seringa a mais, e com as 4 o final \xE9 muito mais forte."], ativa: ["Destila\xE7\xE3o Rubra", "esmaga um frasco na garra e solta um bando de corvos da praga. Quem eles pegam \xE9 erguido e deitado no ar, como numa mesa de opera\xE7\xE3o: seringas gigantes descem uma a uma, puxam a vida dele e estouram juntas quando o Doutor fecha o punho. S\xE3o 2 seringas, mais 1 por carga de Infec\xE7\xE3o, e cada uma devolve um pouco de vida a ele. D\xE1 para esquivar do bando ou defend\xEA-lo. Espera de 14 s."], efeitos: ["destila"], carga: ["#ff2438", "#ff8a7a", "#5a0c14"], brilho: ["#ff2438", "#ff6a5a", "#ffe0d2"], vida: 10600, mitiga: 0.13, esperaH: 14, escala: [1, 0.85, 0.72, 0.6, 0.49, 0.32], cancela: { SS: "habilidade" }, velocidade: 1.01, armadura: false, raio: 0.64, alcance: 0.1, garra: 0.22, infecta: { max: 4, dura: 9, ritmo: 0.5, dano: 24e-4, defesa: 0.035 }, destila: { alcance: 8.5, parte: 0.15, final: 0.4, seringas: 2, porCarga: 95, detona: 520, cura: 45, voo: 5, porMetro: 1.9, ergue: 1.1, monta: 24, ritmo: 7, fecha: 15 }, terror: { nome: "A Consulta", cena: "laboratorio", lume: "#ff3a3a", brilho: "#ffd2c2", cam: { r: 10.4, y: 0.7, mira: 2.8 }, crava: 0.6, cresce: 0.5, abre: 1.3, solta: 3.4, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "peste", guarda: { com: "quarentena", reduz: 0.73, sobe: 6, aparo: 6, folga: 12, cor: "#ff5a5a", recua: 5 }, esquiva: { quadros: 22, dist: 3.5, livre: 12, encara: true, efeito: "bico" }, agarra: "inocula", braco: 0.9, acoes: () => mo(KP, Ea.peste), conjuntos: { M\u00E9dico: Zp(), Botic\u00E1rio: Zp({ dorso: ["alambique", null], cartola: ["larga", "#4a3a2c"], cinturao: ["grimorio", "#5a4028"], pele: "#4a3a2c", rosto: "#e6d2a0", junta: "#3f6a4a", energia: "#7dff6a" }), Marselha: Zp({ cartola: ["tricornio", "#2c3444"], cruz: ["relogio", null], pele: "#2c3444", rosto: "#e8e2d4", junta: "#2f5a8a", energia: "#5ac8ff" }), "Peste Branca": Zp({ cartola: ["larga", "#a89f92"], cruz: ["relicario", null], ombreira: ["couro", "#8a7f74"], pele: "#c4beb4", rosto: "#8a7f74", junta: "#8f1620", energia: "#ff3a3a" }), Belladona: Zp({ cartola: ["coco", "#3a2a44"], cruz: ["relicario", null], cinturao: ["grimorio", "#4a2f52"], pele: "#33283c", rosto: "#d8c4d8", junta: "#7a2a8a", energia: "#d06aff", acabamento: "perolado" }), Luto: Zp({ cartola: ["ossos", null], ombreira: ["corvo", null], dorso: ["caixao", "#2a2226"], pele: "#1a191d", rosto: "#6d666c", junta: "#3a3036", energia: "#ff2c1e" }), Cobre: Zp({ cartola: ["coco", "#4a3a30"], cruz: ["relogio", "#c8794a"], dorso: ["alambique", "#c8794a"], pele: "#3a302c", rosto: "#c8794a", junta: "#6a2a1c", energia: "#ffae3a", pintura: ["desgaste", "#2f5a4a"] }) }, rival: { ...Zp({ pele: "#2f2226", rosto: "#c8a890", junta: "#7a5a1c", energia: "#ffb02e" }), contra: Fr }, abas: { pele: "Couro", rosto: "Marfim", junta: "Carmim", energia: "Lentes", cartola: "Cartola", colar: "Gola", cruz: "Peito", ombreira: "Ombro", bracal: "Bra\xE7os", cinturao: "Cinto", saiote: "Sobretudo" }, paletas: { pele: ["#363339", "#1a191d", "#4a3a2c", "#2c3444", "#33283c", "#c4beb4", "#3a302c", "#2f3a34"], rosto: ["#ded0ba", "#e8e2d4", "#e6d2a0", "#c8794a", "#8a7f74", "#6d666c", "#d8c4d8", "#c8a890"], junta: ["#b01018", "#8f1620", "#2f5a8a", "#3f6a4a", "#7a2a8a", "#7a5a1c", "#3a3036", "#6a2a1c"], energia: ["#ff2c1e", "#ffae3a", "#7dff6a", "#5ac8ff", "#d06aff", "#ff5aa0", "#fff0b0", "#ffffff"], "": ["#363339", "#ded0ba", "#b01018", "#1a191d", "#c8794a", "#2f5a8a", "#3f6a4a", "#7a2a8a"] } }, vanguarda: { traje: "Escudo", nome: "Vanguarda", apelido: "Muralha de A\xE7o", tipo: "Defesa \xB7 Metal", passiva: ["Baluarte", "o escudo barra 95% do dano, e cada golpe absorvido vira energia. A cada 3 bloqueios ele carrega, e o pr\xF3ximo golpe de escudo rompe a guarda."], ativa: ["Investida de Escudo", "corre em linha reta com o escudo \xE0 frente, atropela e atordoa o primeiro inimigo que atingir. Na batida, de novo: um pulso hexagonal que atordoa outra vez. Para fechar: uma muralha de luz que varre a frente e joga o rival contra a borda."], efeitos: ["investida", "pulso", "veredito"], abre: [1], carga: [A0.energia, A0.gelo], vida: 11800, mitiga: 0.22, cancela: { SS: "defesa" }, velocidade: 1, armadura: false, raio: 0.74, alcance: 0.06, veredito: { alcance: 4.2 }, baluarte: { energia: 0.03 }, investida: { veloc: 21, dura: 0.3, contato: 1.55, largura: 0.35, empurra: 9, atropela: 0.1, atordoa: 1.5 }, pulso: { alcance: 3.4, atordoa: 30 }, terror: { nome: "Falange de A\xE7o", cena: "falange", cam: { r: 9.8, y: 1.1, mira: 2.05 }, crava: 0.32, cresce: 0.3, abre: 1.5, solta: 3.72, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "aco", guarda: { com: "escudo", reduz: 0.95, sobe: 5, aparo: 8, folga: 12, cor: A0.aco }, esquiva: { quadros: 20, dist: 2.6, livre: 12, encara: true }, agarra: "prensa", fixos: ["escudo"], acoes: () => mo(RP, Ea.vanguarda), conjuntos: { Sentinela: r2(), Legi\u00E3o: r2({ pele: "#363e4c", rosto: "#a37f45", junta: "#33312f" }), Ferrugem: r2({ pele: "#6b7077", rosto: "#8a583e", junta: "#3a3735" }), P\u00E1tina: r2({ pele: "#35565b", rosto: "#8f8455", junta: "#3f403c" }), Centuri\u00E3o: r2({ pele: "#6d4a42", rosto: "#b98d4a", junta: "#2f2a2a", energia: "#ffcf5a", topo: ["penacho"], dorso: ["estandarte"], emblema: ["sol"], escudo: ["torre", "#7a3530"], placas: ["tiras"], cinturao: null, joelheiras: ["broqueis"], provoca: "peito" }), Valqu\u00EDria: r2({ pele: "#8595a6", rosto: "#c9b27a", junta: "#3a4250", energia: "#9fe8ff", topo: ["alado"], dorso: ["lancas"], flanco: ["asas"], emblema: ["runa"], escudo: ["redondo"], placas: ["faldas"], acabamento: "polido", aura: ["runas"] }), Le\u00E3o: r2({ pele: "#59483c", rosto: "#d0a04a", junta: "#332a26", energia: "#ffd76a", topo: ["crina", "#b5763a"], dorso: ["espadao"], frisos: ["leao"], emblema: ["leao"], cinturao: ["campeao"], joelheiras: ["broqueis"], provoca: "gargalhada" }), Fortaleza: r2({ pele: "#6b7077", rosto: "#8c8f96", junta: "#2b2f36", energia: "#ff9a45", topo: ["ameias"], dorso: ["gerador"], frisos: ["laminas"], flanco: ["gola"], cinturao: ["bolsas"], placas: ["faldas"], joelheiras: ["espigao"] }), N\u00F3rdico: r2({ pele: "#4a5a66", rosto: "#8a7a5c", junta: "#3a332c", energia: "#8ad8ff", topo: ["chifres"], dorso: ["martelo"], flanco: ["cravos"], escudo: ["pipa", "#5b3a38"], emblema: ["garras"], cinturao: ["bolsas"], joelheiras: ["espigao"], provoca: "chamar" }) }, rival: { ...r2({ pele: "#713d36", rosto: "#a87a42", junta: "#3d322e", energia: "#ffa13d", topo: ["chifres"], flanco: ["cravos"], emblema: ["garras"], provoca: "peito" }), contra: Fr }, abas: { pele: "A\xE7o", rosto: "Bronze", junta: "Ferro", energia: "Energia", escudo: "Escudo", frisos: "Ombreiras", joelheiras: "Joelhos", cinturao: "Cintur\xE3o", placas: "Saiote" }, paletas: { pele: ["#3a557b", "#363e4c", "#6b7077", "#35565b", "#8595a6", "#4b4f6b", "#6d4a42", "#2c3036"], junta: ["#46433f", "#33312f", "#3a3735", "#5a5148", "#2b2f36", "#5c4438"], ...Object.fromEntries(["rosto", "frisos", "joelheiras", "cinturao"].map((a46) => [a46, ["#756a5e", "#a37f45", "#8a583e", "#8f8455", "#7b7f86", "#5e4a3a", "#a9a294"]])), "": ["#3a557b", "#363e4c", "#6b7077", "#35565b", "#8595a6", "#6d4a42", "#d3d5d2"] } }, imperial: { skinDe: "vanguarda", traje: "Lan\xE7a", nome: "Vanguarda Imperial", apelido: "Deus da Guerra", tipo: "Alcance \xB7 Lan\xE7a", passiva: ["Imposi\xE7\xE3o Imperial", "acertar com a ponta da lan\xE7a, a 2,6 m ou mais, crava uma Fenda R\xFAnica e devolve 15 de energia. Com tr\xEAs fendas, a pr\xF3xima estocada explode as runas: 4% da vida do alvo e um empurr\xE3o."], ativa: ["Lan\xE7a Ca\xE7adora de Dem\xF4nios", "tr\xEAs empalamentos em avan\xE7o, um salto e a lan\xE7a cravada no ch\xE3o, com uma onda carmesim e dourada em volta. Golpes leves n\xE3o o interrompem. Custa 60 de energia."], efeitos: ["cacada"], carga: [A0.golpe, A0.forte, A0.carmesim], brilho: [A0.golpe, A0.forte, A0.claro], vida: 12200, mitiga: 0.1, custoH: 60, escala: [1, 0.85, 0.72, 0.6, 0.5, 0.35], velocidade: 0.92, armadura: false, raio: 0.74, alcance: 0.06, haste: 1.3, fenda: { perto: 2.6, longe: 3.7, max: 3, dura: 9, energia: 15, dano: 0.04 }, cacada: { alcance: 3.4, passo: 1.1, salto: 2.3, raio: 3.3 }, terror: { nome: "Mil Lan\xE7as do Imp\xE9rio", cena: "lancas", cam: { r: 10.8, y: 0.6, mira: 3.1 }, crava: 0.4, cresce: 0.5, abre: 1.52, solta: 3.78, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "aco", guarda: { com: "haste", reduz: 0.93, sobe: 6, aparo: 6, folga: 12, cor: A0.forte, contra: true }, esquiva: { quadros: 21, dist: 2.7, livre: 10, encara: true }, agarra: "empala", braco: 0.75, fixos: ["lanca"], acoes: () => mo(S9, Ea.imperial), conjuntos: { Imperador: Yp(), Pretoriano: Yp({ pele: "#23262d", rosto: "#8f9299", junta: "#2f2b2c", energia: "#6fe6ff", pano: "#5a2a7a" }), Marfim: Yp({ pele: "#b9b2a4", rosto: "#b08a3e", junta: "#5a4334", energia: "#ffc24a", pano: "#a32a2e" }), Bronze: Yp({ pele: "#4b3a30", rosto: "#a8703c", junta: "#3a2a22", energia: "#ff8a3a", pano: "#2f4a3a" }), Netuno: Yp({ pele: "#2f4654", rosto: "#7fa39a", junta: "#33302e", energia: "#5cf0d8", pano: "#1f3f7a" }), Triunfo: Yp({ pele: "#7a2a2c", rosto: "#c9a04c", junta: "#3a2422", energia: "#ffd76a", pano: "#e0d8c8", acabamento: "polido", provoca: "peito" }), Sombra: Yp({ pele: "#1f1e26", rosto: "#4a4454", junta: "#221f26", energia: "#ff4a5f", pano: "#2a1220", acabamento: "fosco", aura: ["brasas"] }) }, rival: { ...Yp({ pele: "#4a2c2c", rosto: "#a87a42", junta: "#33262a", energia: "#ff7a3a", pano: "#23202e", provoca: "peito" }), contra: Fr }, abas: { pele: "A\xE7o", rosto: "Ouro", junta: "Couro", energia: "Runas", pano: "Pano", capa: "Capa", penacho: "Penacho", lanca: "Lan\xE7a", ombreiras: "Ombreiras", cinturao: "Cintur\xE3o", saiote: "Saiote", placas: "Tassetas", joelheiras: "Joelhos" }, paletas: { pele: ["#2d3238", "#23262d", "#b9b2a4", "#4b3a30", "#2f4654", "#7a2a2c", "#6b7077", "#1f1e26"], rosto: ["#a08350", "#8f9299", "#c9a04c", "#a8703c", "#7fa39a", "#4a4454", "#d9d4c8"], junta: ["#453029", "#2f2b2c", "#5a4334", "#3a2422", "#33302e", "#5c4438"], pano: ["#561b25", "#a32a2e", "#5a2a7a", "#1f3f7a", "#2f4a3a", "#23202e", "#b5763a", "#e0d8c8"], ...Object.fromEntries(["capa", "penacho"].map((a46) => [a46, ["#561b25", "#a32a2e", "#5a2a7a", "#1f3f7a", "#2f4a3a", "#23202e", "#b5763a", "#e0d8c8"]])), "": ["#a08350", "#8f9299", "#c9a04c", "#a8703c", "#7fa39a", "#4a4454", "#2d3238"] } }, automato: { traje: "Vapor", nome: "Aut\xF4mato", apelido: "Cora\xE7\xE3o de Caldeira", tipo: "Vapor \xB7 Agilidade e Alcance", passiva: ["Press\xE3o Constante", "cada esquiva bem-sucedida ou golpe de vapor sobe um n\xEDvel no man\xF4metro: ataques 10% mais r\xE1pidos por 4 segundos, at\xE9 3 n\xEDveis."], ativa: ["Jato Propulsor", "uma explos\xE3o de vapor nas costas o lan\xE7a pelo ar, e o pis\xE3o na queda joga os inimigos para o alto. No ar, de novo: queda vertical, bem mais forte. Se acertar, mais uma vez: vapor escaldante em volta."], efeitos: ["jato", "mergulho", "alivio"], carga: [A0.ambar, A0.brasa, A0.vapor], vida: 9500, mitiga: 0.12, cancela: { SSS: "chute" }, velocidade: 1.08, armadura: false, raio: 0.7, alcance: 0.2, vapor: { ritmo: 0.1, dura: 4, max: 3 }, jato: { alcance: 6.5, minimo: 1.6, dura: 0.42, altura: 2.6, raio: 2.2, dano: 615, lanca: 9.4 }, alivio: { raio: 3.1 }, terror: { nome: "Expresso das Caldeiras", cena: "expresso", cam: { r: 10.4, y: 0.8, mira: 2.5 }, crava: 0.38, cresce: 0.5, abre: 1.5, solta: 3.7, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "vapor", guarda: { com: "latao", reduz: 0.93, sobe: 7, aparo: 5, folga: 10, cor: A0.ambar }, esquiva: { quadros: 19, dist: 3.7, livre: 15, encara: true, efeito: "vapor" }, agarra: "descarga", acoes: () => mo(EP, Ea.automato), conjuntos: { Lat\u00E3o: W1(), Cobre: W1({ pele: "#7d4a33", rosto: "#5f8a80", junta: "#3f3b3a" }), Chumbo: W1({ pele: "#5c6068", rosto: "#8a5a3c", junta: "#2e2f33" }), Azinhavre: W1({ pele: "#5c7a68", rosto: "#8a6b3f", junta: "#3b403d" }), Cavalheiro: W1({ pele: "#8a6b3f", rosto: "#3f4a5c", junta: "#2e2f33", energia: "#ffe2a0", topo: ["cartola"], dorso: ["corda"], flanco: ["lampioes"], alcas: ["gravata"], engrenagens: ["relogios"], acabamento: "polido", provoca: "reverencia" }), Aviador: W1({ pele: "#6b7a5c", rosto: "#a0703a", junta: "#3a3634", topo: ["farol"], dorso: ["asas"], canos: ["turbinas"], alcas: ["bandoleira"], pintura: ["faixas", "#e6dcc0"], provoca: "chamar" }), Locomotiva: W1({ pele: "#4a4d52", rosto: "#8f3a2e", junta: "#2a2a2c", energia: "#ffb03a", topo: ["chamine"], dorso: ["caldeira"], flanco: ["valvulas"], canos: null, engrenagens: ["volantes"], provoca: "peito" }), Maestro: W1({ pele: "#7a5236", rosto: "#a8843f", junta: "#3a302a", energia: "#ffd27a", topo: ["coroa"], canos: ["orgao"], flanco: ["gramofone"], alcas: ["corrente"], engrenagens: ["volantes"], acabamento: "polido", provoca: "reverencia" }), Relojoeiro: W1({ pele: "#93763f", rosto: "#5a3f33", junta: "#33302e", energia: "#fff0b0", topo: ["helice"], dorso: ["relogio"], canos: null, alcas: ["corrente"], engrenagens: ["relogios"] }), Tesla: W1({ pele: "#59606c", rosto: "#a8663a", junta: "#2b2e35", energia: "#9fd8ff", topo: ["tesla"], dorso: ["helices"], canos: ["cornetas"], flanco: ["chamines"], alcas: ["bandoleira"], engrenagens: ["serras"], provoca: "gargalhada" }) }, rival: { ...W1({ pele: "#7a3f2c", rosto: "#8d7638", junta: "#3a2e2c", topo: ["cartola"], flanco: ["chamines"], engrenagens: ["serras"], provoca: "chamar" }), contra: Fr }, abas: { pele: "Metal", rosto: "P\xE1tina", junta: "Juntas", energia: "Luz", engrenagens: "Engrenagens", canos: "Escapamentos", alcas: "Peito" }, paletas: { pele: ["#7d6142", "#7d4a33", "#a08444", "#5c6068", "#5c7a68", "#6d5a48", "#8d8a80", "#3a3634"], rosto: ["#647c6c", "#5f8a80", "#7fa08a", "#8a6b3f", "#8a5a3c", "#54706e", "#6f6a4a"], junta: ["#474541", "#2e2f33", "#3f3b3a", "#5a4a3a", "#4b4f56", "#6a6258"], energia: ["#ff9d30", "#ffd27a", "#ff6a2a", "#46e4ff", "#9dff8a", "#fff1b8"], alcas: ["#6a3a2c", "#3d2a22", "#8a5a3a", "#4a4238", "#5b2f36", "#2f3a34"], "": ["#7d6142", "#7d4a33", "#a08444", "#5c6068", "#5c7a68", "#8d8a80", "#3a3634"] } }, cronos: { skinDe: "automato", traje: "Terno", nome: "Don Cronos", apelido: "O Agente do Tempo", tipo: "Tempo \xB7 Pesado, controla o ritmo", passiva: ["Presen\xE7a Intimidadora", "quem chega a menos de 4 metros, ou leva um golpe pesado ou um aparo dele, fica Intimidado por 4 segundos: causa 12% menos dano e recupera energia 20% mais devagar."], ativa: ["Volta Temporal", "estala os dedos e o tempo para num raio de 9 metros: o rival fica congelado, sem poder fazer nada, enquanto ele chega andando, bate tr\xEAs vezes de lados diferentes, vira as costas e ajeita o chap\xE9u. Quando estala os dedos de novo, os tr\xEAs golpes caem de uma vez: 960 de dano, e o rival voa. Os ponteiros tamb\xE9m correm para tr\xE1s no corpo dele: recupera 40% do dano dos \xFAltimos 10 segundos e se livra de \xE1cido, fogo, sangramento e medo. S\xF3 escapa quem esquivar no estalo. Espera de 22 segundos."], efeitos: ["volta"], carga: Po, vida: 11400, mitiga: 0.135, escala: [1, 0.86, 0.72, 0.6, 0.48, 0.34], custoH: 60, esperaH: 22, velocidade: 0.92, armadura: false, raio: 0.7, alcance: 0.2, presenca: { raio: 4, dura: 4, fraco: 0.12, cansa: 0.2 }, desdem: { espera: 2.4, longe: 2.5, caiu: ["desdem_ombro", "desdem_cinza", "desdem_vem"], tedio: ["desdem_cinza", "desdem_horas", "desdem_vem"] }, volta: { segundos: 10, cura: 0.4, alcance: 9, dano: 960, guardado: 0.6, fim: 1.98 }, terror: { nome: "Hora Marcada", cena: "relogio", cam: { r: 10.4, y: 0.8, mira: 2.7 }, crava: 0.8, cresce: 0.9, abre: 1.96, solta: 4.3, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "tempo", guarda: { com: "chapelaria", reduz: 0.75, sobe: 6, aparo: 6, folga: 10, rende: 15, cor: Po[0] }, esquiva: { quadros: 22, dist: 3.5, livre: 13, encara: true, efeito: "fumaca" }, agarra: "cobranca", acoes: () => mo(TP, Ea.cronos), conjuntos: { "Terno Carv\xE3o": fA(), "Risca Fina": fA({ pele: "#5d5a58", rosto: "#a8763c", junta: "#2b2a2c", pano: "#3b3d46", carne: "#e6e0d2", gravata: ["seda", "#7a2430"], chapeu: ["fedora", "#2b2c33"] }), Marfim: fA({ pele: "#6a635c", rosto: "#b08038", junta: "#3a332e", energia: "#ffb23a", pano: "#cdc3ae", carne: "#2b2830", gravata: ["seda", "#8f2f2c"], chapeu: ["fedora", "#d8cfba"] }), Bord\u00F4: fA({ pele: "#453f45", rosto: "#a8643a", junta: "#2a2226", energia: "#ffa03a", pano: "#4c1a26", carne: "#d8cdbd", gravata: ["seda", "#1f1c24"] }), "Meia-Noite": fA({ pele: "#33323c", rosto: "#6d7486", junta: "#1d1e26", energia: "#7fc4ff", pano: "#141726", carne: "#aab2c6", gravata: ["seda", "#3a4a7a"], charuto: ["brasa", "#3a3444"] }), Safira: fA({ pele: "#4a4c55", rosto: "#a87c3c", junta: "#26272e", energia: "#ffc44d", pano: "#1f3466", carne: "#dcd8d0", gravata: ["seda", "#b5863a"] }), Esmeralda: fA({ pele: "#4b4a44", rosto: "#a07a3a", junta: "#282a26", energia: "#ffcf5a", pano: "#1f3a30", carne: "#ddd6c2", gravata: ["seda", "#8a6a2c"], ombreiras: ["basalto", "#55584e"] }), "Rel\xF3gio de Ouro": fA({ pele: "#2f2c2c", rosto: "#c9963c", junta: "#3a2c1c", energia: "#ffe08a", pano: "#1c1a1e", carne: "#e8d6a4", gravata: ["seda", "#c9963c"], acabamento: "polido", aura: ["brasas"] }) }, rival: { ...fA({ pele: "#3d3638", rosto: "#8a4a34", junta: "#231f22", energia: "#ff6a2a", pano: "#2c1a20", carne: "#b8aca0", gravata: ["seda", "#6a1c22"] }), contra: Fr }, abas: { pele: "Basalto", rosto: "Cobre", junta: "Juntas", energia: "\xC2mbar", pano: "Terno", carne: "Camisa", chapeu: "Chap\xE9u", gravata: "Gravata", sobretudo: "Sobretudo", ombreiras: "Ombreiras", charuto: "Charuto" }, paletas: { pele: ["#4e4b4d", "#5d5a58", "#33323c", "#453f45", "#6a635c", "#4b4a44", "#3d3638", "#7a7470"], rosto: ["#9a5a2d", "#a8763c", "#c9963c", "#6d7486", "#8a4a34", "#8d8a86", "#5a6f66"], junta: ["#262529", "#3a332e", "#1d1e26", "#3a2c1c", "#2a2226", "#4a4a50"], energia: ["#ff9226", "#ffc44d", "#ffe08a", "#ff6a2a", "#7fc4ff", "#9dff8a", "#ff5a6a"], carne: ["#c9c1b6", "#e6e0d2", "#2b2830", "#aab2c6", "#e8d6a4", "#8f2f2c", "#3a4a6a"], ...Object.fromEntries(["pano", "chapeu", "sobretudo"].map((a46) => [a46, ["#232938", "#3b3d46", "#cdc3ae", "#4c1a26", "#141726", "#1f3466", "#1f3a30", "#1c1a1e", "#5a4632"]])), gravata: ["#1f2433", "#7a2430", "#8f2f2c", "#3a4a7a", "#b5863a", "#8a6a2c", "#c9963c", "#1f1c24", "#d8d2c6"], "": ["#4e4b4d", "#5d5a58", "#9a5a2d", "#c9963c", "#33323c", "#6a635c", "#232938"] } }, laminar: { traje: "L\xE2minas", nome: "Laminar", apelido: "Fio Carmesim", tipo: "Corte \xB7 Velocidade", passiva: ["Fio de Navalha", "a cada 4 golpes sem perder o combo, ataca 15% mais r\xE1pido (at\xE9 2 vezes) e os cortes fazem sangrar."], ativa: ["Dan\xE7a Carmesim", "atravessa o alvo com um corte em X e para \xE0s costas dele. De novo: gira e corta na volta. Mais uma vez: salta, crava as l\xE2minas no ch\xE3o, e o corte explode."], efeitos: ["sombra", "retorno", "execucao"], abre: [0, 1], carga: [A0.carmesim, A0.prata], vida: 7600, mitiga: 0.08, cancela: { SSS: "esquiva" }, velocidade: 1.12, armadura: false, raio: 0.62, alcance: 0, lamina: 0.35, navalha: { cada: 4, max: 2, ritmo: 0.15, sangra: 3, ritmoSangra: 0.5, danoSangra: 35 }, vulto: { alcance: 4.6 }, execucao: { raio: 2.3, espera: 8 }, terror: { nome: "Seis Cortes Mudos", cena: "cortes", cam: { r: 9.2, y: 0.9, mira: 1.75, foco: 0.55 }, crava: 0.3, cresce: 0.3, abre: 2.02, solta: 3.66, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "lamina", guarda: { com: "laminas", reduz: 0.92, sobe: 6, aparo: 6, folga: 14, cor: A0.carmesim }, esquiva: { quadros: 16, dist: 4, livre: 13, cancela: true, efeito: "sombras" }, agarra: "volta", acoes: () => mo(BP, Ea.laminar), fixos: ["laminas"], conjuntos: { Carmesim: N1(), Prata: N1({ pele: "#7f8590", rosto: "#39404e", junta: "#24262c", energia: "#9fe8ff" }), \u00D4nix: N1({ pele: "#2b2c33", rosto: "#7d6a3a", junta: "#1f1d1c", energia: "#ffcf5a" }), \u00CDndigo: N1({ pele: "#474b5c", rosto: "#37407a", junta: "#26262f", energia: "#8aa8ff" }), Oni: N1({ pele: "#2b2c33", rosto: "#8a2b30", junta: "#1f1d1c", energia: "#ff5a3a", topo: ["oni"], dorso: ["espadas"], ombreiras: ["foices"], placas: ["navalhas"], aletas: ["foices"], laminas: ["serras"], pintura: ["tigre", "#5f1f24"], aura: ["brasas"], provoca: "gargalhada" }), Serafim: N1({ pele: "#a3a7ae", rosto: "#c9ced8", junta: "#3a3440", energia: "#ffd76a", topo: ["aureola"], dorso: ["asas"], flanco: ["cristais"], ombreiras: ["escamas"], aletas: ["escamas"], laminas: ["luas"], acabamento: "perolado", aura: ["estilhacos"] }), Xogum: N1({ pele: "#34343c", rosto: "#7a2530", junta: "#1f1c1c", energia: "#ffcf5a", topo: ["crescente"], dorso: ["espadas"], ombreiras: ["sode"], placas: ["kusazuri"], aletas: ["escamas"], laminas: ["katanas"], provoca: "peito" }), Ronin: N1({ pele: "#4b4742", rosto: "#5c5a4a", junta: "#2a2624", energia: "#c8e07a", topo: ["kasa"], dorso: ["cachecol", "#5a6a4a"], ombreiras: null, placas: ["hakama", "#2f3a3a"], aletas: null, laminas: ["katanas"], provoca: "reverencia" }), Ninja: N1({ pele: "#2f3440", rosto: "#3d4a6b", junta: "#1c1e26", energia: "#8ad0ff", topo: ["rabo"], dorso: ["shuriken"], flanco: ["kunai"], ombreiras: ["escamas"], placas: ["hakama"], aletas: ["esporas"], provoca: "pescoco" }), Pav\u00E3o: N1({ pele: "#2c4a55", rosto: "#2f7a72", junta: "#1f2a33", energia: "#6affd0", topo: ["navalhas", "#4f9a94"], dorso: ["leque", "#4f9a94"], flanco: ["penas", "#4f9a94"], placas: ["navalhas", "#4f9a94"], aletas: ["foices", "#4f9a94"], acabamento: "perolado" }) }, rival: { ...N1({ pele: "#5b4138", rosto: "#a4562b", junta: "#33241f", energia: "#ffa13d", topo: ["navalhas"], dorso: ["cachecol"], aletas: ["foices"], provoca: "pescoco" }), contra: Fr }, abas: { pele: "A\xE7o", rosto: "Placas", junta: "Malha", energia: "Energia", laminas: "L\xE2minas", ombreiras: "Ombreiras", placas: "Saiote", aletas: "Pernas" }, paletas: { pele: ["#424148", "#2b2c33", "#7f8590", "#474b5c", "#5b4138", "#4a5550", "#6a6470", "#a3a7ae"], rosto: ["#5f2629", "#8a2b30", "#39404e", "#37407a", "#7d6a3a", "#a4562b", "#2f5a56", "#5a3560"], junta: ["#2d2221", "#24262c", "#1f1d1c", "#33241f", "#3a3440", "#2a332f"], "": ["#424148", "#5f2629", "#8a2b30", "#7f8590", "#2b2c33", "#a3a7ae", "#7d6a3a"] } }, lord: { skinDe: "laminar", traje: "Katana", nome: "Laminar Lord", apelido: "Dem\xF4nio das Flores", tipo: "Corte \xB7 Precis\xE3o", passiva: ["Desabrochar Carmesim", "cada corte da katana deixa uma P\xE9tala Maldita, at\xE9 5. Com cinco, ou ao usar a habilidade, elas explodem juntas: 5% da vida do alvo em sangramento."], ativa: ["Jardim do Lord Dem\xF4nio", "crava a katana, e uma tempestade de p\xE9talas fecha o alvo. Cinco cortes que ningu\xE9m v\xEA, e a flor carmesim desabrocha e explode embaixo dele. Custa 60 de energia."], efeitos: ["jardim"], carga: [A0.carmesim, "#ffd9d2"], brilho: [A0.carmesim, "#ff5a52", "#ffe9e4"], vida: 8100, mitiga: 0.08, custoH: 60, escala: [1, 0.88, 0.76, 0.65, 0.52, 0.42, 0.3], velocidade: 1.28, armadura: false, raio: 0.62, alcance: 0, haste: 0.24, terror: { nome: "Florada do Terror", cena: "higanbana", lume: "#ff4a3a", cam: { r: 9.8, y: 0.7, mira: 2.55 }, crava: 0.46, cresce: 0.5, abre: 1.36, solta: 3.62, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, petala: { max: 5, avisa: 4, dura: 9, dano: 0.05, trava: 16 }, jardim: { raio: 4.2, fecha: 9, saca: 20, passo: 6, guarda: 46, abre: 58, corte: 0.1, final: 0.45, flor: 2.6 }, estilo: "flor", guarda: { com: "katana", reduz: 0.92, sobe: 6, aparo: 7, folga: 12, some: 6, cor: A0.carmesim }, esquiva: { quadros: 16, dist: 4.5, livre: 12, cancela: true, efeito: "petalas" }, agarra: "lotus", braco: 0.55, fixos: ["katana", "flor"], acoes: () => mo(UP, Ea.lord), conjuntos: { Dem\u00F4nio: Kp(), Sakura: Kp({ pele: "#a59a9f", rosto: "#a8486a", junta: "#4a3438", energia: "#ff5c9a", pano: "#7a2f52" }), \u00D4nix: Kp({ pele: "#24252c", rosto: "#7a2422", junta: "#1d1a1b", energia: "#ff3a24", pano: "#2a1114", aura: ["brasas"] }), L\u00EDrio: Kp({ pele: "#b9b7ad", rosto: "#9a7a35", junta: "#4a3b2e", energia: "#ffc24a", pano: "#d8d0c0", acabamento: "polido" }), Glic\u00EDnia: Kp({ pele: "#7c7a92", rosto: "#4f3a86", junta: "#2f2a3a", energia: "#b06aff", pano: "#3a2a66" }), "L\xF3tus Azul": Kp({ pele: "#8a98a6", rosto: "#2a4f7a", junta: "#2a3038", energia: "#4ac8ff", pano: "#1f3658", acabamento: "perolado" }), Outono: Kp({ pele: "#8a7a68", rosto: "#a0481f", junta: "#3f2f26", energia: "#ffa024", pano: "#6a2c18" }) }, rival: { ...Kp({ pele: "#5a3c3a", rosto: "#a8632e", junta: "#33262a", energia: "#ff8a2a", pano: "#231a26" }), contra: Fr }, abas: { pele: "Armadura", rosto: "Laca", junta: "Couro", energia: "Flor", pano: "Pano", chifres: "Chifres", katana: "Katana", ombreiras: "Ombreiras", cinturao: "Cinto", saiote: "Panos", placas: "Tassetas", joelheiras: "Joelhos" }, paletas: { pele: ["#8d939c", "#b9b7ad", "#24252c", "#5a3c3a", "#8a98a6", "#a59a9f", "#8a7a68", "#7c7a92"], rosto: ["#7a2422", "#a8486a", "#9a7a35", "#4f3a86", "#2a4f7a", "#a0481f", "#2f5a48", "#33323a"], junta: ["#3f2f2a", "#1d1a1b", "#4a3b2e", "#2f2a3a", "#33262a", "#2a3038"], energia: ["#ff4a1c", "#ff5c9a", "#ffc24a", "#b06aff", "#4ac8ff", "#7affa0", "#ff2a3a", "#ffffff"], pano: ["#5e1a1f", "#7a2f52", "#2a1114", "#3a2a66", "#1f3658", "#d8d0c0", "#6a2c18", "#2f4a3a"], chifres: ["#8b7a76", "#3a2f30", "#7a2422", "#b9b2a4", "#9a7a35", "#4f3a86"], "": ["#8d939c", "#7a2422", "#24252c", "#9a7a35", "#b9b7ad", "#4f3a86", "#2a4f7a"] } }, lobisomem: { traje: "Fera", nome: "Lobisomem", apelido: "Uivo do Abismo", tipo: "Fera \xB7 \xC9ter", passiva: ["F\xFAria Acorrentada", "cada garra que acerta enche o Frenesi, at\xE9 3 cargas. Cheio, o pr\xF3ximo golpe fere 25% mais e devolve 6% da vida."], ativa: ["Corrente do Abismo", "salta em arco baixo e rasga o rival. Se tocar nele, de novo: gira no ar e chuta com os dois p\xE9s. Mais uma vez: crava as garras no ch\xE3o, e um pulso suga vida e o joga longe."], efeitos: ["bote", "fenda", "dreno"], abre: [1], carga: [A0.eter, A0.nucleo], vida: 9100, mitiga: 0.1, velocidade: 1.12, armadura: false, raio: 0.64, alcance: 0.05, frenesi: { max: 3, forca: 0.25, cura: 0.06 }, bote: { alcance: 4.4, alto: 0.7, gira: 0.95 }, dreno: { raio: 2.7, cura: 0.05 }, presa: { cura: 0.04 }, terror: { nome: "Lua do Abismo", cena: "alcateia", cam: { r: 9.6, y: 0.7, mira: 2.4 }, crava: 0.42, cresce: 0.5, abre: 1.56, solta: 3.72, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "eter", guarda: { com: "jade", reduz: 0.92, sobe: 6, aparo: 6, folga: 10, cor: A0.nucleo }, esquiva: { quadros: 18, dist: 4, livre: 14, cancela: true, efeito: "espectro" }, agarra: "presa", acoes: () => mo(GP, Ea.lobisomem), fixos: ["mascara"], sem: { mascara: "Rosto descoberto" }, conjuntos: { Espectral: $c(), Prateado: $c({ pele: "#7c7f92", rosto: "#8f96a6", junta: "#b9b6c4", energia: "#8ab8ff", nucleo: "#d6f0ff" }), \u00C9bano: $c({ pele: "#2f2e38", rosto: "#a3834a", junta: "#6d6878", energia: "#ffb04a", nucleo: "#ffe08a", mascara: ["elmo"] }), Glacial: $c({ pele: "#4b6078", rosto: "#7f8d99", junta: "#a9b8c6", energia: "#6fe6ff", nucleo: "#c8fbff" }), "Lua Cheia": $c({ pele: "#555a78", rosto: "#8890a8", junta: "#aeb0c6", energia: "#9fb8ff", nucleo: "#bff4ff", mascara: ["lua"], dorso: ["lua"], coleira: ["orbita"], algemas: ["jade", "#8f9ab4"], cauda: ["chama"], aura: ["estilhacos"], acabamento: "perolado" }), "Capa Rubra": $c({ pele: "#574a52", rosto: "#a3854e", junta: "#a8979a", energia: "#ff6a78", nucleo: "#ffd9a0", dorso: ["capa"], coleira: ["guizo"], algemas: ["faixas"], cinto: ["trapos", "#7a2230"], tornozeleiras: ["faixas"], cauda: ["laco"], provoca: "reverencia" }), Oss\u00E1rio: $c({ pele: "#3f403f", rosto: "#8c8468", junta: "#83807a", energia: "#8dff9a", nucleo: "#a8ffb8", mascara: ["cranio"], flanco: ["caveiras"], coleira: ["presas"], algemas: ["presas"], cinto: ["ossos"], tornozeleiras: ["esporoes"], provoca: "pescoco" }), Abismo: $c({ pele: "#352d55", rosto: "#6f5a86", junta: "#7a6d9c", energia: "#d24bff", nucleo: "#7affea", topo: ["chifres"], dorso: ["asas"], flanco: ["espinhos"], cauda: ["foice"], pintura: ["veios"], aura: ["brasas"], provoca: "gargalhada" }), "Rei Ca\xEDdo": $c({ pele: "#4a3f58", rosto: "#ab8a4c", junta: "#97889a", energia: "#ffcf5a", nucleo: "#ff8a5a", topo: ["coroa"], flanco: ["manto"], orelhas: ["argolas"], cauda: ["aneis"], provoca: "peito" }), Prisioneiro: $c({ pele: "#474c55", rosto: "#73707a", junta: "#918f98", energia: "#ff7a4a", nucleo: "#ffc06a", dorso: ["flechas"], algemas: ["grilhoes"], cinto: ["correntes"], tornozeleiras: ["grilhoes"], orelhas: ["penas"], pintura: ["desgaste", "#6a6470"] }), Rubro: $c({ pele: "#3b2f3c", rosto: "#a37a3f", junta: "#85707a", energia: "#ff4a5f", nucleo: "#ffd76a", mascara: ["rubra"], topo: ["crista"], dorso: ["cristais"], orelhas: ["pontas"], cinto: ["trapos", "#7a2230"], tornozeleiras: ["esporoes"], provoca: "pescoco" }) }, rival: { ...$c({ pele: "#5e3d37", rosto: "#b07a3c", junta: "#a07a68", energia: "#ff8a3a", nucleo: "#ffd06a", dorso: ["cristais"], orelhas: ["pontas"], provoca: "pescoco" }), contra: Fr }, abas: { pele: "Pelo", rosto: "Ouro", junta: "Ventre", energia: "Marcas", nucleo: "N\xFAcleo", mascara: "M\xE1scara", coleira: "Coleira", algemas: "Algemas", cinto: "Cinto", tornozeleiras: "Tornozelos", orelhas: "Orelhas", cauda: "Cauda" }, paletas: { pele: ["#48446a", "#2f2e38", "#7c7f92", "#4b6078", "#5e3d37", "#574a52", "#3f4a42", "#a59a94"], rosto: ["#998058", "#8f96a6", "#a3834a", "#6f5a86", "#b07a3c", "#73707a", "#5a7a74", "#8a3a40"], junta: ["#8a8aa6", "#b9b6c4", "#6d6878", "#a9b8c6", "#a07a68", "#83807a"], energia: ["#b440ff", "#ff4ad8", "#6fe6ff", "#ff4a5f", "#ff9a45", "#ffd76a", "#8dff9a", "#8ab8ff"], nucleo: ["#3fe0e4", "#c8fbff", "#a8ffb8", "#ffe08a", "#ff8a5a", "#ff8ad0", "#b48aff", "#ffffff"], "": ["#998058", "#8f96a6", "#5b5a68", "#d6c9bb", "#8e2436", "#4f7f80", "#48446a", "#2f2e38"] } }, anubis: { skinDe: "lobisomem", traje: "Juiz", nome: "An\xFAbis", apelido: "O Julgador das Almas", tipo: "Areia \xB7 Controle", passiva: ["Peso do Cora\xE7\xE3o", "uma balan\xE7a flutua sobre ele. Cada golpe que o rival acerta p\xF5e 1 de Peso nela, at\xE9 10, e cada Peso faz os golpes dele ferirem 4% mais. Com 10, atravessam 30% da defesa e prendem areia nos p\xE9s do rival, que anda mais devagar."], ativa: ["Julgamento", "crava o bast\xE3o no ch\xE3o: a Balan\xE7a de Ma\u2019at se ergue e correntes de areia prendem o rival por 1,8 s. Se houver Peso, um raio turquesa desce do c\xE9u e gasta todo ele: 12% mais dano por Peso. Espera de 14 s."], efeitos: ["julgamento"], carga: ["#2fe0d0", "#f4d58a", "#c9994f"], brilho: ["#2fe0d0", "#f4d58a", "#eafffb"], vida: 10200, mitiga: 0.12, esperaH: 14, escala: [1, 0.88, 0.76, 0.64, 0.52, 0.35], velocidade: 1.05, armadura: false, raio: 0.64, alcance: 0.05, haste: 1.15, peso: { max: 10, dano: 0.04, fura: 0.3, lento: 0.6, areia: 2.4 }, julga: { alcance: 9.5, veloz: 26, preso: 1.8, espera: 36, porPeso: 0.12, raio: 1.5 }, terror: { nome: "Veredito de Ma\u2019at", cena: "balanca", lume: "#35ead9", brilho: "#f0b84a", cam: { r: 11.4, y: 0.6, mira: 3.2 }, crava: 0.86, cresce: 0.7, abre: 2.1, solta: 4.4, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "areia", guarda: { com: "maat", reduz: 0.7, sobe: 6, aparo: 6, folga: 14, cor: "#2fe0d0", cega: 0.5 }, esquiva: { quadros: 22, dist: 3.7, livre: 14, encara: true, efeito: "areia" }, agarra: "mumia", braco: 1.25, fixos: ["lanca"], acoes: () => mo(jP, Ea.anubis), conjuntos: { Julgador: mA(), Os\u00EDris: mA({ pele: "#d8d2c2", rosto: "#a88a4a", junta: "#6a6a4e", energia: "#58e07a", pano: "#1f4a3a", carne: "#2f4a3c" }), Set: mA({ pele: "#a48c78", rosto: "#a85a34", junta: "#4e3a34", energia: "#ff5a3c", pano: "#6a1f22", carne: "#42282a" }), H\u00F3rus: mA({ pele: "#e2dccb", rosto: "#c49a42", junta: "#5a4a3a", energia: "#ffc23a", pano: "#1f3f7a", carne: "#4a3e34" }), Alabastro: mA({ pele: "#cbbfa6", rosto: "#b08a4a", junta: "#7a6a58", energia: "#4ad0ff", pano: "#2a5a66", carne: "#a8a296", acabamento: "perolado" }), "Lua de Khonsu": mA({ pele: "#9aa2b4", rosto: "#8e98a8", junta: "#474a5a", energia: "#a9c8ff", pano: "#28305a", carne: "#2c3040" }), Fara\u00F3: mA({ pele: "#efe6d2", rosto: "#d0a23c", junta: "#5c4634", energia: "#35ead9", pano: "#7a2430", carne: "#2a282c", acabamento: "polido", provoca: "peito" }), "Tumba Selada": mA({ pele: "#77705f", rosto: "#6a5a3c", junta: "#4a4236", energia: "#b9f04a", pano: "#33382c", carne: "#2c2c2a", pintura: ["desgaste", "#5a5240"], aura: ["estilhacos"] }) }, rival: { ...mA({ pele: "#a48c78", rosto: "#a85a34", junta: "#4e3a34", energia: "#ff6a3c", pano: "#5a1f2a", carne: "#40282a", provoca: "peito" }), contra: Fr }, abas: { pele: "Linho", rosto: "Ouro", junta: "Faixas", energia: "Olhos", pano: "Listras", carne: "Pele", nemes: "Nemes", colar: "Colar", ombreira: "Ombreira", bracal: "Bra\xE7al", faixas: "Ataduras", cinturao: "Cintur\xE3o", saiote: "Saiote", tabardo: "Pano", grevas: "Caneleiras", lanca: "Bast\xE3o" }, paletas: { pele: ["#b3aea4", "#e2dccb", "#d8d2c2", "#cbbfa6", "#a48c78", "#9aa2b4", "#77705f", "#4a4648"], rosto: ["#a07a48", "#c49a42", "#d0a23c", "#a88a4a", "#a85a34", "#8e98a8", "#6a5a3c"], junta: ["#64564a", "#7a6a58", "#5c4634", "#4e3a34", "#6a6a4e", "#474a5a", "#b0a48e"], energia: ["#2fe0d0", "#4ad0ff", "#58e07a", "#ffc23a", "#ff5a3c", "#a9c8ff", "#b9f04a", "#d88aff"], pano: ["#3a3452", "#1f3f7a", "#2a5a66", "#1f4a3a", "#7a2430", "#6a1f22", "#28305a", "#8a6a2c"], carne: ["#38373e", "#2a282c", "#42282a", "#2f4a3c", "#2c3040", "#4a3e34", "#6a625a", "#a8a296"], "": ["#a07a48", "#c49a42", "#a85a34", "#8e98a8", "#b3aea4", "#3a3452", "#38373e", "#64564a"] } }, espantalho: { skinDe: "original", traje: "Espantalho", nome: "Espantalho", apelido: "Das Cinzas", tipo: "Medo \xB7 Invoca\xE7\xE3o", passiva: ["Corvo e Brasa", "golpes fortes, bloqueios perfeitos e os avan\xE7os do Gato de Brasa p\xF5em Pavor no rival, at\xE9 5 cargas por 10 s. Cada carga atrasa a guarda dele, faz a queimadura doer mais e deixa as balas do rev\xF3lver 18% mais fortes."], ativa: ["Colheita de Cinzas", "ergue a m\xE3o em brasa e o Gato corre em arco \xE0 frente dele, varrendo tudo com chamas; um instante depois o ch\xE3o explode. Gasta todo o Pavor: cada carga aumenta o dano, o atordoamento e o empurr\xE3o. Espera de 15 s."], efeitos: ["colheita"], carga: ["#ff7a1e", "#ffc53a", "#5a3a22"], brilho: ["#ff7a1e", "#ffc53a", "#fff0b8"], vida: 10400, mitiga: 0.12, esperaH: 15, escala: [1, 0.86, 0.73, 0.61, 0.5, 0.33], velocidade: 1.03, armadura: false, raio: 0.64, alcance: 0.1, foice: 0.95, pavor: { max: 5, dura: 10, guarda: 0.12, queima: 0.1, bala: 0.18, fogo: { dura: 3, ritmo: 0.5, queima: 36e-4 } }, gato: { espera: 5.5, dano: 190, chance: 1 }, bala: { alcance: 13, veloc: 40 }, colhe: { raio: 2.7, dura: 0.42, espera: 32, estouro: 3.1, passada: 0.34, porPavor: 0.09, tonto: 0.3, maisTonto: 0.17, empurra: 7, maisEmpurra: 2 }, terror: { nome: "Noite no Milharal", cena: "milharal", lume: "#ff8a2a", brilho: "#ffc53a", cam: { r: 11, y: 0.7, mira: 3 }, crava: 0.9, cresce: 0.8, abre: 2, solta: 4.5, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "palha", guarda: { com: "cordas", reduz: 0.72, sobe: 6, aparo: 6, folga: 14, cor: "#ff9a3a", sopra: 9 }, esquiva: { quadros: 22, dist: 3.3, livre: 12, encara: true, efeito: "palha" }, agarra: "marionete", braco: 0.5, desdem: { espera: 2.6, longe: 2.6, caiu: ["desdem_ve", "desdem_palmas", "desdem_colo"], tedio: ["desdem_colo", "desdem_ombro", "desdem_perna", "desdem_afago", "desdem_sorri", "desdem_palmas"], ofendido: ["desdem_sorri", "desdem_ve"] }, acoes: () => mo(tF, Ea.espantalho), conjuntos: { Cinzas: ti(), Milharal: ti({ pele: "#6a5a3a", rosto: "#a86a2c", junta: "#e0bf72", energia: "#ffb52e" }), "Noite das Bruxas": ti({ pele: "#3a2f4c", rosto: "#b8501a", junta: "#8a7a9a", energia: "#8dff3a" }), "Fogo-F\xE1tuo": ti({ pele: "#33443f", rosto: "#4c5a48", junta: "#a3ae8c", energia: "#3affc8" }), Geada: ti({ pele: "#48525f", rosto: "#6a7484", junta: "#c4ccd4", energia: "#5ac8ff", acabamento: "perolado" }), Luto: ti({ pele: "#1d1c20", rosto: "#33242a", junta: "#6d6468", energia: "#ff3a4a", provoca: "pescoco" }), "Corvo Branco": ti({ pele: "#c9c4b8", rosto: "#8a8478", junta: "#ded2b4", energia: "#ff9a3a", aura: ["folhas", "#e9e2d2"] }), "Celeiro Queimado": ti({ pele: "#352a26", rosto: "#5a2414", junta: "#7d5a38", energia: "#ff5a1e", pintura: ["desgaste", "#7a3a1c"], aura: ["brasas"] }), "Rei Ab\xF3bora": ti({ pele: "#4a3a28", rosto: "#8a4a1a", junta: "#d2ac62", energia: "#ffa02e", cartola: ["abobora"], colar: ["cachecol", "#5a6a34"], cruz: null, ombreira: ["abobora"], bracal: ["palha"], cinturao: ["fivela"], saiote: ["palha"], grevas: ["botas"], capa: ["retalhos"], gato: { Cabeca: ["abobora"], Pescoco: ["lanterna"], Cauda: ["lanterna"], Pelo: ["tigrado"] } }), "Senhor dos Corvos": ti({ pele: "#26262c", rosto: "#4a2f24", junta: "#8a7a62", energia: "#ff6a2a", cartola: ["galhos"], colar: ["penas"], cruz: null, ombreira: ["corvo"], bracal: ["faixas", "#5a5248"], saiote: ["penas"], grevas: ["ossos"], capa: ["penas"], dorso: ["asas"], aura: ["folhas", "#2a2832"], gato: { Rosto: ["corvo"], Costas: ["corvo"], Pescoco: ["espinhos"], Peito: null } }), Pistoleiro: ti({ pele: "#4a4034", rosto: "#7a4a24", junta: "#b8965a", energia: "#ff8a1e", colar: ["cachecol"], cruz: ["bandoleira"], bracal: ["faixas"], cinturao: ["cartucheira"], grevas: ["botas"], gato: { Cabeca: ["cartola"], Rosto: ["monoculo"], Pescoco: ["gravata"], Patas: ["botas"] } }), Feiticeiro: ti({ pele: "#2f2a3c", rosto: "#5a3a5c", junta: "#a08a9c", energia: "#b86aff", cartola: ["bruxo"], colar: ["aboborinhas", "#7a4a9a"], cruz: null, ombreira: ["corvo"], bracal: ["faixas", "#6a5a7a"], cinturao: ["lamparina"], saiote: ["retalhos", "#3a2c4a"], grevas: ["botas", "#2f2430"], capa: ["retalhos", "#3a2c4a"], gato: { Cabeca: ["bruxa"], Costas: ["asas", "#4a2c5a"], Pescoco: ["lanterna", "#7a4a9a"], Peito: null, Patas: ["botas", "#2f2430"] } }), Ceifador: ti({ pele: "#1f1e22", rosto: "#3a2226", junta: "#7a7068", energia: "#ff3a2e", provoca: "pescoco", cartola: ["carneiro"], cruz: ["correntes"], ombreira: ["foices"], bracal: ["ferro"], cinturao: ["lamparina"], grevas: ["ferro"], dorso: ["foice"], gato: { Cabeca: ["chifres"], Pescoco: ["espinhos"], Peito: ["costelas"], Costas: ["espinha"], Patas: ["garras"] } }), Lavrador: ti({ pele: "#5a5038", rosto: "#9a6a34", junta: "#e0bf72", energia: "#ffb52e", cartola: ["palha"], colar: ["cachecol", "#8a2f22"], cruz: ["suspensorios"], bracal: ["palha"], cinturao: ["fivela"], saiote: ["retalhos"], capa: null, dorso: ["cruz"], gato: { Cabeca: ["palha"], Costas: ["manta"], Pescoco: ["cachecol"], Patas: ["faixas"], Pelo: ["siames"] } }) }, rival: { ...ti({ gato: { Cabeca: ["chifres"], Pescoco: ["espinhos"] }, pele: "#2c2630", rosto: "#6a2a3a", junta: "#8c7a6a", energia: "#ff4a2e", provoca: "pescoco" }), contra: Fr }, abas: { pele: "Estopa", rosto: "Madeira", junta: "Palha", energia: "Brasa", cartola: "Cabe\xE7a", colar: "Gola", cruz: "Peito", ombreira: "Ombros", bracal: "Bra\xE7os", cinturao: "Cinto", saiote: "Saiote", grevas: "Pernas", capa: "Capa" }, paletas: { gPelo: ["#3d3b3c", "#17161a", "#8a5226", "#b5651d", "#6d6a72", "#c9bda6", "#4c3a55", "#33443f"], gMancha: ["#d8cdb8", "#a8642a", "#17161a", "#7d746c", "#e9e2d2", "#b8501a", "#48525f", "#cdbb98"], gPeca: ["#2f2320", "#8a2424", "#c79a45", "#4c4a50", "#c96a1e", "#33264a", "#d2ac62", "#cdbf9f"], pele: ["#40413d", "#1d1c20", "#352a26", "#6a5a3a", "#3a2f4c", "#33443f", "#48525f", "#c9c4b8"], rosto: ["#7d3b12", "#a86a2c", "#5a2414", "#b8501a", "#33242a", "#4c5a48", "#6a7484", "#8a8478"], junta: ["#ac8e5f", "#e0bf72", "#7d5a38", "#ded2b4", "#8a7a9a", "#a3ae8c", "#c4ccd4", "#6d6468"], energia: ["#ff7a1e", "#ffb52e", "#ff5a1e", "#ff3a4a", "#8dff3a", "#3affc8", "#5ac8ff", "#c07aff"], "": ["#ac8e5f", "#7d3b12", "#40413d", "#e0bf72", "#5a2414", "#3a2f4c", "#c9c4b8", "#6d6468"] } }, trovao: { traje: "Punho Negro", nome: "Trov\xE3o", apelido: "Punho Negro", tipo: "Impacto \xB7 Raio", passiva: ["Condutor do Abismo", "soco pesado ou emendado guarda uma Carga do Trov\xE3o nas manoplas, at\xE9 3. Com as tr\xEAs, o pr\xF3ximo soco ou a habilidade solta o raio negro: 18% mais dano, e o rival trava por mais tempo."], ativa: ["Punho do Trov\xE3o Negro", "junta a energia nas duas manoplas, atravessa a arena e crava um soco colossal: um pilar de raio negro sobe e se espalha pelo ch\xE3o. Depois que arma o golpe, nada o interrompe. Custa 60 de energia."], efeitos: ["trovoada"], carga: [A0.cobalto, A0.raio], brilho: [A0.cobalto, A0.raio, "#ffffff"], vida: 10600, mitiga: 0.13, custoH: 60, escala: [1, 0.86, 0.74, 0.62, 0.5, 0.34], cancela: { SS: "esquiva" }, velocidade: 1.02, armadura: false, raio: 0.7, alcance: 0.05, condutor: { max: 3, dura: 12, dano: 0.18, trava: 6 }, trovoada: { alcance: 5, corre: 10, soco: 11, pilar: 17, raio: 3.4, parte: 0.45, cheio: 1920 }, terror: { nome: "Punhos da Tempestade", cena: "tempestade", cam: { r: 10.6, y: 0.6, mira: 3.1 }, crava: 0.38, cresce: 0.25, abre: 1.56, solta: 3.4, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "trovao", guarda: { com: "manoplas", reduz: 0.93, sobe: 6, aparo: 6, folga: 11, cor: A0.raio, choca: 6.5 }, esquiva: { quadros: 17, dist: 4.1, livre: 10, efeito: "raio" }, agarra: "choque", acoes: () => mo(oF, Ea.trovao), conjuntos: { Trov\u00E3o: eu(), Tempestade: eu({ pele: "#3c4250", rosto: "#7d8798", junta: "#262a33", energia: "#7ac8ff", pano: "#1c2a4a", crina: ["coriscos"], ombreira: ["bobina"], capa: ["condutores"], joelheiras: ["esporoes"], aura: ["raios"] }), Bronze: eu({ pele: "#4a4038", rosto: "#9a7244", junta: "#33281f", energia: "#ffb648", pano: "#5a2a1c", crina: ["touro"], capa: ["martelo"], cinturao: ["campeao"], tabardo: ["couro"] }), Abismo: eu({ pele: "#2a2833", rosto: "#453f58", junta: "#1e1b26", energia: "#a45cff", pano: "#33205a", crina: ["coriscos"], ombreira: ["laminas"], placas: ["escamas"], joelheiras: ["esporoes"], aura: ["brasas"] }), Marfim: eu({ pele: "#a49f95", rosto: "#8d8778", junta: "#4a4038", energia: "#5fd0ff", pano: "#2f5d86", acabamento: "polido", crina: ["coroa", "#b08a4c"], ombreira: ["pele"], capa: ["peles"], cinturao: ["campeao"] }), Carrasco: eu({ pele: "#33343a", rosto: "#5a3a3a", junta: "#241f1f", energia: "#ff4a4a", pano: "#5c1a20", crina: ["touro", "#4a3f3c"], ombreira: ["laminas"], cinturao: ["correntes"], tabardo: ["couro"], joelheiras: ["caveiras"], provoca: "pescoco" }), Jade: eu({ pele: "#46534e", rosto: "#6f8a72", junta: "#2a302c", energia: "#5cffb0", pano: "#1f4a3a", crina: ["rabo", "#1f4a3a"], capa: ["tambores"], tabardo: ["faixa"], placas: ["escamas"] }) }, rival: { ...eu({ pele: "#584038", rosto: "#7d5a40", junta: "#33262a", energia: "#ff9a3a", pano: "#6a2a1a", crina: ["touro"], ombreira: ["pele", "#5a4236"], cinturao: ["correntes"], provoca: "peito" }), contra: Fr }, abas: { pele: "A\xE7o", rosto: "Bordas", junta: "Couro", energia: "Raio", pano: "Pano", carne: "Pele", crina: "Crista", ombreira: "Ombreira", capa: "Capa", tabardo: "Tabardo", cinturao: "Cinto", placas: "Tassetas", joelheiras: "Joelhos" }, paletas: { pele: ["#505967", "#3c4250", "#2a2833", "#4a4038", "#a49f95", "#33343a", "#46534e", "#584038"], rosto: ["#566070", "#7d8798", "#9a7244", "#453f58", "#8d8778", "#5a3a3a", "#6f8a72", "#33353c"], junta: ["#312f2f", "#262a33", "#33281f", "#4a4038", "#241f1f", "#2a302c"], energia: ["#4aa0ff", "#7ac8ff", "#a45cff", "#ff4a4a", "#ffb648", "#5cffb0", "#ff5cc8", "#ffffff"], carne: ["#e6b496", "#f0c8ac", "#c98f6a", "#a06a48", "#7a4c34", "#54362a", "#8f9aa8", "#7a8a6a"], ...Object.fromEntries(["pano", "capa", "crina", "tabardo"].map((a46) => [a46, ["#28467e", "#1c2a4a", "#5c1a20", "#33205a", "#1f4a3a", "#5a2a1c", "#d8d2c4", "#26262c"]])), "": ["#505967", "#7d8798", "#9a7244", "#33343a", "#a49f95", "#5a3a3a", "#28467e"] } }, chamas: { traje: "Magma", nome: "Chamas", apelido: "Guerreiro das Chamas", tipo: "Fogo \xB7 Pugilista", passiva: ["Igni\xE7\xE3o Acanista", "cada ataque que entra acumula Calor, at\xE9 100%, e as rachaduras do corpo acendem com ele. Cheio, explode a Supernova por 6 s: 20% mais dano, os golpes estouram em volta e deixam o rival queimando (1,5% da vida por segundo, por 3 s)."], ativa: ["Cat\xE1strofe Solar: Canh\xE3o de Supernova", "recua os bra\xE7os, faz crescer uma bola de fogo gigante entre as m\xE3os e a dispara num feixe que atravessa a arena: doze golpes e uma explos\xE3o no fim. Depois que arma o golpe, nada o interrompe. Custa 60 de energia."], efeitos: ["canhao"], carga: [Co.fogo, Co.sol], brilho: [Co.magma, Co.fogo, Co.sol], vida: 9800, mitiga: 0.12, custoH: 60, escala: [1, 0.84, 0.7, 0.58, 0.48, 0.3], cancela: { SS: "esquiva" }, velocidade: 1.12, armadura: false, raio: 0.7, alcance: 0.05, calor: { golpe: 9, forte: 14, magia: 2.5, nova: 6, dano: 0.2, area: 0.6, queima: 0.015, dura: 3, ritmo: 0.5 }, canhao: { sai: 4, fim: 66, golpes: 12, cada: 4.9, parte: 0.6, larg: 0.85, mira: 2.2, raio: 3.1 }, terror: { nome: "O Vulc\xE3o Desperta", cena: "vulcao", cam: { r: 10.6, y: 0.6, mira: 3.1 }, crava: 0.42, cresce: 0.3, abre: 2.2, solta: 3.6, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "chamas", guarda: { com: "fogo", reduz: 0.7, sobe: 6, aparo: 6, folga: 11, cor: Co.sol, explode: 420, sopra: 11 }, esquiva: { quadros: 23, dist: 4.4, livre: 15, efeito: "cinzas" }, agarra: "fornalha", braco: 0.75, acoes: () => mo(rF, Ea.chamas), conjuntos: { Chamas: ou(), Obsidiana: ou({ pele: "#35333c", rosto: "#7a7482", junta: "#3a2f33", energia: "#ff4a1c", acabamento: "polido", topo: ["chifres"], ombreiras: ["obsidiana"], placas: ["obsidiana"], cinturao: ["cranio"], aura: ["estilhacos", "#3d3846"] }), Vulc\u00E3o: ou({ pele: "#5a4038", rosto: "#8a5a48", junta: "#5a1f1a", energia: "#ff9416", ombreiras: ["vulcao"], dorso: ["chamines"], correntes: ["rubro"], tanga: ["elos"], aura: ["brasas"], provoca: "peito" }), Solar: ou({ pele: "#7a6a52", rosto: "#b08a4c", junta: "#7a5a3a", energia: "#ffdc5e", acabamento: "polido", topo: ["halo"], ombreiras: ["placas", "#b08a4c"], cinturao: ["sol"], tanga: ["labaredas"], placas: ["laminas", "#8a6a3a"], aura: ["brilho"], vitoria: "punho" }), "Fogo-F\xE1tuo": ou({ pele: "#4a5262", rosto: "#8a96ae", junta: "#2c3a4a", energia: "#4ab4ff", topo: ["carneiro"], dorso: ["asas"], correntes: ["grilhoes"], tanga: ["labaredas", "#1f3350"], aura: ["fatuo"] }), Cinzas: ou({ pele: "#a49a8c", rosto: "#c4b8a4", junta: "#7a6a50", energia: "#ff9a4a", topo: ["coroa", "#6b6462"], dorso: ["ancora"], correntes: ["amuletos"], cinturao: ["correntes"], aura: ["cinza"], provoca: "pescoco" }), Profano: ou({ pele: "#40344a", rosto: "#7a6590", junta: "#3a2a4a", energia: "#c45cff", topo: ["chifres", "#1d1626"], ombreiras: ["placas"], cinturao: ["cranio"], tanga: ["labaredas", "#3a1a4a"], placas: ["obsidiana"], correntes: ["rubro"], aura: ["runas"] }) }, fixos: ["crista"], rival: { ...ou({ pele: "#4a4a56", rosto: "#8a8ea0", junta: "#4a4458", energia: "#4ab4ff" }), contra: Fr }, abas: { pele: "Rocha", rosto: "Bordas", junta: "Couro", energia: "Fogo", crista: "Cabelo", ombreiras: "Ombreiras", correntes: "Correntes", cinturao: "Cinto", tanga: "Tabardo", placas: "Saiote" }, paletas: { pele: ["#56504f", "#3a3739", "#2b2a30", "#5a4038", "#6e6a68", "#a49a8c", "#3c4a4a", "#4a4a56"], rosto: ["#8f8a88", "#6b6462", "#b08a4c", "#8a5a48", "#c4b8a4", "#8a8ea0", "#7f9a90", "#5a4a58"], junta: ["#704a36", "#4a3328", "#2f2a2c", "#5a1f1a", "#7a6a50", "#4a4458"], energia: ["#ff7a1e", "#ff4a1c", "#ffb02e", "#4ab4ff", "#6dff8a", "#c45cff", "#ff5ca0", "#ffffff"], ...Object.fromEntries(["tanga", "placas"].map((a46) => [a46, ["#704a36", "#4a3328", "#5a1f1a", "#2f2a2c", "#6a5a40", "#2c3a4a", "#3a2a4a", "#8a7a64"]])), "": ["#56504f", "#8f8a88", "#3a3739", "#b08a4c", "#704a36", "#8a5a48", "#2b2a30"] } }, eclipse: { skinDe: "chamas", traje: "Eclipse", nome: "Arauto do Eclipse", apelido: "Eclipse Solar", tipo: "Zona de Brasa \xB7 Cerco", passiva: ["Brasa Latente", "os golpes pesados e as esquivas deixam zonas de brasa no ch\xE3o por 5 s, at\xE9 3 de uma vez. Quem recua, pula ou usa a esquiva em cima de uma delas a detona: um pilar solar interrompe a fuga, fere e atrasa. O halo brilha mais a cada zona."], ativa: ["Colapso Solar", "ergue o eclipse do peito acima da cabe\xE7a, e o sol negro puxa tudo o que estiver a at\xE9 10 metros: o rival \xE9 arrastado para debaixo dele, junto com as zonas. Ent\xE3o o sol cai e estoura em volta, num pilar de fogo de 3,4 metros de raio: 760 de dano, mais 22% por zona, at\xE9 1.260. Defender segura metade do pux\xE3o; s\xF3 a esquiva escapa dele. Depois do sexto quadro nada o interrompe. Recarrega em 15 s."], efeitos: ["colapso"], carga: ["#ff7a1e", "#ffc53a", "#d9a441"], brilho: ["#e8380c", "#ff7a1e", "#ffe0a0"], vida: 10100, mitiga: 0.135, custoH: 33, esperaH: 15, escala: [1, 0.86, 0.74, 0.62, 0.5, 0.34], cancela: { SS: "habilidade" }, velocidade: 0.98, armadura: false, raio: 0.72, alcance: 0.1, brasaLatente: { max: 3, dura: 5, arma: 0.25, espera: 0.4, passo: 1, dano: 260, lento: 0.6, lerdo: 1.1, esquiva: 0.85, apara: 1, castigo: 130 }, colapso: { junta: 34, cai: 7, puxao: 10, raio: 3.4, maisRaio: 0.3, porZona: 0.22, puxa: 11, alto: 3.1, frente: 1.9, lanca: 7.5, empurra: 6, mais: 2 }, terror: { nome: "Coroa\xE7\xE3o do Sol Negro", cena: "coroacao", cam: { r: 10.6, y: 0.6, mira: 3.1 }, crava: 0.5, cresce: 0.3, abre: 2.7, solta: 3.9, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "eclipse", guarda: { com: "orbe", reduz: 0.74, sobe: 6, aparo: 6, folga: 11, cor: Co.sol }, esquiva: { quadros: 22, dist: 4.1, livre: 11, encara: true, efeito: "cinza" }, agarra: "eclipse", braco: 1.2, acoes: () => mo(sF, Ea.eclipse), conjuntos: { Eclipse: ru(), "Lua de Sangue": ru({ pele: "#2a2226", rosto: "#b8742e", junta: "#5a0e16", energia: "#ff3a24", halo: ["lua", "#c8502e"], ombreira: ["lamina"], faixa: ["estola", "#7a1018"], tassetas: ["penas"], aura: ["brasas"] }), "Rei Sol": ru({ pele: "#6a5640", rosto: "#f0c860", junta: "#8a5a24", energia: "#ffc24a", acabamento: "polido", halo: ["lancas"], ombreira: ["sois"], cinto: ["mascara"], joelheira: ["sol"], faixa: ["estola", "#e8dcc0"], aura: ["brilho"] }), "Coroa Fria": ru({ pele: "#2e3444", rosto: "#c4ccd8", junta: "#24406a", energia: "#4ab4ff", halo: ["lua"], bracal: ["garras"], joelheira: ["sol"], tassetas: ["penas"], aura: ["fatuo"] }), Templo: ru({ pele: "#4a4a40", rosto: "#b88a3e", junta: "#7a4a1e", energia: "#ff9a2e", costas: ["incensarios"], argola: ["serpente"], faixa: ["estola", "#a8501e"], cinto: ["mascara"], bracal: ["grilhoes"], aura: ["cinza"] }), "Sol Negro": ru({ pele: "#1d1a20", rosto: "#6a5a7a", junta: "#2a1a3a", energia: "#c45cff", acabamento: "polido", halo: ["lancas"], ombreira: ["lamina"], bracal: ["garras"], argola: ["serpente"], tassetas: ["penas"], aura: ["estilhacos", "#3d3050"] }), Marfim: ru({ pele: "#c8bca4", rosto: "#c08a3a", junta: "#7a1f24", energia: "#ff7a1e", ombreira: ["sois"], costas: ["incensarios"], joelheira: ["sol"], bracal: ["grilhoes"] }) }, fixos: ["coroa", "eclipse"], rival: { ...ru({ pele: "#2e3444", rosto: "#c4ccd8", junta: "#24406a", energia: "#4ab4ff" }), contra: Fr }, abas: { pele: "Basalto", rosto: "Ouro", junta: "Pano", energia: "Fogo", coroa: "Coroa", eclipse: "Eclipse", halo: "Halo", ombreira: "Ombros", argola: "Argola", bracal: "Bra\xE7ais", cinto: "Cinto", faixa: "Faixa", tassetas: "Quadril", joelheira: "Joelhos", costas: "Costas" }, paletas: { pele: ["#3a3035", "#1d1a20", "#2e3444", "#6a5640", "#4a4a40", "#c8bca4", "#2a2226", "#54484a"], rosto: ["#d9a441", "#f0c860", "#c4ccd8", "#b8742e", "#b88a3e", "#c08a3a", "#6a5a7a", "#8a8078"], junta: ["#8e1c22", "#5a0e16", "#24406a", "#8a5a24", "#2a1a3a", "#1f4a3a", "#e8dcc0", "#2a2830"], energia: ["#ff7a1e", "#ff3a24", "#ffc24a", "#4ab4ff", "#6dff8a", "#c45cff", "#ff5ca0", "#ffffff"], "": ["#d9a441", "#3a3035", "#8e1c22", "#c4ccd8", "#b8742e", "#24406a", "#e8dcc0", "#1d1a20"] } }, arauto: { skinDe: "trovao", traje: "Tempestade", nome: "Arauto", apelido: "Da Tempestade", tipo: "Press\xE3o \xB7 Contra-ataque", passiva: ["Capacitor", "escapar de um golpe na esquiva guarda 1 carga; bloqueio perfeito guarda 2, at\xE9 3. Cada ataque s\xF3 rende uma vez, e esquivar do nada n\xE3o rende. As bobinas dos dois bra\xE7os acendem do pulso ao cotovelo."], ativa: ["Curto-Circuito", "avan\xE7a em linha reta, atravessa proj\xE9teis e descarrega tudo num soco: 620, 830, 1040 ou 1250 de dano, conforme as cargas. Interrompido antes de arrancar, ele n\xE3o perde nada."], efeitos: ["curto"], carga: ["#3d90ff", "#7a6cff", "#e8f4ff"], brilho: ["#3d90ff", "#9a7cff", "#ffffff"], vida: 10400, mitiga: 0.125, custoH: 30, escala: [1, 0.86, 0.74, 0.62, 0.5, 0.34], cancela: { SS: "habilidade" }, velocidade: 1.08, armadura: false, raio: 0.66, alcance: 0.06, capacitor: { max: 3, esquiva: 1, apara: 2, trava: 16 }, curto: { gasta: 5, ate: 11, alcance: 5.2, danos: [620, 830, 1040, 1250] }, terror: { nome: "Para-Raios Vivo", cena: "pararaios", cam: { r: 10.6, y: 0.6, mira: 3.1 }, crava: 0.86, cresce: 0.25, abre: 1.5, solta: 2.8, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "tempestade", guarda: { com: "intercepta", reduz: 0.8, sobe: 5, aparo: 4, folga: 12, cor: "#6aa8ff" }, esquiva: { quadros: 18, dist: 3.6, livre: 11, encara: true, efeito: "arco" }, agarra: "suprema", braco: 0.55, acoes: () => mo(QP, Ea.arauto), conjuntos: { Tempestade: Jp(), Cobalto: Jp({ topo: ["penacho", null], costas: ["asas", null], pele: "#26344a", rosto: "#a8b4c4", junta: "#1f3a8a", energia: "#5ac8ff" }), Tesla: Jp({ ombreira: ["tesla", "#e0a050"], topo: ["chifres", null], pele: "#2f2a38", rosto: "#e0a050", junta: "#5a1f7a", energia: "#c86aff" }), "Fio de Ouro": Jp({ topo: ["crescente", "#e8c05a"], ombreira: ["sode", "#7a1f24"], pele: "#4a4238", rosto: "#e8c05a", junta: "#7a1f24", energia: "#ffd23a", acabamento: "polido" }), P\u00E1tina: Jp({ costas: ["tambores", "#5aa08a"], cachecol: ["shimenawa", null], pele: "#34403c", rosto: "#5aa08a", junta: "#2a4a5a", energia: "#5cffc8", pintura: ["desgaste", "#c8703a"] }), "Curto Vermelho": Jp({ topo: ["chifres", "#3a2a30"], costas: ["asas", "#ff4a4a"], pele: "#28242c", rosto: "#8a4a3a", junta: "#6a1020", energia: "#ff4a4a" }), Cer\u00E2mica: Jp({ cachecol: ["shimenawa", null], faixa: ["obi", null], costas: ["tambores", null], ombreira: ["sode", "#c8c4ba"], pele: "#c8c4ba", rosto: "#b87a4a", junta: "#3a2884", energia: "#3d90ff" }) }, rival: { ...Jp({ pele: "#3a2a26", rosto: "#c88a4a", junta: "#7a2a14", energia: "#ff9a2e" }), contra: Fr }, abas: { pele: "A\xE7o", rosto: "Cobre", junta: "Pano", energia: "Raio", cachecol: "Cachecol", ombreira: "Ombros", bracal: "Manoplas", faixa: "Faixa", costas: "Costas", grevas: "Pernas" }, paletas: { pele: ["#312f40", "#26344a", "#4a4238", "#34403c", "#28242c", "#c8c4ba", "#3a2a26", "#505967"], rosto: ["#d67a3e", "#e8c05a", "#a8b4c4", "#e0a050", "#5aa08a", "#8a4a3a", "#b87a4a", "#6a6478"], junta: ["#3a2884", "#1f3a8a", "#5a1f7a", "#7a1f24", "#2a4a5a", "#6a1020", "#1f4a3a", "#2a2830"], energia: ["#3d90ff", "#5ac8ff", "#c86aff", "#ffd23a", "#5cffc8", "#ff4a4a", "#ff9a2e", "#ffffff"], "": ["#3a2884", "#d67a3e", "#312f40", "#1f3a8a", "#7a1f24", "#e8c05a", "#2a4a5a", "#c8c4ba"] } }, almas: { skinDe: "sombra", traje: "Tr\xEAs Almas", nome: "Arauto das Sombras", apelido: "M\xFAltiplas Almas", tipo: "Tr\xEAs Almas \xB7 Sombra", passiva: ["Tr\xEAs Almas", "a tecla E (ou o bot\xE3o Troca) muda a alma no controle, at\xE9 no fim de um golpe ou de uma esquiva, e s\xF3 vale a passiva dela. Fluxo, Cad\xEAncia Lunar: golpes em c\xEDrculo juntam at\xE9 3 de Harmonia, que apressa a esquiva e a guarda e engole proj\xE9teis fracos. Impacto, Peso da Sombra: chutes e golpes fortes esmagam 25% mais a guarda, doem 12% mais em quem est\xE1 armando um golpe, e ele mal \xE9 empurrado. Sombra, Rastro Espectral: cada esquiva certeira adianta a Convoca\xE7\xE3o em 0,8 s e nenhum proj\xE9til o pega no meio do passo."], ativa: ["Convoca\xE7\xE3o de Almas", "duas almas saem do corpo e lutam como quem est\xE1 no controle. As do Fluxo rodeiam o rival e repetem o terceiro golpe da sequ\xEAncia; as do Impacto avan\xE7am com joelhada e cruzado; as da Sombra v\xE3o para as costas dele, e apertar de novo troca de lugar com a mais pr\xF3xima, de gra\xE7a. Golpes do rival as desfazem, e elas s\xF3 obedecem \xE0 alma que as chamou."], efeitos: ["convoca"], convoca: { fluxo: { dura: 6, vidas: 2, espera: 99, eco: 0.3 }, impacto: { dura: 5.5, vidas: 3, espera: 1.7, dano: 185, resiste: 0.2 }, sombra: { dura: 6.5, vidas: 1, espera: 1.9, dano: 125, troca: 2 } }, carga: [A0.abismo, A0.eter], brilho: [A0.abismo, A0.eter, "#efe2ff"], vida: 10250, mitiga: 0.13, custoH: 33, esperaH: 12, escala: [1, 0.86, 0.73, 0.61, 0.49, 0.33], cancela: { SS: "esquiva" }, armadura: false, raio: 0.7, posturas: [{ postura: "Fluxo", kit: "almas", velocidade: 1.04, alcance: 0, mitiga: 0.13, agarra: "seda", propria: "Cad\xEAncia Lunar", harmonia: { max: 3, dura: 6 } }, { postura: "Impacto", kit: "almas_impacto", velocidade: 0.98, alcance: 0, mitiga: 0.16, agarra: "demolicao", propria: "Peso da Sombra", esmaga: { chip: 1.25, contra: 1.12, empurra: 0.7 } }, { postura: "Sombra", kit: "almas_umbra", velocidade: 1.16, alcance: 0, mitiga: 0.08, agarra: "abraco", propria: "Rastro Espectral", rastro: { corta: 0.8 } }], troca: { espera: 84, embalo: 0.1, janela: 0.5, brinde: 10 }, terror: { nome: "As Tr\xEAs Vozes", cena: "vozes", cam: { r: 10.8, y: 0.6, mira: 3.1 }, crava: 0.42, cresce: 0.3, abre: 1.5, solta: 3.85, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "sombra", velocidade: 1.04, alcance: 0, guarda: { com: "manopla", reduz: 0.72, sobe: 6, aparo: 6, folga: 11, cor: A0.eter }, esquiva: { quadros: 22, dist: 4.2, livre: 12, efeito: "veu" }, agarra: "seda", braco: 0.2, acoes: () => Object.assign(mo(yL, Ea.almas), { posturas: [null, mo(LL, Ea.almas_impacto), mo(_L, Ea.almas_umbra)] }), conjuntos: { Almas: tu(), "Lua de Osso": tu({ pele: "#332e36", rosto: "#ece2d2", junta: "#5a2a86", energia: "#c79bff", topo: ["diadema"], ombreira: ["luas"], manto: ["contas"], cinto: ["fases"], bracal: ["rosario"], joelheira: ["minguante"], aura: ["runas"] }), Exorcista: tu({ pele: "#2c2a30", rosto: "#ddd2bc", junta: "#a02a34", energia: "#ff5a4a", saiote: ["selos"], bracal: ["rosario"], cordao: ["borlas"], manto: ["contas"], costas: ["fogos"], topo: ["diadema"] }), Corvo: tu({ pele: "#25232c", rosto: "#8f8a9a", junta: "#3a2f6a", energia: "#8f7bff", manto: ["penas"], topo: ["chifres"], ombreira: ["cacos"], bracal: ["foices"], saiote: ["escamas"], aura: ["cinza"] }), "Eclipse Frio": tu({ pele: "#28323c", rosto: "#c4d4dc", junta: "#1f5a7a", energia: "#54e0ff", ombreira: ["luas"], cinto: ["fases"], cordao: ["lanterna"], saiote: ["escamas"], joelheira: ["minguante"], bracal: ["foices"], aura: ["fatuo"] }), "Templo de Jade": tu({ pele: "#2c3832", rosto: "#dfe2c8", junta: "#2a6a4a", energia: "#5cffb0", manto: ["contas"], cordao: ["borlas"], saiote: ["selos"], cinto: ["fases"], costas: ["fogos"], topo: ["diadema"] }), "Rei dos Mortos": tu({ pele: "#3a3024", rosto: "#e0b862", junta: "#5a1f2a", energia: "#ffc24a", acabamento: "polido", topo: ["chifres"], ombreira: ["luas"], manto: ["penas", "#2a1c1e"], cinto: ["fases"], saiote: ["escamas", "#6a4a24"], joelheira: ["minguante"], cordao: ["lanterna", "#7a5a2a"], aura: ["brilho"] }) }, rival: { ...tu({ pele: "#4a3834", rosto: "#e0c8a0", junta: "#8a3a1e", energia: "#ff8a3a" }), contra: Fr }, abas: { pele: "Tecido", rosto: "Marfim", junta: "Seda", energia: "Almas", ombreira: "Ombros", manto: "Manto", cinto: "Cinto", cordao: "Cord\xE3o", saiote: "Saiote", bracal: "Bra\xE7ais", joelheira: "Joelhos", topo: "Capuz", costas: "Costas" }, paletas: { pele: ["#3a363e", "#25232c", "#332e36", "#28323c", "#2c3832", "#3a3024", "#4a3834", "#5a5866"], rosto: ["#d6cbc6", "#ece2d2", "#c4d4dc", "#dfe2c8", "#e0b862", "#8f8a9a", "#b0897a", "#ddd2bc"], junta: ["#76349e", "#5a2a86", "#3a2f6a", "#1f5a7a", "#2a6a4a", "#a02a34", "#5a1f2a", "#8a3a1e"], energia: ["#b44cff", "#c79bff", "#8f7bff", "#54e0ff", "#5cffb0", "#ffc24a", "#ff5a4a", "#ffffff"], "": ["#d6cbc6", "#4a4658", "#221d2e", "#76349e", "#e0b862", "#c4d4dc", "#a02a34", "#e6dccb"] } }, sombra: { traje: "Manto", nome: "Sombra", apelido: "Guerreiro das Sombras", tipo: "Vers\xE1til \xB7 Sombra", passiva: ["Arsenal das Sombras", "a tecla E (ou o bot\xE3o Troca) muda de arma na hora, at\xE9 no fim de um golpe, e a sequ\xEAncia continua com a arma nova. Trocar no meio de um combo deixa o pr\xF3ximo golpe 10% mais r\xE1pido."], ativa: ["Arsenal do Abismo", "dois socos e um estouro de magia, investida de escudo com corte que sobe, e o machado gigante que racha o ch\xE3o: as tr\xEAs armas em um golpe s\xF3. Depois que arma, nada o interrompe. Custa 60 de energia."], efeitos: ["arsenal"], carga: [A0.abismo, A0.eter], brilho: [A0.abismo, A0.eter, "#efe2ff"], vida: 10400, mitiga: 0.13, custoH: 60, escala: [1, 0.86, 0.74, 0.62, 0.5, 0.32], cancela: { SS: "esquiva" }, armadura: false, raio: 0.7, posturas: [{ postura: "Punhos", kit: "sombra", velocidade: 1.18, alcance: 0, voz: { corpo: "punhoVeu" } }, { postura: "Espada", kit: "sombra_espada", velocidade: 1.02, alcance: 0.1, haste: 0.55, mitiga: 0.17, voz: { haste: "espada", corpo: "chute" }, guarda: { reduz: 0.955, folga: 14, sobe: 5 } }, { postura: "Machado", kit: "sombra_machado", velocidade: 0.9, alcance: 0.1, haste: 1.05, voz: { haste: "machado", corpo: "chute" } }], troca: { espera: 18, embalo: 0.1, janela: 0.5, brinde: 10 }, arsenal: { socos: [0, 9], estouro: 20, escudo: 37, corte: 48, machado: 76, alcance: 5.2, raio: 3, parte: [0.09, 0.09, 0.18, 0.16, 0.18, 0.3], gigante: 1.75 }, terror: { nome: "A Outra Metade", cena: "vulto", cam: { r: 10.4, y: 0.6, mira: 2.95 }, crava: 0.42, cresce: 0.3, abre: 1.5, solta: 3.3, energia: 34, raio: 9, dura: 4.5, lento: 0.72, fraco: 0.85 }, estilo: "sombra", velocidade: 1.18, alcance: 0, guarda: { com: "veu", reduz: 0.944, sobe: 6, aparo: 6, folga: 11, cor: A0.eter, rende: 10 }, esquiva: { quadros: 17, dist: 4.2, livre: 11, efeito: "veu" }, agarra: "veu", braco: 0.5, acoes: () => Object.assign(mo(lF, Ea.sombra), { posturas: [null, mo(AF, Ea.sombra_espada), mo(pF, Ea.sombra_machado)] }), fixos: ["capuz", "espada", "escudo", "machado"], conjuntos: { Sombra: au(), Obsidiana: au({ pele: "#23262e", rosto: "#4d5566", junta: "#1c1e26", energia: "#7a5cff", pano: "#15171f", carne: "#8f9db4", acabamento: "polido", topo: ["aureola"], dorso: ["laminas"], ombreiras: ["cristais"], cinturao: ["lanterna"], espada: ["estilhaco"], escudo: ["esquife"], machado: ["cristal"], aura: ["estilhacos"] }), Marfim: au({ pele: "#a29c92", rosto: "#7d7466", junta: "#4a443c", energia: "#ffb648", pano: "#6b5a48", carne: "#f2ead8", topo: ["coroa", "#b08a4c"], flanco: ["correntes", "#b08a4c"], ombreiras: ["cranios", "#b08a4c"], cinturao: ["caveira"], joelheiras: ["cranio"], machado: ["foice"], provoca: "peito" }), Carmesim: au({ pele: "#3a2a30", rosto: "#8f7076", junta: "#241a1f", energia: "#ff3f5a", pano: "#4a1420", carne: "#f0d8d4", topo: ["chifres"], dorso: ["foices"], cinturao: ["caveira"], tabardo: ["tiras"], joelheiras: ["laminas"], espada: ["lua"], machado: ["foice"], aura: ["brasas"] }), Abissal: au({ pele: "#24404a", rosto: "#7fa0a6", junta: "#18272e", energia: "#3fe6d0", pano: "#123038", carne: "#c8f0ea", topo: ["veuPrata"], cinturao: ["lanterna"], tabardo: ["tiras"], ombreiras: ["cristais"], escudo: ["eclipse"], espada: ["lua"], aura: ["raios"] }), Ouro: au({ pele: "#3b352c", rosto: "#b8924e", junta: "#29231c", energia: "#ffd24a", pano: "#2a2418", carne: "#f4dfae", topo: ["coroa"], dorso: ["manto"], escudo: ["eclipse"], joelheiras: ["laminas"], tabardo: ["penduricalhos", "#8a6a34"], acabamento: "polido", vitoria: "bracos" }), Espectro: au({ pele: "#5a6580", rosto: "#b4c0d8", junta: "#3a4258", energia: "#7ac8ff", pano: "#3a4766", carne: "#eaf4ff", acabamento: "perolado", dorso: ["asas"], topo: ["veuPrata"], espada: ["estilhaco"], machado: ["cristal"], escudo: ["eclipse"], tabardo: ["penduricalhos"], aura: ["runas"] }) }, rival: { ...au({ pele: "#4a3834", rosto: "#a07a54", junta: "#2c2220", energia: "#ff8a3a", pano: "#4a2018", carne: "#f0dcc0", ombreiras: ["penas"], flanco: ["corvo"], cinturao: ["caveira"], tabardo: ["penduricalhos"], machado: ["foice"] }), contra: Fr }, abas: { pele: "A\xE7o", rosto: "Bordas", junta: "Couro", energia: "Sombra", pano: "Pano", carne: "M\xE1scara", capuz: "Capuz", ombreiras: "Ombreiras", tabardo: "Tabardo", saiote: "Saiote", cinturao: "Cinto", placas: "Tassetas", joelheiras: "Joelhos", espada: "Espada", escudo: "Escudo", machado: "Machado" }, paletas: { pele: ["#343d4b", "#23262e", "#3a2a30", "#24404a", "#3b352c", "#5a6580", "#a29c92", "#4a3834"], rosto: ["#8494a8", "#4d5566", "#b8924e", "#8f7076", "#7fa0a6", "#b4c0d8", "#a07a54", "#7d7466"], junta: ["#282c37", "#1c1e26", "#241a1f", "#18272e", "#29231c", "#4a443c"], energia: ["#a850ff", "#7a5cff", "#ff4ad8", "#ff3f5a", "#ffb648", "#3fe6d0", "#7ac8ff", "#ffffff"], carne: ["#c6d8ec", "#f2ead8", "#8f9db4", "#f0d8d4", "#f4dfae", "#c8f0ea", "#3a3f4c", "#a08ac0"], ...Object.fromEntries(["pano", "capuz", "tabardo", "saiote"].map((a46) => [a46, ["#1e2631", "#15171f", "#4a1420", "#123038", "#2a2418", "#3a4766", "#6b5a48", "#3a2060"]])), "": ["#343d4b", "#8494a8", "#23262e", "#b8924e", "#a29c92", "#8f7076", "#3a2060"] } } };
ea.kaelen = EF({ vis: Or, QUENTE: Fr });
{
 const ka=ea.kaelen,old=ka.acoes;
 ka.ativa[1]=ka.ativa[1].replace('e de novo o Zero.', 'depois DETONA e POLAR, antes de voltar ao Zero. Detona dispara uma explosão com HABILIDADE. Polar alterna atração vermelha e repulsão azul.');
 ka.passiva[1]+=' Detona incendeia o alvo ao acertar. Polar muda o sentido do campo com a habilidade.';
 const det={...Ea.trovao},pol={...Ea.almas_impacto};
 for(let k of ['C','CC','CCC','CCS','CCSS','CCSC','CSC','CSCS','SC','SCC','SCCC','SCS','SCSS']) if(Ea.chamas[k])det[k]={...Ea.chamas[k],jorra:undefined};
 for(let k of ['S','SS','SSS','SC','C','CC','CCC','CCS'])det[k]={...det[k],avanca:det[k].avanca|| (k.length===1?4.4:3.5),alc:(det[k].alc||0)+.14}
 for(let [to,from] of Object.entries({CCS:'CS',CCF:'CF',SCC:'CC',SCSC:'CF'}))pol[to]={...pol[from]};
 pol.CC={...pol.CC,derruba:false,mais:3,empurra:1.7};
 for(let [k,d] of [[4,det],[5,pol]]){
  let is=k===4,id=is?'detona':'polar',kit='kaelen_'+id,cor=is?'#ff9a31':'#7ecbff';
  d.H=[Z('habilidade',is?[15,5,20]:[19,5,21],is?810:725,8,2,-5,{forte:true})];d.danoA=is?910:900;
  Ea[kit]=d;
  Ez[kit]=is?[['SSS','Pavio curto'],['SSC','Estopim'],['CSS','Golpe ascendente'],['CCS','Contrafogo'],['CCC','Meia-lua'],['SCCC','Roda de fogo'],['SF','Ignição'],['SSF','Detonador'],['DF','Investida'],['EF','Golpe no fígado'],['CF','Mão pesada'],['H','Erupção linear']]:[...Ez.almas_impacto.filter(x=>x[0]!=='H'),['CCS','Arco magnético'],['CCF','Lua de aço'],['H','Pulso magnético']];
  ka.codigo.altura.push(is?2.345:2.914);ka.codigo.formas.push({dura:is?10:11,raio:is?2.15:2.55,empurra:is?9:8});
  ka.posturas.push({postura:is?'Detona':'Polar',foto:id,kit,estilo:is?'chamas':'trovao',sincronia:null,velocidade:is?1.09:1.04,mitiga:is?.13:.145,salto:is?8.6:9.6,alcance:is?.11:.16,custoH:is?22:21,esperaH:is?1.6:1.7,efeitos:['pulsoCodigo'],cancela:{SS:'habilidade',CC:'habilidade',S:'esquiva'},raio:is?.69:.74,agarra:'agarraCodigo',braco:.16,carga:[cor,'#fff2cd'],brilho:[cor,'#fff9cb','#ffffff'],guarda:{com:is?'ferro':'muro',cor},esquiva:{quadros:is?17:19,dist:is?3.9:4.3,livre:11,efeito:is?'tranco':'codigo'}});
 }
  function ability(k){
   let opening={q:[0,.77,-.09],qr:[6,-19,0],t:[10,5,-2],c:[2,12,0],L:[8,-44,.62,40,26],R:[20,26,.59,42,12],mL:1,mR:1};
   let poses=[
    [{q:[-.05,.68,-.14],qr:[8,47,3],t:[9,16,4],c:[-6,-22,0],R:[2,17,.57,69,20],L:[21,-40,.61,50,24]},{q:[0,.79,.15],qr:[7,-45,0],t:[6,-23,0],c:[-4,30,0],R:[5,43,.59,51,12],L:[4,4,.998,37,-9],mL:.03,sL:7}],
    [{q:[0,.57,-.12],qr:[25,-32,4],t:[17,-15,10],L:[55,-72,.91,21,20],R:[29,-8,.61,66,10],mL:.15,mR:.1},{q:[0,.65,.11],qr:[2,55,-9],t:[12,27,4],c:[-10,-27,-1],L:[19,33,.95,28,10],R:[65,40,.88,74,8],mL:.09,sL:9,mR:.28}],
    [{q:[0,.71,-.04],qr:[7,1,0],t:[17,0,0],c:[12,0,0],L:[-9,21,.52,40,21],R:[-6,-21,.56,42,-13],mL:.33,mR:.33},{q:[0,.87,.1],qr:[-6,-7,0],t:[-4,0,0],c:[-4,2,0],L:[7,-50,.97,19,-36],R:[7,47,.98,26,35],mL:.01,mR:.01,sL:8,sR:8}]
   ][k];
   return C0({membro:'Left',forte:true,mira:false,rapido:[54,59,42][k],ferro:true},[0,opening],[.68,poses[0]],[1,poses[1]],[1.24,poses[1]],[2,{}]);
 }

 ka.acoes=()=>{
  const r=old(),p=mo({...oF,formas:{..._F.formas,...vF.formas,...oF.formas},acoes:{...rF.acoes,...oF.acoes,habilidade:ability(0)}},det),q=mo({...LL,formas:{..._F.formas,...vF.formas,...LL.formas},acoes:{...LL.acoes,habilidade:ability(2)}},pol);
  for(const a of [p,q]){a.surge=r.posturas[3].surge||r.posturas[1].surge;a.desliga=r.desliga||r.posturas[3].desliga;r.posturas.push(a)}
  return r
 };
}
const codigoFx=(()=>{
 const vi=Ri, ZD=v5, El=$s;
 const Trio={get:i=>({colors:ktPower(i,false),style:i===3?'chamas':'trovao'})};
const ktAsh=['#ff6216','#ffc53a','#fff3bf'],ktVoid=['#32195f','#9447f8','#e8d6ff'];
const ktNorth=['#3272ff','#a8d8ff','#ffffff'],ktSouth=['#ff2744','#ff9689','#fff4eb'];
const ktPower=(i,blue)=>i===3?ktAsh:i===4?ktVoid:blue?ktNorth:ktSouth;
const ktPaint=(i,blue)=>i===3?'chamas':i===4?'sombra':blue?'trovao':'poloSul';
const ktClocks=new WeakMap();
function ktPonto(b,j){return b.osso(j,vi())}
function ktSinal(x,p,dir,cores,peso=1){
 x.placa(p,dir,cores[0],.08,.68*peso,.19);
 x.centelhas(p,Math.floor(5*peso),cores,{f:5.4,t:.09,dir,d:.29,g:3,alonga:1.7});
}
// A esfera e a cauda usam as mesmas malhas e os mesmos sombreadores do feixe de Chamas.
// A cabeça acompanha as posições já resolvidas pelo projétil do jogo.
function ktRajada(x,origem,dir,show=false){
 const group=new Te(),beam=XL(x.tomDoFogo()),core=P5(x.tomDoFogo()),tail=P5(x.tomDoFogo());
 const shot={dist:0,done:false},axis=dir.clone().normalize();
 group.quaternion.setFromUnitVectors(vi(0,0,1),axis);group.add(beam.g,core.g,tail.g);
 group.position.copy(origem);
 let fade=0;
 x.nasceNaCor(group,.44,(t,dt)=>{
   const s=t*.44;
   if(show){shot.dist=Math.min(1.32,s*11.6);shot.done=s>=.114}
   if(shot.done||s>.29)fade=Math.min(1,fade+dt*7.8);
   const k=(show?.57:1)*(1-fade)*(.77+.23*Math.min(1,s/.06)),len=Math.max(.012,Math.min(shot.dist,2.46)*(1-fade));
   group.visible=k>.025;
   group.position.copy(origem).addScaledVector(axis,shot.dist-len);
   beam.poe(.35*k,len,dt);core.g.position.z=len;core.poe((.53+.045*Math.sin(73*s))*k,dt);
   tail.poe(.34*k,dt);
 });
 x.placa(origem,axis,ktAsh[1],.1,show?.53:1.16,.26);x.brasas(origem,7,{dir:axis,f:5,d:.31});
 return shot
}
function ktExplode(x,g,dir,show=false){
 x.explode(g,show?.39:1.07,dir);
 x.placa(g,dir,ktAsh[2],.21,show?.61:1.49,.26);
 const ground=g.clone().setY(.01);
 if(!show)x.geiser(ground,.47,1.66,.41,.025);
 x.anel(ground,ktAsh[1],.24,show?1.4:2.05,.39,{chao:true,lados:8});
}
// O rastro de fase se abre em duas lâminas de sombra. Os estilhaços saem no segundo tempo.
function ktCampo(x,centro,src,dir,push,raio,show=false){
 const c=ktPower(5,push),q=centro.clone().setY(.01),edge=show?2.08:raio;
 for(let j=0;j<2;j++){
   const a=.17+j*.28,b=edge*(1-.24*j);
   x.anel(q,c[j],push?a:b,push?b:a,.35+j*.09,{chao:true,lados:8,fino:!!j});
 }
 x.placa(src,dir,c[1],push?.21:show?.67:1.54,push?show?.67:1.54:.21,.27);
 x.clarao(src,c[0],show?.42:1.04);
 for(let j=0;j<8;j++){
   const th=j*Math.PI/4+.14,v=vi(Math.cos(th),0,Math.sin(th)),side=vi(v.z,0,-v.x);
   const inner=q.clone().addScaledVector(v,.58).setY(.085);
   const outer=q.clone().addScaledVector(v,edge*(j%2?.56:.78)).setY(.095);
   const start=push?inner:outer,end=push?outer:inner;
   x.raio(start,end,{cores:c,larg:j%2?.046:.074,torto:.158,dur:.26+.054*(j%3),ramos:j%2?0:1,chao:true});
   const drift=push?v:v.clone().negate();
   x.estilhaca(start.clone().addScaledVector(side,.13),3,c,{dir:drift,f:show?4:8.1,d:.36,t:.083,alonga:2.25,cima:.65,g:2});
 }
}
function ktLigacao(x,src,goal,dir,push){
 const c=ktPower(5,push);
 const a=push?src:goal,b=push?goal:src;
 x.relampago(a,b,c);
 const side=vi(dir.z,0,-dir.x);
 for(const s of [-1,1]){
    const m=a.clone().lerp(b,.5).addScaledVector(side,s*.27);
    m.y+=s*.46;
    x.raio(a,m,{cores:c,larg:.052,torto:.073,dur:.19,ramos:0});
    x.raio(m,b,{cores:c,larg:.046,torto:.095,dur:.19,ramos:0});
 }
 ktSinal(x,goal,dir,c,1.46);
}
function ktSolta(x,i,p,dir,show=false){
 if(i===3)ktExplode(x,p,dir,show);
 else if(i===4){ktCorte(x,p,dir,.84);x.dreno(p.clone().setY(0),Math.atan2(dir.x,dir.z),.77)}
 else{
   const q=p.clone().addScaledVector(dir,-1.02);
   ktLigacao(x,q,p,dir,true);
   x.placa(p,dir,ktNorth[1],.12,1.66,.33);
   x.anel(p.clone().setY(0),ktNorth[0],.1,2.73,.37,{chao:true,lados:8});
 }
}
function trioBurst(c,i){
 const f=c.lut,x=c.fx,p=f.p.clone(),cols=Trio.get(i).colors;
 x.anel(p,cols[0],.2,1.9,.32,{chao:true});p.y+=1.23;
 x.centelhas(p,18,cols,{f:4.2,t:.065,d:.38,g:3,raio:.43});
 x.clarao(p,cols[1],1.15);
 if(i===4){x.nevoa(p,8,{f:2,r:.22,cor:ktVoid[1]});x.cristais(p,8,ktVoid,{f:4})}
 if(i===3)x.brasas(p,11,{raio:.49,f:4.2,d:.3});
}
function trioHit(c,a){
 let f=c.lut,t=f.rival;if(!t||t.morto)return;
 if(c.forma===4)c.fire={r:t,left:1.8,tick:.30};
 if(c.forma===5&&!a?.trio&&t.emp){
   let v=t.p.clone().sub(f.p).setY(0).normalize();
   t.emp.addScaledVector(v,c.azul?3.5:-5.6)
 }
}
function trioStep(c,dt){
 const f=c.lut,x=c.fx,i=(c.forma===4?3:c.forma);
 if(f.noChao)c.leap=false;
 c.crush=Math.max(0,c.crush-dt);
 if(c.fire){
  let a=c.fire,t=a.r;
  a.left-=dt;a.tick-=dt;
  if(!t||t.morto||t.fora||f.morto)c.fire=null;
  else if(a.tick<.00001){
   a.tick+=.3;let p=t.p.clone();p.y+=1.23;
   x.brasas(p,3,{raio:.36,f:1.3,d:.41});t.perde(23);
   if(t.hp<=0&&!t.morto)t.cai(t.p.clone().sub(f.p).normalize());
   if(a.left<.01)c.fire=null;
  }
 }
 for(let p of c.trioQueue.slice())if((p.t-=dt)<=0){c.trioQueue.splice(c.trioQueue.indexOf(p),1);if(!f.morto)p.fn()}
 if(c.forma<4||!f.b.raiz.visible||f.morto)return;
 if(i===4&&f.vy< -3.4&&!f.voa&&!f.travado)f.vy=-3.4;
 c.trioTime-=dt;if(c.trioTime>0)return;
 c.trioTime=f.tDash>0?.038:.135;
 const left=f.b.osso('LeftHand',vi()),right=f.b.osso('RightHand',vi()),col=Trio.get(i).colors;
 if(i===3){
  x.brasas(right,2,{raio:.1,f:1.4,d:.25});
  if(f.tDash>0){x.chama(f.p.clone().setY(.23),4,{f:1.2,d:.21,t:.19}); x.centelhas(f.p,6,col,{f:3.6,d:.24,g:3,t:.058})}
 }else if(i===4){
  let p=f.p.clone();p.y+=.22;
  x.nevoa(p,f.tDash>0?3:1,{r:f.tDash>0?.22:.12,d:.45,cor:ktVoid[1],raio:.23});
  if(f.tDash>0)x.nevoa(f.p.clone().setY(1.56),3,{r:.2,dir:f.dirDash.clone().negate(),d:.39,f:2.8,cor:ktVoid[1]});
 }else{
  const blue=Math.random()>.5,hand=blue?left:right,elbow=f.b.osso(blue?'LeftForeArm':'RightForeArm',vi());
  x.raio(elbow,hand,{cores:ktPower(5,blue),larg:.021,dur:.13,torto:.084});
 }
}
function trioAttack(c,a){
 const f=c.lut,i=(c.forma===4?3:c.forma),x=c.fx,t=f.rival,dir=ZD(f.dir),p=f.p.clone(),d=Trio.get(i);
 if(!d)return;
 const colors=d.colors,after=(s,fn)=>c.trioQueue.push({t:s,fn}),valid=()=>!!t&&!t.fora&&!t.morto&&t.p.y<2.35&&t.invuln<=0;
 const hit=(v,opt)=>{
   if(!valid())return;
   let center=t.p.clone().add(vi(0,1.24,0));
   let type=t.ferir(a.dano,v,true,center,false,{...a,estilo:d.style,resto:13,...opt});
   if(type==='acertou')f.conectou({...a,trio:true});
   return type
 };
 f.b.carga=.65;
 if(i===3){
  c.som('explosao',f);c.treme(.21);
  let start=p.clone().addScaledVector(dir,.42);start.y+=1.42;
  const at=ktPonto(f.b,'LeftHand');
  const ori=start.clone().lerp(at,.36),shot=ktRajada(x,ori,dir);
  x.clarao(ori,colors[1],.74);
  let ended=false;
  for(let j=0;j<17;j++)after(j*.016,()=>{
   if(ended)return;
   let g=start.clone().addScaledVector(dir,.49*j);
   shot.dist=Math.max(.01,g.clone().sub(ori).dot(dir));
   x.chama(g,2,{f:1.62,d:.155,t:.21});x.brasas(g,2,{f:2.3,d:.26,raio:.22});
   if(j%3===0)x.centelhas(g,3,ktAsh,{dir,f:5,d:.24,t:.082,alonga:1.8,g:3});
   if(j===16)shot.done=true;
   if(!valid()||Math.hypot(t.p.x-g.x,t.p.z-g.z)>t.nat.raio+.4)return;
   ended=shot.done=true;ktExplode(x,g,dir);
   let result=hit(dir,{empurra:16,quebra:c.crush>0,parede:true});
   c.crush=result==='defendeu'?4.2:0;c.treme(.21);
  });
 }else if(i===4){
  const length=Math.min(7,Math.max(3.1,(t?f.distancia():4)+1.54));
  const dest=p.clone().addScaledVector(dir,length);
  x.espectro(f.b);
  f.invuln=Math.max(.25,f.invuln);f.p.copy(dest);f.prende();f.encara(60);f.b.raiz.rotation.y=f.dir;c.som('esquiva',f);
  let line=f.p.clone().sub(p),dist=line.length();line.normalize();
  ktFase(x,p,f.p,line);
  after(.185,()=>{
    c.som('ruptura',f);if(!valid())return;
    const dif=t.p.clone().sub(p).setY(0),proj=Vt(dif.dot(line),0,dist);
    if(dif.addScaledVector(line,-proj).length()>t.nat.raio+1.01)return;
    let g=t.p.clone().setY(1.15);
    ktCorte(x,g,line);
    hit(t.p.clone().sub(f.p).setY(0).normalize(),{empurra:4.5,tonteia:.41});c.treme(.16);
  })
 }else{
  const push=c.azul, palette=ktPower(5,push);c.azul=!c.azul;
  const src=ktPonto(f.b,push?'LeftHand':'RightHand'),radius=5.1;
  c.som('estala',f);c.treme(.18);
  ktCampo(x,p,src,dir,push,radius);
  if(valid()&&f.distancia()<=radius+t.nat.raio){
    let v=t.p.clone().sub(p).setY(0),dist=v.length();v.normalize();
    ktLigacao(x,src,t.p.clone().setY(1.36),v,push);x.percorre(t.b,palette,3,{larg:.044,dur:.2});
    if(hit(v,{arteTrio:ktPaint(5,push),empurra:push?22:0,parede:push,tonteia:push?0:.39})==='acertou'&&!push)t.emp.copy(v).multiplyScalar(-Math.max(0,dist-1.55)*8);
  }
 }
}
function trioGrab(c,t,time,cut,once,free,damage,a,v,r){
 const f=c.lut,x=c.fx,i=(c.forma===4?3:c.forma),d=Trio.get(i),u=El(time/Math.max(.2,cut));
 if(!a.trio){a.trio=f.p.clone();a.enemy=t.p.clone();c.som('agarrar',f)}
 let base=a.trio.clone(),dir=ZD(a.dir);
 f.b.segura={em:{Left:['Spine2',.91,0,0,.08],Right:['LeftArm',.72,0,.02,0]}};
 if(i===4){
   let through=El((u-.12)/.73);
   f.p.copy(base).addScaledVector(dir,2.1*through);f.prende();f.dir=a.dir+Math.PI*through;f.b.raiz.rotation.y=f.dir;
   t.p.copy(base).addScaledVector(dir,1.08);t.dir=a.dir+Math.PI;
   if(once(.1,1)){x.espectro(f.b);x.nevoa(t.p.clone().setY(1.1),9,{dir,r:.22,cor:ktVoid[1]});x.veu(f,'implode',{membro:'Right'})}
 }else{
   t.p.lerpVectors(a.enemy,base.addScaledVector(dir,(i===3?.94:.89)+.17*(1-u)),El(time/.22));
   t.dir=a.dir+Math.PI;
   if(i===3&&once(cut*.4,1)){let q=t.p.clone().setY(1.1);x.anel(q,ktAsh[1],1.2,.1,.31);x.brasas(q,10,{f:3.2,d:.42,raio:.24})}
   if(i===5){t.p.y=Math.sin(u*Math.PI)*.25;if(once(cut*.28,1)){x.anel(t.p,ktSouth[0],1.85,.12,.33,{chao:true,lados:8});ktLigacao(x,ktPonto(f.b,'RightHand'),t.p.clone().setY(1.45),dir,false)}}
 }
 t.b.raiz.rotation.y=t.dir;
 if(!once(cut,3))return;
 free();let p=t.p.clone().setY(1.22);
 if(i===4)dir.negate();
 ktSolta(x,i,p,dir);c.treme(.22);c.som(i===3?'explosao':i===4?'ruptura':'estala',f);
 const res=t.ferir(damage,dir,true,p,false,{estilo:d.style,hs:8,final:true,...(i===3?{lanca:8.5,empurra:4}:i===4?{tonteia:.51,empurra:2.8}:{lanca:3.7,parede:true,empurra:26})});
 if(res==='acertou'){if(i===4)f.cura(245);if(i===3)trioHit(c,{});}
}


 return {burst:c=>trioBurst(c,c.forma===4?3:5),hit:trioHit,step:trioStep,attack:trioAttack,grab:trioGrab}
})();

ea.vael = { nome: "Vael", apelido: "Senhor do Vazio", tipo: "Vazio \xB7 Nega vida, b\xF4nus e habilidades", passiva: ["Nega\xE7\xE3o Parcial", "aperte a defesa no instante em que h\xE1 algo para negar: ele se livra de um efeito ruim, tira um b\xF4nus do rival ou cancela a habilidade que o rival est\xE1 come\xE7ando. A janela \xE9 de 0,16 segundo; acertou, espera 5 segundos. Errou, espera 1,4, mas a defesa vale igual. \xC0s vezes, a cada segundo, ele nega sozinho."], ativa: ["Ruptura de Teto", "puxa uma corrente do c\xE9u, fere e fecha um cadeado em cima da vida que o rival tem naquele instante. At\xE9 o fim do round, cura nenhuma passa dali. Usar de novo tranca mais embaixo. O dano \xE9 10% menor que o de uma habilidade comum."], efeitos: ["ruptura"], carga: ["#c6cfdb", "#ff2a1e"], vida: 9800, mitiga: 0.105, escala: [1, 0.9, 0.78, 0.66, 0.54, 0.4], custoH: 45, esperaH: 9, velocidade: 0.98, armadura: false, raio: 0.6, alcance: 0.12, nega: { janela: 0.16, espera: 5, erra: 1.4, chance: 0.08, cada: 1, interna: 15 }, ruptura: { alcance: 13 }, desdem: { espera: 2.8, longe: 2.4, caiu: ["desdem_gravata", "desdem_levanta", "desdem_unhas"], tedio: ["desdem_unhas", "desdem_gravata"], ofendido: ["desdem_gravata"] }, terror: { nome: "Teto Baixo", cena: "teto", cam: { r: 9.6, y: 0.8, mira: 2.6 }, crava: 0.02, cresce: 0.02, abre: 2.02, solta: 3.9, energia: 34, raio: 9, dura: 4.5, lento: 0.74, fraco: 0.85 }, estilo: "vazio", guarda: { com: "palma", reduz: 0.7, sobe: 5, aparo: 7, folga: 12, rende: 16, cor: "#ff3a2a" }, esquiva: { quadros: 21, dist: 3.7, livre: 13, encara: true, efeito: "vazio" }, agarra: "colapsa", acoes: () => mo(fF, Ea.vael), conjuntos: { "Senhor do Vazio": gA(), "Meia-Noite": gA({ pele: "#1c2036", rosto: "#c9d0dc", carne: "#cfd8ea", energia: "#5ab4ff", brincos: ["luas"], ombreira: ["dragonas"], broche: ["olho"], colar: ["tres"] }), "Vinho Velho": gA({ pele: "#3d1620", rosto: "#d2c4b8", carne: "#ece2d6", energia: "#ff5a3a", corrente: ["relogio"], colar: ["chave"], broche: ["cadeado"] }), Carcereiro: gA({ pele: "#2b2a30", rosto: "#c4bfbc", carne: "#d5d3d8", energia: "#ffb23a", brincos: ["chaves"], corrente: ["chaveiro"], costas: ["xis"], punhos: ["grilhoes"], cinto: ["fecho"], joelheira: ["estrela"] }), "Marfim e Ferro": gA({ pele: "#b9b1a2", rosto: "#dcd4c6", carne: "#2a2730", energia: "#ff2a1e", ombreira: ["dragonas", "#c9963c"], topo: ["diadema", "#c9963c"], cinto: ["fecho"] }), "Cinza de Luto": gA({ pele: "#4c4a50", rosto: "#bdb8b6", carne: "#d5d3d8", energia: "#c9a0ff", topo: ["chifres"], punhos: ["renda"], brincos: ["luas"] }), "Verde Absinto": gA({ pele: "#1e2f28", rosto: "#cfcab8", carne: "#e6e6d6", energia: "#8dff5a", corrente: ["relogio"], broche: ["olho", "#c9963c"], punhos: ["renda", "#c9963c"] }), "Cadeado de Ouro": gA({ pele: "#1b191c", rosto: "#e0cfa2", carne: "#f0e3bd", energia: "#ffc65a", acabamento: "polido", ombreira: ["estrelas", "#c9963c"], topo: ["diadema", "#d8a94e"], colar: ["chave"], costas: ["xis", "#c9963c"], joelheira: ["estrela", "#c9963c"], cinto: ["fecho"] }) }, rival: { ...gA({ pele: "#2a1a1e", rosto: "#bfb4ae", carne: "#c9c2c4", energia: "#ff6a2a" }), contra: Fr }, fixos: ["cabelo"], sem: { cabelo: "Careca" }, abas: { pele: "Casaco", rosto: "Osso", junta: "Pele", energia: "Olho", carne: "Juba", cabelo: "Cabelo", brincos: "Brincos", broche: "Broche", colar: "Colar", casaco: "Barra do casaco", corrente: "Corrente", aneis: "An\xE9is", topo: "Cabe\xE7a", ombreira: "Ombros", punhos: "Punhos", cinto: "Cinto", costas: "Peito e costas", joelheira: "Joelhos" }, paletas: { pele: ["#232023", "#1c2036", "#3d1620", "#b9b1a2", "#4c4a50", "#1e2f28", "#1b191c", "#2f2a44"], rosto: ["#cfc8c4", "#c9d0dc", "#d2c4b8", "#dcd4c6", "#bdb8b6", "#e0cfa2", "#8f8a94"], junta: ["#4a342e", "#6b4a36", "#8a6248", "#b98a6a", "#d9b292", "#33262a", "#3a3f52"], energia: ["#ff2a1e", "#ff6a2a", "#ffc65a", "#5ab4ff", "#6fe6ff", "#c9a0ff", "#8dff5a", "#ffffff"], carne: ["#e2dfe1", "#cfd8ea", "#ece2d6", "#2a2730", "#d5d3d8", "#f0e3bd", "#a83a3a", "#6d6a8c"], "": ["#c9c5c8", "#8f8a94", "#d29a3c", "#4a342e", "#232023", "#5a1a20", "#2a3a6a"] } };
const bufOn=["@@arte/084.webp@@","@@arte/085.webp@@","@@arte/086.webp@@","@@arte/087.webp@@","@@arte/088.webp@@"],bufOff=["@@arte/089.webp@@","@@arte/090.webp@@","@@arte/091.webp@@"],kaArt={"d":"@@arte/092.webp@@","p":"@@arte/093.webp@@","do":"@@arte/094.webp@@","po":"@@arte/095.webp@@","dh":"@@arte/096.webp@@","ph":"@@arte/097.webp@@"};
const bufoHeart=bufOn[0],bufoBat=bufOn[3];
{
const robe=N1({pele:"#301923",junta:"#291829",rosto:"#f3ead6",energia:"#cb0009",provoca:"propria"});
const {navalha,vulto,execucao,abre,lamina,traje,terror,...base}=ea.laminar;
const {remate:oldRemate18,...cap}=BP;
// Unique court gestures. Time in seconds, angles in the rig's own IK convention.
function poseCorte18(time,q,hips,chest,head,right,left,wrists=[0,0],feet=0,pause){
 let k=feet,leg=[.125,.19+.075*k,8,.5,10],rear=[.13,-.17-.07*k,29+7*k,k*7,9];
 return [time,{q,qr:hips,t:chest,c:head,olho:.22,R:right,L:left,sR:wrists[0],sL:wrists[1],mR:.19,mL:.14,pE:leg,pD:rear},pause]
}
const cartaGesto18=(()=>{
 let P=poseCorte18,rest=[74,-58,.90,42,11],chest=[-34,-15,.51,34,64,0,-18];
 return F0(1.95,{},
 [0,{}],
 P(.17,[-.025,.82,-.035],[11,-27,-1],[13,-14,-3],[-8,25,15],[-32,-19,.56,38,52], [70,-32,.88,42,19],[5,1]),
 P(.39,[-.02,.952,-.04],[-5,8,-4],[-8,18,-6],[4,-17,-13],[45,16,.79,52,-16,0,-21],chest,[14,2],.3),
 P(.58,[.02,.924,.035],[0,11,-1],[-4,22,-3],[-7,-11,21],[32,1,.85,45,-27,0,-24],[-18,-18,.54,30,32],[7,3],.4),
 P(.76,[0,.865,-.04],[6,3,4],[9,10,10],[5,-18,18],[23,-23,.71,46,20],rest,[2,0],.45),
 P(.94,[.008,.957,.027],[-4,18,0],[-8,16,7],[-18,-18,4],[24,36,.94,50,-38,0,-19],[93,3,.95,39,11],[22,9],.7,1),
 P(1.12,[0,.945,0],[-5,13,2],[-13,11,-3],[-12,-11,-15],[27,14,.87,53,-15,0,12],[92,-11,.86,46,5],[11,6],.75),
 P(1.37,[0,.864,.04],[17,-8,2],[38,-12,7],[12,16,4],[-44,-19,.53,24,71,0,18],[110,22,.98,52,28],[4,15],1),
 P(1.56,[.005,.85,.07],[17,-12,-1],[38,-8,5],[-20,13,-21],[-47,-14,.52,22,66,0,14],[112,13,.98,51,21],[3,8],1),
 P(1.76,[.013,.924,.004],[1,-4,-2],[4,5,-6],[-12,1,19],[-9,16,.62,38,65],rest,[9,2],.25),
 [1.95,{}])
})()
const cartaFinal18=(()=>{
 const P=poseCorte18,L=[70,-51,.89,40,33],C=[-36,-15,.53,25,65,0,8],W=[94,6,.94,52,18],L2=[89,-22,.89,44,21];
 return {de:0,dur:6.3,quadros:[
 [0,{}],
 P(.27,[-.018,.87,-.01],[8,-20,5],[8,-9,4],[15,6,-12],[-43,-22,.49,22,66],[-36,-25,.54,30,65],[3,3]),
 P(.52,[0,.926,.01],[-4,6,-4],[-5,14,-4],[9,-16,19],[54,6,.80,46,-18,0,-26],C,[11,0],.5),
 P(.86,[0,.94,.04],[-3,14,-6],[-5,19,-6],[-5,-17,13],[58,10,.84,50,-23,0,-21],[51,-28,.86,41,26],[14,4],.6),
 P(1.12,[0,.87,-.047],[6,-26,3],[8,-21,9],[-6,24,5],[72,10,.70,61,3,0,18],[24,4,.74,43,12],[12,6],.7),
 P(1.39,[.035,.802,.155],[9,27,-3],[16,28,-7],[-8,-24,9],[4,3,.995,52,-11,0,12],[106,-16,.93,47,15],[13,3],1,1),
 P(1.56,[.043,.786,.166],[12,31,-5],[17,29,-9],[-9,-26,2],[-17,-11,.91,49,20,0,17],[110,-11,.92,53,19],[9,3],1),
 P(1.93,[.012,.90,.036],[3,16,-2],[2,12,-3],[-2,-9,14],[26,17,.85,41,23],L2,[10,1],.85),
 P(2.23,[0,.947,-.04],[-4,5,0],[-12,1,0],[-7,1,2],[65,31,.94,52,-25],[63,30,.96,49,-27],[15,15],.8),
 P(2.49,[0,.949,-.025],[-5,2,0],[-10,3,0],[-9,1,0],[77,41,.92,51,-24],[77,41,.92,51,-24],[17,17],.8),
 P(2.68,[0,.774,.12],[14,1,0],[18,0,2],[-4,-2,4],[-21,-5,.84,36,54],[-21,-5,.84,36,54],[4,4],.95,1),
 P(2.9,[.012,.815,.082],[9,3,2],[13,2,4],[-14,-1,16],[-21,-3,.81,36,54],[-21,-3,.81,36,54],[5,5],.9),
 P(3.43,[0,.941,-.03],[-3,7,1],[-7,8,-5],[-6,-10,-15],[39,11,.88,47,-33],C,[13,3],.6),
 P(3.72,[.014,.896,.065],[4,21,-4],[6,11,-7],[-4,-18,3],[10,7,.98,52,-37],L2,[11,2],.6),
 P(4.18,[-.02,.93,-.053],[-4,9,-5],[-8,14,-5],[2,-20,14],[43,11,.79,39,-18,0,-19],L,[11,0],.42,1),
 P(4.36,[.003,.89,0],[1,2,-2],[6,8,-3],[12,-21,8],[44,-3,.70,43,-6,0,-16],C,[6,0],.4),
 P(4.75,[0,.94,0],[-2,11,0],[-7,11,-6],[4,-25,21],[54,14,.76,40,-23,0,-20],C,[12,0],.42),
 P(4.99,[0,.865,.022],[5,8,6],[8,9,7],[10,-18,11],[29,-16,.68,47,26],L,[4,0],.45),
 P(5.19,[.015,.973,.018],[-7,13,0],[-13,6,0],[-12,-12,1],[62,46,.98,50,-27],W,[23,13],.68,1),
 P(5.42,[0,.938,.03],[-4,6,0],[-9,3,0],[-7,-2,-11],[84,12,.97,46,5],[88,14,.97,46,4],[12,15],.84),
 P(5.81,[0,.86,.04],[22,-12,1],[51,-16,5],[17,14,-4],[-47,-17,.49,22,57,0,14],[111,24,.94,48,7],[3,14],.95),
 P(6.13,[0,.853,.035],[20,-13,1],[45,-15,4],[-18,9,-17],[-45,-17,.49,22,57,0,14],[108,14,.92,48,11],[3,10],.96)
 ]}
})()

const remate=cartaFinal18;
const vitrine={q:[0,.991,0],qr:[0,0,0],t:[-1,0,0],c:[3,0,0],olho:0,L:[84,-73,.981,47,23],R:[84,-73,.981,47,23],sL:0,sR:0,mL:.18,mR:.18,pE:[.084,0,10,0,6],pD:[.084,0,10,0,6]};
// The entrance track starts one second into the gate sequence.
const ato19=(()=>{
 const p=(t,q,j,k,h,a,b,w,leg,hold)=>poseCorte18(t-1,q,j,k,h,a,b,w,leg,hold),
 loose=[83,-68,.92,43,-12],cross=[-42,-19,.55,47,55,0,24],curl=[-12,-35,.51,39,57],arm=[94,7,.965,44,-25,0,15],
 air=(row,l,r)=>{row[1].pE={ar:l,ponta:39};row[1].pD={ar:r,ponta:34};return row},
 hang=[6,-79,.982],other=[-12,-67,.91];
 return F0(8.19,{},
 [0,{}],
 air(p(1.65,[0,.94,0],[-3,0,-1],[1,1,1],[27,1,7],cross,cross,[13,9]),hang,other),
 air(p(2.48,[0,.93,-.03],[-4,-4,3],[2,3,-1],[19,-2,9],cross,cross,[15,9]),hang,other),
 air(p(2.94,[0,.96,.03],[1,5,3],[-3,-5,-2],[-5,8,-18],[-30,-21,.53,38,36],[53,-45,.85,43,-33],[10,2]),hang,other),
 air(p(3.27,[0,.95,.01],[-3,4,-2],[-1,-13,2],[-9,5,-14],[69,-23,.93,41,-18],[110,-8,.95,39,-24],[14,10]),hang,other),
 air(p(3.52,[0,.89,-.07],[9,21,1],[20,-6,-11],[24,-21,-2],curl,cross,[12,5]),[13,-38,.74],[7,-61,.89]),
 air(p(3.88,[0,.85,.05],[17,-21,4],[31,-8,-8],[27,12,3],[-31,-12,.6,26,45],[66,-33,.77,62,20],[4,0]),[16,2,.65],[28,-18,.63]),
 air(p(4.17,[.01,.89,.08],[2,-15,1],[14,-5,-10],[11,18,13],[77,-8,.96,51,-15],[101,32,.99,34,-20],[14,12]),[21,-39,.73],[16,-69,.91]),
 p(4.39,[0,.96,.02],[0,-17,0],[15,-11,13],[8,23,17],[21,-50,.91,40,-13],[110,9,.97,50,-13],[7,9],.82),
 p(4.55,[.02,.55,.16],[33,-22,8],[50,-18,-2],[21,30,5],[12,-65,.94,52,1],[128,10,.99,36,18],[4,7],1,1),
 p(4.76,[.02,.61,.14],[28,-18,4],[45,-17,2],[22,26,14],[24,-63,.96,52,-11],[119,-7,.92,36,14],[6,1],1),
 p(5.04,[.02,.64,.14],[27,-15,4],[41,-18,0],[-14,30,19],[28,-65,.95,46,-11],[117,-12,.93,36,8],[3,2],1),
 p(5.38,[0,.78,.11],[17,3,0],[24,5,-2],[11,-4,13],cross,cross,[14,12],.95),
 p(5.72,[0,.977,0],[-5,10,1],[-12,2,-1],[-19,-9,-7],[83,22,.98,42,-21],[94,15,.99,43,-27],[16,17],.96,1),
 p(6.13,[0,.959,.02],[-4,-1,-1],[-7,-9,4],[-7,13,13],arm,[97,2,.98,45,-31],[9,17],.9),
 p(6.51,[0,.941,.01],[-1,-15,1],[-4,-9,-1],[-3,26,17],[80,-2,.92,46,-21],arm,[14,13],.86),
 p(6.83,[0,.856,.08],[11,-14,-2],[17,1,3],[8,20,-15],[-34,-5,.61,34,29],[-44,-19,.58,42,45],[5,3],.9),
 p(7.16,[0,.912,.045],[5,11,1],[11,16,1],[14,-19,-19],[4,18,.59,38,51,0,-14],[89,-39,.93,42,24],[15,2],.6),
 p(7.64,[0,.941,.05],[1,12,0],[9,15,5],[-2,-21,-14],[-1,18,.56,41,66,0,-20],loose,[11,6],.61),
 p(7.99,[0,.938,.02],[3,8,0],[5,11,-8],[-3,-19,22],[33,27,.78,38,-39,0,22],[78,-46,.94,31,18],[12,9],.64),
 p(8.35,[0,.88,.12],[10,24,-4],[19,16,-1],[-11,-34,13],[-5,8,.97,40,-7,0,18],[108,-2,.95,39,2],[11,3],1,1),
 p(8.61,[0,.88,.14],[9,26,-6],[16,18,0],[-8,-29,4],[-5,3,.94,46,-24],[101,-24,.92,42,14],[9,5],1),
 p(8.92,[0,.94,-.05],[0,-21,0],[-3,-9,-7],[-4,28,-16],[67,-15,.83,32,38],[22,-27,.77,51,19],[3,5],.7),
 [8.18,{}])
})()

const poses={...cap,remate,chegada:{...cap.chegada,entrada:ato19,pose:{propria:true,dur:Infinity,quadros:[[0,vitrine]],jeito:(r,t)=>{r[T0.ti]+=.85*Math.sin(t*2.3);r[T0.hi]-=.7*Math.sin(t*2.3);r[T0.ht]+=2.1*Math.sin(t*1.15)}}},guarda:{...cap.guarda,c:[-8,-5,14],L:[12,8,.65,45,70],R:[43,-23,.73,70,30]},acoes:{...BP.acoes,
habilidade:C0({membro:"Ambos",mira:false},[0,{}],[.46,{q:[0,.86,0],t:[9,0,2],c:[11,6,15],L:[-15,37,.43,19,54],mL:.15,R:[60,-36,.88,52,15]}],[1,{q:[0,.7,0],t:[21,-12,6],L:[-40,-18,.7,32,60],R:[-24,-27,.73,32,60]}],[1.95,{q:[0,.94,0],t:[-13,3,0],c:[-20,6,-9],L:[85,34,.99,32,60],R:[86,36,.99,32,60],mL:0,mR:0}],[2.45,{L:[95,0,.9,30,60],R:[95,0,.9,30,60]}],[3,{}]),
cartas:C0({membro:"Ambos",mira:false},[0,{}],[.36,{t:[11,14,4],L:[40,15,.7,38,0],R:[40,15,.7,38,0],mL:0,mR:0}],[.84,{q:[0,.77,0],t:[-7,-38,0],R:[108,18,.77,24,10],L:[-12,20,.76,50,30]}],[1,{t:[15,35,3],R:[-16,17,.99,65,60],L:[75,22,.61,26,30]}],[1.6,{t:[-4,42,0],L:[95,25,.8,27,40],R:[15,6,.8,45,50]}],[1.94,{q:[0,.71,.11],t:[20,-34,-9],L:[-9,8,.99,62,55],R:[97,-26,.91,35,60]}],[2.5,{c:[0,5,16],L:[54,0,.73,15,0],R:[54,0,.73,15,0],mL:0,mR:0}],[3,{}]),
arremessar:F0(1.46,{solta:1.01},[0,{}],[.12,{q:[0,.59,.07],t:[32,29,-18],L:[12,16,.87,40,40],R:[95,-40,.89,50,30]}],[.27,{q:[0,.87,0],t:[10,-7,6],L:[11,9,.96,40,50],R:[10,9,.97,40,50]}],[.39,{t:[-8,5,-7],L:[0,10,.62,42,50],R:[-10,10,.61,42,50]}],[.47,{q:[0,.84,.03],t:[25,0,8],c:[20,-14,15]}],[.76,{q:[0,.85,.03],t:[27,2,7],c:[23,-14,14]}],[.92,{q:[0,.77,0],t:[-12,0,0],pE:{ar:[10,0,.54],ponta:15},pD:{ar:[10,0,.54],ponta:15}}],[1.03,{q:[0,.82,0],t:[-23,0,0],pE:{ar:[10,-5,.99],ponta:15},pD:{ar:[10,-5,.99],ponta:15},L:[80,5,.96,37,55],R:[80,5,.96,37,55]}],[1.24,{q:[0,.69,0],t:[19,5,-9],pE:{ar:[14,-30,.68]},pD:{ar:[8,-64,.84]}}],[1.46,{}]),
gesto_propria:cartaGesto18}};
Ea.bufo={...Ea.laminar,SSS:Z("corteX",[7,5,14],320,3,4,-3,{marca:true,lanca:5.9}),SCS:Z("corteH",[7,5,16],350,4,4,-4,{marca:true}),SSC:Z("queixada",[7,5,11],260,3,7,-4,{lanca:7.3,empurra:1.5}),SSCF:Z("cartas",[11,9,18],0,3,0,-6,{cartas:true}),CC:Z("meiaLua",[9,5,13],270,3,5,-3,{empurra:1.35,derruba:false}),CCF:Z("calcanhar",[10,6,18],480,5,0,-7,{derruba:true,alc:.35,perto:.25}),CSF:Z("calcanhar",[11,6,20],430,5,0,-7,{derruba:true}),SF:Z("pinca",[10,5,18],380,4,0,-5,{empurra:6,marca:true}),EF:Z("rasteira",[8,5,18],350,3,0,-5,{derruba:true}),DF:Z("voadora",[12,7,23],480,5,0,-8,{avanca:10,derruba:true}),PCF:{...Ea.laminar.PCF,marca:true},H:[Z("habilidade",[13,4,7],0,0,0,0)],A:[9,4,24],danoA:900};
Ez.bufo=[["SSS","Sorriso Rasgado"],["SCS","Quebra de Etiqueta"],["CCF","Roda da Corte"],["CSF","Abaixe a Cabeça"],["SSCF","Baralho da Meia-Noite"],["SF","Palmas para Você"],["DF","Entrada Triunfal"],["EF","Errei de Propósito"],["PCF","Salto do Arlequim"],["H","Enxame Vampiro"]];
ea.bufo={...base,terror:{...terror,nome:"Cortina de Sangue"},nome:"Arlequim",apelido:"Vampiro da Corte",tipo:"Vampiro · Ilusão",passiva:["Marca do Banquete","Cortes finais melhoram a cura da mordida. Após esquiva perfeita, Soco avança e recupera energia. Abaixo de 25% de vida, o próximo enxame custa 25."],ativa:["Enxame Vampiro","Por 10 s, use H para trocar com um morcego na direção escolhida. Até 5 trocas. Voar e trocar deixam um clone que atrai a IA. Quem o ataca é lançado ao ar. No voo, Trocar volta ao clone e H pousa."],efeitos:["enxame"],carga:["#ed000a","#060001"],vida:9400,custoH:35,esperaH:0,alcance:.12,guarda:{...base.guarda,com:"ferro"},agarra:"mordida",braco:-.1,acoes:()=>mo(poses,Ea.bufo),fixos:[],conjuntos:{Corte:robe},rival:{...base.rival,contra:Fr},abas:{energia:"Magia"},paletas:{energia:["#ff1648","#da4cff","#ffb45c"]}};
}
const bVerm=["#bc000c","#ff1016","#050001"],bEase=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const bMeshCache=new Map();
function bShape(parent,key,tri){
 if(!bMeshCache.has(key)){
 let v=[],c=[];for(let [hex,...p] of tri){let color=new W0(hex);for(let i=1;i<p.length-1;i++)for(let k of [0,i,i+1]){v.push(...p[k]);c.push(color.r,color.g,color.b)}}
 let g=new ue();g.setAttribute("position",new et(new Float32Array(v),3));g.setAttribute("color",new et(new Float32Array(c),3));bMeshCache.set(key,new k0(g,new it({vertexColors:true,side:2})))}
 let m=bMeshCache.get(key).clone();parent.add(m);return m
}
function bWing(parent){
 const g=new Te();parent.add(g);g.visible=false;
 g.wings=[-1,1].map(s=>{
 let a=[.03,.01,0],b=[.21,.16,.075],c=[.46,.08,.06],d=[.34,.01,0],e=[.31,-.09,-.045],f=[.19,-.035,-.08],h=[.14,-.15,-.14],j=[.03,-.06,-.09];
 let wing=bShape(g,"wing",[["#ff0c13",a,b,c,[.21,.125,.07]],["#100103",a,[.21,.125,.07],c,d],["#640005",a,d,e],["#040102",a,e,f],["#210003",a,f,h],["#080001",a,h,j],["#ae0008",a,[.31,-.08,-.04],f],["#030102",a,b,[.21,.125,.07]]]);wing.scale.x=s;return wing});
 let faces=[];for(let s of [-1,1]){
 let p=[0,-.16,-.04],q=[s*.082,.02,.025],u=[0,.084,.075],w=[0,.008,.125];
 faces.push(["#070102",p,q,u],["#490002",p,q,w],["#120002",q,u,w],["#280002",q,[s*.078,.145,.035],u],["#ff1116",[s*.012,.018,.124],[s*.064,.048,.076],[s*.034,.006,.114]])}
 bShape(g,"body",faces);return g
}
function bFlap(g,x,size){g.visible=true;g.scale.setScalar(size);g.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.2+.72*Math.sin(x)))}
function bKnife(parent){
 const g=new Te();parent.add(g);g.visible=false;let a=[0,0,.44],b=[0,.082,-.05],c=[0,0,-.15],d=[0,-.082,-.05],e=[.044,0,-.04],u=[-.044,0,-.04],tris=[];
 for(let mid of [e,u])tris.push(["#f91017",a,b,mid],["#410004",a,mid,d],["#a40007",d,mid,c],["#050102",b,mid,c],["#f3000e",[0,.15,-.065],[mid[0],0,-.1],[0,-.15,-.065],[0,0,-.19]],["#080102",[0,.025,-.14],[0,-.025,-.14],[0,0,-.32]]);
 bShape(g,"knife",tris);return g
}
// A single small shared back, and one portrait texture per active performer.
let stock18;
function print18(id,old){
 const canvas=old?.image||document.createElement("canvas");
 canvas.width=288;canvas.height=432;
 const c=canvas.getContext("2d"),tex=old||new mi(canvas);
 tex.colorSpace='srgb';tex.anisotropy=2;
 const seal="#ffd480",red="#ed1843",ink="#190b1b",ivory="#fff1ca",wine="#830c2e";
 function poly(color,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=color;c.fill()}
 function loz(x,y,w,h,color){poly(color,x,y-h,x+w,y,x,y+h,x-w,y)}
 function draw(image){
   c.save();c.translate(144,216);
   const frame=(d,fill)=>{
     let x=144-d,y=216-d,k=14;
     poly(fill,-x+k,-y,x-k,-y,x,-y+k,x,y-k,x-k,y,-x+k,y,-x,y-k,-x,-y+k)
   };
   frame(0,ink);frame(4,ivory);frame(10,wine);frame(15,ink);
   let grad=c.createRadialGradient(-21,-36,9,0,0,222);
   grad.addColorStop(0,"#ff2444");grad.addColorStop(.62,"#8f0024");grad.addColorStop(1,"#280b21");
   frame(21,grad);
   for(let k=-3;k<=3;k++)for(let j=-3;j<=3;j++)loz(k*34,j*50+(k%2)*25,16,24,"#26001b42");
   for(let s of [1,-1]){
     c.save();c.scale(s,s);
     c.lineWidth=2;c.strokeStyle=seal;c.beginPath();c.moveTo(-72,-183);c.lineTo(74,-183);c.lineTo(111,-146);c.lineTo(111,128);c.stroke();
     loz(-98,-160,19,27,seal);loz(-98,-160,12,19,ink);loz(-98,-160,7,11,red);
     loz(0,-142,31,38,ink);loz(0,-142,23,29,seal);loz(0,-142,17,22,wine);loz(0,-142,7,12,ivory);
     for(let j of [-1,1]){poly(seal,0,-147,j*63,-167,j*26,-138);loz(j*63,-167,4,7,ivory)}
     c.restore()
   }
   if(image){
     let r=Math.min(205/image.naturalWidth,234/image.naturalHeight);
     c.shadowColor="#160413";c.shadowBlur=12;
     c.drawImage(image,-image.naturalWidth*r/2,-image.naturalHeight*r/2,image.naturalWidth*r,image.naturalHeight*r);
   }else{
     loz(0,0,89,123,seal);loz(0,0,84,117,ink);loz(0,0,71,101,"#ae0b33");
     loz(0,4,56,80,red);
     for(let s of [-1,1]){
       c.save();c.scale(s,1);
       poly(seal,0,-13,48,-61,117,-79,91,-29,96,-3,62,-14,48,12,32,12,0,62);
       poly(ink,0,-9,48,-53,110,-73,84,-29,90,-12,62,-20,44,5,29,6,0,56);
       poly(wine,18,-4,53,-43,88,-57,52,-24);
       poly(ink,0,-12,21,-38,27,5,0,62);
       poly(ivory,4,4,22,-5,14,10,6,10);c.restore()
     }
     loz(0,54,7,16,seal)
   }
   c.restore();tex.needsUpdate=true
 }
 draw();
 if(id&&nV[id]){
   const img=new Image();img.onload=()=>{if(tex.owner18===id)draw(img)};tex.owner18=id;img.src=nV[id]
 }
 return tex
}
function deck18(){
 if(!stock18)stock18={back:print18(),shape:new _o(2/3,1)};
 const group=new Te(),black=new it({map:stock18.back,side:Tt,fog:false,alphaTest:.4,toneMapped:false}),
 face=black.clone(),cards=Array.from({length:11},()=>{
   const m=new k0(stock18.shape,black);group.add(m);m.visible=false;return m
 }), bats=Array.from({length:8},()=>bWing(group));
 return {group,cards,bats,black,face,limpa(){
   for(let x of cards){x.visible=false;x.material=black}
   for(let x of bats)x.visible=false
 }}
}
function stage18(actor,finish){
 const player=actor.f,body=player.b,rival=player.rival,serial=body.vez,action=player.acao;
 const deck=actor.deck18??=deck18(),{group,cards,bats,black,face}=deck;
 deck.limpa();
 if(finish){
   const id=rival.nat.foto||rival.id;
   if(deck.last!==id){face.map=print18(id,deck.portrait);deck.portrait=face.map;deck.last=id}
 }
 const stop=finish?6.29:1.94;
 const show=()=>body.vez===serial&&player.acao===action&&!player.morto&&body.raiz.visible&&(!finish||nt==="finaliza");
 actor.fx.provoca(player,{solta:stop,hora:()=>show()?body.tAcao:null},ctx=>{
   const {fx,cam}=ctx,hand=de(),base=de(),point=de(),aim=de(),shot=de(),end=de(),start=de(),sky=de(),xCam=de(),dir=lt(player.dir),
   right=de(-dir.z,0,dir.x),gold="#ffcb71",paper=["#ff1845","#4b001e","#ffcf7a","#fff5c2"],
   ease=(v,a,b)=>bEase((v-a)/(b-a)),tau=Math.PI*2;
   let last=-1,launched=false,grabbed=false,opened=false,unleashed=false;
   let captured=null;
   function restore(){
     if(!captured)return;
     const {node,scale,y}=captured;node.scale.copy(scale);node.position.y=y;captured=null
   }
   ctx.raiz.add(group);
   ctx.limpa(()=>{restore();if(group.parent===ctx.raiz){group.removeFromParent();deck.limpa()}});
   function card(i,pos,size,twist=0,spin=0,tilt=0,picture=false){
     let m=cards[i];m.visible=size>.008;if(!m.visible)return;
     m.scale.setScalar(size);m.position.copy(pos);
     m.quaternion.copy(cam.quaternion);m.rotateZ(twist);m.rotateY(spin);m.rotateX(tilt);
     m.material=picture?face:black
   }
   function sparkle(pos,size,count){
     fx.clarao(pos.clone(),gold,size*.7);
     fx.centelhas(pos.clone(),count,paper,{f:3.7*size,g:3,t:.056*size,alonga:2,d:.37,raio:.09*size})
   }
   function fan(f,at,power){
     xCam.set(1,0,0).applyQuaternion(cam.quaternion);
     for(let j=-2;j<=2;j++){
       let a=j*.365*f;
       point.copy(at).addScaledVector(xCam,Math.sin(a)*.397*power).addScaledVector(dir,.053).addScaledVector(right,.013*j);
       point.y+=power*(Math.cos(a)*.375-.15);
       card(2+j,point,.46*power,-a-.15,.21+j*.08,.03)
     }
   }
   function bat(index,pow,pos,angle,pitch,roll,time){
     let m=bats[index];if(pow<.02){m.visible=false;return}
     m.position.copy(pos);m.rotation.set(pitch,angle,roll,"YXZ");bFlap(m,time*26+index*1.68,pow)
   }
   function launchBirds(t,a,d,amp,total){
     for(let j=0;j<total;j++){
       let v=Math.min(1,Math.max(0,(t-a-.027*j)/d)),s=j%2===0?-1:1,angle=v*1.6+(.17+j*.84),lift=finish?(-.05+.22*(j%4)):(.1+.26*(j%3)),
       dist=amp*v*(.96+.29*(j%3)),dx=s*dist*(.68+.76*v),dz=finish?dist*Math.cos(angle):dist*(j-1)*1.33;
       point.copy(sky).addScaledVector(right,dx).addScaledVector(dir,dz);
       point.y+=dist*(lift+.115*Math.sin(v*Math.PI))+.07*Math.sin(angle*4);
       bat(j,Math.min(1,amp*.63)*ease(v,0,.16)*(1-ease(v,.60,1)),point,player.dir+Math.atan2(-s,Math.cos(angle)), -.47,s*.5*Math.sin(angle),t)
     }
   }
   function taunt(t){
     let f=ease(t,.20,.44)*(1-ease(t,.62,.83)),startScale=ease(t,.105,.34);
     if(t<.78){
       fan(f,hand,startScale);
       if(last<.32&&t>=.32)sparkle(hand,.64,7)
     }else{
       if(!launched){shot.copy(hand).addScaledVector(dA,.25);launched=true}
       let h=ease(t,.78,1.11);
       point.copy(shot).lerp(player.p,h).addScaledVector(dir,.92*h).addScaledVector(right,.42*h);
       point.y=shot.y+(2.48-shot.y)*h+.42*Math.sin(h*Math.PI);
       card(2,point,.48*(1-ease(t,1.025,1.13)),.84*h,Math.PI*2*h);
       if(t>=1.06){
         if(!unleashed){unleashed=true;sky.copy(point);sparkle(sky,.88,12);ctx.som("esquiva")}
         launchBirds(t,1.06,.63,1.57,3)
       }
     }
   }
   function curtain(t){
     const charge=ease(t,.18,.5);
     if(t<1.3){
       fan(ease(t,.29,.65)*(1-ease(t,.86,1.27)),hand,charge);
       if(last<.43&&t>=.43){sparkle(hand,.7,8);ctx.som("shing")}
       return
     }
     if(!launched){
       launched=true;shot.copy(hand).addScaledVector(dA,.19);
       aim.copy(rival.p).setY(1.52);
       start.copy(aim).addScaledVector(right,-.61).addScaledVector(dir,.27);
       ctx.som("corte");sparkle(shot,.8,9)
     }
     if(t<1.93){
       let h=ease(t,1.30,1.93),wave=Math.sin(h*Math.PI);
       base.copy(shot).lerp(start,h).addScaledVector(right,.48*wave);base.y+=.48*wave;
       card(0,base,.46+2.54*ease(h,.3,1),wave*.68,Math.PI*2*h,.2*wave)
     }
     if(last<1.8&&t>=1.8){
       rival.b.fazer("gesto_susto");ctx.som("susto");fx.soloRubro(rival.p,1.44);ctx.treme(.085)
     }
     if(t>=1.93&&t<3.51){
       let move=ease(t,2.5,2.69),reveal=ease(t,2.64,3.19);
       base.copy(start).lerp(aim,move);base.y+=.06*Math.sin((t-1.93)*5);
       if(t>=2.21&&t<2.64){
         const node=rival.b.corpo;
         captured??={node,scale:node.scale.clone(),y:node.position.y};
         const u=ease(t,2.21,2.64),rise=ease(t,2.21,2.59);
         node.scale.copy(captured.scale).multiplyScalar(1-.93*u*u);
         node.position.y=captured.y+(1.45*u*u+.27*Math.sin(rise*Math.PI))/rival.b.raiz.scale.y;
       }
       if(t>=2.64&&!opened){
         restore();
         opened=true;rival.b.raiz.visible=false;
         ctx.treme(.17);ctx.som("trava");ctx.som("subgrave");
         sparkle(aim,1.62,23);fx.rubro(aim,1.7,false)
       }
       card(0,base,3-.55*reveal,.08*Math.sin((t-1.93)*4),Math.PI*2*reveal,0,reveal>.24)
     }
     if(t>1.62&&t<2.92){
       const spread=ease(t,1.62,2.1),close=ease(t,2.31,2.69),op=spread*(1-ease(t,2.63,2.88));
       for(let j=0;j<10;j++){
         let a=t*5.85+tau*j/10,r=(1.48+.18*Math.cos(j*4))*(1-.89*close);
         point.copy(aim);point.x+=r*Math.cos(a);point.z+=r*Math.sin(a);
         point.y+=(-1.23+2.48*(j/9)+.22*Math.sin(a))*(1-close);
         card(j+1,point,op*.61,-.45+.26*Math.sin(a),a*.79,.23*Math.cos(a))
       }
     }
     if(t>2.59&&t<3.7){
       for(let j=0;j<6;j++){
         let h=tm((t-2.59-j*.032)/.82),a=tau*j/6+h*2.73,rad=(.36+1.74*h);
         point.copy(aim);point.x+=Math.cos(a)*rad;point.z+=Math.sin(a)*rad;
         point.y+=h*(.45+j*.49)-.42;
         bat(j,.75*ease(h,0,.25)*(1-ease(h,.59,1)),point,1.46-a,-.44,.35,t)
       }
     }
     if(t>=3.51&&t<4.21){
       let h=ease(t,3.51,4.21),wave=Math.sin(h*Math.PI);
       if(last<3.51)ctx.som("esquiva");
       end.copy(hand);end.y+=.24;
       base.copy(aim).lerp(end,h).addScaledVector(right,wave*.36);
       base.y+=.54*wave;
       card(0,base,2.45-1.84*h,-.36*wave+.15*h,tau*h,0,true)
     }
     if(t>=4.21&&t<5.35){
       if(!grabbed){grabbed=true;ctx.som("trava");sparkle(hand,.55,6)}
       let h=ease(t,5,5.29);
       base.copy(hand).addScaledVector(right,.045).addScaledVector(dir,.09);base.y+=.247;
       card(0,base,.61*(1-h),.14+.12*Math.sin((t-4.21)*8)+1.28*h,h*3,.12,true)
     }
     if(t>5.13){
       if(!unleashed){unleashed=true;sky.copy(hand);sky.y+=.15;sparkle(sky,1.11,18);ctx.som("nevoa");ctx.som("shing")}
       launchBirds(t,5.13,.80,2.53,8)
     }
   }
   return {clima:finish?{ceu:"#361730",nevoa:"#392139",luz:"#ffcfad",sol:.88,hemi:"#997997",claro:.68}:null,quando:[.12,1.64],resto:.22,
     anda({t,vivo}){
       if(group.parent!==ctx.raiz)return;
       deck.limpa();
       if(!vivo||!show()){restore();return}
       body.osso("RightHand",hand);hand.addScaledVector(dir,.067);
       if(finish)curtain(t);else taunt(t);
       last=t
     }}
 })
}
function lenteCorte18(){
 return {nome:"A Última Carta",so:true,sai:6.13,cam:[
 [0,[.55,1.48,3.06],[-.26,1.87,.16],[-.33,1.64,2.74],[-.33,1.91,.28],1.25],
 [1.35,[-5.05,1.37,2.38],[0,1.46,2],[-4.54,1.18,3.12],[0,1.48,2.16],.92,{leva:.47}],
 [2.34,[-3.83,1.59,2.37],[0,1.46,3.96],[-3.91,1.64,3.42],[0,1.51,4],1.07,{leva:.59,em:"rival"}],
 [3.66,[-4.85,1.55,2.5],[0,1.5,2.25],[-4.09,1.46,3.42],[0,1.65,1.08],.68,{leva:.55}],
 [4.4,[-.68,1.52,2.74],[-.32,1.87,.24],[-.39,1.68,2.56],[-.35,1.95,.19],.78,{leva:.55}],
 [5.24,[-2.77,1.24,4.12],[0,1.82,0],[-1.3,1.19,3.51],[0,1.37,.18],.95,{leva:.55}]]}
}

class Bobo{
 constructor(f,scene,fx,sound,game,shake,r,b,v){
  Object.assign(this,{f,scene,fx,sound,game,shake,v});
  this.ghost=new wl(r,b,ea.bufo.acoes);this.ghost.vestir(b);scene.add(this.ghost.raiz);
  for(const rig of [v,this.ghost])rig.corteIdle=(dt,t,r)=>corteEspera(this,rig,dt,t,r);
  this.swarm=Array.from({length:13},()=>bWing(scene));this.pilot=bWing(scene);
  this.shade=Array.from({length:7},()=>bWing(scene));
  this.cards=[0,1].map(i=>({bat:bWing(scene),knife:bKnife(scene),i}));
  this.flex=[v,this.ghost].map(o=>['Maxilar','Gorro_E','Gorro_D','Gorro_ponta_E','Gorro_ponta_D'].map(n=>o.esqueleto.bones.find(a=>a.name.endsWith(n))));
  this.hud=document.createElement('div');this.hud.style.cssText='position:fixed;z-index:8;top:16%;padding:3px 9px;border-radius:4px;border-left:2px solid #ff3159;color:#ffe4bd;font:bold clamp(9px,1.65vmin,14px) sans-serif;background:#180915ce;pointer-events:none;text-shadow:0 1px 2px #000;white-space:pre-line';document.body.appendChild(this.hud);
  this.reset()
 }
 reset(){
  for(let rig of [this.v,this.ghost])rig.corteTempo=rig.cortePeso=0;
  this.isca=null;this.ghost.raiz.visible=false;this.v.corpo.visible=true;
  for(let g of [...this.swarm,...this.shade,this.pilot])g.visible=false;
  for(let c of this.cards){c.knife.visible=c.bat.visible=false;c.shot=null;c.fired=false}
  this.aim=this.fly=this.sale=this.sold=this.casting=this.lifted=false;this.pending=this.ret=this.fall=null;
  for(let k of ['time','clock','slow','chain','pulse','cd','next','wait','flight','count','mark','life','dash','dodge','recovery','speech'])this[k]=0;
  this.hud.hidden=true;this.lastText='';
 }
 get locked(){return this.fly||this.pending||this.recovery>0}
 say(msg){this.line=msg;this.speech=1.45}
 flash(p,size=1){
  this.fx.rubro(p.clone().setY(.04),size,true);
  this.fx.centelhas(p.clone().setY(1.09),13,bVerm,{f:3.7,t:.05,d:.27,g:4,raio:.38})
 }
 launch(){
  let f=this.f;if(this.time||!f.gasta(f.custoH))return;
  this.time=10;this.count=5;this.f.aoEnxame?.();this.sale=false;this.cd=this.wait=this.next=this.pulse=this.chain=0;
  this.flash(f.p,1.65);this.sound("lancaVeu",f);this.say("Meus queridos, ao palco!")
 }
 place(p){
  let g=this.ghost;g.vestir(this.v.visual);g.raiz.position.copy(p).setY(0);g.raiz.rotation.y=this.f.dir;g.luta=g.pesoLuta=1;g.raiz.visible=true;
  const pos=g.raiz.position,r=this.f.rival,dist=Math.hypot(pos.x-r.p.x,pos.z-r.p.z);
  this.isca={p:pos,b:g,inicio:this.clock,foco:false,bloqueio:0,
   limite:Math.min(2.75,1.22+Math.max(0,dist-1.6)/(4.1*r.nat.velocidade))};
  this.flash(p)
 }
 // One opportunity to deceive the CPU per copy. Never replace either real fighter.
 atraiIA(e,dt,nivel){
  const a=this.isca,rig=this.ghost;
  if(!a||!this.time||!rig.raiz.visible||this.ret||this.f.morto||e.morto)return false;
  const idade=this.clock-a.inicio;
  if(idade>=a.limite || (a.foco&&(e.tDano>0||e.agarrado||e.voa||e.tonto>0))){
   this.isca=null;return false
  }
  if(e.pego||e.agarrado||e.medo>0||e.buf?.locked)return false;
  // Already committed attacks can finish. Don't turn an ongoing special or grab.
  if(!a.foco && (e.ocupado||!e.noChao||e.tBloq>0)){
   if(e.noChao&&!e.travado&&ai.test(e.acao||"")){
    e.pedido=null;e.segura=e.defende=false;return true
   }
   return false
  }
  if(!a.foco){
   a.foco=true;a.reage=idade+(this.fly?.39:.12)+.12*(1-nivel.esperto);
   e.pedido=null;
   Object.assign(Ae,{t:0,faz:"isca",plano:"",passo:9,emenda:0,avanca:false,pula:false,noAr:null,viu:false,barrou:false,livre:true});
   this.fx.anel(a.p,"#fc214e",.32,1.22,.075,{chao:true});
  }
  e.focoClone=a;e.defende=e.segura=false;
  if(e.ocupado||!e.noChao||!e.solto)return true;
  const d=a.p.clone().sub(e.p).setY(0),dist=d.length();
  if(dist>.01)d.divideScalar(dist);else d.copy(lt(e.dir));
  const punho=e.alcance("soco_S")+e.folga,pe=e.alcance("chute_C")+e.folga,
    chuta=dist>punho-.22&&pe>punho+.12,alcance=(chuta?pe:punho)-.14;
  if(dist>alcance){
   const ritmo=.77+.16*nivel.impeto;
   e.mov.copy(d).multiplyScalar(ritmo);
   // Steer around the real fighter in 3D. Give up if the lane stays blocked.
   if(!this.fly){
    let x=this.f.p.x-e.p.x,z=this.f.p.z-e.p.z,frente=x*d.x+z*d.z,lado=x*d.z-z*d.x,
     largura=e.nat.raio+this.f.nat.raio;
    if(frente>0&&frente<dist&&frente<largura+.65&&Math.abs(lado)<largura+.07){
     if(Ru()){
      if(frente<largura+.13&&(a.bloqueio+=dt)>.24){e.mov.set(0,0,0);e.focoClone=this.isca=null;return false}
     }else{
      if(!a.desvio)a.desvio=lado>0?-1:1;
      e.mov.x+=d.z*a.desvio*1.3;e.mov.z-=d.x*a.desvio*1.3;e.mov.setLength(ritmo)
     }
    }
   }
  }else if(idade>=a.reage && (dist<.16||Math.cos(e.b.raiz.rotation.y-Math.atan2(d.x,d.z))>.80)){
   // A real starter with its own reach, startup, hitbox and recovery.
   e.golpear(chuta?"C":"S");
  }
  return true
 }
 land(duration=.2){
  this.fly=false;this.next=1;this.v.corpo.visible=true;this.pilot.visible=false;this.recovery=duration;this.f.v.set(0,0,0);this.flash(this.f.p,.74)
 }
 can(){let f=this.f;return this.time>0&&!this.pending&&this.recovery<=0&&f.solto&&f.noChao&&!f.acao&&!f.defende&&!f.pego&&!f.preso}
 swap(){
  if(!this.can()||!this.count||this.wait)return false;
  if(this.fly){
   if(this.cd||!this.ghost.raiz.visible)return false;
   this.pending={back:true,t:.025};return true
  }
  if(this.next)return false;
  this.place(this.f.p);this.fly=true;this.flight=2;this.f.defende=false;this.f.emp.set(0,0,0);this.v.corpo.visible=false;this.sound("esquiva",this.f);return true
 }
 warp(){
  if(!this.can())return false;
  if(this.fly){this.land();return true}
  if(!this.count||this.cd||this.wait)return false;
  let f=this.f,w=f.mov.lengthSq()>.05?f.mov.clone().normalize():lt(f.dir);
  this.pending={t:5/60,w};return true
 }
 dest(i){
  let a=this.clock*1.84+i*Math.PI*.4;
  return Ru()?de(0,0,[3.8,2.45,1.65,-2.45,-3.8][i]*(lt(this.f.dir).z<0?-1:1)):de(Math.sin(a)*2.94,0,Math.cos(a)*2.94)
 }
 choose(w){
  let f=this.f,r=f.rival,best=-2,p=null;
  for(let i=0;i<5;i++){
   let k=this.dest(i),x=f.p.clone().add(k).setY(0),score=k.normalize().dot(w)-i*.005;
   if(score>best&&score>.12&&x.length()<=(this.game.raio||Jo)-.05&&Math.hypot(x.x-r.p.x,x.z-r.p.z)>=r.nat.raio+f.nat.raio-.01){best=score;p=x}
  }return p
 }
 change(dt){
  let f=this.f,q=this.pending;if(!q)return;
  if(f.travado||!f.noChao||f.acao||this.wait){this.pending=null;return}
  if((q.t-=dt)>1e-6)return;
  this.pending=null;
  let dest=q.back?this.ghost.raiz.position.clone():this.choose(q.w);
  if(!dest||q.back&&(!this.ghost.raiz.visible||Math.hypot(dest.x-f.rival.p.x,dest.z-f.rival.p.z)<f.nat.raio+f.rival.nat.raio-.02))return;
  this.place(f.p.clone());f.p.copy(dest);f.emp.set(0,0,0);f.v.set(0,0,0);f.encara(99);this.v.raiz.rotation.y=f.dir;
  if(q.back)this.land(0);else{this.flash(f.p);this.recovery=.15}
  this.count--;this.cd=.6;this.sound("fase_surge",f)
 }
 cuts(b){
  for(let j=-1;j<=1;j++)this.fx.arco(this.f,{...b.arco,alto:(b.arco.alto??1.44)+j*.105,raio:(b.arco.raio??1.6)+.03*j},false,"garrasRubras")
 }
 hit(m){if(m.marca){this.mark=Math.min(3,this.mark+1);this.life=6;this.flash(this.f.rival.p,.55)}}
 evade(){if(!this.dodge&&this.f.tEsquiva>0){this.dodge=4;this.dash=.75;this.say("Quase! Mais uma vez?")}}
 punch(m){if(this.dash&&m==='S'){let f=this.f;this.dash=0;f.ganha(4);f.emp.addScaledVector(lt(f.dir+(Ru()?0:.24)),Math.min(.55,Math.max(0,f.distancia()-1.28))*7.4)}}
 decoy(a,b,m,v,range){
  let g=this.ghost.raiz;if(!g.visible||this.ret||!this.time)return;
  let w=g.position.clone().sub(a.p);w.y=0;
  if(w.length()>(range??(m==="agarrar"?1.76:a.alcance(m)+a.folga))||a.p.y>2||w.length()>.15&&v.dot(w.normalize())<(range?.94:.32))return;
  if(!range&&!a.miraIsca&&!this.fly){
   let x=this.f.p.x-a.p.x,z=this.f.p.z-a.p.z,d=Math.hypot(x,z);
   if(d+.28<Math.hypot(g.position.x-a.p.x,g.position.z-a.p.z)&&v.x*x+v.z*z>.32*d&&Math.abs(this.f.p.y-a.p.y)<1.55)return
  }
  this.breakCopy(a);return true
 }
 breakCopy(a){
  if(!this.ghost.raiz.visible||this.ret)return;
  let p=this.ghost.raiz.position.clone(),d=a.p.clone().sub(p).setY(0),len=d.length();
  if(len<.02)d.copy(lt(a.dir)).negate();
  this.isca=null;this.ghost.raiz.visible=false;this.wait=1.2;this.pending=null;
  this.ret={p,w:d.normalize(),l:Math.min(4.5,len),t:0};if(this.fly)this.land(1/6);
  this.flash(p);this.sound("ruptura",this.f);this.say("Ei! O aplauso era meu!")
 }
 revenge(dt){
  let q=this.ret;if(!q)return;let r=this.f.rival,t=q.t+=dt;
  let pos=q.p.clone().addScaledVector(q.w,q.l*bEase((t-.03)/.2));
  this.shade.forEach((g,i)=>{let a=t*17+i*2.4;
   g.position.copy(pos).add(de(Math.cos(a)*.39,.27+1.1*(1-bEase(t/.14))+bEase((t-.16)/.31)*(1.62+i*.22),Math.sin(a)*.38));
   g.rotation.y=Math.atan2(q.w.x,q.w.z);bFlap(g,t*28+i,.78*(1-bEase((t-.3)/.25)))});
  if(t>=.18&&t<=.31&&!q.done&&!r.morto&&Math.hypot(r.p.x-pos.x,r.p.z-pos.z)<.9&&r.p.y<1.95){
   q.done=true;let result=r.ferir(180,q.w,true,r.p.clone().add(de(0,.7,0)),false,{hs:4,resto:13,empurra:1.2,lanca:this.lifted?0:8.6,derruba:false,estilo:"sombra"});
   if(result==="acertou"){this.lifted=true;this.f.conectou({via:"clone"});this.fx.soloRubro(pos,1.06)}
  }
  if(t>.56){this.ret=null;for(let g of this.shade)g.visible=false}
 }
 orbit(dt){
  let f=this.f,r=f.rival;
  if((this.time-=dt)<=1e-6){
   this.aim=false;this.time=0;this.pending=null;this.isca=null;this.ghost.raiz.visible=false;if(this.fly)this.land();
   for(let g of this.swarm)g.visible=false;f.tEsperaH=8;return
  }
  if(this.fly){
   if(f.travado||f.morto)this.land(0);else if((this.flight-=dt)<=0)this.land()
  }
  this.change(dt);
  if(this.fly){
   this.pilot.position.copy(f.p).setY(1.47+(Ru()?.54*(this.alt||0):.33*Math.sin(this.clock*5.6)));this.pilot.rotation.y=f.dir;bFlap(this.pilot,this.clock*25,1.38)
  }
  if(this.ghost.raiz.visible){
   let g=this.ghost,dp=r.p.clone().sub(g.raiz.position);g.raiz.rotation.y+=Z1(Math.atan2(dp.x,dp.z),g.raiz.rotation.y)*Ga(10,dt);
   g.atualizar(dt,{vel:0,angulo:0,noChao:true,vy:0,vmax:6,alvo:r.b})
  }
  let grow=bEase((10-this.time)*3.8),picked=this.aim?this.choose(f.mov.lengthSq()>.04?f.mov.clone().normalize():lt(f.dir)):this.pending?.w?this.choose(this.pending.w):null;
  this.swarm.forEach((g,i)=>{
   let a=this.clock*3.77+i*2.4,outer=i<5,k=outer?this.dest(i):de(Math.sin(a)*1.38,0,Math.cos(a)*1.38);
   g.position.copy(f.p).addScaledVector(k,grow);g.position.y+=(this.fly?1.48:1.29)+grow*(.76*Math.sin(a*.75+i)+.21*Math.sin(a*2.2));
   let chosen=picked&&Math.hypot(g.position.x-picked.x,g.position.z-picked.z)<.15;
   g.rotation.y=Math.atan2(k.z,-k.x);g.rotation.x=.24*Math.sin(a);bFlap(g,this.clock*24+2*i,grow*(chosen?1.25:outer?.78:.51))
  });
  if(!r.morto&&!r.fora&&!r.agarrado&&r.invuln<=0&&f.distancia()<=1.65&&Math.abs(f.p.y-r.p.y)<1.8){
   this.pulse+=dt;
   if(this.pulse>=.49999){
    this.pulse-=.5;let guard=r.defende;r.eras=.52;r.perde((guard?8:40)*(1-(r.nat.mitiga||0)));if(r.hp<=0)r.cai(lt(f.dir));
    this.fx.centelhas(r.p.clone().add(de(0,1.53,0)),6,bVerm,{t:.04,d:.17,f:1.7});
    if(guard)this.chain=0;else if(++this.chain%3===0){this.slow=.6;this.fx.rubro(r.p.clone().setY(1.76),.52,false)}
   }
  }else this.pulse=this.chain=0
 }
 daggers(dt){
  let f=this.f,r=f.rival,active=f.golpe?.cartas,frame=f.b.tAcao*60;
  if(active&&!this.casting)for(let c of this.cards)c.fired=false;
  this.casting=active;
  for(let c of this.cards){
   let {bat,knife,i}=c;
   if(active&&!c.fired){
    let point=f.b.osso(i?"LeftHand":"RightHand",de()).clone();point.y+=.18;
    let mix=bEase((frame-4-i)/6);
    bat.position.copy(point);bat.rotation.y=f.dir;bFlap(bat,this.clock*28,.86*(1-mix));bat.visible=mix<1;
    knife.position.copy(point);knife.rotation.y=f.dir;knife.scale.setScalar(1.27*mix);knife.visible=mix>0;
    if(frame>=11+i*7-.01){
     let w=r.p.clone().sub(point).setY(0),len=w.length();if(len<.1||w.normalize().dot(lt(f.dir))<.35)w.copy(lt(f.dir));
     w.y=Vt((r.p.y+1.25-point.y)/Math.max(1.1,len),-.55,.6);w.normalize();
     c.shot={w,life:.39};c.fired=true;knife.rotation.x=-Math.asin(w.y);knife.rotation.y=Math.atan2(w.x,w.z);this.sound("katana",f)
    }
   }else if(!c.shot){bat.visible=knife.visible=false;continue}
   if(c.shot){
    let s=c.shot,p=knife.position;p.addScaledVector(s.w,dt*16);knife.rotation.z+=dt*9;s.life-=dt;this.fx.estilhaca(p.clone(),2,bVerm,{dir:s.w.clone().negate(),f:2.1,t:.058,alonga:2.5,d:.14,g:1});
    if(r.buf?.ghost.raiz.visible&&r.buf.ghost.raiz.position.distanceTo(p.clone().setY(0))<.7)r.buf.breakCopy(f);
    if(!r.morto&&Math.hypot(r.p.x-p.x,r.p.z-p.z)<r.nat.raio+.35&&p.y>r.p.y-.15&&p.y<r.p.y+2.6){
     let hit=r.ferir(i?260:170,s.w.clone().setY(0).normalize(),!!i,p.clone(),false,{hs:3,resto:10,lanca:i?0:5.2,derruba:!!i,empurra:i?10:1,estilo:"sombra"});
     if(hit==="acertou")f.conectou({via:i?"SSCF":"SSC"});this.fx.centelhas(p.clone(),11,bVerm,{t:.055,d:.23,f:3});s.life=0
    }
    if(s.life<=0){c.shot=null;knife.visible=false}
   }
  }
 }
 grab(r,t,once,release,dmg,q){
  let f=this.f,L=lt(q.dir),side=de(-L.z,0,L.x),u=bEase(t/.23),pull=bEase((t-.23)/.15),coil=bEase((t-.76)/.2);
  q.rad??=f.distancia();q.sign??=q.centro.dot(side)>0?-1:1;
  let a=u*Math.PI,len=q.rad*(1-u)+u*(1.12-.13*pull+.41*coil);
  f.dir=q.dir+a*q.sign;f.b.raiz.rotation.y=f.dir;r.dir=q.dir+Math.PI;r.b.raiz.rotation.y=r.dir;
  r.v.set(0,0,0);r.emp.set(0,0,0);f.v.set(0,0,0);f.emp.set(0,0,0);
  r.p.copy(q.centro).addScaledVector(L,.24*pull);
  let lift=Vt((r.b.sk.P.Head.y-1.96)*.7,-.12,.68);
  f.p.copy(r.p).addScaledVector(L,-Math.cos(a)*len).addScaledVector(side,q.sign*Math.sin(a)*1.15+.365*(pull-coil)).setY(.24*Math.sin(a)+lift*pull*(1-coil)+coil*.51);
  let edge=Math.max(f.p.clone().setY(0).length(),r.p.length())-(this.game.raio||Jo)+.1;
  if(edge>0){let off=(f.p.length()>r.p.length()?f.p:r.p).clone().setY(0).normalize().multiplyScalar(-edge);r.p.add(off);f.p.add(off);q.centro.add(off)}
  let grip=u*(1-coil);f.b.segura={em:{Left:["LeftArm",grip,.01,.03,-.06],Right:["RightArm",grip,0,.02,-.08]}};
  if(once(.07,1)){this.sound("esquiva",f);this.say("Só uma dentadinha…")}
  if(once(.26,2)){this.sound("agarrar",f);this.fx.rubro(r.b.osso("Spine2",de()),.54,false)}
  for(let j=0;j<3;j++)if(once(.415+j*.14,3+j)){
   let p=r.b.osso("ContatoPescoco",de()).clone();r.eras=.54;r.perde(120);f.cura(70+this.mark*60);this.life=this.mark=0;
   this.fx.suga(p,()=>f.b.osso("Head",de()),10,true);this.fx.rubro(p,.28,false);this.fx.centelhas(p,5,bVerm,{f:1.74,t:.062,d:.24,g:3.5,raio:.1});this.sound("suga",f);this.shake(.06);
   if(r.hp<=0){release();r.cai(L.clone().negate());f.p.y=0;return}
  }
  if(once(1.01,6)){
   release();this.sound("chute",f);this.shake(.18);
   f.vy=4.2;f.noChao=false;f.emp.copy(L).multiplyScalar(17.8);f.p.y=.48;
   r.ferir(400,L.clone().negate(),true,r.b.osso("Spine1",de()).addScaledVector(L,.15),false,{hs:5,derruba:true,empurra:8,estilo:"lamina"});
   if(!r.morto&&r.acao==="tombo"){
    r.dir=q.dir+Math.PI;r.b.raiz.rotation.y=r.dir;
    r.b.acao={...r.b.acoes.tombo,curva:r.b.acoes.brucos.curva};r.b.tAcao=0;
    this.fall={r,t:.2}
   }
   f.conectou({via:"agarrar"})
  }
 }
 panel(){
  let f=this.f,own=f===window.__arena?.heroi;
  if(!f.b.raiz.visible||typeof nt==="undefined"||nt!=="luta"||f.morto){this.hud.hidden=true;return}
  let info=[this.mark?"PRESAS "+this.mark:"",this.dash?"RISADA":"",this.sale?"H 25":"",this.time?(this.fly?"VOO  ":"")+this.time.toFixed(1)+"s   "+"♥".repeat(this.count)+"♡".repeat(5-this.count):""].filter(Boolean).join("   ");
  if(this.isca?.foco&&f.rival?.miraIsca)info+="   ISCA";
  if(this.speech)info+=(info?"\n":"")+this.line;
  if(this.lastText!==info){this.hud.textContent=info;this.lastText=info}
  this.hud.hidden=!info;this.hud.style[own?"left":"right"]="4%";
  if(f===wT(sr.deToque()===1?1:0)){
   let el=document.querySelector('#botoes [data-a=troca]'),H=document.querySelector('#botoes [data-a=habilidade] span');
   if(el){el.hidden=!this.time;let im=el.querySelector("img"),icon=this.fly?bufoHeart:bufoBat;if(im.getAttribute("src")!==icon)im.src=icon;let span=el.querySelector("span"),name=this.fly?"Trocar":"Voar";if(span.textContent!==name)span.textContent=name;el.classList.toggle("vazio",!this.time||!this.count||!!this.wait||!!(this.fly?this.cd:this.next));el.classList.toggle("elo",!!this.fly)}
   if(H){let name=this.fly?"Pousar":this.time?"Trocar":"Enxame";if(H.textContent!==name)H.textContent=name;
    H.parentElement.style.backgroundImage=this.time?"conic-gradient(#b41a4b99 "+Math.ceil(this.time*10)+"%,transparent 0)":""
   }
  }
 }
 step(dt){
  let f=this.f;if(f.morto||f.rival?.morto||nt==="fim"||nt==="resultado"){this.reset();return}
  this.clock+=dt;
  for(let k of ['slow','cd','next','wait','life','dash','dodge','recovery','speech'])this[k]=Math.max(0,this[k]-dt);
  if(!this.life)this.mark=0;
  if(!this.sold&&f.hp<2350&&f.hp>0){this.sold=this.sale=true;this.say("O último aplauso, por favor.")}
  if(this.fall&&(this.fall.t-=dt)<=0){let r=this.fall.r;this.fall=null;if(r.acao==="tombo"){r.perde(140);this.fx.soloRubro(r.p,1.33);this.sound("queda",r);if(r.hp<=0)r.cai(lt(f.dir))}}
  if((f.acao==="gesto_propria"||f.acao==="remate")&&this.corteSerial18!==f.b.vez){
    this.corteSerial18=f.b.vez;stage18(this,f.acao==="remate")
  }
  this.last=f.acao;
  if(!f.rival.surra&&!f.rival.travado)this.lifted=false;
  if(this.time)this.orbit(dt);
  this.revenge(dt);this.daggers(dt);
  for(let j=0;j<2;j++){
   if(j&&!this.ghost.raiz.visible)continue;
   let [jaw,...hat]=this.flex[j],t=this.clock*5.2+(j?.3:0);
   let court=!j&&(f.acao==="gesto_propria"||f.acao==="remate"),age=f.b.tAcao;
   let laugh=court?(f.acao==="remate"?bEase((age-4.27)/.14)*(1-bEase((age-4.85)/.23)):bEase((age-.86)/.21)*(1-bEase((age-1.4)/.24))):0;
   if(jaw)jaw.rotation.x=laugh>.003?laugh*(.19+.12*Math.sin(age*32)):!j&&f.pego&&f.b.tAcao>.35&&f.b.tAcao<.78?.2+.18*Math.sin(this.clock*44):0;
   hat.forEach((b,i)=>{if(b)b.rotation.z=(i<2?.048:.111)*Math.sin(t+i*1.74)*(1+Math.min(1,f.v.length()*.2)+laugh*1.54)})
  }
  this.panel()
 }
}
