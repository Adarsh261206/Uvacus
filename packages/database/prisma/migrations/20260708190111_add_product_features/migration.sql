-- AlterTable
ALTER TABLE "products" ADD COLUMN     "features" JSONB DEFAULT '[]',
ADD COLUMN     "min_order" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "specs" JSONB DEFAULT '{}';
