import { kv } from '@vercel/kv';

// In-memory fallback for local development or when KV is not configured
const memoryStore = {
    assignments: new Map(), // rollNo -> { topic, email, date }
    takenTopics: new Set()
};

const isKVConfigured = !!process.env.KV_REST_API_URL;

export const db = {
    async getAssignment(rollNo) {
        if (isKVConfigured) {
            return await kv.hget('assignments', rollNo);
        }
        return memoryStore.assignments.get(rollNo);
    },

    async isTopicTaken(topic) {
        if (isKVConfigured) {
            return await kv.sismember('taken_topics', topic);
        }
        return memoryStore.takenTopics.has(topic);
    },

    async assignTopic(rollNo, email, topic) {
        const assignment = {
            rollNo,
            email,
            topic,
            date: new Date().toISOString()
        };

        if (isKVConfigured) {
            // Use a transaction to ensure atomicity
            const multi = kv.multi();
            multi.hset('assignments', { [rollNo]: assignment });
            multi.sadd('taken_topics', topic);
            await multi.exec();
        } else {
            memoryStore.assignments.set(rollNo, assignment);
            memoryStore.takenTopics.add(topic);
        }

        return assignment;
    },

    async getStats(totalTopics) {
        let takenCount = 0;
        if (isKVConfigured) {
            takenCount = await kv.scard('taken_topics');
        } else {
            takenCount = memoryStore.takenTopics.size;
        }
        return {
            available: totalTopics - takenCount,
            total: totalTopics
        };
    }
};
