// Registros compartilhados entre módulos do motor (evita dependência circular em tempo de carga).
export const H = {}; // handlers de carta por ID
export const OPS = {}; // operações da fila de tarefas
export const FN = {}; // continuações nomeadas (respostas a prompts)
