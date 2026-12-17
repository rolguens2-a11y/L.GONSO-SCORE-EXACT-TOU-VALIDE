import express from "express";
import cors from "cors";
const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 10000;
const API_KEY = process.env.API_FOOTBALL_KEY;
const BASE = "https://v3.football.api-sports.io";
app.get("/", (_req,res)=>res.json({app:"L.GONSO SCORE EXACT TOU VALIDE",status:"backend_running"}));
app.get("/api/fixtures", async (req,res)=>{
  if (!API_KEY) return res.status(503).json({error:"API key not configured on server"});
  const date = typeof req.query.date==="string" ? req.query.date : "";
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(date)) return res.status(400).json({error:"Use date=YYYY-MM-DD"});
  const league = req.query.league ? String(req.query.league) : "";
  const season = req.query.season ? String(req.query.season) : "";
  if (league && !/^\\d+$/.test(league)) return res.status(400).json({error:"League ID must be numeric"});
  if (season && !/^\\d{4}$/.test(season)) return res.status(400).json({error:"Season must be YYYY"});
  const p = new URLSearchParams({date});
  if (league) p.set("league",league);
  if (season) p.set("season",season);
  try {
    const r = await fetch(`${BASE}/fixtures?${p}`, {headers:{"x-apisports-key":API_KEY}});
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({error:"Provider error",details:data});
    res.set("Cache-Control","public, max-age=60");
    res.json({source:"API-Football",count:data.results??0,fixtures:data.response??[],errors:data.errors??{}});
  } catch { res.status(502).json({error:"Football data provider unavailable"}); }
});
app.listen(PORT,()=>console.log(`L.GONSO backend listening on ${PORT}`));
