"""Offline regression coverage for POST /feedback/price (no live Supabase/model files)."""
import unittest
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

import main


class PriceFeedbackTests(unittest.TestCase):
    def setUp(self):
        self.user = {"id": "test-user", "email": "test@example.invalid", "token": "dummy"}
        main.app.dependency_overrides[main.get_current_user] = lambda: self.user
        self.addCleanup(main.app.dependency_overrides.clear)
        self.client = TestClient(main.app)
        self.addCleanup(self.client.close)
        self.load = patch.object(main, "_load", return_value=None)
        self.cols = patch.object(main, "_reg_cols", ["feature"])
        self.load.start()
        self.cols.start()
        self.addCleanup(self.load.stop)
        self.addCleanup(self.cols.stop)
        self.payload = {"features": {"feature": 1}, "actual_price": 3.5}

    def test_insert_failure_returns_bad_gateway(self):
        client = MagicMock()
        client.table.return_value.insert.return_value.execute.side_effect = RuntimeError("simulated outage")
        with patch.object(main, "user_client", return_value=client):
            response = self.client.post("/feedback/price", json=self.payload)
        self.assertEqual(response.status_code, 502, response.text)
        self.assertEqual(response.json(), {"detail": "Could not store feedback in Supabase"})

    def test_successful_insert_returns_stored(self):
        client = MagicMock()
        client.table.return_value.insert.return_value.execute.return_value = SimpleNamespace(data=[{"id": "row-1"}])
        with patch.object(main, "user_client", return_value=client):
            response = self.client.post("/feedback/price", json=self.payload)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"stored": True})
        client.table.assert_called_once_with("price_feedback")
        client.table.return_value.insert.assert_called_once_with({
            "features": {"feature": 1},
            "actual_price": 3.5,
            "predicted_price": None,
            "user_id": "test-user",
        })

    def test_successful_insert_without_returned_row_returns_stored(self):
        client = MagicMock()
        client.table.return_value.insert.return_value.execute.return_value = SimpleNamespace(data=[])
        with patch.object(main, "user_client", return_value=client):
            response = self.client.post("/feedback/price", json=self.payload)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"stored": True})

    def test_missing_feature_rejected_before_insert(self):
        with patch.object(main, "user_client") as client:
            response = self.client.post("/feedback/price", json={**self.payload, "features": {}})
        self.assertEqual(response.status_code, 400)
        client.assert_not_called()


if __name__ == "__main__":
    unittest.main()
