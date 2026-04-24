#!/bin/bash
# Name: Pritesh Bagul (123B1D038)
# Run this from your Mac to upload KrishiCloud to EC2
# Usage: ./upload_to_ec2.sh your-key.pem 65.0.XXX.XXX

KEY=$1
EC2_IP=$2

if [ -z "$KEY" ] || [ -z "$EC2_IP" ]; then
  echo "Usage: ./upload_to_ec2.sh <path-to-key.pem> <ec2-public-ip>"
  exit 1
fi

echo "Uploading KrishiCloud to EC2 at $EC2_IP ..."
# Go one level up from scripts/ to project root
cd "$(dirname "$0")/.."

scp -i "$KEY" -r . ec2-user@$EC2_IP:/home/ec2-user/krishicloud

echo "✅ Upload complete! Now SSH into your EC2:"
echo "   ssh -i $KEY ec2-user@$EC2_IP"
echo "   cd /home/ec2-user && bash krishicloud/scripts/ec2_setup.sh"
