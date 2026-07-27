// netlify/functions/chat.js
// Función serverless: recibe la pregunta del usuario, recupera el
// fragmento de política más relevante (RAG) y llama a la API del LLM.
// La API key vive solo en el entorno de Netlify, nunca en el frontend.

const chunks = [
  {
    id: "vac-01",
    texto:
      "Política de Vacaciones: Todo colaborador con más de un año de antigüedad " +
      "tiene derecho a 15 días hábiles de vacaciones remuneradas por año. " +
      "Las vacaciones deben solicitarse con al menos 10 días de anticipación.",
  },
  {
    id: "ben-01",
    texto:
      "Política de Beneficios: La empresa ofrece seguro médico privado a partir " +
      "del tercer mes de contratación, bono de alimentación mensual, y un día " +
      "libre adicional en el mes de cumpleaños del colaborador.",
  },
  {
    id: "per-01",
    texto:
      "Política de Permisos: Los permisos por enfermedad requieren constancia " +
      "médica si superan los 2 días consecutivos. Los permisos personales sin " +
      "goce de salario deben aprobarse con el jefe inmediato.",
  },
];

function recuperarContexto(pregunta) {
  const palabras = pregunta.toLowerCase().split(/\W+/);
  let mejor = chunks[0];
  let mejorScore = -1;
  for (const chunk of chunks) {
    const score = palabras.filter(
      (p) => chunk.texto.toLowerCase().includes(p) && p.length > 3
    ).length;
    if (score > mejorScore) {
      mejorScore = score;
      mejor = chunk;
    }
  }
  return mejor;
}

exports.handler = async function (event) {
  try {
    const { pregunta } = JSON.parse(event.body);
    const contexto = recuperarContexto(pregunta);

    const prompt =
      `Eres un asistente de RRHH. Responde SOLO con base en este contexto:\n` +
      `"""${contexto.texto}"""\n\nPregunta del empleado: ${pregunta}`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await response.json();

    // Log de diagnóstico: si Groq devuelve un error, queda visible
    // en Netlify → Logs & metrics → Functions → chat
    if (!response.ok || data.error) {
      console.error("Error de la API de Groq:", JSON.stringify(data));
      return {
        statusCode: 200,
        body: JSON.stringify({
          respuesta: "Hubo un problema al consultar la API: " + (data.error?.message || "error desconocido"),
        }),
      };
    }

    const respuesta = data.choices?.[0]?.message?.content ?? "No pude generar una respuesta.";

    return {
      statusCode: 200,
      body: JSON.stringify({ respuesta, fragmento_usado: contexto.id }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
