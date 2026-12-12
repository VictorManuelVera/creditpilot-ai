# CreditPilot AI — Demo beta

> **Smart credit approvals, one chat away**

CreditPilot AI es una **demo simulada** para presentar en clase. Muestra cómo un concesionario podría aprobar el crédito de una moto o un electrodoméstico desde un chat tipo WhatsApp.

⚠️ **Importante:** no se conecta a ninguna plataforma de crédito real, no usa APIs de pago, no consulta centrales de riesgo y no guarda datos en servidores. Todo ocurre en el navegador y las solicitudes de la demo se guardan solo en `localStorage`.

## ¿Qué hace la demo?

1. **Inicio (`/`)**: presenta el problema, la solución, 3 beneficios y los botones *Try the demo* y *Dealer dashboard*.
2. **Demo del chat (`/demo`)**: un chat con forma de celular que imita WhatsApp. El asistente pide los datos uno por uno (nombre, cédula, edad, tipo de trabajo, ingreso mensual en COP, gastos mensuales, producto, valor, cuota inicial, plazo en cuotas (3, 6, 12, 18, 24, 32, 48 o 64) y créditos activos) y valida cada respuesta antes de seguir. Si la persona tiene créditos activos, también pregunta cuántos son, cuánto paga al mes por ellos y si alguno está en mora. El botón **Fill with sample data** llena la conversación en segundos y va rotando 4 perfiles en este orden: aprobación probable (Valentina), perfil de riesgo (Juan Camilo), pensionada con electrodoméstico sin cuota inicial (Gloria) y un perfil que **no cumple los requisitos** (Carlos Andrés), útil para mostrar un rechazo.
3. **Autorización de datos**: antes del análisis pide aceptar el tratamiento de datos y la consulta en centrales de riesgo (Ley 1581 de 2012 y Ley 1266 de 2008) con los botones *Accept* / *Decline*.
4. **Requisitos básicos**: después de la animación de análisis revisa 5 reglas que aplican a las 6 plataformas. Si alguna falla, rechaza el crédito sin consultar a ninguna plataforma, explica el motivo en el chat y lo guarda en el panel. Si el problema es la cuota inicial, dice cuánta necesita y sugiere el plazo más corto con el que le alcanza.
5. **Análisis de IA (simulado)**: muestra la animación *AI analyzing profile...* y un ranking de 6 plataformas (Progreser, Galgo, Sistecrédito, Brilla, Banco de Bogotá, ADI) con su probabilidad de aprobación en barras.
6. **Solicitud de una en una**: consulta plataforma por plataforma, empezando por la de mayor probabilidad (*Checking... → Rejected / Approved*), y se detiene en la primera aprobación. El resultado es aleatorio según la probabilidad. Al final muestra el tiempo total y explica por qué consultar de una en una protege el puntaje de crédito.
7. **Panel del concesionario (`/dashboard`)**: tabla con 8 solicitudes de ejemplo más las creadas en la demo, tarjetas con aprobación promedio, tiempo promedio y número de solicitudes, y un botón para borrar los datos de la demo.

En pantallas grandes (video beam) la demo muestra además un panel lateral oscuro con un indicador de etapas (Datos → Autorización → Análisis IA → Solicitud), el perfil del cliente, el ranking y la solicitud en tamaño grande.

También incluye una página de privacidad y términos (`/legal`) y una página 404 con la marca.

## Diseño

El diseño sigue la guía `landing-page-design` (elayadesign/ai-design-skills):

