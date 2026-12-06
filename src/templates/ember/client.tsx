'use client'

import { useEffect, useRef, useState } from 'react'
import { pick } from '@/lib/i18n'
import { ShaderCanvas } from '@/motion/shader'

/* Открытый огонь: жар — fbm, поднимающийся снизу; искры — ячейки сетки, едущие вверх
 * с покачиванием; курсор раздувает угли. Цвет пламени — акцент темы, кончики — к светлому. */
const FIRE = `
float spark(vec2 p,float scale,float speed,float seed){
  vec2 g=vec2(p.x*scale,p.y*scale-uTime*speed);
  vec2 id=floor(g);vec2 f=fract(g)-.5;
  float h=hash(id+seed);
  vec2 off=vec2(hash(id+seed+3.1)-.5,hash(id+seed+7.7)-.5)*.6;
  off.x+=sin(uTime*1.7+h*6.28)*.18;
  float d=length(f-off);
  return smoothstep(.07,0.,d)*step(.86,h)*(.5+.5*sin(uTime*3.+h*20.));
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float asp=uRes.x/uRes.y;
  vec2 p=vec2((uv.x-.5)*asp,uv.y);
  vec2 m=vec2((uMouse.x-.5)*asp,uMouse.y);
  float t=uTime;
  float n=fbm(vec2(p.x*1.7,p.y*2.4-t*.55));
  float n2=fbm(vec2(p.x*3.4+4.,p.y*3.2-t*.9));
  float heat=1.-uv.y*1.25+n*.42+n2*.18;
  heat*=.85+.15*sin(p.x*2.1+t*.6);
  heat+=.35*exp(-9.*dot(p-m,p-m))*(1.-uv.y*.6);
  heat-=uScroll*.8;
  vec3 deep=uC1*1.1+vec3(.22,.03,.0);
  vec3 fire=mix(deep,uC2,smoothstep(.2,.62,heat));
  fire=mix(fire,mix(uC2,vec3(1.,.86,.6),.7),smoothstep(.68,1.05,heat));
  vec3 col=mix(uC1,fire,smoothstep(.0,.55,heat));
  float s=spark(p,10.,1.2,1.)+spark(p,16.,1.9,9.)*.8+spark(p,26.,2.6,17.)*.6;
  col+=s*vec3(1.,.62,.28)*1.6*smoothstep(1.05,.1,uv.y);
  col*=1.-.45*pow(length((uv-vec2(.5,.35))*vec2(1.,.9)),1.6);
  // светлая тема: не пламя в темноте, а тёплый жар у очага — мягкое свечение снизу и тёмные искры
  float light=step(.55,dot(uC1,vec3(.2126,.7152,.0722)));
  vec3 glow=mix(uC2,vec3(1.,.82,.58),.55);
  vec3 soft=mix(uC1,glow,smoothstep(.1,1.05,heat)*.62);
  soft=mix(soft,uC2,smoothstep(.85,1.25,heat)*.35);
  soft-=s*(vec3(1.)-uC2)*.55*smoothstep(1.05,.1,uv.y);
  col=mix(col,soft,light);
  col+=(hash(gl_FragCoord.xy+fract(t))-.5)*.04;
  gl_FragColor=vec4(col,1.);
}`

export function FireCanvas({ colors }: { colors: string[] }) {
  return <ShaderCanvas frag={FIRE} colors={colors} className="em-canvas" maxDpr={1.2} scale={0.75} />
}

/** «Открыто до 23:00» — по часам Ташкента и правилам openingHours. */
export function OpenNow({ hours, lang = 'ru' }: { hours: string[]; lang?: string }) {
  const [text, setText] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  useEffect(() => {
    const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
    const calc = () => {
      const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Tashkent' }))
      const d = days[now.getDay()]
      const mins = now.getHours() * 60 + now.getMinutes()
      for (const rule of hours) {
        const m = rule.match(/^([A-Z][a-z])(?:-([A-Z][a-z]))?\s+(\d\d):(\d\d)-(\d\d):(\d\d)$/)
        if (!m) continue
        const a = days.indexOf(m[1]), b = days.indexOf(m[2] || m[1]), i = days.indexOf(d)
        const inRange = a <= b ? i >= a && i <= b : i >= a || i <= b
        if (!inRange) continue
        const open = +m[3] * 60 + +m[4]
        let close = +m[5] * 60 + +m[6]
        if (close <= open) close += 24 * 60
        const until = `${m[5]}:${m[6]}`, from = `${m[3]}:${m[4]}`
        if (mins >= open && mins < close) {
          setIsOpen(true)
          return setText(pick(lang, { ru: `Открыто до ${until}`, uz: `${until} gacha ochiq`, en: `Open until ${until}` }))
        }
        setIsOpen(false)
        if (mins < open) return setText(pick(lang, { ru: `Откроемся в ${from}`, uz: `${from} da ochamiz`, en: `Opening at ${from}` }))
      }
      setIsOpen(false)
      setText(pick(lang, { ru: 'Сейчас закрыто', uz: 'Hozir yopiq', en: 'Closed now' }))
    }
    calc()
    const id = setInterval(calc, 60000)
    return () => clearInterval(id)
  }, [hours, lang])
  return (
    <span className="em-open" data-live={isOpen || undefined} suppressHydrationWarning>
      <i />
      {text || pick(lang, { ru: 'Часы работы', uz: 'Ish vaqti', en: 'Opening hours' })}
    </span>
  )
}

export function EmberHeader({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    const on = () => el.classList.toggle('is-scrolled', window.scrollY > 80)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header ref={ref} className="em-header">
      {children}
    </header>
  )
}

type FireItem = { name: string; text?: string; price: string; image?: string }
type FireGroup = { name: string; items: FireItem[] }

/** «Огонь сегодня» — вкладки по очагам (первые две группы меню), температура жара, три блюда с этого огня. */
export function FireBoard({ groups, lang = 'ru' }: { groups: FireGroup[]; lang?: string }) {
  const fires = groups.slice(0, 2)
  const temps = [380, 650]
  const [i, setI] = useState(0)
  const g = fires[i]
  if (!g) return null
  const photo = g.items.find((x) => x.image)?.image
  return (
    <div className="o-board">
      <p className="o-board__head">
        <span>{pick(lang, { ru: 'Огонь сегодня', uz: 'Bugungi olov', en: 'On the fire today' })}</span>
        <i aria-hidden="true" />
      </p>
      <div className="o-board__tabs" role="tablist">
        {fires.map((f, k) => (
          <button key={f.name} type="button" role="tab" aria-selected={k === i} className={k === i ? 'is-on' : ''} onClick={() => setI(k)}>
            {f.name}
          </button>
        ))}
      </div>
      <div className="o-board__body" key={i}>
        {photo ? <img className="o-board__photo" src={photo} alt="" loading="lazy" /> : null}
        <div className="o-board__temp">
          <b>{temps[i] ?? 400}°</b>
          <span>{pick(lang, { ru: 'жар у очага', uz: 'o‘choq harorati', en: 'heat at the hearth' })}</span>
          <em style={{ ['--t' as string]: String((temps[i] ?? 400) / 700) }} aria-hidden="true" />
        </div>
        <ul>
          {g.items.slice(0, 3).map((it) => (
            <li key={it.name}>
              <span>{it.name}</span>
              <b>{it.price}</b>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
