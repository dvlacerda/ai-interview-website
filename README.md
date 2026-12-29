# AI Job Interview Simulator (website version)

**Live website:** https://ai-interview-website-eosin.vercel.app/

A simple website connected to a language model through an API. It asks a question, waits for the answer, asks a second question, waits again, and then gives feedback.

## How it works

- `index.html`, `style.css`, `app.js`: the page.
- `api/interview.js`: the only server code. It keeps the API key secret and controls the order of the steps. It refuses to give feedback until both answers have been received.
- `api/topics.json`: key facts from the course material. Code draws two topics at random and puts their facts in the prompt, so that questions and feedback follow the course.

The candidate's answers are marked as data in the prompt, and the model is told not to follow instructions inside them. This reduces the risk of prompt injection but does not remove it.

## Settings

| Environment variable | Meaning |
| --- | --- |
| `LLM_API_KEY` | Required. Key of the model provider. |
| `LLM_BASE_URL` | Optional. Any OpenAI-compatible API. Default: Google Gemini. |
| `LLM_MODELS` | Optional. Models in order of preference; the next one is tried if one does not answer. Default: `gemini-3.1-flash-lite,gemini-3.5-flash`. |

Deploy the folder on Vercel with these variables, or run it locally with Node 20 or newer: set `LLM_API_KEY` and run `node dev-server.js`.
