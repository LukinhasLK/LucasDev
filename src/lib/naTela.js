// Diz quando um elemento entrou na tela pela primeira vez.
// É o que dispara a entrada dos blocos que aparecem ao rolar.
import { useEffect, useRef, useState } from 'react'

export function useNaTela() {
  const alvo = useRef(null)
  const [viu, setViu] = useState(false)

  useEffect(() => {
    const olho = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return
        setViu(true)
        olho.disconnect()
      },
      { rootMargin: '0px 0px -6% 0px' },
    )
    olho.observe(alvo.current)
    return () => olho.disconnect()
  }, [])

  return [alvo, viu]
}
