FROM node:22-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY services/backend ./services/backend
COPY db ./db
EXPOSE 8080
CMD ["npm","run","backend"]
