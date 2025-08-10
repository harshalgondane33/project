// lightweight wrapper – implement calls to OpenAI or other providers here.
// For now produce deterministic mock suggestions if no API key is present.
const axios = require('axios');

exports.generateCaptions = async ({ imageUrl, imageBase64, context }) => {
  // if OPENAI_API_KEY exists, call OpenAI vision/caption endpoint. Here we stub.
  if (!process.env.OPENAI_API_KEY) {
    return {
      captionSuggestions: [
        { text: 'Golden hour magic at the landmark.', tone: 'poetic' },
        { text: 'Sunset view — unforgettable.', tone: 'casual' },
        { text: 'Captured the city glow at dusk.', tone: 'travel' }
      ],
      altTextSuggestions: [ { text: 'Landmark at sunset with people in foreground', style: 'short' } ],
      moodTags: ['calm','nostalgic']
    };
  }
  // TODO: implement real API calls
  return { captionSuggestions: [], altTextSuggestions: [], moodTags: [] };
};