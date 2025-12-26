# Setting Up n8n for Embed AI Chatbot

This guide walks you through setting up n8n to power your AI chatbot.

## Prerequisites

- n8n instance (self-hosted or cloud)
- OpenAI API key
- Vector store account (Pinecone, Supabase, or Qdrant)

---

## Option 1: n8n Cloud (Easiest)

1. **Sign up** at [n8n.io](https://n8n.io)
2. Create a new workflow
3. Import the JSON file from `workflows/chatbot-main.json`
4. Configure your credentials (see below)
5. Activate the workflow

---

## Option 2: Self-Hosted n8n

### Using Docker (Recommended)

```bash
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

### Using npm

```bash
npm install n8n -g
n8n start
```

Access n8n at `http://localhost:5678`

---

## Importing the Workflows

1. Go to **Workflows** in n8n
2. Click the **⋮** menu and select **Import from File**
3. Import both workflow files:
   - `workflows/chatbot-main.json`
   - `workflows/knowledge-base-ingest.json`

---

## Setting Up Credentials

### OpenAI API Key

1. Go to **Settings** > **Credentials**
2. Click **Add Credential**
3. Search for **OpenAI**
4. Enter your API key from [platform.openai.com](https://platform.openai.com/api-keys)

### Vector Store

Choose one of the following:

#### Pinecone
1. Create account at [pinecone.io](https://pinecone.io)
2. Create a new index with dimension `1536` (for text-embedding-3-small)
3. Add Pinecone credentials in n8n

#### Supabase (with pgvector)
1. Create project at [supabase.com](https://supabase.com)
2. Enable the pgvector extension
3. Add Supabase credentials in n8n

#### Qdrant
1. Sign up at [qdrant.tech](https://qdrant.tech)
2. Create a cluster
3. Add Qdrant credentials in n8n

---

## Getting Your Webhook URL

1. Open the **chatbot-main** workflow
2. Click on the **Webhook** node
3. Copy the **Production URL** (it looks like: `https://your-n8n.com/webhook/chat`)
4. Use this URL in your widget's `data-webhook-url` attribute

---

## Testing the Setup

1. Activate both workflows
2. First, ingest some documents using the ingestion workflow
3. Then test the chat webhook using curl:

```bash
curl -X POST https://your-n8n.com/webhook/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello!", "sessionId": "test123"}'
```

You should receive a JSON response with the AI's reply.

---

## Troubleshooting

### Webhook not responding
- Make sure the workflow is **Active** (toggle in top-right)
- Check the execution logs for errors
- Verify CORS is properly configured

### AI not using knowledge base
- Ensure documents have been ingested
- Check vector store connection
- Verify embeddings are being generated

### Slow responses
- Consider using GPT-3.5-turbo instead of GPT-4
- Reduce the number of retrieved chunks
- Use a faster vector store region

---

## Next Steps

- [Setting up a Vector Store](./setup-vectorstore.md)
- [Adding Custom Tools](./adding-tools.md)
