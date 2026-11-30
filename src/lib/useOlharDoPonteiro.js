// Compatibilidade: os olhos de TODO Perdidinho já seguem o ponteiro sozinhos
// (perdidinhoVida, um único listener e um rAF para todos os que estão na tela).
// Quem ainda chama este hook não precisa mudar nada; ele não faz nada.
// Para desligar o olhar vivo de um Perdidinho: <Perdidinho segue={false} />.
export function useOlharDoPonteiro() {}
