# Install PM2

npm install pm2 -g

# create a new process

pm2 start <app.js>

# Create a new process with specific name

pm2 start app.js --name <App_Name>

# Start with Node Arguments

pm2 start app.js --name <appName> -- <argv1> <argv2>
pm2 start node --name "storageApp" -- --no-deprecation --env-file=.env app.js

# see the pm2 all process (View Process List)

pm2 list

# see the pm2 process logs

pm2 logs

- For a specific app:

pm2 logs <name>
pm2 logs <id>

# Inspect a Process

pm2 describe <app>
pm2 describe <id>

# Restart a Process

pm2 restart <id>
pm2 describe <app>

# Restart all process

pm2 restart all

# Stop and delete process

pm2 stop <app>
pm2 stop <id>

pm2 delete <app>
pm2 delete <id>

```

```
