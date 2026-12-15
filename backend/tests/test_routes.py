import os
import unittest
from io import BytesIO
from unittest.mock import patch

from PIL import Image

os.environ.setdefault("AI_API_KEY", "test-key")
from app import create_app


class RoutesTest(unittest.TestCase):
    def setUp(self):
        self.client = create_app().test_client()

    def test_home(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"Detect plant disease", response.data)

    def test_missing_image(self):
        self.assertEqual(self.client.post("/api/analyze/").status_code, 400)

    def test_fake_image(self):
        response = self.client.post("/api/analyze/", data={"image": (BytesIO(b"not an image"), "fake.png")})
        self.assertEqual(response.status_code, 400)

    def test_oversize_image(self):
        response = self.client.post("/api/analyze/", data={"image": (BytesIO(b"x" * (10 * 1024 * 1024 + 1)), "large.png")})
        self.assertEqual(response.status_code, 413)

    @patch("routes.analyze.get_ai_provider")
    def test_real_image(self, provider):
        photo = BytesIO()
        Image.new("RGB", (20, 20), "green").save(photo, format="PNG")
        photo.seek(0)
        provider.return_value.analyze_plant_image.return_value = "INVALID_IMAGE"
        response = self.client.post("/api/analyze/", data={"image": (photo, "plant.png")})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["result"], "INVALID_IMAGE")
        self.assertEqual(provider.return_value.analyze_plant_image.call_args.kwargs["mime_type"], "image/jpeg")

    def test_invalid_chat(self):
        for payload in (["hello"], {"message": 42}, {"message": ""}, {"message": "a" * 8001}):
            self.assertEqual(self.client.post("/api/chat/", json=payload).status_code, 400)

    @patch("routes.chat.get_ai_provider")
    def test_provider_error(self, provider):
        provider.return_value.generate_chat_response.side_effect = RuntimeError("secret test value")
        response = self.client.post("/api/chat/", json={"message": "Help my plant"})
        self.assertEqual(response.status_code, 502)
        self.assertNotIn(b"secret test value", response.data)
