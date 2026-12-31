"""Automated repository integrity and security sanity tests.

Run with:
    python tests/test_project_integrity.py -v
"""

from __future__ import annotations

import json
import py_compile
import re
import sys
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
HEX_64_RE = re.compile(r"\b[0-9a-f]{64}\b", re.IGNORECASE)


class TestSecurityAndSecrets(unittest.TestCase):
    def test_no_hardcoded_virustotal_keys_in_workflows(self) -> None:
        targets = list((REPO_ROOT / "n8n").rglob("*.json"))
        bak = REPO_ROOT / "backup" / "workflows.json.bak"
        if bak.exists():
            targets.append(bak)

        self.assertGreater(len(targets), 0, "Expected workflow JSON files in n8n/")
        offenders = []
        for path in targets:
            text = path.read_text(encoding="utf-8", errors="ignore")
            if "x-apikey" in text.lower() and HEX_64_RE.search(text):
                offenders.append(str(path.relative_to(REPO_ROOT)))
        self.assertEqual(offenders, [], f"Hardcoded x-apikey found in: {offenders}")

    def test_virustotal_headers_use_env_var(self) -> None:
        vt_files = [
            REPO_ROOT / "n8n" / "workflows.json",
            REPO_ROOT / "n8n" / "elements" / "06_virustotal_url_lookup.json",
            REPO_ROOT / "n8n" / "elements" / "09_upload_attachment_to_virustotal.json",
            REPO_ROOT / "n8n" / "elements" / "10_check_virustotal_file_analysis.json",
            REPO_ROOT / "n8n" / "elements" / "16_fetch_virustotal_file_report.json",
        ]
        for path in vt_files:
            text = path.read_text(encoding="utf-8")
            self.assertIn("$env.VIRUSTOTAL_API_KEY", text, f"Missing env ref in {path.name}")


class TestWorkflowJSONValidity(unittest.TestCase):
    def test_all_n8n_json_files_parse(self) -> None:
        json_files = list((REPO_ROOT / "n8n").rglob("*.json"))
        self.assertGreater(len(json_files), 10)
        for path in json_files:
            with path.open("r", encoding="utf-8") as fh:
                data = json.load(fh)
            self.assertTrue(isinstance(data, (dict, list)), f"Unexpected root type in {path}")

    def test_full_workflow_contains_25_nodes(self) -> None:
        wf = json.loads((REPO_ROOT / "n8n" / "workflows.json").read_text(encoding="utf-8"))
        root = wf[0] if isinstance(wf, list) else wf
        self.assertEqual(len(root.get("nodes", [])), 25)
        self.assertIn("connections", root)

    def test_first_4_steps_workflow_structure(self) -> None:
        wf = json.loads((REPO_ROOT / "n8n" / "first_4_steps_workflow.json").read_text(encoding="utf-8"))
        self.assertEqual(len(wf.get("nodes", [])), 4)
        self.assertIn("Gmail Trigger", wf.get("connections", {}))


class TestFrontendAndConfig(unittest.TestCase):
    def test_frontend_entrypoints_exist(self) -> None:
        required = [
            "frontend/index.html",
            "frontend/vite.config.js",
            "frontend/package.json",
            "frontend/src/main.jsx",
            "frontend/src/App.jsx",
            "frontend/src/styles/dashboard.css",
        ]
        for rel in required:
            self.assertTrue((REPO_ROOT / rel).is_file(), f"Missing required file: {rel}")

    def test_env_example_documents_virustotal_key(self) -> None:
        env_ex = REPO_ROOT / ".env.example"
        self.assertTrue(env_ex.is_file(), "Missing .env.example")
        self.assertIn("VIRUSTOTAL_API_KEY=", env_ex.read_text(encoding="utf-8"))


class TestBackendAndPythonSyntax(unittest.TestCase):
    def test_python_files_compile(self) -> None:
        for rel in ["backend/main.py", "generate_report.py"]:
            py_compile.compile(str(REPO_ROOT / rel), doraise=True)

    def test_fastapi_routes_register(self) -> None:
        backend_dir = str(REPO_ROOT / "backend")
        if backend_dir not in sys.path:
            sys.path.insert(0, backend_dir)
        try:
            import main as backend_main
        except ImportError:
            self.skipTest("FastAPI not installed in current Python environment")
        routes = {r.path for r in backend_main.app.routes}
        self.assertIn("/health", routes)
        self.assertIn("/api/v1/reports", routes)
        self.assertIn("/api/v1/stats", routes)


if __name__ == "__main__":
    unittest.main()
