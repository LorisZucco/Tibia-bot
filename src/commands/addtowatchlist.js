import { SlashCommandBuilder } from "discord.js";
import { getCharacter } from "../services/tibiadata.js";
import { addCharacter } from "../db.js";

export const data = new SlashCommandBuilder()
  .setName("addtowatchlist")
  .setDescription("Add a Tibia character to the watchlist")
  .addStringOption((option) =>
    option
      .setName("name")
      .setDescription("Exact character name")
      .setRequired(true)
  );

export async function execute(interaction) {
  const name = interaction.options.getString("name").trim();

  // A consulta à API pode demorar mais de 3s, então avisamos o Discord
  await interaction.deferReply();

  let character;
  try {
    character = await getCharacter(name);
  } catch (error) {
    console.error(error);
    await interaction.editReply(
      "TibiaData is not responding right now. Please try again in a few minutes."
    );
    return;
  }

  if (!character) {
    await interaction.editReply(`Character **${name}** was not found.`);
    return;
  }

  const added = addCharacter(
    interaction.guildId,
    character.name,
    character.level,
    character.lastDeath?.time ?? null
  );

  if (!added) {
    await interaction.editReply(
      `**${character.name}** is already on the watchlist.`
    );
    return;
  }

  await interaction.editReply(
    `**${character.name}** (level ${character.level} ${character.vocation}, ${character.world}) was added to the watchlist.`
  );
}