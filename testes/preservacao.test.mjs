import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';

// Impressões dos blocos no commit público 230dff992715e93de6baf5888c1c67a8af243b3e.
// A normalização permite repetir a conferência no Windows e em outros sistemas.
const index=(await readFile(new URL('../index.html',import.meta.url),'utf8')).replaceAll('\r\n','\n');
const expected={
  'funcao-quadratica':'2aedfd6a850c3bfae9e88859e447001c868f97778c536996c1636243cbaa9561',
  'aproximacao-limites':'88c35fc1015375dacec087962a98348bb68bd901c9b58525299ac6a9f7b33401',
  'busca-binaria':'8eb78082b4b92dc70375f7f49c2324d8e45cca7b9bf5932f9ad13e55954c6622',
  'distancia-parada':'72bcf28a7a386e4ae6d02fe00d2700144eb753ea6c3f66f28fe0985009304d17'
};
function same(pattern,hash){
  const block=index.match(pattern)?.[0];
  assert.ok(block);
  assert.equal(createHash('sha256').update(block).digest('hex'),hash);
}
for(const [id,hash] of Object.entries(expected)){
  test('Ferramenta e endereço preservados · '+id,()=>{
    same(new RegExp('<article\\b[^>]+id="'+id+'".*?</article>','s'),hash);
  });
}
test('JavaScript e lista de capítulos originais preservados',()=>{
  same(/<script>.*?<\/script>/s,'34e2e9a2448ab525e106cd4f03ca0f58a2a4f2586c2f64da9efc61462cad9518');
  same(/<div class="syllabus-grid">.*?<\/ol><\/div><\/div>/s,'e0466719f1f6a832d4d15b272f9b19e9376c80c75f0a4c43ed01db9f1a8684ae');
});
