FROM node:18-alpine
WORKDIR /
COPY . .
RUN npm install 
CMD ["node", "src/app.js"]
EXPOSE 5000