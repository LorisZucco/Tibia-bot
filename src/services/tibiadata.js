const BASE_URL = "https://api.tibiadata.com/v5";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getCharacter(name, retries = 3) {
  // Modo de teste: dados falsos, sem usar a API
  if (process.env.USE_MOCK === "true") {
    const deaths = [
      {
        time: "2026-12-02T10:00:00Z",
        level: 102,
        killers: [{ name: "a dragon lord" }],
      },
      {
        time: "2026-12-01T12:00:00Z",
        level: 101,
        killers: [{ name: "a hydra" }, { name: "a demon" }],
      },
    ];

    return {
      name: name.charAt(0).toUpperCase() + name.slice(1).toLowerCase(),
      level: 100,
      vocation: "Elite Knight",
      world: "Antica",
      deaths,
      lastDeath: deaths[0],
    };
  }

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
        deaths, // a mais recente vem primeiro
        lastDeath: deaths[0] ?? null,
      };
    } catch (error) {
      if (attempt === retries) throw error;
      await sleep(2000 * attempt); // espera 2s, depois 4s...
    }
  }
}