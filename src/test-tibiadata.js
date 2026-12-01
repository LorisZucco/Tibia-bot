import { getCharacter } from "./services/tibiadata.js";

const char = await getCharacter("Sir Curanada");
console.log(char);