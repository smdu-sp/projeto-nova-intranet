-- AlterTable
ALTER TABLE `principal.usuarios` ADD COLUMN `hdSetor` ENUM('suporte_tecnico', 'telefonia_voip', 'acesso_sistemas', 'rede_conectividade', 'reparos_infraestrutura') NULL;
