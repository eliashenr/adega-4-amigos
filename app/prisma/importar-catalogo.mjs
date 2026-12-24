// Importa o catalogo a partir de um CSV revisado (separador ;).
//
//   node prisma/importar-catalogo.mjs <arquivo.csv>                      simula, nao grava nada
//   node prisma/importar-catalogo.mjs <arquivo.csv> --aplicar            grava no banco
//   node prisma/importar-catalogo.mjs <arquivo.csv> --aplicar --imagens  tambem vincula as fotos
//
// So processa linhas com importar = sim. Acoes: criar, atualizar (preco) e desativar.
// Nunca apaga produto: pedidos antigos dependem dele.
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const args = process.argv.slice(2);
const arquivo = args.find((a) => !a.startsWith('--'));
const aplicar = args.includes('--aplicar');
const comImagens = args.includes('--imagens');
const pastaFotos = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/produtos');

const CATEGORIAS_NOVAS = {
  'petiscos-e-doces': ['Petiscos & Doces', 'Salgadinhos, porções, doces e sorvetes', '🍟', 14],
  'drinks-e-ice': ['Drinks & Ice', 'Ice, Beats, caipirinhas e prontos para beber', '🍹', 15],
  doses: ['Doses', 'Doses de 100ml', '🥃', 16],
  conveniencia: ['Conveniência', 'Carvão, copos e isqueiros', '🛒', 17],
};

function lerCsv(caminho) {
  const bytes = fs.readFileSync(caminho);
  let texto = bytes.toString('utf8');
  // Excel em portugues pode salvar em Windows-1252
  if (texto.includes('\ufffd')) texto = new TextDecoder('windows-1252').decode(bytes);

  const linhas = [];
  let campo = '';
  let linha = [];
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ';') { linha.push(campo); campo = ''; }
    else if (c === '\n') { linha.push(campo); linhas.push(linha); linha = []; campo = ''; }
    else if (c !== '\r' && c !== '\ufeff') campo += c;
  }
  if (campo || linha.length) linhas.push([...linha, campo]);

  const [cabecalho, ...dados] = linhas;
  return dados
    .filter((l) => l.some((v) => v.trim()))
    .map((l, i) => ({
      numero: i + 2,
      ...Object.fromEntries(cabecalho.map((nome, j) => [nome.trim(), (l[j] ?? '').trim()])),
    }));
}

// '1.100,00' e '1100,00' valem 1100. Devolve null se vazio e NaN se invalido.
function lerPreco(valor) {
  if (!valor) return null;
  return /^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(valor)
    ? Number(valor.replace(/\./g, '').replace(',', '.'))
    : NaN;
}

function validar(linhas) {
  const erros = [];
  const vistos = new Set();
  for (const l of linhas) {
    const erro = (msg) => erros.push(`linha ${l.numero} (${l.nome || l.slug}): ${msg}`);
    l.preco = lerPreco(l.preco);
    l.preco_original = lerPreco(l.preco_original);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(l.slug)) erro('slug invalido');
    if (vistos.has(l.slug)) erro('slug repetido');
    vistos.add(l.slug);
    if (!['criar', 'atualizar', 'desativar'].includes(l.acao)) erro(`acao desconhecida "${l.acao}"`);
    if (l.acao !== 'desativar' && !(l.preco > 0)) erro('preco invalido');
    if (l.preco_original !== null && !(l.preco_original > l.preco)) erro('preco original deve ser maior que o preco');
    if (l.acao === 'criar' && (!l.nome || !l.categoria)) erro('falta nome ou categoria');
  }
  return erros;
}

async function main() {
  if (!arquivo) throw new Error('Informe o CSV: node prisma/importar-catalogo.mjs <arquivo.csv>');
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL nao configurada');

  const linhas = lerCsv(arquivo).filter((l) => l.importar.toLowerCase() === 'sim');
  const erros = validar(linhas);
  if (comImagens) {
    for (const l of linhas) {
      if (l.foto && !fs.existsSync(path.join(pastaFotos, l.foto))) erros.push(`foto ausente: public/produtos/${l.foto}`);
    }
  }
  if (erros.length) throw new Error(`CSV com problemas:\n  ${erros.join('\n  ')}`);

  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query('BEGIN');

    const categorias = new Map((await client.query('SELECT id, slug FROM categories')).rows.map((c) => [c.slug, c.id]));
    const produtos = new Map((await client.query('SELECT id, slug, price, active FROM products')).rows.map((p) => [p.slug, p]));
    const resumo = { categorias: 0, criados: 0, atualizados: 0, desativados: 0, 'sem mudanca': 0, fotos: 0 };
    const avisos = [];

    for (const slug of new Set(linhas.filter((l) => l.acao === 'criar').map((l) => l.categoria))) {
      if (categorias.has(slug)) continue;
      const nova = CATEGORIAS_NOVAS[slug];
      if (!nova) throw new Error(`Categoria inexistente: ${slug}`);
      const [nome, descricao, emoji, ordem] = nova;
      const { rows } = await client.query(
        `INSERT INTO categories (name, slug, description, emoji, "order", "updatedAt") VALUES ($1,$2,$3,$4,$5,now()) RETURNING id`,
        [nome, slug, descricao, emoji, ordem]
      );
      categorias.set(slug, rows[0].id);
      resumo.categorias++;
    }

    for (const l of linhas) {
      const atual = produtos.get(l.slug);
      const foto = comImagens && l.foto ? `/produtos/${l.foto}` : null;

      if (l.acao === 'desativar') {
        if (!atual) avisos.push(`${l.slug}: nao existe no banco, nada a desativar`);
        else if (atual.active) {
          await client.query('UPDATE products SET active = false, "updatedAt" = now() WHERE id = $1', [atual.id]);
          resumo.desativados++;
        } else resumo['sem mudanca']++;
        continue;
      }

      if (!atual) {
        if (l.acao === 'atualizar') {
          avisos.push(`${l.slug}: nao existe no banco, preco nao atualizado`);
          continue;
        }
        await client.query(
          `INSERT INTO products (name, slug, emoji, price, "originalPrice", image, "categoryId", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,now())`,
          [l.nome, l.slug, l.emoji || null, l.preco, l.preco_original, foto, categorias.get(l.categoria)]
        );
        resumo.criados++;
        if (foto) resumo.fotos++;
        continue;
      }

      // Produto existente: muda so preco e foto, preserva nome, categoria e destaque
      const { rowCount } = await client.query(
        `UPDATE products SET price = $2, "originalPrice" = $3, image = COALESCE($4, image), "updatedAt" = now()
         WHERE id = $1 AND (price, "originalPrice", image) IS DISTINCT FROM ($2::numeric, $3::numeric, COALESCE($4, image))`,
        [atual.id, l.preco, l.preco_original, foto]
      );
      if (rowCount) {
        resumo.atualizados++;
        if (foto) resumo.fotos++;
        if (Number(atual.price) !== l.preco) console.log(`  ${l.slug}: ${Number(atual.price).toFixed(2)} -> ${l.preco.toFixed(2)}`);
      } else resumo['sem mudanca']++;
    }

    await client.query(aplicar ? 'COMMIT' : 'ROLLBACK');
    if (avisos.length) console.log(`\nAvisos:\n  ${avisos.join('\n  ')}`);
    console.log(`\n${aplicar ? 'GRAVADO no banco' : 'SIMULACAO, nada foi gravado'}:`);
    console.table(resumo);
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
