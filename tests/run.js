const assert = require("assert");
const { RealtimeVoiceSession } = require("../src/sessionManager");

(async () => {
  const session = new RealtimeVoiceSession({
    tools: {
      bookSlot: async ({ day }) => ({ confirmed: true, day }),
    },
  });

  session.startTurn("resp_1");
  assert.strictEqual(session.state, "speaking");

  const barge = session.interruptTurn();
  assert.strictEqual(barge.interrupted, true);
  assert.strictEqual(barge.cancelledId, "resp_1");
  assert.strictEqual(session.state, "listening");

  const booking = await session.dispatchToolCall("bookSlot", { day: "Monday" });
  assert.strictEqual(booking.confirmed, true);
  assert.strictEqual(session.state, "idle");
  console.log("openai-realtime-voice-agent tests passed!");
})();
