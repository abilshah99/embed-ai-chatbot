# Adding Custom Tools to Your Chatbot

One of the biggest advantages of using n8n is how easy it is to extend your chatbot with additional capabilities. This guide shows you how to add common integrations.

---

## Architecture

Tools are added by extending the `chatbot-main` workflow. The AI agent can be configured to use tools based on user intent.

```
User Message → Intent Detection → Tool Selection → Execute Tool → Format Response
```

---

## Tool 1: Google Calendar (Appointment Booking)

### Prerequisites
- Google Cloud project with Calendar API enabled
- OAuth2 credentials

### Setup

1. **Add Google Calendar credentials** in n8n
   - Go to Credentials > Add > Google Calendar OAuth2

2. **Modify the workflow**:

```json
// Add this node after your AI Agent
{
  "name": "Check Calendar Availability",
  "type": "n8n-nodes-base.googleCalendar",
  "parameters": {
    "operation": "get",
    "calendarId": "primary",
    "timeMin": "{{ $json.requestedDate }}T09:00:00",
    "timeMax": "{{ $json.requestedDate }}T18:00:00"
  }
}
```

3. **Update the system prompt**:

```
You can help users book appointments. When they ask to schedule a meeting:
1. Ask for their preferred date and time
2. Check availability using the calendar tool
3. Confirm the booking

Available times are 9 AM to 6 PM, Monday through Friday.
```

---

## Tool 2: Send Email Confirmations

### Setup

1. **Add email credentials** (Gmail, SMTP, or SendGrid)

2. **Add Email node** after booking confirmation:

```json
{
  "name": "Send Confirmation Email",
  "type": "n8n-nodes-base.gmail",
  "parameters": {
    "sendTo": "{{ $json.userEmail }}",
    "subject": "Appointment Confirmed - {{ $json.date }}",
    "message": "Your appointment has been scheduled for {{ $json.date }} at {{ $json.time }}."
  }
}
```

---

## Tool 3: CRM Integration (HubSpot)

### Log conversations and create leads

```json
{
  "name": "Create/Update Contact",
  "type": "n8n-nodes-base.hubspot",
  "parameters": {
    "operation": "create",
    "email": "{{ $json.userEmail }}",
    "additionalFields": {
      "notes": "Chat conversation: {{ $json.conversationSummary }}"
    }
  }
}
```

---

## Tool 4: Slack Notifications

### Alert your team about important queries

```json
{
  "name": "Notify Team",
  "type": "n8n-nodes-base.slack",
  "parameters": {
    "channel": "#sales-leads",
    "text": "🔔 New inquiry from chatbot:\n\n*Topic:* {{ $json.topic }}\n*Question:* {{ $json.userMessage }}"
  }
}
```

---

## Tool 5: Create Support Tickets (Zendesk)

```json
{
  "name": "Create Ticket",
  "type": "n8n-nodes-base.zendesk",
  "parameters": {
    "operation": "create",
    "description": "{{ $json.userMessage }}",
    "subject": "Chat Support Request",
    "tags": ["chatbot", "website"]
  }
}
```

---

## Advanced: Multi-Tool Agent

For complex scenarios, use n8n's AI Agent with multiple tools:

```json
{
  "name": "AI Agent with Tools",
  "type": "@n8n/n8n-nodes-langchain.agent",
  "parameters": {
    "tools": [
      "@Calendar Tool",
      "@Email Tool",
      "@Search Knowledge Base"
    ],
    "systemMessage": "You are a helpful assistant with access to calendar, email, and knowledge base tools. Use them appropriately based on user requests."
  }
}
```

---

## Tips for Adding Tools

1. **Start simple**: Add one tool at a time
2. **Test thoroughly**: Test each tool independently before combining
3. **Handle errors**: Add IF nodes to handle tool failures gracefully
4. **Log everything**: Use the n8n execution log to debug issues
5. **User confirmation**: Always confirm before making changes (e.g., booking)

---

## Example: Complete Booking Flow

```
User: "I'd like to schedule a demo"
Bot: "I'd be happy to help! What day works best for you?"
User: "How about Tuesday at 2pm?"
Bot: [Checks calendar] "Tuesday at 2pm is available! Can I have your email to send a confirmation?"
User: "sure, it's john@example.com"
Bot: [Creates event] [Sends email] "You're all set! I've booked your demo for Tuesday at 2pm and sent a confirmation to john@example.com."
```

---

## Need More Tools?

n8n has 400+ integrations including:
- Notion, Airtable, Google Sheets
- Stripe, PayPal
- Twilio, WhatsApp
- Custom HTTP/webhook calls

Browse all integrations at [n8n.io/integrations](https://n8n.io/integrations)
