FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Генерируем клиент Prisma специально для среды Docker
RUN npx prisma generate 
EXPOSE 5005
CMD ["node", "index.js"]