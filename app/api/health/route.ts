export async function GET() {
  console.error(
    "Vetnow monitoring check: simulated server error in app/api/health/route.ts"
  );
  throw new Error(
    "Vetnow health check failed: simulated server error in app/api/health/route.ts"
  );
}
