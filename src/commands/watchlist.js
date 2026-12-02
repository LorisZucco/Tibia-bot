import { SlashCommandBuilder } from "discord.js";
import { listCharacters } from "../db.js";

export const data = new SlashCommandBuilder()
  .setName("watchlist")
  .setDescription("Show all characters on the watchlist");

export async function execute(interaction) {
  const characters = listCharacters(interaction.guildId);

  if (characters.length === 0) {
    await interaction.reply("The watchlist is empty. Use `/addtowatchlist` to add a character.");
    return;
  }

  const lines = characters.map(
    (c) => `• **${c.name}** (level ${c.last_level ?? "?"})`
  );

  let message = `**Watchlist (${characters.length})**\n${lines.join("\n")}`;

  // O Discord limita mensagens a 2000 caracteres
  if (message.length > 2000) {
    message = message.slice(0, 1990) + "\n...";
  }

  await interaction.reply(message);
}