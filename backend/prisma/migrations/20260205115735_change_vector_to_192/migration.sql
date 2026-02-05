-- Change vector dimensions from 768 to 192 for embeddings

-- Alter Job.embedding column
ALTER TABLE "Job" ALTER COLUMN "embedding" TYPE vector(192);

-- Alter Profile.embedding column
ALTER TABLE "Profile" ALTER COLUMN "embedding" TYPE vector(192);
