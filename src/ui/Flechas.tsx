import { useEffect, useRef } from 'react';
import { LEJANOS, PUEBLO_LUGAR, entrada, useUi, volarA } from '../entrada';

const TODOS = [...LEJANOS, PUEBLO_LUGAR];
const metros = (m: number) => m < 950 ? `${Math.round(m / 50) * 50} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`;

/** Desde el cielo: una flecha por cada sitio que cae fuera del plano. Apunta hacia él y, al pulsarla, lleva volando. */
export function Flechas() {
  const visible = useUi((u) => u.dentro && u.cargado && u.aereo && !u.menu && !u.mapa && !u.ayuda), tactil = useUi((u) => u.tactil);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!visible) return;
    let f = 0, visto = '';
    const pintar = () => {
      f = requestAnimationFrame(pintar);
      const v = `${entrada.x.toFixed(0)},${entrada.z.toFixed(0)},${entrada.yaw.toFixed(2)},${entrada.volando?.nombre}`;
      if (v === visto || !ref.current) return;
      visto = v;
      ref.current.querySelectorAll('button').forEach((b, i) => {
        const l = TODOS[i], dx = l.x - entrada.x, dz = l.z - entrada.z, d = Math.hypot(dx, dz);
        // Lo que ya está debajo no necesita flecha, y la de volver solo sale lejos del pueblo.
        b.hidden = entrada.volando !== l && d < (l === PUEBLO_LUGAR ? 400 : 160);
        b.toggleAttribute('data-volando', entrada.volando === l);
        b.querySelector('svg')!.style.transform = `rotate(${Math.atan2(dx, -dz) + entrada.yaw}rad)`;
        b.querySelector('small')!.textContent = metros(d);
      });
    };
    pintar();
    return () => cancelAnimationFrame(f);
  }, [visible]);
  if (!visible || !LEJANOS.length) return null;
  return (
    <nav className="flechas" aria-label="Volar a un lugar" ref={ref} onPointerDown={(e) => e.stopPropagation()}>
      {TODOS.map((l, i) => (
        <button key={l.nombre} onClick={() => volarA(l)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 19.5 21 12 16.8 4.5 21Z" /></svg>
          <span>{l === PUEBLO_LUGAR ? 'Volver al pueblo' : l.nombre}</span><small />{tactil ? '' : <kbd>{i + 1}</kbd>}
        </button>
      ))}
    </nav>
  );
}
