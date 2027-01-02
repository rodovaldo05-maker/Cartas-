// Byakuro: visuais prontos (todos usam só as peças das folhas), som da defesa.
{
  const V = (pecas, cores) => Or({ blusa: "quimono", mangas: "mangas", cabelo: "rabo", manto: "manto", katana: "tigre", ...pecas }, { ...bkCores, ...cores })();
  Object.assign(ea.byakuro.conjuntos, {
    Duelista: V({ manto: null }),
    "Sem mangas": V({ mangas: "nuas", manto: null }),
    Errante: V({ mangas: "nuas" }),
    "Torso marcado": V({ blusa: null, mangas: "nuas", manto: null }),
    "Rei Tigre": V({ blusa: null, mangas: "nuas" }),
  });
  nT.def_tigre = [["fio", 0.9, 1.04], ["aco", 0.4, 1.02, 0.01]];
}
