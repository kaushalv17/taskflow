FROM node:18-alpine

WORKDIR /app

# Install dependencies first (layer caching)
COPY package*.json ./
RUN npm ci --only=production

# Copy source
COPY . .

# Create logs directory
RUN mkdir -p logs

# Run migration then start
CMD ["sh", "-c", "node src/config/migrate.js && node src/app.js"]

EXPOSE 5000
