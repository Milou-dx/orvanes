// Télécharge les photos du site depuis Unsplash (licence libre, usage commercial permis) : npm run photos
import { mkdirSync, writeFileSync } from 'node:fs'

const LOTS = {
  // Cartes de la scène, dans l'ordre : réparation, cartes graphiques, mémoire, switch, box Wi-Fi, disque dur, disque ouvert, serveurs, PC monté, bureau, cadenas, code, circuit
  affiches: [750, 1000, 'entropy', ['1563770660941-20978e870e26', '1591488320449-011701bb6704', '1562976540-1502c2145186', '1520869562399-e772f042f422', '1606904825846-647eb07f5be2', '1531492746076-161ca9bcad58', '1597852074816-d933c7d2b988', '1695668548342-c0c1ad479aee', '1587202372583-49330a15584d', '1560264280-88b68371db39', '1633265486064-086b219458ec', '1498050108023-c5249f4df085', '1580584126903-c17d41830450']],
  // Étapes du montage : pièces, assemblage, éclairage bleu, rouge, multicolore, test
  montage: [1208, 1117, 'center', ['1591799264318-7e6ef8ddb7ea', '1624705002806-5d72df19c3ad', '1587202372775-e229f172b9d7', '1587202372583-49330a15584d', '1597872200969-2b65d56bd16b', '1593640408182-31c70c8268f5']],
}

for (const [dossier, [l, h, cadrage, ids]] of Object.entries(LOTS)) {
  const vers = new URL(`../public/${dossier}/`, import.meta.url)
  mkdirSync(vers, { recursive: true })
  await Promise.all(ids.map(async (id, i) => {
    const r = await fetch(`https://images.unsplash.com/photo-${id}?w=${l}&h=${h}&fit=crop&crop=${cadrage}&fm=webp&q=58`)
    if (!r.ok) throw new Error(`${id} : ${r.status}`)
    writeFileSync(new URL(`${i + 1}.webp`, vers), Buffer.from(await r.arrayBuffer()))
  }))
}
