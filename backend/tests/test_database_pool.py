import unittest
from unittest.mock import MagicMock, patch
from backend.app.database import PostgresConnectionPool


class DatabasePoolTests(unittest.TestCase):
    def test_pool_discards_stale_connection_and_spawns_fresh(self):
        """When an idle connection in the pool fails health check, it is discarded and active count is decremented."""
        pool = PostgresConnectionPool(dsn="postgresql://user:pass@localhost:5432/testdb", max_connections=2, timeout=1.0)

        # Mock connection creation
        conn1 = MagicMock()
        conn2 = MagicMock()

        created_conns = [conn1, conn2]

        def mock_create():
            if created_conns:
                return created_conns.pop(0)
            c = MagicMock()
            return c

        pool._create_raw = mock_create

        # 1. Get first connection (spawns conn1)
        c = pool.get_connection()
        self.assertIs(c, conn1)
        self.assertEqual(pool._active_count, 1)

        # 2. Release it back into the pool
        pool.release_connection(c)
        self.assertEqual(pool._pool.qsize(), 1)
        self.assertEqual(pool._active_count, 1)

        # 3. Simulate conn1 becoming stale (e.g. backend closed or network dropped)
        conn1.execute.side_effect = Exception("SSL connection has been closed unexpectedly")

        # 4. Request connection: pool drains conn1, discovers it is stale, closes it, decrements active count, and creates conn2
        c2 = pool.get_connection()
        self.assertIs(c2, conn2)
        # conn1 should have been closed
        conn1.close.assert_called_once()
        # active count should remain 1 (decremented on destroy, incremented on new spawn)
        self.assertEqual(pool._active_count, 1)

    def test_pool_discard_on_release(self):
        """Explicit discard flag when releasing destroys connection and decrements active count."""
        pool = PostgresConnectionPool(dsn="postgresql://user:pass@localhost:5432/testdb", max_connections=2, timeout=1.0)
        conn = MagicMock()
        pool._create_raw = MagicMock(return_value=conn)

        c = pool.get_connection()
        self.assertEqual(pool._active_count, 1)

        pool.release_connection(c, discard=True)
        self.assertEqual(pool._active_count, 0)
        self.assertEqual(pool._pool.qsize(), 0)
        conn.close.assert_called_once()


if __name__ == "__main__":
    unittest.main()
