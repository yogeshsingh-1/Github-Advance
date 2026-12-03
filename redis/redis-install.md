# Redis Installation on Windows Using WSL

## 1. Installation options

| Method                            | Best for                                           |
| --------------------------------- | -------------------------------------------------- |
| WSL (Windows Subsystem for Linux) | Running Redis in a Linux environment (recommended) |
| Memurai                           | Redis-compatible native Windows service            |
| Docker                            | Container-based development                        |

## 2. Install WSL and Ubuntu

Open PowerShell as Administrator and run:

```powershell
wsl --install -d Ubuntu
```

Restart Windows if prompted. Open Ubuntu and create your Linux username and password.

To open Ubuntu from PowerShell or CMD:

```powershell
wsl -d Ubuntu
```

To check installed distributions:

```powershell
wsl -l -v
```

## 3. Install Redis

Run the following commands inside Ubuntu (WSL), not PowerShell:

```bash
sudo apt update
sudo apt install redis-server -y
```

Check the installed version:

```bash
redis-server --version
redis-cli --version
```

This installs the Redis version available in the Ubuntu package repository. For other versions, refer to the [official Redis installation documentation](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/).

## 4. Start Redis Server

```bash
sudo service redis-server start
```

Check service status:

```bash
sudo service redis-server status
```

## 5. Connect to Redis CLI

```bash
redis-cli
```

Test the connection:

```text
127.0.0.1:6379> PING
PONG
```

Test basic operations:

```redis
SET name "Redis"
GET name
EXISTS name
DEL name
```

Exit the CLI:

```redis
EXIT
```

## 6. Redis service management

Run these commands inside Ubuntu:

| Operation | Command                             |
| --------- | ----------------------------------- |
| Start     | `sudo service redis-server start`   |
| Stop      | `sudo service redis-server stop`    |
| Restart   | `sudo service redis-server restart` |
| Status    | `sudo service redis-server status`  |
| Connect   | `redis-cli`                         |
| Version   | `redis-server --version`            |

If systemd is enabled in WSL, you can also use:

```bash
sudo systemctl start redis-server
sudo systemctl stop redis-server
sudo systemctl restart redis-server
sudo systemctl status redis-server
```

To enable Redis automatically when the Ubuntu systemd instance starts:

```bash
sudo systemctl enable --now redis-server
```

This does not guarantee that WSL itself launches automatically when Windows boots.

## 7. Connect Redis with Node.js and TypeScript

Inside your Node.js project, install the Redis client:

```bash
npm install redis
```

Create `redis.config.ts`:

```typescript
import { createClient } from "redis";

const client = createClient({
  url: "redis://127.0.0.1:6379",
});

client.on("error", (err) => {
  console.error("Redis Client Error", err);
});

export async function connectRedis() {
  if (!client.isOpen) {
    await client.connect();
  }
  console.log(await client.ping());
}

export default client;
```

Call `await connectRedis()` once during application startup, before using the client. Example cache operations after connecting:

```typescript
await client.set("user:1", JSON.stringify({ id: 1, name: "User" }), {
  EX: 3600,
});

const user = await client.get("user:1");
console.log(user ? JSON.parse(user) : null);
```

The cache key expires after 3,600 seconds (one hour).

### Architecture

```text
Windows
  Node.js / Express Backend
          |
          | redis://127.0.0.1:6379
          v
  WSL / Ubuntu
      Redis Server
```

WSL normally supports accessing Linux services from Windows through localhost. If the connection fails, check WSL networking and the Redis service status.

## 8. Avoid port conflicts with Memurai

If Memurai is already installed on Windows, it may also be listening on port `6379`. Stop it before using WSL Redis on the same port to avoid connecting to the wrong server or a forwarding conflict.

Run PowerShell as Administrator:

```powershell
Get-Service *memurai*
Stop-Service Memurai
```

Use the actual service name shown by `Get-Service` if it differs. To restart Memurai later:

```powershell
Start-Service Memurai
```

## 9. Troubleshooting

### ECONNREFUSED ::1:6379

Use an explicit IPv4 connection URL instead of `localhost` if Redis is listening only on IPv4:

```typescript
const client = createClient({
  url: "redis://127.0.0.1:6379",
});
```

Check Redis inside WSL:

```bash
sudo service redis-server status
redis-cli -h 127.0.0.1 -p 6379 ping
ss -ltnp | grep 6379
```

Check connectivity from Windows PowerShell:

```powershell
Test-NetConnection 127.0.0.1 -Port 6379
```

If the server is stopped, start it again. Keep Redis bound to local interfaces for local development; do not expose an unauthenticated Redis server to the network.

## 10. References

- [Redis documentation](https://redis.io/docs/latest/)
- [Microsoft WSL installation guide](https://learn.microsoft.com/en-us/windows/wsl/install)
- [Microsoft WSL networking guide](https://learn.microsoft.com/en-us/windows/wsl/networking)
- [Node Redis client](https://github.com/redis/node-redis)
