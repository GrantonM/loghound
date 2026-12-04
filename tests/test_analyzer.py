import os
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import analyzer
import utils


class TestAnalyzerAndUtils(unittest.TestCase):
    def test_detect_provider_from_key(self):
        self.assertEqual(analyzer.detect_provider_from_key("sk-or-v1-abc"), "openrouter")
        self.assertEqual(analyzer.detect_provider_from_key("AIzaSyTestKey123"), "gemini")
        self.assertEqual(analyzer.detect_provider_from_key("gsk_test123"), "groq")
        self.assertEqual(analyzer.detect_provider_from_key("sk-proj-test"), "openai")
        self.assertIsNone(analyzer.detect_provider_from_key("unknown-key"))

    def test_local_llm_configuration_without_api_key(self):
        instance = analyzer.LogAnalyzer(
            api_key="",
            base_url="http://localhost:11434/v1",
            model="llama3.2",
        )
        self.assertTrue(instance.is_configured())
        self.assertTrue(instance.is_local)
        self.assertEqual(instance.model, "llama3.2")

    def test_gemini_base_url_has_openai_suffix(self):
        self.assertTrue(
            analyzer.PROVIDER_BASE_URLS["gemini"].endswith("/v1beta/openai/")
        )

    def test_python_log_sanitizer_if_available(self):
        if hasattr(utils, "clean_log_text"):
            cleaned = utils.clean_log_text("  ERROR: failed\n\n")
            self.assertIn("ERROR: failed", cleaned)


if __name__ == "__main__":
    unittest.main()
