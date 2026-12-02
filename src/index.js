import "dotenv/config";
import { Client, Events, GatewayIntentBits } from "discord.js";
import * as ping from "./commands/ping.js";
import * as addtowatchlist from "./commands/addtowatchlist.js";
import * as removefromwatchlist from "./commands/removefromwatchlist.js";
import * as watchlist from "./commands/watchlist.js";
import * as setnotificationchannel from "./commands/setnotificationchannel.js";
import { startWatcher } from "./services/watcher.js";

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

// Guarda os comandos pelo nome para facilitar a busca
const commands = new Map();
commands.set(ping.data.name, ping);
commands.set(addtowatchlist.data.name, addtowatchlist);
commands.set(removefromwatchlist.data.name, removefromwatchlist);
commands.set(watchlist.data.name, watchlist);
commands.set(setnotificationchannel.data.name, setnotificationchannel);

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Bot online como ${readyClient.user.tag}`);
  startWatcher(readyClient, Number(process.env.WATCH_INTERVAL_MINUTES) || 5);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(error);
    const msg = { content: "Ocorreu um erro ao executar o comando.", ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(msg);
    } else {
      await interaction.reply(msg);
    }
  }
});

client.login(process.env.DISCORD_TOKEN);