-- CreateEnum
CREATE TYPE "Category" AS ENUM ('class', 'project', 'other');

-- CreateTable
CREATE TABLE "Blog" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "Category" NOT NULL,

    CONSTRAINT "Blog_pkey" PRIMARY KEY ("id")
);
