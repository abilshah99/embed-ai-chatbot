# Setting Up Your Vector Store

A vector store is essential for the RAG (Retrieval-Augmented Generation) functionality. It stores your documents as embeddings and enables semantic search.

---

## Quick Comparison

| Provider | Free Tier | Best For |
|----------|-----------|----------|
| **Pinecone** | 1 free index | Production, scalability |
| **Supabase** | 500MB free | Full-stack projects |
| **Qdrant** | 1GB free cloud | High performance |

---

## Option 1: Pinecone (Recommended)

### Step 1: Create Account
1. Go to [pinecone.io](https://pinecone.io)
2. Sign up for a free account

### Step 2: Create Index
1. Click **Create Index**
2. Name: `chatbot-knowledge`
3. Dimensions: `1536` (for OpenAI text-embedding-3-small)
4. Metric: `cosine`
5. Choose your region

### Step 3: Get API Key
1. Go to **API Keys**
2. Copy your API key

### Step 4: Configure in n8n
1. In n8n, go to **Credentials** > **Add Credential**
2. Select **Pinecone API**
3. Enter your API key and environment

### Step 5: Update Workflow
1. Open the chatbot workflow
2. Click on **Pinecone Vector Store** node
3. Select your credentials and index

---

## Option 2: Supabase (pgvector)

### Step 1: Create Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project

### Step 2: Enable pgvector
Run this SQL in the Supabase SQL editor:

```sql
-- Enable the pgvector extension
create extension if not exists vector;

-- Create documents table
create table documents (
  id bigserial primary key,
  content text,
  embedding vector(1536),
  metadata jsonb,
  created_at timestamp with time zone default now()
);

-- Create index for fast similarity search
create index on documents using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);
```

### Step 3: Get Credentials
1. Go to **Project Settings** > **API**
2. Copy the URL and anon key

### Step 4: Configure in n8n
1. Add **Supabase** credentials with your URL and key
2. Use the **Supabase Vector Store** node (or Postgres with pgvector)

---

## Option 3: Qdrant

### Step 1: Create Cluster
1. Go to [cloud.qdrant.io](https://cloud.qdrant.io)
2. Create a new free cluster

### Step 2: Create Collection

```bash
curl -X PUT 'https://your-cluster.qdrant.io/collections/chatbot' \
  -H 'api-key: YOUR_API_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "vectors": {
      "size": 1536,
      "distance": "Cosine"
    }
  }'
```

### Step 3: Configure in n8n
1. Add **Qdrant** credentials
2. Use the **Qdrant Vector Store** node

---

## Ingesting Documents

Once your vector store is set up:

1. Activate the `knowledge-base-ingest` workflow
2. Send a POST request with your document:

```bash
curl -X POST https://your-n8n.com/webhook/ingest \
  -F "file=@your-document.pdf"
```

Or upload multiple files:

```bash
for file in docs/*; do
  curl -X POST https://your-n8n.com/webhook/ingest \
    -F "file=@$file"
  sleep 1
done
```

---

## Best Practices

1. **Chunk size**: 500-1000 characters works best for most documents
2. **Overlap**: Use 100-200 character overlap to maintain context
3. **Metadata**: Include source filename in metadata for reference
4. **Updates**: Re-ingest documents when they change

---

## Troubleshooting

### "Dimension mismatch" error
- Ensure your index dimension matches your embedding model
- text-embedding-3-small = 1536 dimensions
- text-embedding-ada-002 = 1536 dimensions

### Slow ingestion
- Process documents in batches
- Use async ingestion for large files

### No results returned
- Verify documents were successfully ingested
- Check that the query is being embedded correctly
- Try lowering the similarity threshold
