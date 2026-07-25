import client from './api';

export const sendChatMessage = async (message, conversationHistory = []) => {
  const { data } = await client.post('/chat', { message, conversationHistory });
  return data.data.reply;
};
