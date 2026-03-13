import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

const POSTS = [
  {
    title: "Imagineer Your Future: How to Discover Your Core Passions",
    slug: "imagineer-your-future-discover-core-passions",
    excerpt:
      "Most people spend their lives reacting to circumstances rather than designing their destiny. The Imagineer mindset changes everything — here's how to start.",
    content: `What does it mean to Imagineer your future?

The word "Imagineer" blends imagination with engineering. It's the act of dreaming boldly and then building deliberately. Walt Disney coined the term for the creative engineers who built Disneyland. I've adopted it as a life philosophy.

In 1996, I had nothing but $14 and a vision. With overwhelming odds against me, I launched Xtra Lite Displays — a company that would eventually generate over $14 million in revenue, produce 25 patented products, and reach markets in 36 countries. None of that happened by accident. It happened because I learned to imagine first, then engineer.

Here are the three core steps I teach in my book and from the stage:

**Step 1: Identify Your Core Passions**
Not your hobbies. Not what you're good at. Your core passions — the things that make you come alive. For me, it was music, design, and helping people discover their potential. What makes you lose track of time?

**Step 2: Align Your Passions with Purpose**
Passion without purpose is just entertainment. Purpose without passion is just obligation. The sweet spot — where passion meets purpose — is where Imagineers live. Ask yourself: how can my passions serve others?

**Step 3: Engineer the Path**
Dreams don't build themselves. Once you know your passions and your purpose, you need a plan. Break it down. Take one step today. Then another tomorrow. The path reveals itself as you walk it.

You were designed for more than you're currently living. The question isn't whether you have what it takes — it's whether you're willing to Imagineer your way there.

Start today. Your future is waiting.`,
    category: "Motivation",
    readMinutes: 5,
    published: true,
    publishedAt: new Date("2025-09-15"),
  },
  {
    title: "The Story Behind Sonrise A New Tomorrow",
    slug: "story-behind-sonrise-a-new-tomorrow",
    excerpt:
      "Nine original songs. Multiple awards. A message of hope that has reached radio stations around the world. Here's how the Sonrise album came to be.",
    content: `Music has always been my language for things too deep for words.

The Sonrise A New Tomorrow album didn't start in a recording studio. It started in a season of personal challenge — a time when I needed to hear hope more than I needed to speak it. So I wrote it. Nine original songs, each one a declaration that the sun rises again after the darkest night.

**The Awards**
I never set out to win awards. I set out to write songs that were true. But the music community responded in ways that humbled me deeply. The 2007 Hollywood Music Awards named me Worship Artist of the Year. The Akademia Awards recognized the album twice — in 2018 and again in 2019, when I received the Executive Award for Singer/Songwriter. These weren't just trophies. They were confirmation that the message was landing.

**The Radio Play**
One of the most surreal experiences of my life was hearing my music played on radio stations I'd never contacted, in cities I'd never visited. That's the power of a song with a true message — it travels on its own.

**The Songbook**
Because so many people asked for the chords and lyrics, I published the official Sonrise Songbook — complete with chord charts, lyrics, and the stories behind each song. It's available on Amazon for anyone who wants to play these songs in their own home, church, or community.

Music is a gift. I'm grateful every day that I get to share it.`,
    category: "Music",
    readMinutes: 4,
    published: true,
    publishedAt: new Date("2025-10-02"),
  },
  {
    title: "SolarTrek: Why I Believe in DIY Solar Energy",
    slug: "solartrek-why-diy-solar-energy",
    excerpt:
      "Since 2010, I've been teaching people to build their own solar chargers and off-grid systems. Here's why I think this knowledge belongs to everyone.",
    content: `Energy independence isn't just a political idea — it's a practical one.

I launched SolarTrek in 2010 with a simple belief: the technology to harness the sun's energy should be accessible to everyone, not just those who can afford a $30,000 rooftop installation. The SolarTrek kit and workshop program was my answer.

**What Is SolarTrek?**
SolarTrek is a hands-on educational program that teaches participants to build their own solar-powered devices and off-grid charging systems. We start with the fundamentals — how photovoltaic cells work, how to size a system for your needs, how to wire components safely — and we end with a working device you built yourself.

**The Book**
I wrote "Build Your FREE ENERGY Solar Charger!" as the companion guide to the workshop. It's a step-by-step manual that walks you through building the SolarTrek kit — one of the best portable solar chargers available in terms of performance, price, and portability. Available on Amazon in paperback and Kindle.

**Why It Matters**
We live in a world where power outages, natural disasters, and rising energy costs are real concerns for real families. Knowing how to generate your own electricity — even at a small scale — is a form of resilience. It's also deeply satisfying. There's something powerful about holding a device you built that draws energy from the sky.

**Workshops**
SolarTrek workshops are available for schools, churches, community groups, and corporate teams. If you're interested in hosting a workshop, reach out through the contact page.

The sun is free. The knowledge should be too.`,
    category: "SolarTrek",
    readMinutes: 5,
    published: true,
    publishedAt: new Date("2025-10-20"),
  },
  {
    title: "From $14 to $14 Million: The Entrepreneurship Lesson Nobody Teaches",
    slug: "from-14-dollars-to-14-million-entrepreneurship-lesson",
    excerpt:
      "In 1996 I had $14 to my name and a product idea. What happened next taught me more about business — and about faith — than any MBA program could.",
    content: `People often ask me how I built a multi-million dollar company from nothing. The honest answer is: I didn't. God did. I just showed up and did the work.

In 1996, I was at a crossroads. I had a product concept — a lightweight, portable display system for trade shows — and exactly $14 in my pocket. No investors. No business plan. No safety net. Just an idea and a conviction that it was worth pursuing.

**The First Move**
I made a prototype with borrowed tools and materials I could afford. It wasn't perfect, but it worked. I took it to a trade show and sold the concept before the product even existed. That first sale funded the next step. That's how it works — you don't need all the capital upfront. You need enough to take the next step.

**25 Patents, 36 Countries**
Over the next 14 years, Xtra Lite Displays grew into something I never could have planned. We developed 25 patented products. We sold in 36 countries. We generated over $14 million in revenue. And through it all, I kept coming back to the same principle: solve a real problem, serve people well, and stay true to your values.

**The Lesson Nobody Teaches**
Business schools teach strategy, finance, and marketing. They rarely teach the most important entrepreneurial skill: the ability to act before you're ready. Every successful entrepreneur I know has this in common — they started before they felt qualified. They built the plane while flying it.

You don't need more preparation. You need more courage. Start with what you have. Go where the door opens. Imagineer the rest.`,
    category: "Entrepreneurship",
    readMinutes: 6,
    published: true,
    publishedAt: new Date("2025-11-05"),
  },
  {
    title: "Preserving History: The Story of the WWI Diary",
    slug: "preserving-history-wwi-diary",
    excerpt:
      "When I discovered the personal diary of Private First Class Lester Allen McPheron, I knew it had to be shared with the world. Here's the story of how a family heirloom became a published book.",
    content: `Some books find you. This one certainly found me.

The World War One Diary 1918–1919 is the personal diary of Private First Class Lester Allen McPheron — a young American soldier who served during the final year of the Great War. The diary had been preserved in the family for generations, passed down as a treasured artifact. When it came to me, I realized that its value extended far beyond our family. It was a piece of living history.

**What the Diary Contains**
The entries span from 1918 through 1919, covering Lester's experience from training through deployment and the armistice. The writing is raw, honest, and deeply human. He writes about the mud, the cold, the camaraderie, the fear, and the strange beauty of moments of peace amid war. He writes about home.

**Why I Published It**
We are losing our connection to the First World War. The last veterans are long gone. The stories are fading. Publishing this diary was an act of preservation — a way of ensuring that one soldier's experience would not be forgotten.

**The Book**
The World War One Diary 1918–1919 is available on Amazon in paperback and Kindle. It includes the original diary entries, historical context, and photographs. It's a remarkable read for anyone interested in military history, family history, or the human experience of war.

History belongs to all of us. So do the stories of those who made it.`,
    category: "History",
    readMinutes: 4,
    published: true,
    publishedAt: new Date("2025-11-22"),
  },
];

async function main() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  const db = drizzle(connection);

  console.log("Seeding blog posts...");
  for (const post of POSTS) {
    try {
      await db.insert(blogPosts).values(post).onDuplicateKeyUpdate({
        set: { title: post.title },
      });
      console.log(`  ✓ "${post.title}"`);
    } catch (err) {
      console.error(`  ✗ Failed: "${post.title}"`, err.message);
    }
  }
  console.log("Done!");
  await connection.end();
}

main().catch(console.error);
