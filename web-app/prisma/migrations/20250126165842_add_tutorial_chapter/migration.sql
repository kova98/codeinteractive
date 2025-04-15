-- CreateTable
CREATE TABLE "TutorialChapter" (
    "id" SERIAL NOT NULL,
    "tutorialId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TutorialChapter_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TutorialChapter_tutorialId_number_key" ON "TutorialChapter"("tutorialId", "number");
