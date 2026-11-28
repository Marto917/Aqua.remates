-- Dos sucursales (display) + toggle decoración Navidad
ALTER TABLE "StoreSettings" ADD COLUMN IF NOT EXISTS "branchCentralName" TEXT DEFAULT 'Casa central';
ALTER TABLE "StoreSettings" ADD COLUMN IF NOT EXISTS "branchSecondaryName" TEXT;
ALTER TABLE "StoreSettings" ADD COLUMN IF NOT EXISTS "branchSecondaryAddress" TEXT;
ALTER TABLE "StoreSettings" ADD COLUMN IF NOT EXISTS "christmasDecorEnabled" BOOLEAN NOT NULL DEFAULT false;
