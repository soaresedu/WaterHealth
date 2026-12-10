-- Parâmetros de exemplo (chaves ETL) + IQA v1 (faixas simplificadas p/ demonstração, não vinculativo CONAMA)
SET NAMES utf8mb4;

DELETE FROM iqa_faixas WHERE versao = 1;
DELETE FROM iqa_pesos WHERE versao = 1;

INSERT INTO parametros (nome, chave, unidade) VALUES
  ('pH', 'ph', 'unid.'),
  ('Turbidez', 'turbidez', 'NTU'),
  ('Oxigênio dissolvido', 'od', 'mg/L'),
  ('Coliformes totais', 'coliformes', 'NMP/100mL')
  AS new
ON DUPLICATE KEY UPDATE nome = new.nome, unidade = new.unidade;

-- Ajusta IDs: assume tabela vazia ou re-execução; usa variáveis por chave
SET @p_ph := (SELECT id FROM parametros WHERE chave = 'ph' LIMIT 1);
SET @p_turb := (SELECT id FROM parametros WHERE chave = 'turbidez' LIMIT 1);
SET @p_od := (SELECT id FROM parametros WHERE chave = 'od' LIMIT 1);
SET @p_coli := (SELECT id FROM parametros WHERE chave = 'coliformes' LIMIT 1);

-- Pesos (soma 1.0) versão 1
INSERT INTO iqa_pesos (parametro_id, peso, ordem, versao) VALUES
  (@p_ph, 0.25, 1, 1),
  (@p_turb, 0.20, 2, 1),
  (@p_od, 0.30, 3, 1),
  (@p_coli, 0.25, 4, 1)
  AS pnew
ON DUPLICATE KEY UPDATE peso = pnew.peso, ordem = pnew.ordem;

-- pH: notas 0-100 (exemplo)
INSERT INTO iqa_faixas (parametro_id, min_val, max_val, nota, classificacao, ordem, versao) VALUES
  (@p_ph, NULL, 4.0, 20, 'Muito fraco', 1, 1),
  (@p_ph, 4.0, 5.0, 40, 'Fraco', 2, 1),
  (@p_ph, 5.0, 6.0, 60, 'Regular', 3, 1),
  (@p_ph, 6.0, 7.0, 80, 'Bom', 4, 1),
  (@p_ph, 7.0, 7.5, 100, 'Ótimo', 5, 1),
  (@p_ph, 7.5, 8.0, 90, 'Bom', 6, 1),
  (@p_ph, 8.0, 8.5, 60, 'Regular', 7, 1),
  (@p_ph, 8.5, NULL, 20, 'Ruim', 8, 1);

-- OD mg/L: maior = melhor
INSERT INTO iqa_faixas (parametro_id, min_val, max_val, nota, classificacao, ordem, versao) VALUES
  (@p_od, NULL, 2.0, 10, 'Crítico', 1, 1),
  (@p_od, 2.0, 4.0, 40, 'Ruim', 2, 1),
  (@p_od, 4.0, 5.0, 60, 'Regular', 3, 1),
  (@p_od, 5.0, 6.0, 80, 'Bom', 4, 1),
  (@p_od, 6.0, 8.0, 100, 'Ótimo', 5, 1),
  (@p_od, 8.0, NULL, 100, 'Ótimo', 6, 1);

-- Turbidez NTU: menor = melhor
INSERT INTO iqa_faixas (parametro_id, min_val, max_val, nota, classificacao, ordem, versao) VALUES
  (@p_turb, NULL, 1.0, 100, 'Ótimo', 1, 1),
  (@p_turb, 1.0, 5.0, 80, 'Bom', 2, 1),
  (@p_turb, 5.0, 10.0, 60, 'Regular', 3, 1),
  (@p_turb, 10.0, 30.0, 40, 'Ruim', 4, 1),
  (@p_turb, 30.0, NULL, 20, 'Muito ruim', 5, 1);

-- Coliformes (NMP) — menor = melhor
INSERT INTO iqa_faixas (parametro_id, min_val, max_val, nota, classificacao, ordem, versao) VALUES
  (@p_coli, NULL, 0, 0, 'Sem dado', 0, 1),
  (@p_coli, 0, 20, 100, 'Ótimo', 1, 1),
  (@p_coli, 20, 100, 80, 'Bom', 2, 1),
  (@p_coli, 100, 1000, 50, 'Regular', 3, 1),
  (@p_coli, 1000, 10000, 20, 'Ruim', 4, 1),
  (@p_coli, 10000, NULL, 0, 'Crítico', 5, 1);
