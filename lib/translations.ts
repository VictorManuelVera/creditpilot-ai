// Simple translation file. Every visible text lives here in English (en) and Spanish (es).
// Use {name} style placeholders for values that change.

export type Lang = "en" | "es";

const en = {
  // General
  "brand.slogan": "Smart credit approvals, one chat away",
  "beta.notice": "Beta demo — simulated data, no real credit checks",
  "nav.home": "Home",
  "nav.demo": "Demo",
  "nav.dashboard": "Dealer dashboard",
  "footer.text": "CreditPilot AI · Class demo. No data leaves your browser.",

  // Home
  "home.badge": "Beta · class demo",
  "home.title": "Get your motorcycle or appliance credit approved in one chat",
  "home.problemTitle": "The problem",
  "home.problem":
    "Buyers at dealerships fill out the same forms on several credit platforms, wait for hours and often get rejected. Every rejected inquiry can hurt their credit score, and the sale is lost.",
  "home.solutionTitle": "Our solution",
  "home.solution":
    "CreditPilot AI collects the customer's data once through a WhatsApp-style chat, estimates the approval probability on each credit platform and applies one by one, starting with the most likely approval.",
  "home.benefitsTitle": "Why dealers love it",
  "home.b1.title": "One chat, all platforms",
  "home.b1.text": "The customer answers a few questions once. No repeated forms.",
  "home.b2.title": "Protects the credit score",
  "home.b2.text": "We apply to one platform at a time and stop at the first approval.",
  "home.b3.title": "Approvals in minutes",
  "home.b3.text": "The AI ranks the platforms so the best option is tried first.",
  "home.tryDemo": "Try the demo",
  "home.dashboard": "Dealer dashboard",
  "home.platforms": "Simulated platforms in this demo",

  // Demo / chat
  "demo.title": "Chat demo",
  "demo.subtitle": "This is how a customer talks to CreditPilot AI on WhatsApp.",
  "demo.fillSample": "Fill with sample data",
  "demo.restart": "Restart",
  "demo.online": "online",
  "demo.placeholder": "Type a message",
  "demo.send": "Send",
  "demo.chooseOption": "Choose an option above",

  "bot.welcome": "Hi! 👋 I'm CreditPilot AI. I'll help you get your credit approved in a few minutes.",
  "bot.askName": "What is your full name?",
  "bot.askId": "Thanks, {name}. What is your ID number (cédula)?",
  "bot.askAge": "How old are you?",
  "bot.askJob": "What type of work do you have?",
  "bot.askIncome": "What is your monthly income in COP?",
  "bot.askProduct": "What do you want to buy?",
  "bot.askValue": "What is the price of your {product} in COP?",
  "bot.askDown": "How much is your down payment in COP? (Type 0 if none)",
  "bot.askCredits": "Do you currently have other active credits?",
  "bot.consent":
    "Before the analysis I need your authorization. Under Colombian Law 1581 of 2012 (personal data protection) and Law 1266 of 2008 (Habeas Data), do you authorize CreditPilot AI to process your personal data and to check your history with credit bureaus (centrales de riesgo)?",
  "bot.consentAccept": "Accept",
  "bot.consentDecline": "Decline",
  "bot.declined": "No problem. Without your authorization we can't run the analysis. You can restart whenever you want.",
  "bot.analyzing": "AI analyzing profile...",
  "bot.analysisStep1": "Checking income vs. monthly installment",
  "bot.analysisStep2": "Evaluating job type and age",
  "bot.analysisStep3": "Comparing 6 credit platforms",
  "bot.rankingIntro": "Done! This is your approval probability on each platform:",
  "bot.applyingIntro": "Now I'll apply one platform at a time, starting with the highest probability:",
  "bot.approved":
    "🎉 Congratulations, {name}! Your credit was APPROVED by {platform}. Estimated installment: {installment} for {months} months. Total time: {time}.",
  "bot.allRejected":
    "I'm sorry, {name}. None of the platforms approved the credit this time. Total time: {time}. Tip: a higher down payment improves your chances.",
  "bot.scoreTip":
    "🛡️ Why one at a time? Each credit inquiry is recorded in your history. Applying everywhere at once can lower your credit score, so we stop at the first approval.",

  "err.name": "Please type your full name (at least 2 letters).",
  "err.id": "The ID number must contain only numbers (5 to 12 digits).",
  "err.age": "Please type a valid age between 18 and 99.",
  "err.choice": "Please choose one of the options.",
  "err.money": "Please type a valid amount using numbers only.",
  "err.down": "The down payment must be 0 or more and lower than the product price.",

  "opt.employee": "Employee",
  "opt.independent": "Independent",
  "opt.retired": "Retired",
  "opt.motorcycle": "Motorcycle",
  "opt.appliance": "Appliance",
  "opt.yes": "Yes",
  "opt.no": "No",

  "status.checking": "Checking...",
  "status.rejected": "Rejected",
  "status.approved": "Approved",
  "status.waiting": "Waiting",
  "status.skipped": "Not needed",

  // Side panel on big screens
  "panel.profile": "Customer profile",
  "panel.empty": "Answers will appear here as the customer replies.",
  "panel.ranking": "Approval probability",
  "panel.application": "Applying one by one",
  "panel.formula": "How the probability is calculated",
  "panel.formulaText":
    "Each platform gives its own weight to 5 factors: installment vs. income, job type, age, down payment and active credits. The weighted score is adjusted by how much the platform likes the product and how strict it is.",
  "panel.installment": "Estimated installment",

  "field.name": "Name",
  "field.id": "ID",
  "field.age": "Age",
  "field.job": "Job",
  "field.income": "Monthly income",
  "field.product": "Product",
  "field.value": "Price",
  "field.down": "Down payment",
  "field.credits": "Active credits",

  // Dashboard
  "dash.title": "Dealer dashboard",
  "dash.subtitle": "Credit applications created at the dealership.",
  "dash.approvalRate": "Average approval rate",
  "dash.avgTime": "Average time",
  "dash.count": "Applications",
  "dash.table.date": "Date",
  "dash.table.customer": "Customer",
  "dash.table.product": "Product",
  "dash.table.value": "Value",
  "dash.table.status": "Status",
  "dash.table.platform": "Approved by",
  "dash.table.time": "Time",
  "dash.sample": "sample",
  "dash.demoTag": "demo",
  "dash.clear": "Clear demo data",
  "dash.cleared": "Demo data cleared.",
  "dash.confirmClear": "Delete the applications created in the demo?",
  "dash.yes": "Yes, delete",
  "dash.cancel": "Cancel",
  "dash.newApp": "New application",
  "dash.note": "The 8 sample rows are always shown. Applications you create in the demo are saved only in this browser (localStorage).",
};

