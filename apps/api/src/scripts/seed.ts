import { configDotenv } from "dotenv";
import { resolve } from "path";

// Load .env from monorepo root
configDotenv({ path: resolve(__dirname, "../../../../.env") });

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { Category } from "../models/Category";
import { FAQ } from "../models/FAQ";
import { Question } from "../models/Question";
import { Answer } from "../models/Answer";
import { UserRole } from "@yaksha/shared";
import { logger } from "../lib/logger";

const MONGODB_URI =
  process.env.MONGODB_URI ?? "mongodb://yaksha:yaksha_dev_password@localhost:27017/yaksha?authSource=admin";

export async function runSeed() {
  const needsConnect = mongoose.connection.readyState === 0;
  if (needsConnect) {
    await mongoose.connect(MONGODB_URI);
    logger.info("Connected to MongoDB for seeding");
  }

  // ── Admin user ────────────────────────────────────────────
  const adminEmail = "admin@yaksha.ai";
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    const passwordHash = await bcrypt.hash("Admin@1234", 12);
    admin = await User.create({
      name: "Yaksha Admin",
      email: adminEmail,
      passwordHash,
      role: UserRole.ADMIN,
      oauthProvider: "local",
    });
    logger.info(`Created admin: ${adminEmail} / Admin@1234`);
  }

  // ── Demo user ─────────────────────────────────────────────
  const demoEmail = "demo@yaksha.ai";
  let demoUser = await User.findOne({ email: demoEmail });
  if (!demoUser) {
    const passwordHash = await bcrypt.hash("Demo@1234", 12);
    demoUser = await User.create({
      name: "Demo User",
      email: demoEmail,
      passwordHash,
      role: UserRole.USER,
      oauthProvider: "local",
    });
    logger.info(`Created demo user: ${demoEmail} / Demo@1234`);
  }

  // ── Categories ─────────────────────────────────────────────
  const categoryDefs = [
    { name: "Getting Started", slug: "getting-started", description: "New to the platform? Start here." },
    { name: "Account & Billing", slug: "account-billing", description: "Manage your account and subscriptions." },
    { name: "AI & Chatbot", slug: "ai-chatbot", description: "Questions about the AI assistant." },
    { name: "Community Guidelines", slug: "community-guidelines", description: "Rules and best practices." },
    { name: "Integrations", slug: "integrations", description: "Connect with third-party tools." },
  ];

  const categories: Record<string, mongoose.Types.ObjectId> = {};
  for (const def of categoryDefs) {
    const cat = await Category.findOneAndUpdate(
      { slug: def.slug },
      def,
      { upsert: true, new: true }
    );
    categories[def.slug] = cat._id as mongoose.Types.ObjectId;
    logger.info(`Category: ${def.name}`);
  }

  // ── Sample FAQs ───────────────────────────────────────────
  const faqDefs = [
    {
      title: "How do I create my first FAQ entry?",
      body: `Creating a FAQ entry is simple:

1. Log in to your account
2. Click **Create FAQ** in the navigation
3. Fill in the title, body (supports Markdown), category, and tags
4. Click **Publish**

Your FAQ will immediately be searchable by other users.`,
      slug: "getting-started",
      tags: ["faq", "getting-started", "create"],
    },
    {
      title: "What AI model powers the Yaksha chatbot?",
      body: `Yaksha AI uses **Anthropic's Claude** (claude-3-5-sonnet) for chat completions and knowledge retrieval.

The chatbot uses **Retrieval-Augmented Generation (RAG)**:
1. Your documents are chunked and embedded using OpenAI text-embedding-3-small
2. When you ask a question, the most relevant document chunks are retrieved using MongoDB Atlas Vector Search
3. These chunks are passed as context to Claude, which synthesizes an accurate answer
4. Source citations are shown so you can verify the information`,
      slug: "ai-chatbot",
      tags: ["ai", "claude", "rag", "chatbot"],
    },
    {
      title: "How do I upload documents to the knowledge base?",
      body: `You can upload **PDF, DOCX, and TXT** files to the chatbot's knowledge base:

1. Navigate to the **AI Chatbot** section
2. Click **Upload Document**
3. Select your file (max 10 MB)
4. Wait for processing to complete (status shows "Ready")

The document will be automatically chunked, embedded, and indexed for semantic search.`,
      slug: "ai-chatbot",
      tags: ["upload", "documents", "knowledge-base"],
    },
    {
      title: "How does the voting system work?",
      body: `Yaksha AI uses an upvote/downvote system similar to Stack Overflow:

- **Upvote (👍)**: The content is helpful and accurate
- **Downvote (👎)**: The content is unhelpful, incorrect, or low quality
- **Net votes** = upvotes − downvotes
- You can change your vote by clicking the opposite direction
- Click your existing vote again to remove it (neutral)

High-quality content naturally rises through votes.`,
      slug: "community-guidelines",
      tags: ["voting", "community", "quality"],
    },
    {
      title: "What is the difference between FAQ and Community Q&A?",
      body: `Yaksha AI has two knowledge sections:

**FAQ System**
- Curated, official answers
- Created by moderators and admins
- Organized by categories
- Best for: definitive, stable answers

**Community Q&A**
- Anyone can ask questions
- Community members post answers
- Question owners can accept the best answer
- Best for: specific problems, discussions, emerging topics`,
      slug: "getting-started",
      tags: ["faq", "community", "difference"],
    },
    {
      title: "How do I reset my password?",
      body: `To reset your password:

1. Click **Log In** then **Forgot Password**
2. Enter your registered email address
3. Check your inbox for a reset link (valid for 1 hour)
4. Click the link and enter your new password

**Password requirements:**
- Minimum 8 characters
- At least one uppercase letter
- At least one number

If you signed up with Google OAuth, you cannot reset a password — log in with Google instead.`,
      slug: "account-billing",
      tags: ["password", "reset", "account", "security"],
    },
    {
      title: "Can I use Yaksha AI with my existing documentation?",
      body: `Yes! Yaksha AI's RAG chatbot is designed to answer questions from **your own documents**.

**Supported formats:**
- PDF (most common)
- DOCX (Microsoft Word)
- TXT (plain text)

**How to get started:**
1. Upload your documentation in the Chatbot section
2. Wait for processing (usually under 60 seconds)
3. Start asking questions — the AI will cite which document it drew from

For large document sets (50+ files), contact us for enterprise options.`,
      slug: "ai-chatbot",
      tags: ["documentation", "rag", "knowledge-base", "enterprise"],
    },
    {
      title: "What are the community posting guidelines?",
      body: `To maintain a helpful and respectful community:

**Do:**
- Ask clear, specific questions with context
- Provide complete answers with examples
- Be respectful and constructive in comments
- Credit sources when referencing external material

**Don't:**
- Post spam, ads, or off-topic content
- Use offensive or discriminatory language
- Post the same question multiple times
- Share personal or confidential information

Violations may result in post removal or account suspension.`,
      slug: "community-guidelines",
      tags: ["guidelines", "rules", "conduct"],
    },
    {
      title: "How do moderators work on Yaksha AI?",
      body: `Moderators are trusted community members with elevated permissions:

**Moderator capabilities:**
- Edit or delete any post (FAQ, question, answer, comment)
- Resolve or dismiss reported content
- Pin or feature important content

**How to become a moderator:**
Moderator status is granted by admins based on community contribution and trust. There is no formal application process in Phase 1 — contact an admin.

**Admin capabilities additionally include:**
- User role management
- System configuration
- Analytics access`,
      slug: "community-guidelines",
      tags: ["moderator", "admin", "roles", "permissions"],
    },
    {
      title: "Is my data secure on Yaksha AI?",
      body: `Yaksha AI takes security seriously:

**Authentication:**
- Passwords hashed with bcrypt (12 salt rounds)
- JWT access tokens expire in 15 minutes
- Refresh tokens stored as httpOnly cookies (prevents XSS)
- Refresh token rotation on every use

**Data storage:**
- MongoDB Atlas with encryption at rest
- Document uploads stored on Cloudinary CDN
- No raw passwords ever stored

**AI privacy:**
- Your documents are used only for your chatbot sessions
- Conversation history is stored and can be deleted
- We do not use your data to train AI models`,
      slug: "account-billing",
      tags: ["security", "privacy", "data", "encryption"],
    },
  ];

  for (const def of faqDefs) {
    const existing = await FAQ.findOne({ title: def.title });
    if (!existing) {
      await FAQ.create({
        title: def.title,
        body: def.body,
        categoryId: categories[def.slug],
        tags: def.tags,
        authorId: admin._id,
        votes: Math.floor(Math.random() * 20),
      });
      logger.info(`Created FAQ: ${def.title.slice(0, 50)}...`);
    }
  }

  // ── Sample Questions & Answers ────────────────────────────
  const sampleQuestion = await Question.findOne({ title: /Cannot connect/ });
  if (!sampleQuestion) {
    const q = await Question.create({
      title: "Cannot connect to MongoDB Atlas — getting timeout error",
      body: `I'm getting a connection timeout when trying to connect to MongoDB Atlas. My connection string looks correct but the app fails to start.

**Error:**
\`\`\`
MongoServerSelectionError: connect ETIMEDOUT
\`\`\`

**My connection string format:**
\`mongodb+srv://user:pass@cluster.mongodb.net/yaksha\`

I've already whitelisted my IP in Atlas. What else could be wrong?`,
      authorId: demoUser._id,
      tags: ["mongodb", "atlas", "connection", "error"],
    });

    const a = await Answer.create({
      questionId: q._id,
      body: `A few things to check:

1. **IP Whitelist**: Make sure your current IP is whitelisted, or add \`0.0.0.0/0\` for development (not production!)
2. **Database user permissions**: Ensure the database user has at least "Read and Write" permissions
3. **Cluster paused**: Free-tier clusters auto-pause — check if yours is paused in Atlas dashboard
4. **VPN**: If you're on a VPN, try disabling it

If none of those work, check your cluster's Network Access tab — sometimes it takes a few minutes for IP changes to propagate.`,
      authorId: admin._id,
      votes: 8,
    });

    await Question.findByIdAndUpdate(q._id, {
      answerCount: 1,
      acceptedAnswerId: a._id,
    });
    await Answer.findByIdAndUpdate(a._id, { isAccepted: true });

    logger.info("Created sample question and accepted answer");
  }

  logger.info("✅ Seed complete!");
  if (needsConnect) {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  runSeed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
}
