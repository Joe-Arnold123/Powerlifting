import {stripTypeScriptTypes} from 'node:module'
import {cpSync,readFileSync,writeFileSync,readdirSync,statSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const read = name=>readFileSync(name,'utf8')
const tables=JSON.parse(read('src/standards.json'))
assert.ok(Object.keys(tables.tables).length>=420)
const script=['engine','meets','plates','app','panels'].map(name=>stripTypeScriptTypes(read('src/'+name+'.ts')).replace(/^export /gm,'')).join('\n')
cpSync('public','dist',{recursive:true})
writeFileSync('dist/app.js','"use strict";\nconst standards = '+JSON.stringify(tables)+';\n'+script)
writeFileSync('dist/.nojekyll','')
for(const base of ['meta','podiums',...Array.from({length:384},(_,i)=>i)])assert.ok(existsSync('dist/data/'+base+'.js'),'Run the data import first')
const size=readdirSync('dist',{recursive:true}).reduce((n,file)=>n+statSync(join('dist',file)).size,0)
assert.ok(size<850000000)
console.log(Math.ceil(size/1e6)+' MB site')
