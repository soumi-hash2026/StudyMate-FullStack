-- AlterTable: add task priority, remove description (descriptions backed up first)
ALTER TABLE `tasks` DROP COLUMN `description`,
    ADD COLUMN `priority` ENUM('HIGH', 'MEDIUM', 'LOW') NOT NULL DEFAULT 'MEDIUM';

-- CreateIndex
CREATE INDEX `tasks_user_id_priority_idx` ON `tasks`(`user_id`, `priority`);
