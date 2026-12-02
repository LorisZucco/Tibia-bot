import {
  ChannelType,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";
import { setNotificationChannel } from "../db.js";

export const data = new SlashCommandBuilder()
  .setName("setnotificationchannel")
  .setDescription("Set the channel where level ups and deaths are announced")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addChannelOption((option) =>
    option
      .setName("channel")
      .setDescription("Text channel for notifications")
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(true)
  );

export async function execute(interaction) {
  const channel = interaction.options.getChannel("channel");

  // Confere se o bot consegue escrever nesse canal
  const permissions = channel.permissionsFor(interaction.guild.members.me);
  if (!permissions?.has(["ViewChannel", "SendMessages"])) {
    await interaction.reply({
      content: `I don't have permission to send messages in ${channel}. Please adjust the channel permissions and try again.`,
      ephemeral: true,
    });
    return;
  }

  setNotificationChannel(interaction.guildId, channel.id);
  await interaction.reply(`Notifications will be sent to ${channel}.`);
}