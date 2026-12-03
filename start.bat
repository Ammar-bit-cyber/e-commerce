@echo off
start cmd /k "npm run dev"
timeout /t 5
start cmd /k "cloudflared tunnel --url http://localhost:3000"