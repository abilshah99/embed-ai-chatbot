# 🤖 Embed AI Chatbot

A lightweight, embeddable AI chatbot with RAG-powered knowledge base, built with **n8n** workflows. Add intelligent chat to any website with a single script tag.

![Demo](https://img.shields.io/badge/demo-live-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![n8n](https://img.shields.io/badge/powered%20by-n8n-orange)

---

## ✨ Features

- **🔌 One-Line Embed** - Add to any website with a single `<script>` tag
- **🧠 Knowledge Base** - AI answers questions from your uploaded documents
- **🔧 n8n Powered** - Visual workflows, easy to customize and extend
- **🛠️ Extensible** - Add Google Calendar, Slack, CRM, and more
- **🎨 Customizable** - Match your brand colors, position, and messaging
- **📱 Mobile Friendly** - Responsive design for all devices
- **🔒 Self-Hosted** - Full control over your data

---

## 🚀 Quick Start

### 1. Set Up n8n

You need an n8n instance. Choose one:

- **n8n Cloud** (easiest): [Sign up at n8n.io](https://n8n.io)
- **Self-hosted**: `docker run -it -p 5678:5678 n8nio/n8n`

[📖 Detailed n8n setup guide](./docs/setup-n8n.md)

### 2. Set Up Vector Store

Create a free account with one of these providers:

| Provider | Free Tier | Link |
|----------|-----------|------|
| Pinecone | 1 index | [pinecone.io](https://pinecone.io) |
| Supabase | 500MB | [supabase.com](https://supabase.com) |
| Qdrant | 1GB | [qdrant.tech](https://qdrant.tech) |

[📖 Detailed vector store setup](./docs/setup-vectorstore.md)

### 3. Import the Workflows

1. Download both workflow files from the `workflows/` folder
2. In n8n, go to **Workflows** → **Import from File**
3. Import:
   - `chatbot-main.json` - Handles chat messages
   - `knowledge-base-ingest.json` - Uploads documents to knowledge base

### 4. Configure Credentials

In n8n, add credentials for:
- **OpenAI** - Your API key from [platform.openai.com](https://platform.openai.com/api-keys)
- **Vector Store** - Pinecone, Supabase, or Qdrant credentials

### 5. Get Your Webhook URL

1. Open the `chatbot-main` workflow
2. Click on the **Webhook** node
3. Copy the **Production URL** (looks like `https://your-n8n.com/webhook/chat`)

### 6. Add to Your Website

Add this script tag to your HTML:

```html
<script 
  src="https://cdn.example.com/embed.js"
  data-webhook-url="YOUR_WEBHOOK_URL"
  data-primary-color="#6366f1"
  data-bot-name="AI Assistant"
  data-welcome-message="Hi! 👋 How can I help you today?">
</script>
```

> **Note**: Host `widget/embed.js` on your own server or CDN

---

## 📚 Upload Knowledge Base Documents

Once the ingestion workflow is active, upload your documents:

```bash
curl -X POST https://your-n8n.com/webhook/ingest \
  -F "file=@your-document.pdf"
```

Supported formats:
- PDF
- TXT
- Markdown (.md)
- Word documents

---

## ⚙️ Configuration Options

| Attribute | Description | Default |
|-----------|-------------|---------|
| `data-webhook-url` | Your n8n webhook URL | *Required* |
| `data-primary-color` | Theme color (hex) | `#6366f1` |
| `data-secondary-color` | Bot message background color | `#f1f3f5` |
| `data-position` | Bubble position (`left` or `right`) | `right` |
| `data-bot-name` | Name shown in header | `AI Assistant` |
| `data-welcome-message` | First message from bot | `Hi! How can I help?` |
| `data-bot-avatar` | Avatar image URL | Emoji fallback |
| `data-font-family` | Font family (`inherit` to use website's font) | System fonts |
| `data-border-radius` | Border radius in pixels | `16` |
| `data-inherit-styles` | Auto-detect website colors & fonts (`true`/`false`) | `false` |

### 🎨 Matching Your Website's Style

To make the chatbot blend seamlessly with your website, use the style inheritance feature:

```html
<script 
  src="embed.js"
  data-webhook-url="YOUR_WEBHOOK_URL"
  data-inherit-styles="true"
  data-font-family="inherit">
</script>
```

This will automatically:
- ✅ Detect your website's font family
- ✅ Try to detect your primary brand color from buttons/links
- ✅ Match your design language

Or manually specify styles to match your brand:

```html
<script 
  src="embed.js"
  data-webhook-url="YOUR_WEBHOOK_URL"
  data-primary-color="#your-brand-color"
  data-secondary-color="#your-bg-color"
  data-font-family="'Your Font', sans-serif"
  data-border-radius="8">
</script>
```

---

## 🛠️ Extending with Tools

The n8n-based architecture makes it easy to add integrations:

- 📅 **Google Calendar** - Book appointments
- 📧 **Email** - Send confirmations
- 💬 **Slack** - Notify your team
- 🎫 **Zendesk/Freshdesk** - Create support tickets
- 📊 **HubSpot/Salesforce** - Log leads to CRM

[📖 Guide: Adding custom tools](./docs/adding-tools.md)

---

## 📁 Project Structure

```
embed-ai-chatbot/
├── workflows/
│   ├── chatbot-main.json           # Main chat workflow
│   └── knowledge-base-ingest.json  # Document ingestion
├── widget/
│   └── embed.js                    # Embeddable widget
├── demo/
│   └── index.html                  # Demo page
├── docs/
│   ├── setup-n8n.md               # n8n setup guide
│   ├── setup-vectorstore.md       # Vector store guide
│   └── adding-tools.md            # Tool integration guide
├── sample_docs/
│   └── example-faq.md             # Sample knowledge base doc
├── README.md
└── LICENSE
```

---

## 🖥️ Running the Demo

1. Clone the repository
2. Set up n8n and import workflows
3. Update the webhook URL in `demo/index.html`
4. Open `demo/index.html` in your browser

Or run with a local server:

```bash
cd demo
python -m http.server 8000
# Open http://localhost:8000
```

---

## 🤝 Contributing

Contributions are welcome! Feel free to:

- 🐛 Report bugs
- 💡 Suggest features
- 🔧 Submit pull requests

---

## 📄 License

MIT License - see [LICENSE](./LICENSE) for details.

---

## 🙏 Acknowledgments

- [n8n](https://n8n.io) - Workflow automation platform
- [OpenAI](https://openai.com) - Language model APIs
- [LangChain](https://langchain.com) - LLM framework

---

## ⭐ Star This Repo

If you find this useful, please star the repo! It helps others discover the project.

---

**Made with ❤️ for the open-source community**