export type TranslationKey = keyof typeof en;

const es: Record<TranslationKey, string> = {
  "brand.slogan": "Aprobaciones de crédito inteligentes, a un chat de distancia",
  "beta.notice": "Demo beta — datos simulados, sin consultas de crédito reales",
  "nav.home": "Inicio",
  "nav.demo": "Demo",
  "nav.dashboard": "Panel del concesionario",
  "footer.text": "CreditPilot AI · Demo de clase. Ningún dato sale de tu navegador.",

  "home.badge": "Beta · demo de clase",
  "home.title": "Aprueba el crédito de tu moto o electrodoméstico en un solo chat",
  "home.problemTitle": "El problema",
  "home.problem":
    "En los concesionarios los compradores llenan los mismos formularios en varias plataformas de crédito, esperan horas y muchas veces los rechazan. Cada consulta rechazada puede bajar su puntaje de crédito y la venta se pierde.",
  "home.solutionTitle": "Nuestra solución",
  "home.solution":
    "CreditPilot AI recoge los datos del cliente una sola vez en un chat tipo WhatsApp, estima la probabilidad de aprobación en cada plataforma y solicita de una en una, empezando por la más probable.",
  "home.benefitsTitle": "Por qué les sirve a los concesionarios",
  "home.b1.title": "Un chat, todas las plataformas",
  "home.b1.text": "El cliente responde unas pocas preguntas una sola vez. Sin formularios repetidos.",
  "home.b2.title": "Protege el puntaje de crédito",
  "home.b2.text": "Solicitamos a una plataforma a la vez y paramos en la primera aprobación.",
  "home.b3.title": "Aprobaciones en minutos",
  "home.b3.text": "La IA ordena las plataformas para intentar primero la mejor opción.",
  "home.tryDemo": "Probar la demo",
  "home.dashboard": "Panel del concesionario",
  "home.platforms": "Plataformas simuladas en esta demo",

  "demo.title": "Demo del chat",
  "demo.subtitle": "Así habla un cliente con CreditPilot AI por WhatsApp.",
  "demo.fillSample": "Llenar con datos de ejemplo",
  "demo.restart": "Reiniciar",
  "demo.online": "en línea",
  "demo.placeholder": "Escribe un mensaje",
  "demo.send": "Enviar",
  "demo.chooseOption": "Elige una opción arriba",

  "bot.welcome": "¡Hola! 👋 Soy CreditPilot AI. Te ayudo a aprobar tu crédito en pocos minutos.",
  "bot.askName": "¿Cuál es tu nombre completo?",
  "bot.askId": "Gracias, {name}. ¿Cuál es tu número de cédula?",
  "bot.askAge": "¿Cuántos años tienes?",
  "bot.askJob": "¿Qué tipo de trabajo tienes?",
  "bot.askIncome": "¿Cuál es tu ingreso mensual en COP?",
  "bot.askProduct": "¿Qué quieres comprar?",
  "bot.askValue": "¿Cuál es el valor de tu {product} en COP?",
  "bot.askDown": "¿De cuánto es tu cuota inicial en COP? (Escribe 0 si no tienes)",
  "bot.askCredits": "¿Tienes actualmente otros créditos activos?",
  "bot.consent":
    "Antes del análisis necesito tu autorización. De acuerdo con la Ley 1581 de 2012 (protección de datos personales) y la Ley 1266 de 2008 (Habeas Data), ¿autorizas a CreditPilot AI a tratar tus datos personales y a consultar tu historial en las centrales de riesgo?",
  "bot.consentAccept": "Acepto",
  "bot.consentDecline": "No acepto",
  "bot.declined": "Sin problema. Sin tu autorización no podemos hacer el análisis. Puedes reiniciar cuando quieras.",
  "bot.analyzing": "La IA está analizando el perfil...",
  "bot.analysisStep1": "Revisando ingreso frente a la cuota mensual",
  "bot.analysisStep2": "Evaluando tipo de trabajo y edad",
  "bot.analysisStep3": "Comparando 6 plataformas de crédito",
  "bot.rankingIntro": "¡Listo! Esta es tu probabilidad de aprobación en cada plataforma:",
  "bot.applyingIntro": "Ahora voy a solicitar en una plataforma a la vez, empezando por la de mayor probabilidad:",
  "bot.approved":
    "🎉 ¡Felicitaciones, {name}! Tu crédito fue APROBADO por {platform}. Cuota estimada: {installment} a {months} meses. Tiempo total: {time}.",
  "bot.allRejected":
    "Lo siento, {name}. Esta vez ninguna plataforma aprobó el crédito. Tiempo total: {time}. Consejo: una cuota inicial más alta mejora tus probabilidades.",
  "bot.scoreTip":
    "🛡️ ¿Por qué de una en una? Cada consulta de crédito queda registrada en tu historial. Solicitar en todas a la vez puede bajar tu puntaje, por eso paramos en la primera aprobación.",

  "err.name": "Por favor escribe tu nombre completo (mínimo 2 letras).",
  "err.id": "La cédula debe tener solo números (de 5 a 12 dígitos).",
  "err.age": "Por favor escribe una edad válida entre 18 y 99.",
  "err.choice": "Por favor elige una de las opciones.",
  "err.money": "Por favor escribe un valor válido usando solo números.",
  "err.down": "La cuota inicial debe ser 0 o más y menor que el valor del producto.",

  "opt.employee": "Empleado",
  "opt.independent": "Independiente",
  "opt.retired": "Pensionado",
  "opt.motorcycle": "Moto",
  "opt.appliance": "Electrodoméstico",
  "opt.yes": "Sí",
  "opt.no": "No",

  "status.checking": "Consultando...",
  "status.rejected": "Rechazado",
  "status.approved": "Aprobado",
  "status.waiting": "En espera",
  "status.skipped": "No fue necesario",

  "panel.profile": "Perfil del cliente",
  "panel.empty": "Las respuestas aparecerán aquí a medida que el cliente responda.",
  "panel.ranking": "Probabilidad de aprobación",
  "panel.application": "Solicitud de una en una",
  "panel.formula": "Cómo se calcula la probabilidad",
  "panel.formulaText":
    "Cada plataforma le da su propio peso a 5 factores: cuota frente a ingreso, tipo de trabajo, edad, cuota inicial y créditos activos. El puntaje ponderado se ajusta según qué tanto le gusta el producto a la plataforma y qué tan exigente es.",
  "panel.installment": "Cuota estimada",

  "field.name": "Nombre",
  "field.id": "Cédula",
  "field.age": "Edad",
  "field.job": "Trabajo",
  "field.income": "Ingreso mensual",
  "field.product": "Producto",
  "field.value": "Valor",
  "field.down": "Cuota inicial",
  "field.credits": "Créditos activos",

  "dash.title": "Panel del concesionario",
  "dash.subtitle": "Solicitudes de crédito creadas en el concesionario.",
  "dash.approvalRate": "Aprobación promedio",
  "dash.avgTime": "Tiempo promedio",
  "dash.count": "Solicitudes",
  "dash.table.date": "Fecha",
  "dash.table.customer": "Cliente",
  "dash.table.product": "Producto",
  "dash.table.value": "Valor",
  "dash.table.status": "Estado",
  "dash.table.platform": "Aprobado por",
  "dash.table.time": "Tiempo",
  "dash.sample": "ejemplo",
  "dash.demoTag": "demo",
  "dash.clear": "Borrar datos de la demo",
  "dash.cleared": "Datos de la demo borrados.",
  "dash.confirmClear": "¿Borrar las solicitudes creadas en la demo?",
  "dash.yes": "Sí, borrar",
  "dash.cancel": "Cancelar",
  "dash.newApp": "Nueva solicitud",
  "dash.note": "Las 8 filas de ejemplo siempre se muestran. Las solicitudes que crees en la demo se guardan solo en este navegador (localStorage).",
};

export const translations: Record<Lang, Record<TranslationKey, string>> = { en, es };

/** Translate a key and replace {placeholders} with values. */
export function translate(
  lang: Lang,
  key: TranslationKey,
  params: Record<string, string | number> = {}
): string {
  let text = translations[lang][key] ?? key;
  for (const [name, value] of Object.entries(params)) {
    text = text.replaceAll(`{${name}}`, String(value));
  }
  return text;
}
