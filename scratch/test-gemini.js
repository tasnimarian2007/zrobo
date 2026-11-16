// Test OpenAI Compatible Endpoint with gemini-2.5-flash and gemini-2.0-flash

async function testOpenAICompatible(modelName) {
  const apiKey = "AIzaSyAuD16FZhcHDfIgEIo5K2fk8JBD6tJXge8";
  console.log(`Testing model: ${modelName}...`);
  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: "user", content: "Say hello!" }],
        }),
      },
    );
    console.log("Status:", res.status);
    const json = await res.json();
    console.log("Response:", JSON.stringify(json, null, 2));
  } catch (err) {
    console.error("Error:", err);
  }
}

async function run() {
  await testOpenAICompatible("gemini-2.5-flash");
  await testOpenAICompatible("gemini-2.0-flash");
}

run();
