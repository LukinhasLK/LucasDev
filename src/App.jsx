import { useEffect, useRef, useState } from 'react'
import { ScrollSmoother, ScrollTrigger, reduzMovimento, useGSAP } from './lib/gsap'
import Intro from './components/Intro'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Projetos from './components/Projetos'
import Tour from './components/Tour'
import Stack from './components/Stack'
import Trajetoria from './components/Trajetoria'
import Certificados from './components/Certificados'
import Contato from './components/Contato'

// Criado antes de qualquer ScrollTrigger (efeitos de irmãos rodam em ordem).
function RolagemSuave() {
  useGSAP(() => {
    if (reduzMovimento) return
    const smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1.1,
      effects: true,
      smoothTouch: 0.1,
    })
    smoother.paused(true)
  })
  return null
}

export default function App() {
  const [pronto, setPronto] = useState(reduzMovimento)
  const navLogo = useRef(null)

  useEffect(() => {
    if (!pronto) return
    ScrollSmoother.get()?.paused(false)
    ScrollTrigger.refresh()
  }, [pronto])

  return (
    <>
      <RolagemSuave />
      {!pronto && <Intro navLogoRef={navLogo} onDone={() => setPronto(true)} />}
      <Nav logoRef={navLogo} pronto={pronto} />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main>
            <Hero pronto={pronto} />
            <Projetos />
            <Tour />
            <Stack />
            <Trajetoria />
            <Certificados />
            <Contato />
          </main>
        </div>
      </div>
    </>
  )
}
