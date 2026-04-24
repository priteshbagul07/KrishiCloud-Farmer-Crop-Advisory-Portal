// Name: Pritesh Bagul (123B1D038)
// AWS Lambda Function — KrishiCloud Farmer Notification
//
// DEPLOYMENT (AWS Console):
//   1. Lambda → Create function → Author from scratch
//   2. Name: krishicloudNotifyFarmer
//   3. Runtime: Node.js 18.x
//   4. Paste this code
//   5. Add env variable: AWS_REGION = ap-south-1
//   6. Attach role with AmazonSNSFullAccess
//   7. Deploy
//
// INVOKE from backend (advisory.js) via AWS SDK:
//   const lambda = new LambdaClient({ region: 'ap-south-1' });
//   await lambda.send(new InvokeCommand({
//     FunctionName: 'krishicloudNotifyFarmer',
//     Payload: JSON.stringify({ farmerPhone, farmerName, issueTitle, expertName })
//   }));

const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');

const sns = new SNSClient({ region: process.env.AWS_REGION || 'ap-south-1' });

exports.handler = async (event) => {
  const { farmerPhone, farmerName, issueTitle, expertName } = event;

  const message =
    `Dear ${farmerName}, expert ${expertName} has replied to your crop issue: ` +
    `"${issueTitle}". Login to KrishiCloud to view the advisory.`;

  try {
    const result = await sns.send(new PublishCommand({
      Message:     message,
      PhoneNumber: `+91${farmerPhone}`,
    }));

    console.log('SMS sent. MessageId:', result.MessageId);
    return { statusCode: 200, body: JSON.stringify({ messageId: result.MessageId }) };
  } catch (err) {
    console.error('SNS error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
