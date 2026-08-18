const PRD_CONTENT = `
# Smoke Test PRD
1. User can login with test/test.
`;

async function runSmokeTest() {
  try {
    console.log("Testing OpenAI API integration...");
    const reqRes = await fetch("http://localhost:3000/api/generate/requirements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prdContent: PRD_CONTENT })
    });
    const reqData = await reqRes.json();
    if (!reqData.success) throw new Error(reqData.error || JSON.stringify(reqData));
    const requirements = reqData.requirements;
    console.log("Success! Requirements extracted:", requirements.length);
  } catch (err) {
    console.error("FAILED Smoke Test:", err);
  }
}
runSmokeTest();
