import { useRef } from 'react'
import { DotLottieReact, setWasmUrl } from '@lottiefiles/dotlottie-react'
import { gsap, ScrollTrigger, reduzMovimento, useGSAP } from '../lib/gsap'

// Motor do Lottie servido pelo próprio site, sem depender de CDN.
// O arquivo é copiado para public/lottie a cada "npm run dev" e "npm run build".
setWasmUrl('/lottie/dotlottie-player.wasm')

// Resolução limitada e pausa fora da tela deixam a rolagem leve.
const RENDER = {
  devicePixelRatio: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
  freezeOnOffscreen: true,
  autoResize: true,
}

// Animação do LottieFiles (licença Lottie Simple License).
// Entra com um salto quando aparece e só toca enquanto está visível.
export default function Animacao({ src, rotulo, className = '', aoCarregar, entrada = true }) {
  const root = useRef(null)
  const player = useRef(null)
  const visivel = useRef(false)

  useGSAP(
    () => {
      if (reduzMovimento) return
      if (entrada) gsap.from(root.current, {
        scale: 0.7,
        rotation: -6,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'back.out(1.7)',
        scrollTrigger: { trigger: root.current, start: 'top 85%', once: true },
      })
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          visivel.current = self.isActive
          const p = player.current
          if (!p) return
          if (self.isActive) p.play()
          else p.pause()
        },
      })
    },
    { scope: root },
  )

  const pronto = (dl) => {
    player.current = dl
    if (!dl) return
    aoCarregar?.(dl)
    // Respeita quem pediu menos movimento: mostra o primeiro quadro parado.
    dl.addEventListener('load', () => {
      if (reduzMovimento || !visivel.current) dl.pause()
    })
  }

  return (
    <div ref={root} className={`animacao ${className}`} role="img" aria-label={rotulo}>
      <DotLottieReact
        src={src}
        loop
        autoplay={!reduzMovimento}
        renderConfig={RENDER}
        dotLottieRefCallback={pronto}
      />
    </div>
  )
}
