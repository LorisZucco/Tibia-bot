import "dotenv/config";
import { REST, Routes } from "discord.js";
import * as ping from "./commands/ping.js";
import * as addtowatchlist from "./commands/addtowatchlist.js";
import * as removefromwatchlist from "./commands/removefromwatchlist.js";
import * as watchlist from "./commands/watchlist.js";
import * as setnotificationchannel from "./commands/setnotificationchannel.js";

const commands = [
  ping.data.toJSON(),
  addtowatchlist.data.toJSON(),
  removefromwatchlist.data.toJSON(),
  watchlist.data.toJSON(),
  setnotificationchannel.data.toJSON(),
];

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

try {
  console.log("Registrando comandos...");
  await rest.put(
    Routes.applicationGuildCommands(
      process.env.CLIENT_ID,
      process.env.GUILD_ID
    ),
    { body: commands }
  );
  console.log("Comandos registrados com sucesso!");
} catch (error) {
  console.error("Erro ao registrar comandos:", error);
}