# Crop AI Sample Model

## One-command run

From the `backend` folder:

```bash
python app.py
```

The same Flask server serves both the website and the AI API.

PC:
http://127.0.0.1:5000

Phone on the same Wi-Fi:
http://YOUR-PC-IP:5000

## AI provider

The application is provider-based.

In `.env`:

```env
AI_PROVIDER=gemini
AI_API_KEY=your_key
AI_MODEL=gemini-3.6-flash
```

For an OpenAI-compatible provider:

```env
AI_PROVIDER=openai_compatible
AI_API_KEY=your_key
AI_MODEL=your_vision_capable_model
AI_BASE_URL=https://api.openai.com/v1
```

The frontend does not contain an API key and calls relative endpoints:

`/api/chat/`
`/api/analyze/`

Adding another provider later only requires a provider implementation and a factory entry; the routes and frontend do not need to change.

Do not commit `.env` to Git.
