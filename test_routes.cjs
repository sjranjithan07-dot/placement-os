const http = require('http');

const routes = [
  '/',
  '/app/dashboard',
  '/app/journey',
  '/app/assessment',
  '/app/skill-gaps',
  '/app/practice',
  '/app/practice/coding',
  '/app/practice/interview',
  '/app/roadmap',
  '/app/progress',
  '/app/analytics',
  '/app/resume',
  '/app/companies',
  '/app/reassessment',
  '/app/mentor',
  '/app/soft-skills',
  '/app/profile',
  '/app/settings',
  '/assessment',
  '/progress'
];

async function checkRoute(route) {
  return new Promise((resolve) => {
    http.get(`http://localhost:5173${route}`, (res) => {
      resolve({ route, status: res.statusCode });
    }).on('error', (err) => {
      resolve({ route, error: err.message });
    });
  });
}

async function run() {
  console.log('Testing frontend routes on http://localhost:5173...\n');
  let allPassed = true;
  for (const route of routes) {
    const result = await checkRoute(route);
    if (result.status === 200 || result.status === 304) {
      console.log(`✓ [${result.status}] ${result.route}`);
    } else {
      console.log(`✗ [${result.status || 'ERROR'}] ${result.route}`, result.error || '');
      allPassed = false;
    }
  }
  console.log('\nResult:', allPassed ? 'ALL ROUTES OK' : 'SOME ROUTES FAILED');
  process.exit(allPassed ? 0 : 1);
}

run();
