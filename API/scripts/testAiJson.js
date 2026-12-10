
import 'dotenv/config';
import { generateJSON, AIError } from '../utils/aiService.js';

const schema = {
    type: 'OBJECT',
    properties: {
        colour: { type: 'STRING' },
        wheels: { type: 'INTEGER' },
    },
    required: ['colour', 'wheels'],
};

try {
    const out = await generateJSON({
        system: 'Extract the facts from the text.',
        prompt: 'A red car with four wheels.',
        responseSchema: schema,
    });
    console.log('OK', out.data, typeof out.data.wheels);
} catch (err) {
    console.error(err instanceof AIError ? `AIError ${err.code} ${err.message}` : err);
    process.exit(1);
}