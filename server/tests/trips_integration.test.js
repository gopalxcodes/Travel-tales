import app from '../index.js';
import http from 'http';

async function runTripsIntegrationTests() {
  console.log('🧪 Running TravelTales Trips & Auth Integration Verification Tests...\n');
  let failures = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ ${message}`);
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failures++;
    }
  }

  const server = http.createServer(app);
  server.listen(0, async () => {
    const port = server.address().port;
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      // 1. Auth Endpoint: Missing credentials validation
      const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      assert(loginRes.status === 400, 'POST /api/auth/login with empty body returns HTTP 400');

      // 2. Auth Endpoint: Invalid email format validation
      const signupBadEmail = await fetch(`${baseUrl}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'notanemail', password: '123' })
      });
      assert(signupBadEmail.status === 400, 'POST /api/auth/signup with invalid email returns HTTP 400');

      // 3. Trips Security: GET /api/trips requires authentication
      const tripsGetRes = await fetch(`${baseUrl}/api/trips`);
      assert(tripsGetRes.status === 401, 'GET /api/trips without Bearer token returns HTTP 401 Unauthorized');
      const tripsGetData = await tripsGetRes.json();
      assert(tripsGetData.success === false, 'GET /api/trips unauthenticated response has success: false');

      // 4. Trips Security: POST /api/trips requires authentication
      const tripsPostRes = await fetch(`${baseUrl}/api/trips`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Unauthorized Trip Test',
          start_date: '2026-11-01',
          end_date: '2026-11-05'
        })
      });
      assert(tripsPostRes.status === 401, 'POST /api/trips without Bearer token returns HTTP 401 Unauthorized');

      // 5. Activities Security: POST /api/activities requires authentication
      const actPostRes = await fetch(`${baseUrl}/api/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trip_id: '00000000-0000-0000-0000-000000000000',
          title: 'Unauthorized Activity'
        })
      });
      assert(actPostRes.status === 401, 'POST /api/activities without Bearer token returns HTTP 401 Unauthorized');

      // 6. Security: Rejection of malformed / forged JWT tokens
      const badTokenRes = await fetch(`${baseUrl}/api/trips`, {
        headers: { 'Authorization': 'Bearer fake.invalid.jwtToken' }
      });
      assert(badTokenRes.status === 401, 'GET /api/trips rejects fake/invalid Bearer tokens with HTTP 401');

      console.log(`\n=================================================`);
      if (failures === 0) {
        console.log('🎉 All trips and authentication security checks passed cleanly!');
        server.close(() => process.exit(0));
      } else {
        console.error(`💥 ${failures} verification checks failed.`);
        server.close(() => process.exit(1));
      }
    } catch (err) {
      console.error('💥 Test execution error:', err);
      server.close(() => process.exit(1));
    }
  });
}

runTripsIntegrationTests();
