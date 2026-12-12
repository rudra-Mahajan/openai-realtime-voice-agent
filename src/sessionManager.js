class RealtimeVoiceSession {
  constructor({ model = "gpt-4o-realtime-preview", tools = {} } = {}) {
    this.model = model;
    this.tools = tools;
    this.state = "idle";
    this.activeResponseId = null;
    this.events = [];
  }

  startTurn(responseId) {
    this.state = "speaking";
    this.activeResponseId = responseId;
    this.events.push({ type: "response.created", responseId });
  }

  interruptTurn(reason = "user_barge_in") {
    if (this.state !== "speaking") return { interrupted: false };
    const cancelledId = this.activeResponseId;
    this.state = "listening";
    this.activeResponseId = null;
    this.events.push({ type: "response.cancel", responseId: cancelledId, reason });
    return { interrupted: true, cancelledId };
  }

  async dispatchToolCall(name, args) {
    const fn = this.tools[name];
    if (!fn) throw new Error(`Unregistered tool: ${name}`);
    this.state = "tool_running";
    const result = await fn(args);
    this.events.push({ type: "tool.completed", name, result });
    this.state = "idle";
    return result;
  }
}

module.exports = { RealtimeVoiceSession };
