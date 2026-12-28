# DevOps VPS Deployment

An original deployment example for a small Node.js service on a Linux VPS. It includes Docker Compose, Nginx configuration, a PM2 alternative, CI and an optional manually triggered SSH deployment workflow.

## Components

- Node.js HTTP service with `/` and `/health` endpoints
- Docker image running as a non-root user with a health check
- Compose configuration binding the application to localhost
- Nginx reverse proxy sample and Certbot setup instructions
- PM2 configuration for a host-based alternative
- Deployment script that builds an image, checks health and restores the previous image if rollout fails
- GitHub Actions for tests, shell validation and image builds

## Local verification

Use Node.js 24 or later.

```sh
npm test
npm start
curl http://127.0.0.1:3000/health
```

## Docker deployment

Install Docker Engine and the Compose plugin on your VPS using the vendor's instructions. Clone this repository into `/opt/vps-demo` with a deployment user that can run Docker. Docker access grants substantial host privileges, so restrict it to trusted operators.

```sh
cd /opt/vps-demo
bash scripts/deploy.sh
curl http://127.0.0.1:3000/health
```

The script builds a unique image and waits for the container health check. If the rollout fails, it attempts to restore the previous image when one exists. A brief interruption is possible. Inspect `docker compose logs app` if deployment fails. Image tags accumulate and should be cleaned up after verifying rollback requirements.

## Nginx and HTTPS

On Debian or Ubuntu, install Nginx and Certbot with its Nginx plugin. Point your domain's DNS to the VPS and allow inbound HTTP and HTTPS through the firewall.

```sh
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx
```

Replace `example.com` in `nginx/vps-demo.conf` with your domain. Copy the file to `/etc/nginx/sites-available/vps-demo`, enable it and validate the configuration.

```sh
sudo cp nginx/vps-demo.conf /etc/nginx/sites-available/vps-demo
sudo ln -s /etc/nginx/sites-available/vps-demo /etc/nginx/sites-enabled/vps-demo
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d example.com
sudo certbot renew --dry-run
```

Check for existing virtual hosts before enabling the configuration. Keep port 3000 private.

## PM2 alternative

For a host-based deployment, install Node.js 24 and PM2 using your preferred trusted installation process. Stop the Docker application first if it is using port 3000.

```sh
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

Follow the startup command printed by PM2 for the intended service user. Use the same Nginx configuration for the local upstream.

## Optional GitHub Actions deployment

The manual **Deploy to VPS** workflow targets the `main` branch and the `production` environment. Configure environment protection as appropriate. Set these environment secrets.

| Secret | Value |
|---|---|
| SSH_HOST | VPS hostname or IPv4 address |
| SSH_USER | Dedicated deployment user |
| SSH_PRIVATE_KEY | Private key authorized for that user |
| SSH_KNOWN_HOSTS | Verified host key entry for the VPS |

Verify the host key through a trusted channel. The VPS must already have a clone at `/opt/vps-demo`, access to pull from the repository, and Docker Compose installed. Restrict SSH and key access to the deployment user. The workflow performs a fast-forward pull and runs the deployment script. No secrets are included in this repository.

## Operational checks

- Check `docker compose ps` and `docker compose logs app` after deployment.
- Monitor `/health` through your monitoring system.
- Test rollback and certificate renewal in a staging environment before production use.
- This example does not provision a VPS or configure DNS automatically.
