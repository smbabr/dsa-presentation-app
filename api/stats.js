import { db } from './db.js';
import { topics } from './topics.js';

export default async function handler(req, res) {
    try {
        const stats = await db.getStats(topics.length);
        return res.status(200).json(stats);
    } catch (error) {
        console.error('Stats error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}
