const fs=require('node:fs');
const p=JSON.parse(fs.readFileSync('package.json','utf8'));
const keep=new Set(['@tanstack/react-query','lucide-react','react','react-dom','react-router-dom','recharts','tailwindcss']);
const keepDev=new Set(['@eslint/js','@tailwindcss/vite','@types/node','@types/react','@types/react-dom','@vitejs/plugin-react','eslint','eslint-plugin-react-hooks','eslint-plugin-react-refresh','globals','typescript','typescript-eslint','vite','vitest']);
for(const [field,allowed] of [['dependencies',keep],['devDependencies',keepDev]])for(const key of Object.keys(p[field]))if(!allowed.has(key)){console.log('Unused candidate dependency removed:',key);delete p[field][key]}
fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n');
