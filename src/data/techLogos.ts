import { siEspressif, siGo, siLaravel, siMariadb, siMqtt, siPhp, siSwift, siTailwindcss, type SimpleIcon } from "simple-icons";

/** Lighten very dark brand colors so the logos stay visible on the dark background. */
function readable(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum >= 0.35) return `#${hex}`;
  const mix = (c: number) => Math.round(c + (255 - c) * 0.45);
  return `rgb(${mix(r)},${mix(g)},${mix(b)})`;
}

const logo = (icon: SimpleIcon) => ({
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="${icon.path}"/></svg>`,
  color: readable(icon.hex),
});

/** Logos for stack chips, from Simple Icons. Tech without a logo shows as plain text. */
export const techLogos: Record<string, { svg: string; color: string }> = {
  Swift: logo(siSwift),
  ESP32: logo(siEspressif),
  MQTT: logo(siMqtt),
  Go: logo(siGo),
  PHP: logo(siPhp),
  Laravel: logo(siLaravel),
  MariaDB: logo(siMariadb),
  "Tailwind CSS": logo(siTailwindcss),
};
