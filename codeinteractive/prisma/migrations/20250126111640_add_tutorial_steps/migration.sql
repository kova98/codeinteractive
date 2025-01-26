-- CreateTable
CREATE TABLE "Feedback" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TutorialStep" (
    "id" SERIAL NOT NULL,
    "tutorialId" TEXT NOT NULL,
    "chapter" INTEGER NOT NULL,
    "part" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "canRun" BOOLEAN NOT NULL DEFAULT false,
    "openFile" TEXT NOT NULL,
    "testProject" TEXT NOT NULL DEFAULT '',
    "checks" JSONB NOT NULL DEFAULT '[]',
    "markdown" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TutorialStep_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TutorialStep_tutorialId_chapter_part_key" ON "TutorialStep"("tutorialId", "chapter", "part");
