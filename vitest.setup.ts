process.env.DATABASE_URL ??= "postgresql://test:test@localhost:5432/test";
process.env.ADMIN_SESSION_SECRET ??= "test-session-secret-not-for-production";
process.env.ADMIN_EMAIL ??= "admin@test.local";
process.env.APP_BASE_URL ??= "http://localhost:3000";
process.env.PAYSTACK_SECRET_KEY ??= "sk_test_paystack_secret";
process.env.MONNIFY_SECRET_KEY ??= "test_monnify_secret";
