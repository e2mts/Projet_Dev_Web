// Télécharge une photo (Openverse, puis Pexels si PEXELS_API_KEY est défini) pour chaque matériel et l'enregistre dans le projet.
//   npm run images           -> traite le matériel sans photo locale
//   npm run images -- --all  -> refait tout le matériel
// Les photos sont enregistrées dans frontend/public/images/materiel/
import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Equipment from "./models/Equipment.js";

const HEADERS = { "User-Agent": "Projet-Dev-Web-Location/1.0 (projet scolaire)" };
const OUT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../frontend/public/images/materiel");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "");

// fetch avec nouvelles tentatives si le site demande de patienter
async function fetchRetry(url, extraHeaders = {}) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch(url, { headers: { ...HEADERS, ...extraHeaders } });
    if (res.ok) return res;
    const wait = Number(res.headers.get("retry-after")) * 1000 || attempt * 5000;
    console.log(`  ... le site demande de patienter, nouvelle tentative dans ${Math.round(wait / 1000)} s`);
    await sleep(wait);
  }
  throw new Error("pas de réponse exploitable du site");
}

// Source 1 : Openverse (images sous licence libre issues de Flickr, etc.)
async function fromOpenverse({ marque, modele }) {
  const queries = [`${marque} ${modele}`, modele];
  const b = norm(marque);
  // Mots du modèle assez distinctifs (contiennent un chiffre ou font au moins 4 lettres)
  const tokens = modele.split(/[\s\-/]+/).map(norm).filter((t) => t.length >= 4 || (t.length >= 2 && /\d/.test(t)));
  for (const q of queries) {
    const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=20`;
    const json = await (await fetchRetry(url)).json();
    const results = json.results || [];
    // Titre + mots-clés de l'image doivent citer la marque ET au moins un mot distinctif du modèle
    const hit = results.find((r) => {
      const text = norm(`${r.title || ""} ${(r.tags || []).map((t) => t.name).join(" ")}`);
      return text.includes(b) && tokens.some((t) => text.includes(t));
    });
    if (hit) return hit.thumbnail || hit.url || "";
    console.log(`  (Openverse : ${results.length} résultat(s) pour « ${q} », aucun retenu)`);
  }
  return "";
}

// Source 2 (optionnelle) : Pexels, photo ILLUSTRATIVE du type de produit (pas du modèle exact).
// Nécessite une clé gratuite : https://www.pexels.com/api/ -> ajouter PEXELS_API_KEY=... dans Backend/.env
function genericTerm({ nom, marque }) {
  const i = nom.toLowerCase().indexOf(marque.toLowerCase());
  let term = i > 0 ? nom.slice(0, i) : "";
  if (!term.trim()) {
    const words = nom.split(/\s+/);
    const k = words.findIndex((w) => /\d/.test(w));
    term = (k === -1 ? words : words.slice(0, k)).join(" ");
  }
  return term.trim();
}

async function fromPexels(e) {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return "";
  const term = genericTerm(e);
  if (!term) return "";
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(term)}&per_page=1&locale=fr-FR`;
  const json = await (await fetchRetry(url, { Authorization: key })).json();
  return json.photos?.[0]?.src?.large || "";
}

const SOURCES = [
  ["Openverse", fromOpenverse],
  ["Pexels, illustrative", fromPexels],
];

async function findImageUrl(e) {
  for (const [name, fn] of SOURCES) {
    try {
      const url = await fn(e);
      if (url) return { url, name };
    } catch (err) {
      console.log(`  (${name} indisponible : ${err.message})`);
    }
    await sleep(200);
  }
  return { url: "", name: "" };
}

async function download(url, id) {
  const ext = (path.extname(new URL(url).pathname) || ".jpg").toLowerCase();
  const file = `${id}${ext}`;
  const res = await fetchRetry(url);
  await fs.writeFile(path.join(OUT_DIR, file), Buffer.from(await res.arrayBuffer()));
  return `/images/materiel/${file}`;
}

async function run() {
  await connectDB();
  await fs.mkdir(OUT_DIR, { recursive: true });
  const all = await Equipment.find({});
  // Par défaut, on saute le matériel dont la photo est déjà enregistrée dans le projet
  const hasLocalPhoto = async (e) => {
    if (!e.image || !e.image.startsWith("/images/materiel/")) return false;
    try { await fs.access(path.join(OUT_DIR, path.basename(e.image))); return true; } catch { return false; }
  };
  const list = [];
  for (const e of all) {
    if (process.argv.includes("--all") || !(await hasLocalPhoto(e))) list.push(e);
  }
  console.log(`${all.length - list.length} photos déjà présentes (ignorées), ${list.length} produit(s) à traiter`);
  let found = 0;
  for (const e of list) {
    let image = "";
    let source = "";
    try {
      const { url, name } = await findImageUrl(e);
      if (url) {
        image = await download(url, String(e._id));
        source = name;
      }
    } catch (err) {
      console.log(`Erreur pour ${e.nom} : ${err.message}`);
    }
    e.image = image;
    e.hasImage = Boolean(image);
    await e.save();
    if (image) found++;
    console.log(`${image ? "OK  " : "----"} ${e.nom}${source ? ` (${source})` : ""}`);
    await sleep(500);
  }
  await Equipment.updateMany({ hasImage: { $exists: false } }, { $set: { hasImage: false } });
  console.log(`Terminé : ${found}/${list.length} photos enregistrées dans ${OUT_DIR}`);
}

run()
  .catch((err) => { console.error(err); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
