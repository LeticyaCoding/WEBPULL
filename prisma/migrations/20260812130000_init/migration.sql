CREATE TYPE "ClientStatus" AS ENUM ('NOVO','PENDENTE','CONTATADO','RESPONDEU','SEM_INTERESSE','NAO_CONTATAR');
CREATE TYPE "DailyStatus" AS ENUM ('PENDENTE','ENVIADO','PULADO','FINALIZADO');
CREATE TYPE "ResponseStatus" AS ENUM ('NAO_RESPONDEU','RESPONDEU','SEM_INTERESSE','RETORNO_FUTURO','NAO_CONTATAR');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "password" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

CREATE TABLE "Client" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "status" "ClientStatus" NOT NULL DEFAULT 'NOVO',
  "notes" TEXT,
  "lastContactAt" TIMESTAMP(3),
  "contactCount" INTEGER NOT NULL DEFAULT 0,
  "responded" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Client_userId_phone_key" ON "Client"("userId","phone");
CREATE INDEX "Client_userId_status_idx" ON "Client"("userId","status");
CREATE INDEX "Client_userId_lastContactAt_idx" ON "Client"("userId","lastContactAt");

CREATE TABLE "MessageTemplate" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MessageTemplate_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "MessageTemplate_userId_name_key" ON "MessageTemplate"("userId","name");

CREATE TABLE "DailyContact" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "clientId" TEXT NOT NULL,
  "date" TIMESTAMP(3) NOT NULL,
  "position" INTEGER NOT NULL,
  "status" "DailyStatus" NOT NULL DEFAULT 'PENDENTE',
  "message" TEXT,
  "contactedAt" TIMESTAMP(3),
  "responseStatus" "ResponseStatus",
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DailyContact_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "DailyContact_userId_clientId_date_key" ON "DailyContact"("userId","clientId","date");
CREATE INDEX "DailyContact_userId_date_position_idx" ON "DailyContact"("userId","date","position");

CREATE TABLE "ContactHistory" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "clientId" TEXT NOT NULL,
  "dailyContactId" TEXT,
  "contactedAt" TIMESTAMP(3) NOT NULL,
  "message" TEXT,
  "status" "DailyStatus" NOT NULL,
  "responseStatus" "ResponseStatus",
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ContactHistory_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ContactHistory_userId_contactedAt_idx" ON "ContactHistory"("userId","contactedAt");
CREATE INDEX "ContactHistory_userId_status_idx" ON "ContactHistory"("userId","status");

ALTER TABLE "Client" ADD CONSTRAINT "Client_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MessageTemplate" ADD CONSTRAINT "MessageTemplate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DailyContact" ADD CONSTRAINT "DailyContact_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DailyContact" ADD CONSTRAINT "DailyContact_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ContactHistory" ADD CONSTRAINT "ContactHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ContactHistory" ADD CONSTRAINT "ContactHistory_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ContactHistory" ADD CONSTRAINT "ContactHistory_dailyContactId_fkey" FOREIGN KEY ("dailyContactId") REFERENCES "DailyContact"("id") ON DELETE SET NULL ON UPDATE CASCADE;
