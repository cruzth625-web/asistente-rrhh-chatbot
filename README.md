# Asistente RRHH 🤖

Asistente virtual conversacional que responde preguntas frecuentes de Recursos
Humanos (vacaciones, beneficios y políticas internas), usando IA generativa
combinada con recuperación de información (RAG).

## ¿Qué hace?

El asistente recibe una pregunta en lenguaje natural, busca el fragmento de
política interna más relevante y usa un modelo de lenguaje (GPT-4o-mini) para
generar una respuesta contextualizada, en vez de responder únicamente con el
conocimiento general del modelo. Esto evita que el asistente invente políticas
que no existen en la empresa.

## ¿Cómo se usa?

1. Abre la URL pública del sitio.
2. Escribe tu pregunta sobre vacaciones, beneficios o políticas internas.
3. Presiona "Preguntar" o Enter.
4. El asistente responderá con base en las políticas reales de la empresa.

## Tecnologías

- **Frontend:** HTML, CSS y JavaScript puro (sin frameworks).
- **Backend:** Netlify Functions (serverless, Node.js) — mantiene la API key
  fuera del navegador.
- **IA:** API de OpenAI (modelo `gpt-4o-mini`) con un paso de recuperación
  (RAG) sobre los documentos de políticas de RRHH.
- **Hosting:** Netlify (build y despliegue continuo desde GitHub).

## Cómo ejecutarlo localmente

```bash
# 1. Clonar el repositorio
git clone https://github.com/usuario/asistente-rrhh-chatbot.git
cd asistente-rrhh-chatbot

# 2. Instalar la CLI de Netlify (una sola vez)
npm install -g netlify-cli

# 3. Crear un archivo .env con tu API key (no se sube al repo)
echo "OPENAI_API_KEY=tu_clave_aqui" > .env

# 4. Levantar el entorno local (sirve el frontend + las funciones)
netlify dev
```

El sitio quedará disponible en `http://localhost:8888`.

## Estructura del proyecto

```
├── frontend/
│   └── index.html          # Interfaz de chat
├── netlify/
│   └── functions/
│       └── chat.js         # Función serverless: RAG + llamada a la API
├── netlify.toml             # Configuración de build y funciones
└── README.md
```

## Variables de entorno requeridas en producción

| Variable | Descripción |
|---|---|
| `OPENAI_API_KEY` | Clave de la API de OpenAI, configurada en Netlify → Site settings → Environment variables |

## Limitaciones conocidas

Ver la sección "Hallazgos, limitaciones y mejoras a futuro" del informe de la
Etapa 3 del proyecto.
