from abc import ABC, abstractmethod


class AIProvider(ABC):

    @abstractmethod
    def generate_chat_response(self, message: str) -> str:
        raise NotImplementedError

    @abstractmethod
    def analyze_plant_image(
        self,
        image_bytes: bytes,
        mime_type: str
    ) -> str:
        raise NotImplementedError
