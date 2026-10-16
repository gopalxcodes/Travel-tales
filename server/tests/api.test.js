import app from '../index.js';
import http from 'http';

function runApiTests() {
  console.log('🧪 Running TravelTales Express API Endpoint Verification Tests...\n');
  let failures = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ ${message}`);
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failures++;
    }
  }

  // Start test server on random port
  const server = http.createServer(app);
  server.listen(0, async () => {
    const port = server.address().port;
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      // 1. Root Endpoint Test
      const rootRes = await fetch(`${baseUrl}/`);
      assert(rootRes.status === 200, 'GET / returns HTTP 200 OK');
      const rootData = await rootRes.json();
      assert(rootData.service === 'TravelTales Backend API', 'Root reports correct service name');
      assert(rootData.endpoints.destinations === '/api/destinations', 'Root declares destinations endpoint');
      assert(rootData.endpoints.trips === '/api/trips', 'Root declares trips endpoint');
      assert(rootData.endpoints.activities === '/api/activities', 'Root declares activities endpoint');
      assert(rootData.endpoints.favorites === '/api/favorites', 'Root declares favorites endpoint');
      assert(rootData.endpoints.reviews === '/api/reviews', 'Root declares reviews endpoint');

      // 2. Health Endpoint Test
      const healthRes = await fetch(`${baseUrl}/api/health`);
      assert([200, 503].includes(healthRes.status), 'GET /api/health returns valid operational status code (200 or 503)');
      const healthData = await healthRes.json();
      assert(healthData.service === 'TravelTales Backend API', 'Health reports service name');
      assert(healthData.database.provider === 'Supabase PostgreSQL', 'Health reports database provider');

      // 3. Unauthorized Trips Endpoint Test
      const tripsRes = await fetch(`${baseUrl}/api/trips`);
      assert(tripsRes.status === 401, 'GET /api/trips without token returns HTTP 401 Unauthorized');
      const tripsData = await tripsRes.json();
      assert(tripsData.success === false, 'Unauthorized trips response has success: false');
      assert(tripsData.message.includes('Authentication required'), 'Unauthorized trips returns clear auth message');

      // 4. Unauthorized Favorites Endpoint Test
      const favRes = await fetch(`${baseUrl}/api/favorites`);
      assert(favRes.status === 401, 'GET /api/favorites without token returns HTTP 401 Unauthorized');

      // 5. Unauthorized Reviews POST Test
      const revPostRes = await fetch(`${baseUrl}/api/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination_id: 'jaipur', rating: 5, content: 'Wonderful royal palace experience!' })
      });
      assert(revPostRes.status === 401, 'POST /api/reviews without token returns HTTP 401 Unauthorized');

      // 6. Public Reviews GET Test (should accept requests without token)
      const revGetRes = await fetch(`${baseUrl}/api/reviews?destinationId=jaipur`);
      assert([200, 500, 503].includes(revGetRes.status), 'GET /api/reviews accepts public unauthenticated requests');

      // 7. 404 Not Found Handler Test
      const notFoundRes = await fetch(`${baseUrl}/api/nonexistent`);
      assert(notFoundRes.status === 404, 'GET /api/nonexistent returns HTTP 404 Not Found');
      const notFoundData = await notFoundRes.json();
      assert(notFoundData.success === false, '404 response has standard success: false structure');

      console.log(`\n=================================================`);
      if (failures === 0) {
        console.log('🎉 All Express API endpoint verification checks passed cleanly!');
        server.close(() => process.exit(0));
      } else {
        console.error(`💥 ${failures} API verification checks failed.`);
        server.close(() => process.exit(1));
      }
    } catch (err) {
      console.error('💥 Test execution error:', err);
      server.close(() => process.exit(1));
    }
  });
}

runApiTests();
