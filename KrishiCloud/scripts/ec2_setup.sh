#!/bin/bash
# Name: Pritesh Bagul (123B1D038)
# KrishiCloud — EC2 First-Time Setup Script
# Run this on a fresh Amazon Linux 2023 EC2 instance
# Usage: chmod +x ec2_setup.sh && ./ec2_setup.sh

set -e
echo "========================================"
echo "  KrishiCloud EC2 Setup Script"
echo "  Name: Pritesh Bagul (123B1D038)"
echo "========================================"

# 1. Update system
echo "[1/7] Updating system packages..."
sudo yum update -y

# 2. Install Node.js 18
echo "[2/7] Installing Node.js 18..."
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 3. Install Git
echo "[3/7] Installing Git..."
sudo yum install -y git

# 4. Install PM2 globally
echo "[4/7] Installing PM2..."
sudo npm install -g pm2

# 5. Install Nginx
echo "[5/7] Installing Nginx..."
sudo yum install -y nginx
sudo systemctl enable nginx

# 6. Create logs directory
echo "[6/7] Creating log directory..."
mkdir -p /home/ec2-user/krishicloud/backend/logs

# 7. Confirm versions
echo "[7/7] Confirming versions:"
node -v
npm -v
pm2 -v
nginx -v

echo ""
echo "✅ EC2 setup complete!"
echo ""
echo "NEXT STEPS:"
echo "  1. Upload your project:  scp -i key.pem -r ./krishicloud ec2-user@YOUR_IP:/home/ec2-user/"
echo "  2. cd /home/ec2-user/krishicloud/backend && cp .env.example .env"
echo "  3. Fill in .env with your RDS endpoint, S3 bucket, SNS ARN, JWT secret"
echo "  4. npm install && mysql -h RDS_ENDPOINT -u admin -p krishicloud < schema.sql"
echo "  5. pm2 start ecosystem.config.js && pm2 save && pm2 startup"
echo "  6. cd ../frontend && npm install && npm run build"
echo "  7. sudo cp /home/ec2-user/krishicloud/nginx/krishicloud.conf /etc/nginx/conf.d/"
echo "  8. Edit conf to set your EC2 IP, then: sudo systemctl restart nginx"
echo "  9. Open http://YOUR_EC2_IP in browser"
