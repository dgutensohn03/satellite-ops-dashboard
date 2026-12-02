// Fixed, fictional coordinates for a static portfolio walkthrough. Never live observations.
export const isPortfolioDemo=import.meta.env.MODE==="portfolio";
export const demoOrbitRecords=[
 {name:"Demo Meridian",noradId:900001,status:"online",position:{latitude:28,longitude:-42,altitude:418,velocity:7.66},calculatedAt:"2026-01-15T12:00:00Z",elementEpoch:"2026-01-14T12:00:00Z"},
 {name:"Demo Horizon",noradId:900002,status:"online",position:{latitude:-18,longitude:97,altitude:530,velocity:7.59},calculatedAt:"2026-01-15T12:00:00Z",elementEpoch:"2026-01-13T12:00:00Z"},
 {name:"Demo Relay",noradId:900003,status:"unavailable",position:null,calculatedAt:null,elementEpoch:null}
] as const;
