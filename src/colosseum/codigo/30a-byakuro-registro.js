// Byakuro nas telas: estilo de luta, cores, foto, palco, cenas e peças.
JE.byakuro = {};
i8.byakuro = { nome: "Kenjutsu de uma mão", texto: "A mão que segura a espada só corta. A outra abre caminho com jabs, costas da mão e palma de tigre, e as pernas varrem ou empurram.", golpes: { jab: "jab", costasMao: "uraken", palmaTigre: "palma de tigre", varre: "ashi-barai", alto: "mawashi-geri", empurrao: "yoko-geri", kesa: "kesa-giri", dou: "dō-giri", estocada: "katate-tsuki", sobe: "kiri-age", roda: "corte em giro", rente: "corte rente", passa: "nuki-dō", voadora: "voadora", desce: "corte em queda" } };
i8.byakuro_branco = i8.byakuro;
i8.byakuro_negro = { nome: "Tigre Negro (Hung Gar e katana)", texto: "Base funda, a espada no ombro esquerdo e a garra direita na frente. Cada golpe pesa na guarda do rival.", golpes: { calcanharMao: "calcanhar da mão", martelo: "punho martelo", punhoSeco: "soco no fígado", pisa: "pisão", garraCai: "kakato-otoshi", coiceGarra: "ushiro-geri", machado: "kirioroshi", ceifa: "ceifa ascendente", eclipse: "giro do eclipse", raspa: "rasgo diagonal", salto: "salto com corte", voadora: "voadora pesada", mergulho: "mergulho com corte" } };
um.byakuro = ["#14152e", "#f2efe9", "#ffc65a"]; Gi.byakuro = l4.byakuro = "#ffc65a"; nV.byakuro = "@@arte/129.webp@@";
cu.byakuro = { ...cu.lord, palco: { ...cu.lord.palco, topo: 2.75, larg: 1.9 } };
gB.byakuro = gB.lord; ea.byakuro.terror = ea.lord.terror; for (const p of ea.byakuro.posturas) p.terror = ea.byakuro.terror;