- Inicio tipo landing: hero oscuro con un celular animado, problema frente a solución, beneficios, frase principal que se ilumina palabra por palabra al hacer scroll, cómo funciona en 3 pasos, preguntas frecuentes y llamado final.
- Menú flotante translúcido; en celular se abre un menú de pantalla completa.
- Estilos de texto con nombre (`heading-1`, `body-3`, `button-md`, etc.) definidos una sola vez en `app/globals.css`.
- Íconos de [Phosphor](https://phosphoricons.com), animaciones con la curva `cubic-bezier(0.22, 1, 0.36, 1)` que solo mueven `transform` y `opacity`, y respeto de `prefers-reduced-motion`.
- Skeletons en lugar de spinners mientras la IA "analiza".

Se mantuvieron Poppins (títulos) e Inter (texto) porque así lo pide la marca del proyecto, aunque la guía sugiere una sola tipografía.

La interfaz está en inglés y tiene un botón **EN / ES** arriba para cambiar a español.

## Cómo correrla

Necesitas [Node.js](https://nodejs.org) 20 o superior.

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>.

Para probar la versión de producción:

```bash
npm run build
npm start
```

## Desplegar en Vercel

1. Sube el repositorio a GitHub.
2. En [vercel.com](https://vercel.com) elige **Add New → Project** e importa el repositorio.
3. Deja la configuración por defecto (Vercel detecta Next.js) y pulsa **Deploy**.

No hace falta configurar variables de entorno.

## Capacidad de pago y cuota inicial

La cuota inicial **no es obligatoria**: solo se pide cuando el ingreso no alcanza para financiar todo el valor. El cálculo está en `paymentCapacity` de [`lib/scoring.ts`](lib/scoring.ts):

1. **Disponible** = ingreso − gastos mensuales − cuotas de créditos actuales.
2. **Cuota máxima** = el menor entre el 70% del disponible y (50% del ingreso − cuotas de créditos actuales).
3. **Monto financiable** = lo que se puede pagar con la cuota máxima en el plazo elegido, con una tasa simulada de 2,8% mensual y cuota fija (amortización francesa): `cuotaMax × (1 − 1,028^−n) / 0,028`.
4. **Cuota inicial mínima** = valor del producto − monto financiable (si da negativo, es 0). Se redondea hacia arriba a $10.000.

La cuota mensual del crédito también usa cuota fija: `(valor − cuota inicial) × 0,028 / (1 − 1,028^−n)`.

Ejemplo: ingreso $2.100.000, gastos $1.100.000 y una cuota de crédito de $180.000 dan un disponible de $820.000 y una cuota máxima de $574.000. Para una moto de $11.900.000 a 12 meses la cuota inicial mínima es $6.120.000; a 32 meses es $0.

## Requisitos básicos (rechazo para todas las plataformas)

Están en [`lib/rules.ts`](lib/rules.ts). Si el perfil no cumple alguno, el crédito se rechaza de inmediato y **no se envía ninguna solicitud**, así que el puntaje de crédito no se afecta:

| Regla | Condición |
|---|---|
| Capacidad de pago | Le debe quedar dinero después de gastos y cuotas actuales |
| Cuota inicial | Debe ser al menos la cuota inicial mínima calculada arriba |
| Edad | Máximo 70 años |
| Número de créditos activos | Máximo 3 |
| Créditos en mora | Ninguno |

Para hacer la demo más estricta o más flexible, cambia `LIMITS` en `lib/rules.ts` o `MONTHLY_RATE`, `MAX_SHARE_OF_AVAILABLE` y `MAX_DEBT_TO_INCOME` en `lib/scoring.ts`.

## Cómo se calcula la probabilidad

Si el perfil cumple los requisitos, la fórmula de [`lib/scoring.ts`](lib/scoring.ts) estima la probabilidad en cada plataforma. Es simple a propósito:

1. **Cinco factores** de 0 a 1:
   - Cuota frente a capacidad: cuota mensual / cuota máxima. Si es ≤ 50% vale 1; si llega al 100% vale 0.
   - Tipo de trabajo: empleado 1, pensionado 0,8, independiente 0,55.
   - Edad: 18–21 → 0,6; 22–60 → 1; 61–70 → 0,7; 71+ → 0,4.
   - Cuota inicial: 30% o más del valor vale 1.
   - Créditos activos: ninguno 1; uno 0,7; dos 0,5; tres 0,3.
2. **Cada plataforma** tiene sus propios pesos para esos factores, una preferencia por producto (moto o electrodoméstico) y una exigencia:
   `probabilidad = (5 + 90 × puntaje) × preferencia − exigencia`, limitada entre 3% y 97%.

Por eso perfiles distintos producen rankings distintos. Para cambiar el comportamiento basta con editar los pesos de `PLATFORMS`.

## Estructura del código

```
app/
  layout.tsx          Fuentes (Poppins e Inter), encabezado, aviso beta y pie
  page.tsx            Inicio (landing)
  demo/page.tsx       Chat, autorización, análisis y solicitud de una en una
  dashboard/page.tsx  Panel del concesionario
  legal/page.tsx      Privacidad y términos
  not-found.tsx       Página 404
  opengraph-image.tsx Imagen para compartir en redes
  icon.svg            Ícono del sitio (logo)
components/
  Header.tsx          Menú flotante, botón EN/ES, aviso "Beta demo" y pie de página
  Reveal.tsx          Animación al entrar en pantalla (IntersectionObserver)
  TaglineReveal.tsx   Frase que se ilumina palabra por palabra
  Logo.tsx            Logo en SVG (burbuja de chat con flecha que sube)
  LanguageProvider.tsx  Idioma actual y función t() para traducir
  AnalysisCards.tsx   Animación de análisis, barras de ranking y lista de solicitudes
lib/
  translations.ts     Todos los textos en inglés y español
  rules.ts            Requisitos básicos que rechazan en todas las plataformas
  scoring.ts          Fórmula de probabilidad y plataformas
  storage.ts          Solicitudes de ejemplo y guardado en localStorage
  format.ts           Formato de pesos (COP) y tiempos
```

## Tecnologías

Next.js (App Router), TypeScript, Tailwind CSS y Phosphor Icons. Sin base de datos, sin login y sin servicios externos.

Colores de marca: azul oscuro `#0B2545`, verde `#2BC48A`, fondo `#F4F7F5`.
