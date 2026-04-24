// Name: Pritesh Bagul (123B1D038)
const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');
require('dotenv').config();

const sns = new SNSClient({
  region: process.env.AWS_REGION,
  ...(process.env.NODE_ENV === 'development' && {
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  }),
});

const sendSMS = async (phoneNumber, message) => {
  try {
    const command = new PublishCommand({
      Message: message,
      PhoneNumber: phoneNumber, // e.g. +919876543210
    });
    const result = await sns.send(command);
    console.log('SMS sent:', result.MessageId);
    return result;
  } catch (err) {
    console.error('SNS error:', err.message);
  }
};

const publishToTopic = async (message, subject) => {
  try {
    const command = new PublishCommand({
      TopicArn: process.env.SNS_TOPIC_ARN,
      Message: message,
      Subject: subject,
    });
    const result = await sns.send(command);
    return result;
  } catch (err) {
    console.error('SNS topic publish error:', err.message);
  }
};

module.exports = { sns, sendSMS, publishToTopic };
