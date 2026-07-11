// Self-test: login then send a chat message
const http = require("http");

function request(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      const chunks = [];
      const setCookieHdr = res.headers["set-cookie"] || [];
      res.on("data", (chunk) => { chunks.push(chunk); });
      res.on("end", () => resolve({ 
        status: res.statusCode, 
        body: Buffer.concat(chunks).toString(), 
        headers: res.headers, 
        setCookieHdr 
      }));
    });
    req.on("error", reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function main() {
  console.log("=== CampusOS Self-Test ===\n");

  // Step 1: Login
  console.log("1. Logging in as sneha@campusos.edu...");
  const loginBody = JSON.stringify({ email: "sneha@campusos.edu", password: "password123" });
  const loginRes = await request({
    hostname: "localhost", port: 3000, path: "/api/auth/login", method: "POST",
    headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(loginBody) }
  }, loginBody);
  
  console.log("   Login status:", loginRes.status);
  const loginData = JSON.parse(loginRes.body);
  console.log("   User:", loginData.user?.name, "|", loginData.user?.role);
  
  // Extract session cookie
  const sessionCookie = (loginRes.setCookieHdr || []).find(c => c.startsWith("campus_session="))?.split(";")[0] || "";
  if (!sessionCookie) {
    console.error("   ❌ No session cookie! Login failed.");
    return;
  }
  console.log("   ✓ Session cookie obtained\n");

  // Step 2: Send chat message
  console.log("2. Sending chat message: 'What is my CGPA and can I apply to Google?'");
  const chatBody = JSON.stringify({ query: "What is my CGPA and can I apply to Google?" });
  const chatRes = await request({
    hostname: "localhost", port: 3000, path: "/api/chat", method: "POST",
    headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(chatBody), "Cookie": sessionCookie }
  }, chatBody);
  
  console.log("   Chat status:", chatRes.status);
  
  if (chatRes.status !== 200) {
    console.error("   ❌ Chat failed:", chatRes.body.slice(0, 200));
    return;
  }
  
  // Parse NDJSON stream
  const lines = chatRes.body.split("\n").filter(l => l.trim());
  let answer = "", confidence = null, sourceCount = 0;
  for (const line of lines) {
    try {
      const p = JSON.parse(line);
      if (p.type === "meta") {
        confidence = p.data?.confidence;
        sourceCount = p.data?.sources?.length || 0;
      } else if (p.type === "chunk") {
        answer += p.content;
      }
    } catch {}
  }
  
  console.log("   ✓ AI response received!");
  console.log("   Confidence:", confidence ? `${(confidence * 100).toFixed(0)}%` : "N/A");
  console.log("   Sources retrieved:", sourceCount);
  console.log("   Answer preview:\n");
  console.log(answer.slice(0, 600));
  console.log("\n=== Test Complete ✓ ===");
}

main().catch(console.error);
