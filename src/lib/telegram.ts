import { getSetting } from '@/db/db';
import { createReadStream } from 'fs';
import path from 'path';
import fetch from 'node-fetch';
import FormData from 'form-data';
import fs from 'fs';

/**
 * Send audio file to a Telegram chat
 */
export async function sendAudioToTelegram(chatId: string, audioFilePath: string, caption: string) {
  try {
    // Check if the file exists
    if (!fs.existsSync(audioFilePath)) {
      throw new Error(`Audio file not found: ${audioFilePath}`);
    }

    // Get Telegram bot token from site settings
    const botTokenSetting = await getSetting('telegram_bot_token');
    if (!botTokenSetting || !botTokenSetting.value || botTokenSetting.value.trim() === '') {
      throw new Error('Telegram bot token not configured in site settings. Please configure it in admin settings.');
    }
    
    const botToken = botTokenSetting.value.trim();
    const apiUrl = `https://api.telegram.org/bot${botToken}/sendAudio`;
    
    // Create form data for the file upload
    const form = new FormData();
    form.append('chat_id', chatId);
    form.append('caption', caption);
    
    // Add the audio file from filesystem
    const fileStream = createReadStream(audioFilePath);
    form.append('audio', fileStream, {
      filename: path.basename(audioFilePath),
      contentType: 'audio/mpeg'
    });
    
    // Send the request to Telegram API
    const response = await fetch(apiUrl, {
      method: 'POST',
      body: form
    });
    
    const result = await response.json() as any;
    
    if (!response.ok) {
      let errorMsg = `Telegram API error (${response.status})`;
      if (result) {
        if (result.description) {
          errorMsg += `: ${result.description}`;
        }
        if (result.error_code === 400 && result.description?.includes('chat not found')) {
          errorMsg = 'Chat not found. Please make sure you have started a conversation with the bot first.';
        } else if (result.error_code === 403) {
          errorMsg = 'Bot is blocked by the user. Please unblock the bot and try again.';
        } else if (result.error_code === 401) {
          errorMsg = 'Invalid Telegram bot token. Please check the bot token in admin settings.';
        }
      }
      throw new Error(errorMsg);
    }
    
    console.log('Audio sent to Telegram successfully:', result);
    return result;
  } catch (error) {
    console.error('Error sending audio to Telegram:', error);
    throw error;
  }
}

/**
 * Send a text message to a Telegram chat
 */
export async function sendMessageToTelegram(chatId: string, message: string) {
  try {
    // Get Telegram bot token from site settings
    const botTokenSetting = await getSetting('telegram_bot_token');
    if (!botTokenSetting || !botTokenSetting.value || botTokenSetting.value.trim() === '') {
      throw new Error('Telegram bot token not configured in site settings. Please configure it in admin settings.');
    }
    
    const botToken = botTokenSetting.value.trim();
    const apiUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
    
    // Create the request payload
    const payload = {
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML'
    };
    
    // Send the request to Telegram API
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    const result = await response.json() as any;
    
    if (!response.ok) {
      let errorMsg = `Telegram API error (${response.status})`;
      if (result) {
        if (result.description) {
          errorMsg += `: ${result.description}`;
        }
        if (result.error_code === 400 && result.description?.includes('chat not found')) {
          errorMsg = 'Chat not found. Please make sure you have started a conversation with the bot first.';
        } else if (result.error_code === 403) {
          errorMsg = 'Bot is blocked by the user. Please unblock the bot and try again.';
        } else if (result.error_code === 401) {
          errorMsg = 'Invalid Telegram bot token. Please check the bot token in admin settings.';
        }
      }
      throw new Error(errorMsg);
    }
    
    console.log('Message sent to Telegram successfully:', result);
    return result;
  } catch (error) {
    console.error('Error sending message to Telegram:', error);
    throw error;
  }
} 