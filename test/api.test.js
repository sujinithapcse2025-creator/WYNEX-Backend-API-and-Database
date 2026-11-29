/**
 * Automated API & Validation Integration Test Suite
 * Tests all positive and negative validation paths and database persistence.
 * Run with: npm test
 */

const http = require('http');
const app = require('../src/server');
const db = require('../src/database/db');

const TEST_PORT = 5098;
let server;

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: TEST_PORT,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {})
        }
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const parsed = data ? JSON.parse(data) : {};
            resolve({ status: res.statusCode, data: parsed });
          } catch (e) {
            resolve({ status: res.statusCode, raw: data });
          }
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  console.log('\n=======================================================');
  console.log('🧪 Starting TaskPulse API & Validation Integration Tests');
  console.log('=======================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName} - ${details}`);
      failed++;
    }
  }

  try {
    // 1. Healthcheck Test
    const resHealth = await request('GET', '/health');
    assert(
      resHealth.status === 200 && resHealth.data.database.status === 'connected',
      'GET /health returns 200 and healthy DB connection'
    );

    // 2. Project Creation Test
    const resProj = await request('POST', '/api/v1/projects', {
      title: 'Automated Test Project',
      description: 'Used for integration validation'
    });
    assert(resProj.status === 201 && resProj.data.data.id, 'POST /api/v1/projects creates a project');
    const projectId = resProj.data.data.id;

    // 3. Validation Negative Test: Missing Title
    const resMissingTitle = await request('POST', '/api/v1/tasks', {
      projectId,
      priority: 'HIGH'
    });
    assert(
      resMissingTitle.status === 400 && resMissingTitle.data.errors.some((e) => e.field === 'title'),
      'POST /api/v1/tasks rejects missing title with 400 Bad Request'
    );

    // 4. Validation Negative Test: Invalid Priority Enum
    const resInvalidPriority = await request('POST', '/api/v1/tasks', {
      title: 'Valid Title Here',
      priority: 'SUPER_URGENT_NOT_REAL'
    });
    assert(
      resInvalidPriority.status === 400 && resInvalidPriority.data.errors.some((e) => e.field === 'priority'),
      'POST /api/v1/tasks rejects invalid priority enum with 400 Bad Request'
    );

    // 5. Validation Negative Test: Invalid Date Format
    const resInvalidDate = await request('POST', '/api/v1/tasks', {
      title: 'Valid Title Here',
      dueDate: '31-12-2026' // Wrong format (expected YYYY-MM-DD)
    });
    assert(
      resInvalidDate.status === 400 && resInvalidDate.data.errors.some((e) => e.field === 'dueDate'),
      'POST /api/v1/tasks rejects non-ISO date format with 400 Bad Request'
    );

    // 6. Positive Test: Create Task with Full Valid Data
    const resCreateTask = await request('POST', '/api/v1/tasks', {
      projectId,
      title: 'Build automated validation tests',
      description: 'Test all endpoints thoroughly',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      assignee: 'Sujinitha',
      dueDate: '2026-12-15',
      estimatedHours: 8
    });
    assert(
      resCreateTask.status === 201 && resCreateTask.data.data.id && resCreateTask.data.data.status === 'IN_PROGRESS',
      'POST /api/v1/tasks creates valid task with 201 Created'
    );
    const taskId = resCreateTask.data.data.id;

    // 7. Get Task By ID
    const resGetTask = await request('GET', `/api/v1/tasks/${taskId}`);
    assert(
      resGetTask.status === 200 && resGetTask.data.data.title === 'Build automated validation tests',
      'GET /api/v1/tasks/:id retrieves the persisted task'
    );

    // 8. List Tasks with Filters
    const resFilter = await request('GET', '/api/v1/tasks?priority=HIGH&status=IN_PROGRESS');
    assert(
      resFilter.status === 200 && resFilter.data.count >= 1,
      'GET /api/v1/tasks successfully filters by status & priority'
    );

    // 9. Update Task (PUT)
    const resUpdate = await request('PUT', `/api/v1/tasks/${taskId}`, {
      title: 'Build automated validation tests (Updated)',
      estimatedHours: 12
    });
    assert(
      resUpdate.status === 200 && resUpdate.data.data.title.includes('(Updated)'),
      'PUT /api/v1/tasks/:id updates task details'
    );

    // 10. Update Status (PATCH)
    const resPatch = await request('PATCH', `/api/v1/tasks/${taskId}/status`, {
      status: 'DONE'
    });
    assert(
      resPatch.status === 200 && resPatch.data.data.status === 'DONE',
      'PATCH /api/v1/tasks/:id/status transitions status to DONE'
    );

    // 11. Delete Task
    const resDelete = await request('DELETE', `/api/v1/tasks/${taskId}`);
    assert(resDelete.status === 200 && resDelete.data.success, 'DELETE /api/v1/tasks/:id removes the task');

    // 12. Verify 404 on Deleted Task
    const resVerify404 = await request('GET', `/api/v1/tasks/${taskId}`);
    assert(resVerify404.status === 404, 'GET /api/v1/tasks/:id returns 404 after deletion');

    console.log('\n=======================================================');
    console.log(`📊 Test Summary: ${passed} Passed, ${failed} Failed`);
    console.log('=======================================================\n');
  } catch (err) {
    console.error('Test execution failed:', err);
    failed++;
  } finally {
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

server = app.listen(TEST_PORT, () => {
  runTests();
});
