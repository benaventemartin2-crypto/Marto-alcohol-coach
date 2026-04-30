# Marto Alcohol Coach

App personal de **reducción de daño y rendimiento**. Estima de forma conservadora tu nivel de alcohol durante una salida y te avisa cuándo bajar el ritmo, tomar agua, comer o dejar de tomar.

> **Esta app no te incentiva a tomar más.** No te dice "puedes tomar X tragos seguro". Está pensada como herramienta de autocontrol, seguridad y rendimiento — no como herramienta para maximizar consumo.

## Disclaimer

- La estimación de alcoholemia es **aproximada** y puede variar mucho según tu organismo, comida, medicamentos, hidratación, etc.
- **No es consejo médico ni legal.**
- Si hay cualquier consumo de alcohol, la app dice **"No manejes"**. Sin excepciones.
- Si hay vómitos persistentes, confusión, respiración lenta, desmayo o pérdida de conciencia, **llama a emergencias (131 SAMU en Chile)**.

## Stack

- Next.js 14 (App Router) + React 18
- TypeScript
- TailwindCSS
- LocalStorage para persistencia (sin login, todo queda en tu teléfono)
- Vitest para tests

No hay backend. No se sube nada a internet.

## Cómo correr

Requisitos: Node.js 18+.

```bash
npm install
npm run dev      # http://localhost:3000
```

Otros comandos:

```bash
npm run build    # build producción
npm start        # servir build
npm test         # correr tests
npm run lint     # eslint
```

## Estructura

```
src/
  app/                     # Rutas (App Router)
    page.tsx               # Home
    onboarding/page.tsx    # Perfil físico + tolerancia + objetivo
    checkin/page.tsx       # Check-in del día
    dashboard/page.tsx     # Coach en vivo (BAC, zonas, recomendaciones)
    history/page.tsx       # Historial local con reflexión post-salida
    layout.tsx             # Shell + disclaimers + tab bar
    globals.css            # Estilos base / componentes Tailwind
  lib/
    types.ts               # Tipos compartidos
    bac.ts                 # Lógica Widmark + multiplicador de riesgo
    zones.ts               # Clasificación verde/amarilla/roja/crítica + recomendaciones
    drinks.ts              # Presets de tragos (Chile)
    storage.ts             # Wrapper LocalStorage
    format.ts              # Formato fecha/hora/duración
    mock.ts                # Datos mock para tests y prueba manual
  components/
    AddDrink.tsx           # Formulario rápido para registrar trago
    DrinkList.tsx          # Lista de tragos de la sesión
    ZoneCard.tsx           # Card de zona + recomendación
    WaterTimer.tsx         # Timer recordatorio de 30 min para agua
    EmergencyActions.tsx   # Uber, taxi, avisar amigo, 131
    Disclaimer.tsx         # Disclaimer legal/médico
    TabBar.tsx             # Navegación inferior
  state/
    AppProvider.tsx        # Contexto global (perfil, check-in, tragos, sesión, historial)
tests/
  bac.test.ts              # Tests de conversión y BAC
  zones.test.ts            # Tests de clasificación y recomendaciones
  scenarios.test.ts        # Escenarios mock end-to-end
```

## Modelo de cálculo

1. **Gramos de alcohol puro por trago**
   `gramos = volumen_ml × abv × 0.789` (densidad del etanol).
2. **BAC peak (Widmark)**
   `BAC = gramos / (peso_kg × r)` con `r = 0.68` hombres, `r = 0.55` mujeres. Resultado en g/L.
3. **Eliminación lineal**
   Tasa conservadora `0.12 g/L/h`. El BAC actual = peak − (tasa × horas desde primer trago), nunca negativo.
4. **Multiplicador de riesgo personal**
   Sube por: poco sueño, cansancio alto, entrenamiento intenso, comidas saltadas, baja hidratación, medicamentos, ánimo bajo, estrés alto, ritmo de consumo alto, modo estricto. Cap a 2.5×.
5. **Score de riesgo ajustado** = BAC × multiplicador. Es un proxy interno para clasificar la zona — **no** se muestra como BAC físico.

> Tomar agua o comer **no baja el alcohol en sangre**. Sólo ayuda al malestar y al ritmo. La app refleja eso.

## Zonas

Umbrales sobre el score ajustado (en g/L), intencionalmente bajos:

| Zona      | Score   | Mensaje base                                                                  |
|-----------|---------|-------------------------------------------------------------------------------|
| Verde     | < 0.30  | "Vas bien, baja el ritmo y toma agua."                                        |
| Amarilla  | ≥ 0.30  | "Ojo, ya estás entrando en zona de riesgo." Pausa, agua, comida.              |
| Roja      | ≥ 0.60  | "No tomes más por ahora. Toma agua y come algo." Quédate acompañado.          |
| Crítica   | ≥ 1.00  | "Estás muy curado. Para de tomar y quédate acompañado." Considera emergencia. |

**En todas las zonas con consumo:** "No manejes bajo ninguna circunstancia."

## Funcionalidades del MVP

- Onboarding físico (peso, altura, edad, sexo biológico, tolerancia, objetivo).
- Check-in del día (sueño, cansancio, entrenamiento, comidas, hidratación, medicamentos, ánimo, energía, estrés, hambre, modo estricto).
- Registro rápido de tragos con presets chilenos (cerveza, piscola, gin tonic, ron, shot, etc.) y opción personalizada.
- Dashboard con:
  - BAC estimado en vivo (auto-refresh cada 30s).
  - Zona y recomendación grande, en color.
  - Tragos estándar acumulados, ritmo /h, tiempo estimado para llegar a 0.
  - Recordatorio de agua cada 30 min.
  - Botones: pedir Uber, pedir taxi, avisar amigo (SMS), llamar 131.
  - Botón "Parar por hoy" con confirmación, cierra la sesión y la guarda.
- Historial local con reflexión post-salida (cómo terminé, energía día siguiente, aprendizaje).

## Tests

```bash
npm test
```

Cubren:

- Conversión de tragos a gramos de alcohol y a tragos estándar.
- Cálculo Widmark y eliminación temporal.
- Multiplicador de riesgo en distintos contextos.
- Clasificación de zonas y umbrales.
- Recomendaciones por zona, incluyendo la regla dura **"no manejes"**.
- Escenarios mock end-to-end (consumo liviano vs. pesado).

## Roadmap (no incluido en MVP)

- Sync opcional con Supabase para historial entre dispositivos (sigue sin login obligatorio).
- Detección de patrones personales ("con 4 piscolas dormís pésimo").
- PWA / instalable.
- Modo noche con tipografía aún más grande para uso en carrete.

## Filosofía

Si la app duda → recomienda parar. Si hay alcohol → no manejas. Si hay señales graves → llama a emergencias. Esto no es negociable.
