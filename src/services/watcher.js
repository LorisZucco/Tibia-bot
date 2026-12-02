import { getCharacter } from "./tibiadata.js";
import {
  getNotificationChannel,
  listAllCharacters,
  updateCharacterState,
} from "../db.js";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let running = false;

async function notify(client, guildId, message) {
  const channelId = getNotificationChannel(guildId);
  if (!channelId) return; // o servidor ainda não configurou o canal

  try {
    const channel = await client.channels.fetch(channelId);
    await channel.send(message);
  } catch (error) {
    console.error(`Could not send message to guild ${guildId}:`, error.message);
  }
}

function buildMessages(saved, current) {
  const messages = [];

  if (saved.last_level != null && current.level > saved.last_level) {
    messages.push(
      `⬆️ **${current.name}** advanced from level ${saved.last_level} to **${current.level}**!`
    );
  }

  // Todas as mortes mais novas que a última salva
  const savedDeathTime = saved.last_death_time
    ? Date.parse(saved.last_death_time)
    : 0;

  const newDeaths = current.deaths
    .filter((death) => Date.parse(death.time) > savedDeathTime)
    .reverse(); // da mais antiga para a mais nova

  for (const death of newDeaths) {
    const killers = (death.killers ?? []).map((k) => k.name).join(", ");
    const when = Math.floor(Date.parse(death.time) / 1000);
    messages.push(
      `💀 **${current.name}** died at level ${death.level}` +
        (killers ? ` by ${killers}` : "") +
        ` (<t:${when}:R>).`
    );
  }

  return messages;
}

async function checkAll(client) {
  if (running) return; // evita duas verificações ao mesmo tempo
  running = true;

  try {
    const characters = listAllCharacters();

    for (const saved of characters) {
      try {
        const current = await getCharacter(saved.name);
        if (!current) continue; // renomeado ou deletado

        const messages = buildMessages(saved, current);

        // A morte mais recente da lista vira o novo "último estado salvo"
        const newDeathTime = current.deaths[0]?.time ?? saved.last_death_time;
        if (
          current.level !== saved.last_level ||
          newDeathTime !== saved.last_death_time
        ) {
          updateCharacterState(saved.id, current.level, newDeathTime);
        }

        for (const message of messages) {
          await notify(client, saved.guild_id, message);
        }
      } catch (error) {
        // Um character com erro não pode derrubar a verificação dos outros
        console.error(`Error checking ${saved.name}:`, error.message);
      }

      await sleep(1000); // pausa entre requisições para não sobrecarregar a API
    }
  } finally {
    running = false;
  }
}

export function startWatcher(client, intervalMinutes = 5) {
  console.log(`Watcher started (checking every ${intervalMinutes} min)`);
  setTimeout(() => checkAll(client), 10_000); // primeira verificação 10s após ligar
  setInterval(() => checkAll(client), intervalMinutes * 60 * 1000);
}