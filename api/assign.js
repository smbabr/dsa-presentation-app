import { db } from './db.js';
import { topics } from './topics.js';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { rollNo, email } = req.body;

        // Validation
        if (!rollNo || isNaN(rollNo) || rollNo < 1 || rollNo > 67) {
            return res.status(400).json({ error: 'Invalid Roll Number. Must be 1-67.' });
        }
        if (!email || !email.includes('@')) {
            return res.status(400).json({ error: 'Invalid Email Address.' });
        }

        const rollStr = String(rollNo);

        // Check if already assigned
        const existing = await db.getAssignment(rollStr);
        if (existing) {
            return res.status(400).json({ error: 'You have already been assigned a topic!', assignment: existing });
        }

        // Find available topics
        // Note: In a high-concurrency real DB, we'd query available topics directly.
        // Here we iterate because N=67 is small.
        const availableTopics = [];
        for (const t of topics) {
            const isTaken = await db.isTopicTaken(t);
            if (!isTaken) {
                availableTopics.push(t);
            }
        }

        if (availableTopics.length === 0) {
            return res.status(404).json({ error: 'All topics are assigned! Contact your instructor.' });
        }

        // Random selection
        const randomIndex = Math.floor(Math.random() * availableTopics.length);
        const selectedTopic = availableTopics[randomIndex];

        // Assign
        const assignment = await db.assignTopic(rollStr, email, selectedTopic);

        // Simulate Email Sending
        console.log(`[EMAIL SIMULATION] To: ${email}, Subject: DSA Topic Assignment, Body: Your topic is ${selectedTopic}`);

        return res.status(200).json(assignment);

    } catch (error) {
        console.error('Assignment error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}
