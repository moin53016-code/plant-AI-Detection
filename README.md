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

## Interface and security updates

- Responsive scanner and assistant with a persistent theme, camera picker, cancelable browser requests, report export, and report-aware question shortcut.
- Images are sent to the configured AI provider for analysis. Server verifies image formats, limits uploads to 10 MiB and 25 megapixels, and normalizes images to JPEG up to 2048 pixels per side.
- The app is same-origin by default; debug mode is disabled unless explicitly configured.
- Confidence estimates are AI self-reports, not validated probabilities. Reports are preliminary and should be checked with an agricultural expert.
- Before exposing the app publicly, configure authentication, rate limiting, HTTPS, provider quotas and a production WSGI server. Browser cancellation does not guarantee cancellation of an in-flight provider request.

## Local setup

From backend, install requirements with `python -m pip install -r requirements.txt`, configure a local `.env` with a valid vision model and API key, and run `python app.py`.

Run the mocked API tests from backend with `python -m unittest discover -s tests`.
