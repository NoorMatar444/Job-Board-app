FROM node:22-alpine AS development

WORKDIR /app

COPY package*.json .npmrc ./
COPY . .

EXPOSE 3000

CMD ["npm", "run", "start:dev"]

FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json .npmrc ./
RUN npm install

COPY . .
RUN npm run build

FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json .npmrc ./
RUN npm install --omit=dev

COPY --from=build /app/dist ./dist

EXPOSE 3000

CMD ["npm", "run", "start:prod"]
