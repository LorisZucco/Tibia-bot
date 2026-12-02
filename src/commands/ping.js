import { SlashCommandBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("ping")
  .setDescription("Testa se o bot está online");

export async function execute(interaction) {
  await interaction.reply("Pong! 🏓");
}
