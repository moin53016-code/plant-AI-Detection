from config.settings import AI_PROVIDER
from services.base import AIProvider
from services.providers.gemini import GeminiProvider
from services.providers.openai_compatible import OpenAICompatibleProvider


def get_ai_provider() -> AIProvider:

    if AI_PROVIDER == "gemini":
        return GeminiProvider()

    if AI_PROVIDER in {
        "openai",
        "openai_compatible",
    }:
        return OpenAICompatibleProvider()

    raise RuntimeError(
        f"Unsupported AI_PROVIDER: {AI_PROVIDER}. "
        "Use 'gemini' or 'openai_compatible'."
    )
