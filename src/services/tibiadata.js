const BASE_URL = "https://api.tibiadata.com/v5";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getCharacter(name, retries = 3) {
  const url = `${BASE_URL}/character/${encodeURIComponent(name)}`;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url);

      // Erros 5xx são do servidor: vale tentar de novo
      if (res.status >= 500) {
        throw new Error(`TibiaData respondeu com status ${res.status}`);
      }

      // Outros erros (400, 404...) não adianta repetir
      if (!res.ok) return null;

      const data = await res.json();
      const char = data.character?.character;
      if (!char || !char.name) return null;

      const deaths = data.character.deaths ?? [];

      return {
        name: char.name,
        level: char.level,
        vocation: char.vocation,
        world: char.world,
        lastDeath: deaths[0] ?? null,
      };
    } catch (error) {
      if (attempt === retries) throw error;
      await sleep(2000 * attempt); // espera 2s, depois 4s...
    }
  }
}