FROM node:20-slim
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 8080

# Run DB migrations then start the server
CMD ["sh", "-c", "npx drizzle-kit push && node dist/index.js"]
