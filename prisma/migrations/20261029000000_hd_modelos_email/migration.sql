-- CreateTable
CREATE TABLE `hd.modelos_email` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `chave` ENUM('chamado_aberto', 'chamado_atualizado', 'chamado_resolvido', 'acesso_solicitado') NOT NULL,
    `nome` VARCHAR(150) NOT NULL,
    `descricao` VARCHAR(300) NULL,
    `assunto` VARCHAR(300) NOT NULL,
    `corpoHtml` TEXT NOT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `atualizadoPorId` VARCHAR(191) NULL,
    `criadoEm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `atualizadoEm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `hd.modelos_email_chave_key`(`chave`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `hd.modelos_email` ADD CONSTRAINT `hd.modelos_email_atualizadoPorId_fkey` FOREIGN KEY (`atualizadoPorId`) REFERENCES `principal.usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
