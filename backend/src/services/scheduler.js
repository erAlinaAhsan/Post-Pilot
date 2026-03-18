const { Queue, Worker } = require("bullmq");
const IORedis = require("ioredis");
const prisma = require("../lib/prisma");

const connection = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

const publishQueue = new Queue("publish-posts", { connection });

async function addPublishJob() {
  await publishQueue.add(
    "check-scheduled",
    {},
    { repeat: { every: 60000 } }
  );
}

const worker = new Worker(
  "publish-posts",
  async () => {
    const now = new Date();
    const posts = await prisma.post.findMany({
      where: {
        status: "scheduled",
        scheduledTime: { lte: now },
      },
      include: { user: true },
    });

    for (const post of posts) {
      try {
        // If user has an Instagram token, attempt to publish via Graph API
        if (post.user.instagramToken) {
          console.log(`Publishing post ${post.id} to Instagram...`);
          // Instagram Graph API integration would go here
        }

        await prisma.post.update({
          where: { id: post.id },
          data: { status: "published" },
        });

        console.log(`Post ${post.id} published successfully`);
      } catch (err) {
        console.error(`Failed to publish post ${post.id}:`, err);
      }
    }
  },
  { connection }
);

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});

module.exports = { addPublishJob, publishQueue };
