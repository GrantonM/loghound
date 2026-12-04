"""
LogHound Analyzer Engine
Handles communication with any OpenAI-compatible API (OpenAI, Gemini, OpenRouter,
Groq, DeepSeek, Mistral, Together, xAI, Ollama, LM Studio, or custom endpoints)
to parse and diagnose raw log data.
"""

import os
import json
from typing import Dict, Any, Optional
from openai import OpenAI
from dotenv import load_dotenv

import prompts

# Load environment variables
load_dotenv()

PROVIDER_BASE_URLS = {
    "openrouter": "https://openrouter.ai/api/v1",
    "openai": "https://api.openai.com/v1",
    "gemini": "https://generativelanguage.googleapis.com/v1beta/openai/",
    "groq": "https://api.groq.com/openai/v1",
    "deepseek": "https://api.deepseek.com/v1",
    "mistral": "https://api.mistral.ai/v1",
    "together": "https://api.together.xyz/v1",
    "xai": "https://api.x.ai/v1",
    "ollama": "http://localhost:11434/v1",
    "lmstudio": "http://localhost:1234/v1",
}


def detect_provider_from_key(api_key: str) -> Optional[str]:
    """Infer provider from common API key prefixes."""
    k = (api_key or "").strip()
    if not k:
        return None
    if k.startswith("sk-or-"):
        return "openrouter"
    if k.startswith("AIzaSy"):
        return "gemini"
    if k.startswith("gsk_"):
        return "groq"
    if k.startswith("xai-"):
        return "xai"
    if k.startswith("sk-proj-") or k.startswith("sk-"):
        return "openai"
    return None


def is_local_url(url: Optional[str]) -> bool:
    if not url:
        return False
    lower = url.strip().lower()
    return (
        lower.startswith("http://localhost")
        or lower.startswith("http://127.0.0.1")
        or lower.startswith("http://0.0.0.0")
        or lower.startswith("http://[::1]")
    )


class LogAnalyzer:
    """
    LogAnalyzer integrates with OpenAI-compatible cloud or local LLM endpoints
    to analyze pasted application or server log snippets.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
        model: Optional[str] = None,
    ):
        self.base_url = (
            base_url
            or os.getenv("API_BASE_URL")
            or os.getenv("LOCAL_LLM_BASE_URL")
        )

        self.api_key = (
            api_key
            or os.getenv("OPENROUTER_API_KEY")
            or os.getenv("GEMINI_API_KEY")
            or os.getenv("OPENAI_API_KEY")
            or os.getenv("GROQ_API_KEY")
            or os.getenv("DEEPSEEK_API_KEY")
            or os.getenv("API_KEY")
        )

        if not self.base_url:
            inferred = detect_provider_from_key(self.api_key or "")
            if inferred and inferred in PROVIDER_BASE_URLS:
                self.base_url = PROVIDER_BASE_URLS[inferred]
            elif os.getenv("GEMINI_API_KEY") and not os.getenv("OPENROUTER_API_KEY"):
                self.base_url = PROVIDER_BASE_URLS["gemini"]

        if model:
            self.model = model
        elif os.getenv("API_MODEL"):
            self.model = os.getenv("API_MODEL")
        elif self.base_url and "generativelanguage.googleapis.com" in self.base_url:
            self.model = "gemini-2.5-flash"
        elif self.base_url and "openrouter.ai" in self.base_url:
            self.model = "google/gemma-2-9b-it:free"
        elif is_local_url(self.base_url):
            self.model = "llama3.2"
        else:
            self.model = "gpt-4o-mini"

        self.is_local = is_local_url(self.base_url)
        self.client = None
        if self.api_key or self.is_local:
            self.client = OpenAI(
                api_key=self.api_key or "local-llm",
                base_url=self.base_url,
            )

    def is_configured(self) -> bool:
        """Checks if the API client is initialized with credentials or a local endpoint."""
        return self.client is not None

    def analyze_logs(self, log_content: str) -> Dict[str, Any]:
        """
        Sends raw log files to the LLM and extracts a structured diagnostic report.
        """
        if not log_content.strip():
            raise ValueError("Log content cannot be empty.")

        if not self.is_configured():
            raise RuntimeError(
                "API key or local LLM base URL is not configured. Set an API key or LOCAL_LLM_BASE_URL."
            )

        user_prompt = prompts.get_analysis_prompt(log_content)

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": prompts.SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.2,
            )

            raw_response = response.choices[0].message.content
            if not raw_response:
                raise RuntimeError("Received empty response from AI model.")

            cleaned = raw_response.strip()
            start_idx = cleaned.find("{")
            end_idx = cleaned.rfind("}")
            if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
                cleaned = cleaned[start_idx : end_idx + 1]

            return json.loads(cleaned)

        except json.JSONDecodeError as jde:
            raise RuntimeError(
                f"Failed to parse AI diagnostics into structured JSON: {str(jde)}"
            ) from jde
        except Exception as e:
            raise RuntimeError(f"Log analysis failed: {str(e)}") from e
