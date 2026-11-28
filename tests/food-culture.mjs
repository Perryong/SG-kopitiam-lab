import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {foods,foodsFor,foodGroups,foodTranslations} from '../data/food.js';
import {translate} from '../translations.js';
assert.equal(foods.length,23);
assert.equal(new Set(foods.map(f=>f.id)).size,23);
assert.equal(foodsFor('all').length,23);
assert.deepEqual(foodsFor('sweets').map(f=>f.id),['ice-kacang','chendol']);
for(const [id,group,cell] of [['roti-prata','snacks',0],['mee-rebus','noodles',1],['chwee-kueh','snacks',2],['chendol','sweets',3]]){
 const dish=foodsFor(group).find(f=>f.id===id);
 assert.ok(dish,id);
 assert.equal(dish.image,'assets/food-7.png');
 assert.equal(dish.cell,cell);
}
assert.ok(foodsFor('seafood').some(f=>f.id==='fish-head-curry'));
for(const id of ['yong-tau-foo','peranakan','zi-char','durian','fish-bee-hoon','murtabak'])assert.ok(!foods.some(f=>f.id===id),id);
assert.equal(foods.find(f=>f.id==='chilli-crab').name,'Chilli Crab');
assert.equal(foodsFor('unknown').length,0);
for(const group of Object.keys(foodGroups))assert.ok(foodsFor(group).length>0);
for(const f of foods){
 assert.ok(f.name&&f.ingredients&&f.taste&&f.culture);
 assert.ok(f.image.startsWith('assets/'));
 assert.ok(existsSync(new URL('../'+f.image,import.meta.url)),f.image);
 assert.ok(f.cell===null||[0,1,2,3].includes(f.cell));
 for(const text of [f.name,f.ingredients,f.taste,f.culture])for(const lang of ['zh','ja'])assert.notEqual(translate(text,lang),text,`${lang}: ${text}`);
}
assert.equal(foods.find(f=>f.id==='kaya-toast').href,'#breakfast');
for(const [en] of foodTranslations)for(const lang of ['zh','ja'])assert.notEqual(translate(en,lang),en,`${lang}: ${en}`);
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const cards=readFileSync(new URL('../food.js',import.meta.url),'utf8');
assert.match(html,/id="food-grid"/,'The food catalogue needs its grid.');
assert.match(html,/src="food\.js"/,'The food catalogue needs its script.');
assert.doesNotMatch(html,/food-(?:kitchen|scene)|kitchen-(?:dish|play|progress)/,'The page must omit the retired food viewer, its controls and links.');
assert.doesNotMatch(cards,/food-prepare|prepare-food|Prepare in 3D/,'Food cards must omit the retired preparation action.');
console.log('Food catalogue, filters, breakfast link, translations and viewer removal passed.');
