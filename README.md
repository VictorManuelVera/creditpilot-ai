# CreditPilot AI — Demo beta

> **Smart credit approvals, one chat away**

CreditPilot AI es una **demo simulada** para presentar en clase. Muestra cómo un concesionario podría aprobar el crédito de una moto o un electrodoméstico desde un chat tipo WhatsApp.

⚠️ **Importante:** no se conecta a ninguna plataforma de crédito real, no usa APIs de pago, no consulta centrales de riesgo y no guarda datos en servidores. Todo ocurre en el navegador y las solicitudes de la demo se guardan solo en `localStorage`.

## ¿Qué hace la demo?

1. **Inicio (`/`)**: presenta el problema, la solución, 3 beneficios y los botones *Try the demo* y *Dealer dashboard*.
2. **Demo del chat (`/demo`)**: un chat con forma de celular que imita WhatsApp. El asistente pide los datos uno por uno (nombre, cédula, edad, tipo de trabajo, ingreso mensual en COP, producto, valor, cuota inicial y créditos activos) y valida cada respuesta antes de seguir. El botón **Fill with sample data** llena la conversación en segundos para la presentación.
3. **Autorización de datos**: antes del análisis pide aceptar el tratamiento de datos y la consulta en centrales de riesgo (Ley 1581 de 2012 y Ley 1266 de 2008) con los botones *Accept* / *Decline*.
4. **Análisis de IA (simulado)**: muestra la animación *AI analyzing profile...* y un ranking de 6 plataformas (Progreser, Galgo, Sistecrédito, Brilla, Banco de Bogotá, ADI) con su probabilidad de aprobación en barras.
5. **Solicitud de una en una**: consulta plataforma por plataforma, empezando por la de mayor probabilidad (*Checking... → Rejected / Approved*), y se detiene en la primera aprobación. El resultado es aleatorio según la probabilidad. Al final muestra el tiempo total y explica por qué consultar de una en una protege el puntaje de crédito.
6. **Panel del concesionario (`/dashboard`)**: tabla con 8 solicitudes de ejemplo más las creadas en la demo, tarjetas con aprobación promedio, tiempo promedio y número de solicitudes, y un botón para borrar los datos de la demo.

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

## Cómo se calcula la probabilidad

La fórmula está en [`lib/scoring.ts`](lib/scoring.ts) y es simple a propósito:

1. **Cuota mensual estimada** con interés plano: `(valor − cuota inicial) × (1 + 1,9% × 24) / 24`.
2. **Cinco factores** de 0 a 1:
   - Cuota frente a ingreso: si la cuota es ≤ 15% del ingreso vale 1; si es ≥ 50% vale 0.
   - Tipo de trabajo: empleado 1, pensionado 0,8, independiente 0,55.
   - Edad: 18–21 → 0,6; 22–60 → 1; 61–70 → 0,7; 71+ → 0,4.
   - Cuota inicial: 30% o más del valor vale 1.
   - Créditos activos: sin créditos 1, con créditos 0,4.
3. **Cada plataforma** tiene sus propios pesos para esos factores, una preferencia por producto (moto o electrodoméstico) y una exigencia:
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
  scoring.ts          Fórmula de probabilidad y plataformas
  storage.ts          Solicitudes de ejemplo y guardado en localStorage
  format.ts           Formato de pesos (COP) y tiempos
```

## Tecnologías

Next.js (App Router), TypeScript, Tailwind CSS y Phosphor Icons. Sin base de datos, sin login y sin servicios externos.

Colores de marca: azul oscuro `#0B2545`, verde `#2BC48A`, fondo `#F4F7F5`.
