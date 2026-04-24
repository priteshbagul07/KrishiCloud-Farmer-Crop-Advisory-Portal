// Name: Pritesh Bagul (123B1D038)
// AWS S3 — Upload crop photos directly from EC2 to S3 bucket

const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
require('dotenv').config();

// On EC2 with IAM Role: credentials are auto-resolved from instance metadata
// For local dev: credentials come from .env AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY
const s3 = new S3Client({
  region: process.env.AWS_REGION,
  ...(process.env.AWS_ACCESS_KEY_ID && {
    credentials: {
      accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  }),
});

/**
 * Upload a file buffer to S3
 * @param {Buffer} fileBuffer
 * @param {string} fileName
 * @param {string} mimeType
 * @returns {string} S3 key
 */
const uploadToS3 = async (fileBuffer, fileName, mimeType) => {
  const key = `crop-photos/${Date.now()}-${fileName.replace(/\s+/g, '_')}`;
  const command = new PutObjectCommand({
    Bucket:      process.env.S3_BUCKET_NAME,
    Key:         key,
    Body:        fileBuffer,
    ContentType: mimeType,
  });
  await s3.send(command);
  console.log(`✅ Uploaded to S3: ${key}`);
  return key;
};

/**
 * Generate a pre-signed URL for private S3 objects (valid 1 hour)
 * @param {string} key
 * @returns {string} signed URL
 */
const getPresignedUrl = async (key) => {
  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key:    key,
  });
  return getSignedUrl(s3, command, { expiresIn: 3600 });
};

module.exports = { s3, uploadToS3, getPresignedUrl };
