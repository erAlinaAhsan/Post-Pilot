const axios = require("axios");

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const OPENAI_IMAGE_URL = "https://api.openai.com/v1/images/generations";

async function generateCaption(businessType, city) {
  const response = await axios.post(
    OPENAI_URL,
    {
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "user",
          content: `Generate an engaging Instagram caption for a ${businessType} business in ${city}. Include emojis and marketing tone. Keep it under 200 characters.`,
        },
      ],
      max_tokens: 200,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data.choices[0].message.content.trim();
}

async function generateHashtags(businessType, city) {
  const response = await axios.post(
    OPENAI_URL,
    {
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "user",
          content: `Generate 10 trending Instagram hashtags for a ${businessType} business in ${city}. Return only the hashtags separated by spaces.`,
        },
      ],
      max_tokens: 150,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data.choices[0].message.content.trim();
}

async function generatePoster(businessType, offer) {
  const prompt = `Create a promotional marketing poster for a ${businessType} business advertising: ${offer}. Modern, clean design with bold text.`;

  const response = await axios.post(
    OPENAI_IMAGE_URL,
    {
      model: "dall-e-3",
      prompt,
      n: 1,
      size: "1024x1024",
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data.data[0].url;
}

module.exports = { generateCaption, generateHashtags, generatePoster };
