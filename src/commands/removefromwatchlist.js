import { SlashCommandBuilder } from "discord.js";
import { removeCharacter } from "../db.js";

export const data = new SlashCommandBuilder()
  .setName("removefromwatchlist")
  .setDescription("Remove a Tibia character from the watchlist")
  .addStringOption((option) =>
    option
      .setName("name")
      .setDescription("Character name")
      .setRequired(true)
  );

export async function execute(interaction) {
  const name = interaction.options.getString("name").trim();

  const removed = removeCharacter(interaction.guildId, name);

  if (!removed) {
    await interaction.reply({
      content: `**${name}** is not on the watchlist.`,
      ephemeral: true,
    });
    return;
  }

  await interaction.reply(`**${name}** was removed from the watchlist.`);
}