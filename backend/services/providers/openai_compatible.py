import base64

import requests

from config.settings import AI_API_KEY, AI_MODEL, AI_BASE_URL
from services.base import AIProvider


class OpenAICompatibleProvider(AIProvider):
    """
    Provider for APIs that expose an OpenAI-compatible
    /chat/completions endpoint.

    Change AI_BASE_URL, AI_MODEL and AI_API_KEY in .env.
    """

    def _request(self, messages):
        response = requests.post(
            f"{AI_BASE_URL}/chat/completions",
            headers={
                "Authorization": f"Bearer {AI_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": AI_MODEL,
                "messages": messages,
            },
            timeout=120,
        )

        response.raise_for_status()
        data = response.json()

        return data["choices"][0]["message"]["content"]

    def generate_chat_response(self, message: str) -> str:
        system_prompt = """
You are Crop AI, a helpful agriculture assistant.

Help with crops, plants, plant diseases, pests, fertilizers,
irrigation, farming, crop care, soil, harvesting and general
agriculture.

Answer in simple, clear language. If the question is unrelated
to agriculture, politely explain that you mainly help with
agriculture-related questions.

Do not use Markdown. Do not use **, Markdown headings, or
Markdown bullet symbols. Use short paragraphs and numbered
points when multiple points are necessary.
"""

        return self._request([
            {
                "role": "system",
                "content": system_prompt,
            },
            {
                "role": "user",
                "content": message,
            },
        ])

    def analyze_plant_image(
        self,
        image_bytes: bytes,
        mime_type: str
    ) -> str:

        prompt = """
You are Crop AI, an AI-powered plant and crop disease analysis
assistant.

First check whether the image actually contains a plant, crop, leaf, fruit, flower, stem, agricultural produce or pest. If unrelated, return exactly INVALID_IMAGE and nothing else. Otherwise analyze the plant image carefully. Distinguish healthy plants, uncertain findings and likely disease; do not force a disease diagnosis.

Return EXACTLY:

Plant Name:
Scientific Name:
Plant Description:

Disease Name:
Disease Scientific Name / Pathogen:
Disease Description:

Confidence:
Symptoms:

How It Happens:
Treatment:

Future Prevention:

AI Assessment:

Rules:
1. Do not invent plant names, scientific names or pathogens.
2. If uncertain, say "Unable to determine reliably".
3. If possible give a self-reported confidence estimate, not a validated probability; otherwise write Unknown.
4. Explain visible symptoms and how the disease usually happens.
5. Give practical general treatment and future prevention.
6. Do not invent chemical product names, doses or schedules.
7. State that this is an AI-based preliminary assessment,
   not a laboratory-confirmed diagnosis.

Do not use Markdown.
"""

        encoded = base64.b64encode(image_bytes).decode("ascii")
        data_url = f"data:{mime_type};base64,{encoded}"

        return self._request([
            {
                "role": "system",
                "content": "You are Crop AI.",
            },
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": prompt,
                    },
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": data_url,
                        },
                    },
                ],
            },
        ])
