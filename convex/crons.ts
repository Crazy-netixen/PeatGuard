import { cronJobs } from "convex/server";

import { api, internal } from "./_generated/api";

const crons = cronJobs();

crons.interval("refresh NASA FIRMS hotspots", { minutes: 20 }, internal.hotspots.refreshFromFirms);
crons.interval("refresh OpenWeather regions", { minutes: 15 }, internal.weather.refreshAllRegions);
crons.interval("refresh Borneo North prediction", { minutes: 15 }, api.predictions.refreshPrediction, { region: "Borneo North" });

export default crons;
