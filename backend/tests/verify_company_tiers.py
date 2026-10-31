"""
verify_company_tiers.py
-----------------------
Automated validation test suite for PlacementOS Company Tier Classification
& Blueprint Enhancement.
"""

import json
import os
import sys
import unittest

# Add project root and backend to sys.path
backend_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
workspace_root = os.path.abspath(os.path.join(backend_root, '..'))
if backend_root not in sys.path:
    sys.path.insert(0, backend_root)
if workspace_root not in sys.path:
    sys.path.insert(0, workspace_root)

from fastapi.testclient import TestClient
from app.main import app
from app.database import connection, init_db
from app.services.company_intelligence import seed_company_intelligence_data, get_all_companies_with_tiers

class TestCompanyTierClassification(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        # Ensure database is initialized and seeded
        init_db()
        seed_company_intelligence_data()
        cls.client = TestClient(app)

        # Load canonical seed file
        seed_path = os.path.join(workspace_root, 'company_blueprints_seed.json')
        if not os.path.exists(seed_path):
            seed_path = os.path.join(backend_root, 'app', 'data', 'company_blueprints_seed.json')
        
        with open(seed_path, 'r', encoding='utf-8') as f:
            cls.seed_companies = json.load(f)

    def test_01_canonical_seed_integrity(self):
        """Verify total count, unique IDs/names, and required fields."""
        companies = self.seed_companies
        self.assertGreaterEqual(len(companies), 36, "Canonical seed must contain at least 36 companies")

        ids = [c['id'] for c in companies]
        names = [c['name'] for c in companies]

        self.assertEqual(len(ids), len(set(ids)), "Company IDs must be completely unique")
        self.assertEqual(len(names), len(set(names)), "Company names must be completely unique")

        valid_tiers = {'TIER_1', 'TIER_2', 'TIER_3'}
        valid_types = {'Product', 'Service', 'GCC / Finance', 'Startup', 'Other'}
        valid_confidences = {'High', 'Medium', 'Low'}
        valid_statuses = {'Verified', 'Partially researched', 'Needs verification'}

        for c in companies:
            cid = c.get('id')
            self.assertIn(c.get('tier'), valid_tiers, f"{cid} has invalid tier: {c.get('tier')}")
            self.assertIn(c.get('company_type'), valid_types, f"{cid} has invalid company_type: {c.get('company_type')}")
            self.assertIn(c.get('blueprint_confidence'), valid_confidences, f"{cid} has invalid blueprint_confidence: {c.get('blueprint_confidence')}")
            self.assertIn(c.get('research_status'), valid_statuses, f"{cid} has invalid research_status: {c.get('research_status')}")

    def test_02_evaluation_weights_sum_to_one(self):
        """Verify that every company's evaluation weights sum strictly to 1.0."""
        for c in self.seed_companies:
            weights = c.get('evaluation_weights', {})
            total_weight = sum(weights.values())
            self.assertAlmostEqual(
                total_weight, 1.0, places=4,
                msg=f"Company {c['id']} evaluation weights do not sum to 1.0 (sum={total_weight})"
            )

    def test_03_tier_distribution(self):
        """Verify Tier 1 (>=12), Tier 2 (>=15), Tier 3 (>=9)."""
        t1 = [c for c in self.seed_companies if c['tier'] == 'TIER_1']
        t2 = [c for c in self.seed_companies if c['tier'] == 'TIER_2']
        t3 = [c for c in self.seed_companies if c['tier'] == 'TIER_3']

        self.assertGreaterEqual(len(t1), 12, "Tier 1 should have at least 12 companies")
        self.assertGreaterEqual(len(t2), 15, "Tier 2 should have at least 15 companies")
        self.assertGreaterEqual(len(t3), 9, "Tier 3 should have at least 9 companies")

        # Specific core membership assertions
        t1_ids = {c['id'] for c in t1}
        for core in ['google', 'microsoft', 'amazon', 'adobe', 'atlassian', 'flipkart', 'uber', 'salesforce', 'apple', 'walmart', 'linkedin', 'goldman_sachs']:
            self.assertIn(core, t1_ids, f"Expected {core} in Tier 1")

        t2_ids = {c['id'] for c in t2}
        for prod in ['intuit', 'phonepe', 'razorpay', 'swiggy', 'zomato', 'meesho', 'cred', 'freshworks', 'zoho', 'groww', 'zerodha', 'postman', 'oracle', 'jpmorgan', 'wells_fargo']:
            self.assertIn(prod, t2_ids, f"Expected {prod} in Tier 2")

        t3_ids = {c['id'] for c in t3}
        for svc in ['tcs', 'infosys', 'wipro', 'cognizant', 'accenture', 'capgemini', 'hcl', 'tech_mahindra', 'deloitte']:
            self.assertIn(svc, t3_ids, f"Expected {svc} in Tier 3")

    def test_04_compensation_null_safety(self):
        """Verify compensation object has null handling for unverified numbers."""
        for c in self.seed_companies:
            comp = c.get('compensation')
            if comp is not None:
                self.assertIsInstance(comp, dict)
                # Either string or None, never undefined/corrupt
                for k in ['total_ctc', 'fixed_salary', 'variable_bonus', 'stock_esops']:
                    val = comp.get(k)
                    self.assertTrue(val is None or isinstance(val, str), f"{c['id']} compensation {k} is invalid: {val}")

    def test_05_unresolved_conflicts_documented(self):
        """Verify Walmart, Apple, Uber, Flipkart, Adobe document hiring variations."""
        conflict_map = {c['id']: c.get('unresolved_conflicts') for c in self.seed_companies}
        for expected_id in ['walmart', 'apple', 'uber', 'flipkart', 'adobe']:
            conflict = conflict_map.get(expected_id)
            self.assertIsNotNone(conflict, f"Expected unresolved conflicts note for {expected_id}")
            self.assertGreater(len(str(conflict)), 10, f"Conflict description for {expected_id} is too short")

    def test_06_backend_api_get_companies(self):
        """Verify GET /api/companies with filters."""
        # 1. Fetch all
        res = self.client.get('/api/companies')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        companies = data.get('data', [])
        self.assertGreaterEqual(len(companies), 36)

        # 2. Filter by Tier 1
        res_t1 = self.client.get('/api/companies?tier=TIER_1')
        self.assertEqual(res_t1.status_code, 200)
        t1_list = res_t1.json().get('data', [])
        for c in t1_list:
            self.assertEqual(c['tier'], 'TIER_1')

        # 3. Filter by Company Type
        res_svc = self.client.get('/api/companies?company_type=Service')
        self.assertEqual(res_svc.status_code, 200)
        svc_list = res_svc.json().get('data', [])
        self.assertGreaterEqual(len(svc_list), 8)
        for c in svc_list:
            self.assertEqual(c['company_type'], 'Service')

        # 4. Search query
        res_search = self.client.get('/api/companies?search=tcs')
        self.assertEqual(res_search.status_code, 200)
        search_list = res_search.json().get('data', [])
        self.assertGreaterEqual(len(search_list), 1)
        self.assertEqual(search_list[0]['id'], 'tcs')

    def test_07_backend_api_get_tiers(self):
        """Verify GET /api/companies/tiers structure."""
        res = self.client.get('/api/companies/tiers')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        tiers = data.get('data', {}).get('tiers', {})

        self.assertIn('TIER_1', tiers)
        self.assertIn('TIER_2', tiers)
        self.assertIn('TIER_3', tiers)

        self.assertGreaterEqual(len(tiers['TIER_1']['companies']), 12)
        self.assertGreaterEqual(len(tiers['TIER_2']['companies']), 15)
        self.assertGreaterEqual(len(tiers['TIER_3']['companies']), 9)

if __name__ == '__main__':
    unittest.main()
