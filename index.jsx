import { useState, useEffect, useCallback } from "react";

// ─── STORAGE KEY ───────────────────────────────────────────────
const STORAGE_EXPERIMENTS = "pest_internal_experiments_v1";
const STORAGE_NOTES       = "pest_internal_notes_v1";

// ─── CREDENTIALS ───────────────────────────────────────────────
const CREDENTIALS = [
  { user: "diretor",    pass: "Λ-PEST-2024",    role: "DIRETOR DE OPERAÇÕES"   },
  { user: "pesquisador",pass: "exp_interno77",   role: "PESQUISADOR SÊNIOR"     },
  { user: "rose",       pass: "rosavermelha",    role: "AGENTE ESPECIAL — R"    },
];

// ─── HELPERS ───────────────────────────────────────────────────
function timeAgo(ts) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1)  return "agora mesmo";
  if (m < 60) return `há ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `há ${h}h`;
  return `há ${Math.floor(h / 24)} dias`;
}
function fmtDate(ts) {
  return new Date(ts).toLocaleDateString("pt-BR", { day:"2-digit", month:"2-digit", year:"numeric" });
}

// ─── CORRUPTION RENDERER ───────────────────────────────────────
// Wrap text in [[REDACTED]] for black bars, ~~text~~ for strikethrough, [ERR] for error
function renderCorrupted(text) {
  if (!text) return null;
  const parts = text.split(/(\[\[.*?\]\]|~~.*?~~|\[ERR:[^\]]*\]|\[MISSING\])/g);
  return parts.map((p, i) => {
    if (p.startsWith("[[") && p.endsWith("]]")) {
      const inner = p.slice(2,-2);
      return <span key={i} style={{
        background:"#e8f0ea", color:"#e8f0ea",
        letterSpacing:"0.05em", userSelect:"none",
        fontFamily:"monospace", padding:"0 2px",
        position:"relative",
      }} title="[CONTEÚDO REDIGIDO]">{"█".repeat(Math.max(inner.length,8))}</span>;
    }
    if (p.startsWith("~~") && p.endsWith("~~")) {
      return <span key={i} style={{ textDecoration:"line-through", opacity:0.45 }}>{p.slice(2,-2)}</span>;
    }
    if (p.startsWith("[ERR:")) {
      return <span key={i} style={{
        fontFamily:"'Share Tech Mono',monospace", fontSize:"0.85em",
        color:"#ff3d3d", background:"rgba(255,61,61,0.08)",
        border:"1px solid rgba(255,61,61,0.3)", padding:"0 4px",
        borderRadius:2,
      }}>{p}</span>;
    }
    if (p === "[MISSING]") {
      return <span key={i} style={{
        fontFamily:"'Share Tech Mono',monospace", fontSize:"0.85em",
        color:"#d4ff3d", background:"rgba(212,255,61,0.06)",
        border:"1px solid rgba(212,255,61,0.3)", padding:"0 4px",
      }}>[ARQUIVO AUSENTE]</span>;
    }
    return <span key={i}>{p}</span>;
  });
}

// ─── DEFAULT EXPERIMENTS ───────────────────────────────────────
const DEFAULT_EXPERIMENTS = [
  {
    id: 1001,
    code: "EXP-Ψ-001",
    title: "Modulação de Conduta Moral — Projeto ESPELHO",
    classification: "MÁXIMO SIGILO",
    status: "CONCLUÍDO / EXTERIORIZADO",
    ts: Date.now() - 86400000 * 30,
    corrupted: true,
    body: `OBJETIVO: Desenvolver metodologia capaz de reconfigurar os pilares morais de um indivíduo sem intervenção cirúrgica direta, utilizando exposição controlada a partículas paranormais de classe Β combinada com [[protocolo de condicionamento]] desenvolvido pelo Departamento Λ-7.

SUJEITO: [[NOME REDIGIDO]] — Sexo feminino, [[IDADE REDIGIDA]] anos. Sem vínculos familiares ativos. Histórico de [ERR:ARQUIVO_CORROMPIDO] — considerada ideal para o protocolo.

RESULTADOS — FASE 1 (semanas 1-4):
Sujeito demonstrou resistência inicial acima da média. ~~Recomendou-se encerramento do experimento na semana 2.~~ Protocolo intensificado mediante autorização do Diretor.

RESULTADOS — FASE 2 (semanas 5-12):
Declínio progressivo de respostas empáticas. Pontuação no Índice de Conduta Moral (ICM): 87 → 34 → 11. Sujeito passou a demonstrar comportamentos classificados como [MISSING] mediante estímulos controlados.

RESULTADOS — FASE 3 (semanas 13-20):
~~ICM chegou a zero na semana 17. Equipe técnica solicitou contenção.~~ Diretor autorizou continuidade. Sujeito demonstrou iniciativa própria em [[EVENTO REDIGIDO]] ocorrido no alojamento B-3. Um técnico foi [[REDIGIDO]].

FOTO DO SUJEITO: [MISSING]

CONCLUSÃO: Experimento bem-sucedido. Sujeito exteriorizada para [[PAÍS REDIGIDO]] sob identidade falsa em [[DATA REDIGIDA]]. Última atualização de monitoramento passivo: sujeito identificada por autoridades locais como responsável por série de homicídios não solucionados. Marca característica: desenho em formato de mão executado com fluido biológico da vítima.

NOTA FINAL DO DIRETOR: Isso não é problema da P.E.S.T. O experimento cumpriu seu objetivo. Arquivo encerrado.

[ERR:PAGINAS_4_A_9_INACESSIVEIS] [ERR:ASSINATURA_TECNICA_AUSENTE]`,
    attachments: ["foto_sujeito.jpg [MISSING]", "icm_grafico.dat [ERR:CORROMPIDO]", "rel_semana17.pdf [MISSING]"],
    author: "Departamento Λ-7 / Diretor [[REDIGIDO]]",
  },
  {
    id: 1002,
    code: "EXP-Ω-002",
    title: "Plano B — Recrutamento Biológico / Dossiê ROSA",
    classification: "MÁXIMO SIGILO — ACESSO RESTRITO",
    status: "EM PLANEJAMENTO",
    ts: Date.now() - 86400000 * 14,
    corrupted: true,
    body: `CONTEXTO: Caso o Plano A de dominância informacional falhe, o Departamento [[REDIGIDO]] propõe linha alternativa utilizando agentes da Ordo Realitas como matéria-prima para o Projeto [[REDIGIDO]].

OBJETIVO: Identificar agentes experientes da Ordo Realitas e submetê-los ao Protocolo de Conversão Biológica — transformando-os em [[REDIGIDO]] controladas pela P.E.S.T.

CANDIDATA PRIORITÁRIA — CODINOME: ROSA
Perfil: [ERR:ARQUIVO_PARCIAL]
— Tempo de serviço na Ordem: [[REDIGIDO]] anos
— Classificação de ameaça pessoal: ALTA
— Vulnerabilidades identificadas: ~~[REDIGIDO]~~ ~~vínculo afetivo com [REDIGIDO]~~
— Localização atual: [[REDIGIDO]]
— Motivo da seleção: "Perfeita. Não há outra palavra." — nota manuscrita, autoria desconhecida

PROTOCOLO PROPOSTO:
Fase 1 — [[REDIGIDO]]
Fase 2 — Exposição a partículas de classe [MISSING]
Fase 3 — [[REDIGIDO]] — estimativa de duração: [ERR:DADO_AUSENTE]
Fase 4 — Integração como unidade [[REDIGIDO]] operacional

NOTA: Este documento foi direcionado especificamente a "Rose". ~~Não está claro se Rose é a candidata ou a destinatária.~~

[ERR:RESTANTE_DO_DOCUMENTO_INACESSIVEL] [ERR:PAGINAS_3_A_12_AUSENTES]`,
    attachments: ["dossie_rosa_completo.pdf [MISSING]", "protocolo_conversao.exe [ERR:CORROMPIDO]"],
    author: "[[REDIGIDO]] — Departamento de Desenvolvimento Biológico",
  },
  {
    id: 1003,
    code: "EXP-Α-007",
    title: "Teste de Permeabilidade Paranormal em Estruturas Urbanas",
    classification: "CONFIDENCIAL",
    status: "ENCERRADO",
    ts: Date.now() - 86400000 * 60,
    corrupted: false,
    body: `OBJETIVO: Avaliar a capacidade de partículas paranormais de classe Α de penetrar em estruturas de concreto armado padrão, visando identificar pontos ideais para instalação de emissores nos centros urbanos.

METODOLOGIA: Emissores de partículas de baixa intensidade foram instalados em [[REDIGIDO]] pontos da cidade de [[REDIGIDO]] durante período de 30 dias. Nenhuma autorização governamental foi obtida. Risco para a população avaliado como "aceitável" pelo comitê interno.

RESULTADOS:
— Penetração média em paredes de 20cm: 73%
— Penetração em estruturas com revestimento metálico: 12%
— Efeitos observados em moradores da área: distúrbios de sono (alto), episódios de confusão temporal (moderado), 3 registros de "visões" não identificadas.
— Nenhum óbito registrado. 1 internação psiquiátrica (não relacionada oficialmente ao teste).

CONCLUSÃO: Emissores urbanos são viáveis. Recomenda-se uso de frequência Β para próxima fase. Custo humano dentro do esperado.

NOTA OPERACIONAL: Relatório enviado à mídia parceira com narrativa alternativa atribuindo os efeitos a "surto de ansiedade coletiva". Cobertura bem-sucedida.`,
    attachments: ["mapa_emissores.pdf", "rel_medico_area.xlsx", "clipping_midia.zip"],
    author: "Eng. M. Azevedo — Divisão de Infraestrutura Paranormal",
  },
  {
    id: 1004,
    code: "EXP-Γ-014",
    title: "Síntese de Armamento de Luz Colorida — Projeto PRISMA",
    classification: "ULTRA SECRETO",
    status: "ATIVO",
    ts: Date.now() - 86400000 * 7,
    corrupted: true,
    body: `OBJETIVO: Desenvolver armamento baseado em emissão de luz paranormal colorida capaz de [[REDIGIDO]] sem deixar evidências forenses convencionais. Armamento utilizado no ataque à base da Ordo Realitas — teste de campo bem-sucedido.

VARIANTES DESENVOLVIDAS:
— LUZ ÂMBAR: Desorientação severa, duração [[REDIGIDO]] minutos. Não-letal.
— LUZ VIOLETA: [ERR:DADOS_CLASSIFICADOS_NIVEL_OMEGA]
— LUZ VERMELHA: Utilizada no ataque de [[DATA REDIGIDA]]. Resultados: [MISSING]
— LUZ BRANCA: ~~Descontinuada após incidente no Lab-4.~~ [ERR:REL_INCIDENTE_INACESSIVEL]

TESTE DE CAMPO — ATAQUE À BASE DA ORDEM:
Armamento empregado: variantes Âmbar e [[REDIGIDO]].
Eficácia: Alta. Base comprometida conforme planejado.
Baixas P.E.S.T.: 0
Conhecimento da Ordem sobre a tecnologia: NULO (confirmado por inteligência).

[ERR:SECOES_TECNICAS_CORROMPIDAS] — Contate o Departamento Λ para acesso completo.`,
    attachments: ["prisma_esquematico.pdf [ERR:CORROMPIDO]", "rel_campo_ataque.pdf [MISSING]", "variante_violeta.dat [ERR:NIVEL_OMEGA]"],
    author: "Divisão de Armamento Paranormal — Acesso Λ+ necessário",
  },
  {
    id: 1005,
    code: "EXP-Β-003",
    title: "Estudo de Viabilidade: Manipulação de Percepção Coletiva",
    classification: "CONFIDENCIAL",
    status: "CONCLUÍDO",
    ts: Date.now() - 86400000 * 90,
    corrupted: false,
    body: `OBJETIVO: Avaliar se exposição a narrativas repetidas em múltiplas plataformas de mídia pode alterar a percepção pública sobre eventos paranormais, especificamente substituindo a narrativa de "organização protetora" associada à Ordo Realitas por "organização terrorista".

METODOLOGIA: Grupo de controle de 12.000 indivíduos expostos a conteúdo midiático produzido pela P.E.S.T. durante 45 dias. Grupo B (não-exposto) mantido como referência.

RESULTADOS:
— Percepção negativa da Ordo Realitas: 8% (pré-teste) → 61% (pós-teste) no grupo exposto.
— Aceitação de narrativa P.E.S.T. como "autoridade de segurança": 3% → 54%.
— Grupo controle (não-exposto): variação < 2%.

CONCLUSÃO: A campanha de desinformação é altamente eficaz. Recomenda-se escalonamento para cobertura nacional mediante o evento catalisador planejado (ver Operação LÁTNOK — ref. cruzada).

NOTA: Este experimento é a base científica da atual campanha pública da P.E.S.T. contra a Ordem. O que o público assiste é um experimento em escala nacional.`,
    attachments: ["dados_pesquisa_percepcao.xlsx", "metodologia_midia.pdf", "cruzamento_latnok.ref"],
    author: "Dra. F. Carvalho — Divisão de Psicologia Social Aplicada",
  },
];

// ─── DEFAULT NOTES ─────────────────────────────────────────────
const DEFAULT_NOTES = [
  // ── DIRETOR HARLAN VOSS ──
  {
    id: 2001, npc:"Harlan Voss", role:"Diretor de Operações",
    ts: Date.now() - 86400000*2,
    title:"Atualização semanal",
    body:`Reunião com o comitê foi produtiva. A cobertura midiática continua excedendo nossas projeções — a população está mais receptiva do que esperávamos. Aprovei a expansão dos postos para mais três estados.

Recebi a atualização sobre o sujeito do EXP-Ψ-001. Parece que ela está "ativa" no exterior. Alguém do Departamento Λ perguntou se devemos intervir. Respondi que não. Não é nossa responsabilidade.

Cafeteria mudou o cardápio de novo. Odeio a nova sopa.`,
  },
  {
    id: 2002, npc:"Harlan Voss", role:"Diretor de Operações",
    ts: Date.now() - 86400000*9,
    title:"Nota sobre a Rose",
    body:`Reli o dossiê da candidata Rosa hoje. A equipe do Departamento Biológico está animada demais — precisam conter o entusiasmo. Um erro nessa fase compromete tudo.

Não vou assinar a autorização ainda. Quero mais dados sobre a localização dela antes. Se ela souber que está sendo observada, perdemos a janela.

Lembrete pessoal: remarcar consulta odontológica.`,
  },
  {
    id: 2003, npc:"Harlan Voss", role:"Diretor de Operações",
    ts: Date.now() - 86400000*18,
    title:"Pensamentos aleatórios",
    body:`Por que ninguém conserta a luz do corredor B? Está piscando há três semanas. Mandei memorando, nada.

A Operação Látnok foi um sucesso além do esperado. A Ordem está exposta, sem recursos, sem credibilidade. Quase sinto algo parecido com respeito por eles — sobreviveram mais tempo do que eu esperava.

Quase.`,
  },

  // ── DRA. FERNANDA CARVALHO ──
  {
    id: 2004, npc:"Dra. Fernanda Carvalho", role:"Pesquisadora — Psicologia Social",
    ts: Date.now() - 86400000*1,
    title:"Anotações pós-coleta",
    body:`Os dados da segunda rodada de pesquisa de percepção chegaram. Os números estão além do projetado — 61% de associação negativa com a Ordem em apenas 45 dias. Publiquei internamente para o comitê.

Sinto um certo desconforto com os resultados às vezes. Não porque estejam errados — estão corretos, metodologicamente. Mas porque funcionou tão bem. As pessoas acreditam em qualquer coisa se você repetir suficientes vezes.

Vou para casa cedo hoje. Jantar com minha irmã. Ela perguntou onde trabalho. Disse que é consultoria.`,
  },
  {
    id: 2005, npc:"Dra. Fernanda Carvalho", role:"Pesquisadora — Psicologia Social",
    ts: Date.now() - 86400000*11,
    title:"Sobre o EXP-Ψ-001",
    body:`Pediram minha análise psicológica retroativa sobre o sujeito do Ψ-001. Recusei formalmente. Não participei do experimento, não tenho dados primários e... honestamente, não quero ter.

Li o relatório final mesmo assim. A parte da semana 17 ficou comigo.

Foquei no trabalho de percepção coletiva. É mais limpo. As pessoas nem sabem que estão no experimento.`,
  },
  {
    id: 2006, npc:"Dra. Fernanda Carvalho", role:"Pesquisadora — Psicologia Social",
    ts: Date.now() - 86400000*25,
    title:"Dia comum",
    body:`Apresentação para novos recrutados hoje. Expliquei os fundamentos do nosso trabalho de narrativa — como construir uma verdade mais eficiente que a verdade real. Eles ficaram impressionados.

Um deles perguntou: "E se as pessoas descobrirem?" Respondi com a resposta padrão do treinamento. Ele pareceu satisfeito.

Eu nem lembro mais qual é a resposta. Está tão automatizado.

Pedi transferência para o projeto de análise de sonhos. Ainda não responderam.`,
  },

  // ── TÉCNICO RAFAEL MENDE ──
  {
    id: 2007, npc:"Rafael Mende", role:"Técnico Sênior — Armamento Paranormal",
    ts: Date.now() - 86400000*3,
    title:"Lab-4 ainda cheira a queimado",
    body:`Quarta semana desde o incidente com a variante Branca e o Lab-4 ainda não foi liberado. A equipe de contenção selou três salas. Ninguém explica o que aconteceu direito.

Eu estava perto o suficiente para ouvir. Não vou escrever o que ouvi.

Continuei trabalhando na variante Âmbar. Mais estável. Mais previsível. Prefiro assim.`,
  },
  {
    id: 2008, npc:"Rafael Mende", role:"Técnico Sênior — Armamento Paranormal",
    ts: Date.now() - 86400000*15,
    title:"Relatório informal — ataque à base",
    body:`Recebi o feedback do teste de campo. A luz Âmbar funcionou como esperado — desorientação rápida, sem rastro forense. Os agentes da Ordem não sabiam o que estava acontecendo.

Fiz o que me pediram. O armamento funcionou. Não é minha área decidir quando ou onde usar.

Meu chefe me mandou parabéns por mensagem interna. Primeira vez que isso acontece.

Ainda não consigo dormir direito desde o ataque. Provavelmente não relacionado.`,
  },
  {
    id: 2009, npc:"Rafael Mende", role:"Técnico Sênior — Armamento Paranormal",
    ts: Date.now() - 86400000*31,
    title:"Nota técnica — variante Violeta",
    body:`Recebi os parâmetros para desenvolver a variante Violeta. Nível de acesso Ω necessário para ver a especificação completa. Só tenho acesso Λ.

Trabalhei com o que me deram — que é basicamente nada. Inferi o objetivo pelo tipo de material solicitado.

Não gosto do que inferi.

Fiz o pedido de materiais assim mesmo. Esse é o trabalho.`,
  },

  // ── AGENTE CÓDIGO: 7 ──
  {
    id: 2010, npc:"Agente — Código 7", role:"Operações de Campo",
    ts: Date.now() - 86400000*4,
    title:"Missão concluída — sem intercorrências",
    body:`Substituição dos arquivos na base da Ordem concluída. Os documentos originais foram trocados pelas versões modificadas conforme instrução. Nenhum agente da Ordem me detectou.

Tempo de operação: 4 minutos e 17 segundos dentro da base.

Eles são descuidados. Ou eram — agora estão paranóicos. Ouvi dois deles discutindo sobre quem poderia ser o infiltrado. Nem imaginam que já fui embora há dias.

Saudade de casa. Faz três semanas que não vejo minha cachorra.`,
  },
  {
    id: 2011, npc:"Agente — Código 7", role:"Operações de Campo",
    ts: Date.now() - 86400000*20,
    title:"Observação passiva — alvo Rosa",
    body:`Terceira semana de observação passiva. O alvo mantém rotina consistente — o que facilitaria muito qualquer operação futura.

Não recebi instrução de ação. Só observação. Registro, transmito, aguardo.

Ela ajudou uma senhora com sacola de compras hoje. Demorou cinco minutos fora da rota habitual por causa disso.

Registrei como anomalia de comportamento. Transmiti. Dormi mal.`,
  },
  {
    id: 2012, npc:"Agente — Código 7", role:"Operações de Campo",
    ts: Date.now() - 86400000*38,
    title:"Pós-Látnok",
    body:`Estive presente na operação Látnok — papel secundário, apenas suporte logístico. Vi o que as partículas fizeram quando foram liberadas sem controle.

Escrevi um relatório técnico completo. Depois apaguei. Não é o tipo de coisa que se registra.

Eles me deram folga de dois dias. Usei os dois dias dormindo.`,
  },

  // ── DRA. INGRID SALT ──
  {
    id: 2013, npc:"Dra. Ingrid Salt", role:"Pesquisadora — Biologia Paranormal",
    ts: Date.now() - 86400000*5,
    title:"Progresso no Protocolo de Conversão",
    body:`Os testes com amostras de tecido expostas a partículas de classe Γ continuam promissores. A taxa de integração subiu para 34% — ainda abaixo do necessário para o Plano B, mas estamos avançando.

Preciso de um segundo sujeito vivo para a próxima fase. Fiz o pedido ao Diretor. Ele disse "em breve". Isso pode significar qualquer coisa.

O nome "Rosa" aparece nos memos internos com frequência crescente. Fico curiosa sobre o perfil dela. O Diretor não compartilhou detalhes comigo — apenas disse que ela seria "perfeita". Palavra forte vinda dele.`,
  },
  {
    id: 2014, npc:"Dra. Ingrid Salt", role:"Pesquisadora — Biologia Paranormal",
    ts: Date.now() - 86400000*22,
    title:"Anotação pessoal",
    body:`Meu filho ligou hoje. Perguntou quando vou visitar. Disse que estou ocupada com um projeto importante.

Ele tem oito anos. Não entende o que significa "projeto importante". Para ele significa que a mãe não vem.

Terminei os cálculos de dosagem para a fase 2 do protocolo. São precisos. São elegantes, até — do ponto de vista matemático puro. Não penso no resto.

Vou ligar para ele amanhã.`,
  },
  {
    id: 2015, npc:"Dra. Ingrid Salt", role:"Pesquisadora — Biologia Paranormal",
    ts: Date.now() - 86400000*45,
    title:"Sobre o EXP-Ψ-001 — opinião não solicitada",
    body:`Não fui consultada sobre o EXP-Ψ-001 antes ou durante. Li o relatório final por acaso — estava no servidor errado.

O que foi feito com o sujeito não é ciência. É outra coisa.

Escrevi uma nota formal de objeção. Depois não enviei. Esse lugar tem memória longa para quem objeta formalmente.

Guardei a nota. Talvez um dia.`,
  },

  // ── TÉCNICO ANÔNIMO (diário encontrado) ──
  {
    id: 2016, npc:"[AUTOR NÃO IDENTIFICADO]", role:"Cargo: desconhecido",
    ts: Date.now() - 86400000*6,
    title:"entrada sem título",
    body:`se alguém ler isso, não trabalhe aqui.

não estou em perigo. estou bem. só queria ter escrito isso em algum lugar que não fosse o sistema oficial.

o Lab-4 foi reaberto hoje. não perguntei o que aconteceu. aprendi a não perguntar.`,
  },
  {
    id: 2017, npc:"[AUTOR NÃO IDENTIFICADO]", role:"Cargo: desconhecido",
    ts: Date.now() - 86400000*50,
    title:"os outros arquivos",
    body:`tem arquivos em outro local. esse sistema aqui está incompleto — ou foi feito para parecer incompleto.

se alguém quiser ver o resto, teria que recuperá-los de outro lugar. não sei onde. alguém sabe, mas não fui autorizado a saber quem.

escrevi isso aqui porque é o único lugar onde não tem câmera.

[RESTO DA ENTRADA AUSENTE]`,
  },
];

// ─── RADIATION SVG ─────────────────────────────────────────────
function RadLogo({ size=40, pulse=true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100"
      style={{ filter:"drop-shadow(0 0 6px rgba(61,255,110,0.5))",
               animation: pulse?"radpulse 3s ease-in-out infinite":"none" }}>
      <circle cx="50" cy="50" r="46" fill="none" stroke="#3dff6e" strokeWidth="2.5"/>
      <circle cx="50" cy="50" r="8" fill="#3dff6e"/>
      <path d="M50 42 L38 22 A30 30 0 0 1 62 22 Z" fill="#3dff6e"/>
      <path d="M57.2 55.2 L77 63 A30 30 0 0 1 62 82 Z" fill="#3dff6e"/>
      <path d="M42.8 55.2 L23 63 A30 30 0 0 1 38 82 Z" fill="#3dff6e"/>
      <circle cx="50" cy="50" r="14" fill="none" stroke="#3dff6e" strokeWidth="1.5"/>
    </svg>
  );
}

// ─── STATUS BADGE ──────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    "CONCLUÍDO / EXTERIORIZADO": { c:"#5a6e60", b:"#111413" },
    "ENCERRADO":                  { c:"#5a6e60", b:"#111413" },
    "EM PLANEJAMENTO":            { c:"#d4ff3d", b:"rgba(212,255,61,0.07)" },
    "ATIVO":                      { c:"#ff3d3d", b:"rgba(255,61,61,0.08)" },
    "CONCLUÍDO":                  { c:"#3dff6e", b:"rgba(61,255,110,0.07)" },
  };
  const s = map[status] || { c:"#5a6e60", b:"#111413" };
  return (
    <span style={{
      fontFamily:"'Share Tech Mono',monospace", fontSize:9,
      color:s.c, background:s.b, border:`1px solid ${s.c}`,
      padding:"2px 8px", letterSpacing:"0.1em", whiteSpace:"nowrap",
    }}>{status}</span>
  );
}

// ─── CLASSIFICATION BADGE ──────────────────────────────────────
function ClassBadge({ level }) {
  const c = level.includes("MÁXIMO")?"#ff3d3d": level.includes("ULTRA")?"#ff3d3d": level.includes("CONFIDENCIAL")?"#d4ff3d":"#5a6e60";
  return (
    <span style={{
      fontFamily:"'Share Tech Mono',monospace", fontSize:9,
      color:c, border:`1px solid ${c}`, padding:"2px 8px",
      letterSpacing:"0.1em",
    }}>{level}</span>
  );
}

// ─── MODAL ─────────────────────────────────────────────────────
function Modal({ open, onClose, children, wide }) {
  if (!open) return null;
  return (
    <div onClick={e=>e.target===e.currentTarget&&onClose()}
      style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.9)",
        backdropFilter:"blur(6px)",zIndex:1000,
        display:"flex",alignItems:"center",justifyContent:"center",padding:20 }}>
      <div style={{
        background:"#0e1210", border:"1px solid #1f2b24",
        width:"100%", maxWidth: wide?780:500,
        position:"relative", boxShadow:"0 0 60px rgba(0,0,0,0.8)",
        animation:"modalin 0.2s ease", maxHeight:"90vh", overflowY:"auto",
      }}>
        <button onClick={onClose} style={{
          position:"absolute",top:14,right:14,background:"none",border:"none",
          color:"#5a6e60",fontSize:18,cursor:"pointer",fontFamily:"monospace",zIndex:1,
        }}>✕</button>
        {children}
      </div>
    </div>
  );
}

// ─── TOAST ─────────────────────────────────────────────────────
function Toast({ msg, err, visible }) {
  return (
    <div style={{
      position:"fixed",bottom:28,right:28,
      background:err?"#ff3d3d":"#3dff6e", color:err?"#fff":"#000",
      fontFamily:"'Share Tech Mono',monospace",fontSize:11,
      padding:"10px 18px",letterSpacing:"0.1em",zIndex:9999,
      transform:visible?"translateY(0)":"translateY(70px)",
      opacity:visible?1:0, transition:"all 0.3s", pointerEvents:"none",
    }}>{msg}</div>
  );
}

// ─── INPUT STYLE ───────────────────────────────────────────────
const IS = {
  width:"100%",background:"#0a0c0b",border:"1px solid #1f2b24",
  color:"#c8d4cc",fontFamily:"'Share Tech Mono',monospace",
  fontSize:12,padding:"8px 12px",outline:"none",
  transition:"border-color 0.2s",resize:"vertical",
};

// ═══════════════════════════════════════════════════════════════
// PAGE: EXPERIMENTOS
// ═══════════════════════════════════════════════════════════════
function PageExperimentos({ experiments, onView }) {
  const [filter, setFilter] = useState("TODOS");
  const statuses = ["TODOS","ATIVO","EM PLANEJAMENTO","CONCLUÍDO","ENCERRADO","CONCLUÍDO / EXTERIORIZADO"];
  const filtered = filter==="TODOS" ? experiments : experiments.filter(e=>e.status===filter);
  const sorted = [...filtered].sort((a,b)=>b.ts-a.ts);

  return (
    <div style={{maxWidth:1100,margin:"0 auto",padding:"32px 24px"}}>
      <PageHeader title="ARQUIVOS DE EXPERIMENTOS" sub="ACESSO RESTRITO — NÍVEL Λ E SUPERIOR"/>

      {/* FILTERS */}
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:28}}>
        {statuses.map(s=>(
          <button key={s} onClick={()=>setFilter(s)} style={{
            fontFamily:"'Share Tech Mono',monospace",fontSize:9,
            letterSpacing:"0.12em",padding:"4px 12px",cursor:"pointer",
            background:filter===s?"#1a4a28":"none",
            color:filter===s?"#3dff6e":"#5a6e60",
            border:filter===s?"1px solid #3dff6e":"1px solid #1f2b24",
            transition:"all 0.2s",
          }}>{s}</button>
        ))}
      </div>

      {/* LIST */}
      <div style={{display:"flex",flexDirection:"column",gap:2}}>
        {sorted.map(exp=>(
          <div key={exp.id} onClick={()=>onView(exp)}
            style={{
              background:"#0e1210",border:"1px solid #1f2b24",
              borderLeft:`3px solid ${exp.corrupted?"#d4ff3d":"#1a4a28"}`,
              padding:"18px 20px",cursor:"pointer",transition:"all 0.2s",
              display:"grid",gridTemplateColumns:"120px 1fr auto",gap:16,alignItems:"center",
            }}
            onMouseEnter={e=>{e.currentTarget.style.background="#111413";e.currentTarget.style.borderLeftColor=exp.corrupted?"#d4ff3d":"#3dff6e";}}
            onMouseLeave={e=>{e.currentTarget.style.background="#0e1210";e.currentTarget.style.borderLeftColor=exp.corrupted?"#d4ff3d":"#1a4a28";}}>
            <div>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,
                color:"#3dff6e",letterSpacing:"0.1em",marginBottom:4}}>{exp.code}</div>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                color:"#5a6e60"}}>{fmtDate(exp.ts)}</div>
            </div>
            <div>
              <div style={{fontFamily:"'Oswald',sans-serif",fontSize:16,fontWeight:600,
                color:"#e8f0ea",letterSpacing:"0.03em",marginBottom:6,lineHeight:1.3}}>
                {exp.title}
                {exp.corrupted&&<span style={{fontFamily:"'Share Tech Mono',monospace",
                  fontSize:9,color:"#d4ff3d",marginLeft:10,letterSpacing:"0.08em"}}>
                  ⚠ ARQUIVO INCOMPLETO</span>}
              </div>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                color:"#5a6e60",letterSpacing:"0.06em"}}>{exp.author}</div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:6,alignItems:"flex-end"}}>
              <ClassBadge level={exp.classification}/>
              <StatusBadge status={exp.status}/>
            </div>
          </div>
        ))}
        {sorted.length===0&&(
          <div style={{textAlign:"center",padding:"60px 24px",
            fontFamily:"'Share Tech Mono',monospace",fontSize:11,
            color:"#5a6e60",letterSpacing:"0.12em"}}>
            NENHUM ARQUIVO ENCONTRADO
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// PAGE: ANOTAÇÕES
// ═══════════════════════════════════════════════════════════════
function PageAnotacoes({ notes, onView }) {
  const [filterNpc, setFilterNpc] = useState("TODOS");
  const npcs = ["TODOS", ...new Set(notes.map(n=>n.npc))];
  const filtered = filterNpc==="TODOS" ? notes : notes.filter(n=>n.npc===filterNpc);
  const sorted = [...filtered].sort((a,b)=>b.ts-a.ts);

  return (
    <div style={{maxWidth:1100,margin:"0 auto",padding:"32px 24px"}}>
      <PageHeader title="ANOTAÇÕES INTERNAS" sub="DIÁRIOS E REGISTROS PESSOAIS — COMPILAÇÃO INTERNA"/>

      {/* NPC FILTERS */}
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:28}}>
        {npcs.map(n=>(
          <button key={n} onClick={()=>setFilterNpc(n)} style={{
            fontFamily:"'Share Tech Mono',monospace",fontSize:9,
            letterSpacing:"0.1em",padding:"4px 12px",cursor:"pointer",
            background:filterNpc===n?"#1a4a28":"none",
            color:filterNpc===n?"#3dff6e":"#5a6e60",
            border:filterNpc===n?"1px solid #3dff6e":"1px solid #1f2b24",
            transition:"all 0.2s",
          }}>{n}</button>
        ))}
      </div>

      {/* CARDS */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:2,background:"#1f2b24",border:"1px solid #1f2b24"}}>
        {sorted.map(note=>(
          <div key={note.id} onClick={()=>onView(note)}
            style={{
              background:"#0e1210",padding:"18px 20px",cursor:"pointer",
              borderBottom:"2px solid transparent",transition:"all 0.2s",
            }}
            onMouseEnter={e=>{e.currentTarget.style.background="#111413";e.currentTarget.style.borderBottomColor="#3dff6e";}}
            onMouseLeave={e=>{e.currentTarget.style.background="#0e1210";e.currentTarget.style.borderBottomColor="transparent";}}>
            <div style={{display:"flex",justifyContent:"space-between",
              alignItems:"flex-start",marginBottom:8,gap:10}}>
              <div>
                <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                  color:"#3dff6e",letterSpacing:"0.1em",marginBottom:3}}>{note.npc}</div>
                <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:8,
                  color:"#5a6e60",letterSpacing:"0.06em"}}>{note.role}</div>
              </div>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                color:"#5a6e60",flexShrink:0}}>{fmtDate(note.ts)}</div>
            </div>
            <h3 style={{fontFamily:"'Oswald',sans-serif",fontSize:16,fontWeight:600,
              color:"#e8f0ea",lineHeight:1.3,marginBottom:8}}>{note.title}</h3>
            <p style={{fontSize:12,color:"#5a6e60",lineHeight:1.6,
              display:"-webkit-box",WebkitLineClamp:3,WebkitBoxOrient:"vertical",
              overflow:"hidden"}}>
              {note.body.slice(0,160)}...
            </p>
          </div>
        ))}
        {sorted.length===0&&(
          <div style={{gridColumn:"1/-1",textAlign:"center",padding:"60px 24px",
            fontFamily:"'Share Tech Mono',monospace",fontSize:11,
            color:"#5a6e60",letterSpacing:"0.12em"}}>
            NENHUMA ANOTAÇÃO ENCONTRADA
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// PAGE: SOBRE / ACESSO INICIAL
// ═══════════════════════════════════════════════════════════════
function PageSobre() {
  return (
    <div style={{maxWidth:900,margin:"0 auto",padding:"48px 24px"}}>
      <div style={{textAlign:"center",marginBottom:48}}>
        <RadLogo size={80} pulse/>
        <div style={{fontFamily:"'Oswald',sans-serif",fontSize:28,fontWeight:700,
          color:"#3dff6e",letterSpacing:"0.3em",marginTop:16}}>P.E.S.T.</div>
        <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,
          color:"#5a6e60",letterSpacing:"0.15em",marginTop:6}}>
          PROJETO DE ESTUDO SIGILOSO DE TERRENO — REDE INTERNA
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:2,
        background:"#1f2b24",border:"1px solid #1f2b24",marginBottom:32}}>
        {[
          ["STATUS DO SISTEMA","OPERACIONAL","#3dff6e"],
          ["NÍVEL DE SEGURANÇA","ULTRA SECRETO","#ff3d3d"],
          ["ACESSO EXTERNO","BLOQUEADO","#ff3d3d"],
          ["SINCRONIZAÇÃO","ATIVA","#3dff6e"],
        ].map(([label,val,c])=>(
          <div key={label} style={{background:"#0e1210",padding:"18px 20px"}}>
            <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
              color:"#5a6e60",letterSpacing:"0.12em",marginBottom:6}}>{label}</div>
            <div style={{fontFamily:"'Oswald',sans-serif",fontSize:18,fontWeight:700,
              color:c,letterSpacing:"0.1em"}}>{val}</div>
          </div>
        ))}
      </div>

      <div style={{background:"#0e1210",border:"1px solid #1f2b24",
        borderLeft:"3px solid #ff3d3d",padding:"20px 24px",marginBottom:20}}>
        <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
          color:"#ff3d3d",letterSpacing:"0.15em",marginBottom:10}}>⚠ AVISO DE SEGURANÇA</div>
        <p style={{fontSize:13,color:"#c8d4cc",lineHeight:1.7}}>
          Este sistema é de uso exclusivo de pessoal autorizado da P.E.S.T. com credenciais de nível Λ ou superior.
          Todo acesso é registrado e monitorado. Tentativas de acesso não autorizado serão reportadas ao Diretor de Operações.
          Arquivos classificados como MÁXIMO SIGILO ou ULTRA SECRETO requerem autorização adicional do comitê.
        </p>
      </div>

      <div style={{background:"#0e1210",border:"1px solid #1f2b24",
        borderLeft:"3px solid #d4ff3d",padding:"20px 24px"}}>
        <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
          color:"#d4ff3d",letterSpacing:"0.15em",marginBottom:10}}>⚠ NOTA SOBRE INTEGRIDADE DOS ARQUIVOS</div>
        <p style={{fontSize:13,color:"#c8d4cc",lineHeight:1.7}}>
          Alguns arquivos neste sistema apresentam corrupção parcial ou estão incompletos.
          Arquivos marcados com <span style={{color:"#d4ff3d",fontFamily:"monospace"}}>⚠ ARQUIVO INCOMPLETO</span> podem
          conter seções redigidas (████), dados ausentes ([ARQUIVO AUSENTE]) ou erros de leitura ([ERR:...]).
          Para recuperação completa, consulte os arquivos no sistema secundário — localização não registrada neste servidor.
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// ADMIN PANEL
// ═══════════════════════════════════════════════════════════════
function AdminPanel({ currentUser, experiments, notes, onSaveExp, onDeleteExp, onSaveNote, onDeleteNote, onExit, saving }) {
  const [tab, setTab] = useState("exp");
  // Experiment form
  const [expForm, setExpForm] = useState(null); // null = new, obj = editing
  const [ef, setEf] = useState({ code:"",title:"",classification:"CONFIDENCIAL",status:"ATIVO",body:"",attachments:"",author:"",corrupted:false });
  const setE = (k,v)=>setEf(f=>({...f,[k]:v}));
  // Note form
  const [noteForm, setNoteForm] = useState(null);
  const [nf, setNf] = useState({ npc:"",role:"",title:"",body:"" });
  const setN = (k,v)=>setNf(f=>({...f,[k]:v}));

  function startNewExp() { setExpForm("new"); setEf({code:"",title:"",classification:"CONFIDENCIAL",status:"ATIVO",body:"",attachments:"",author:"",corrupted:false}); }
  function startEditExp(e) { setExpForm(e.id); setEf({...e,attachments:(e.attachments||[]).join("\n")}); }
  function submitExp() {
    if(!ef.title.trim()||!ef.code.trim()) return;
    const item = { ...ef, attachments: ef.attachments.split("\n").filter(Boolean),
      id: expForm==="new"?Date.now():expForm, ts: expForm==="new"?Date.now():(experiments.find(e=>e.id===expForm)||{}).ts||Date.now() };
    onSaveExp(item, expForm==="new");
    setExpForm(null);
  }

  function startNewNote() { setNoteForm("new"); setNf({npc:"",role:"",title:"",body:""}); }
  function startEditNote(n) { setNoteForm(n.id); setNf({npc:n.npc,role:n.role,title:n.title,body:n.body}); }
  function submitNote() {
    if(!nf.title.trim()||!nf.npc.trim()) return;
    const item = { ...nf, id: noteForm==="new"?Date.now():noteForm,
      ts: noteForm==="new"?Date.now():(notes.find(n=>n.id===noteForm)||{}).ts||Date.now() };
    onSaveNote(item, noteForm==="new");
    setNoteForm(null);
  }

  const sortedExp  = [...experiments].sort((a,b)=>b.ts-a.ts);
  const sortedNote = [...notes].sort((a,b)=>b.ts-a.ts);

  const btnStyle = (active) => ({
    fontFamily:"'Share Tech Mono',monospace",fontSize:11,letterSpacing:"0.15em",
    padding:"8px 20px",cursor:"pointer",border:"none",
    background:active?"#3dff6e":"#1a4a28",color:active?"#000":"#3dff6e",
    transition:"all 0.2s",
  });

  return (
    <div style={{position:"fixed",inset:0,background:"#060807",zIndex:500,overflowY:"auto"}}>
      {/* Header */}
      <div style={{background:"#0e1210",borderBottom:"1px solid #3dff6e",
        padding:"14px 28px",display:"flex",alignItems:"center",gap:16,
        position:"sticky",top:0,zIndex:10}}>
        <RadLogo size={30} pulse/>
        <div>
          <div style={{fontFamily:"'Oswald',sans-serif",fontSize:14,fontWeight:600,
            letterSpacing:"0.25em",color:"#3dff6e",textTransform:"uppercase"}}>
            PAINEL ADMINISTRATIVO — REDE INTERNA P.E.S.T.
          </div>
          <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
            color:"#5a6e60",letterSpacing:"0.1em"}}>
            {currentUser.user.toUpperCase()} — {currentUser.role}
            {saving&&<span style={{color:"#3dff6e",marginLeft:12}}>⬡ SINCRONIZANDO...</span>}
          </div>
        </div>
        <div style={{marginLeft:"auto",display:"flex",gap:8}}>
          <button style={btnStyle(tab==="exp")} onClick={()=>setTab("exp")}>EXPERIMENTOS</button>
          <button style={btnStyle(tab==="notes")} onClick={()=>setTab("notes")}>ANOTAÇÕES</button>
          <button onClick={onExit} style={{
            background:"none",border:"1px solid #ff3d3d",color:"#ff3d3d",
            fontFamily:"'Share Tech Mono',monospace",fontSize:11,padding:"8px 16px",
            cursor:"pointer",letterSpacing:"0.1em",marginLeft:8,
          }}>✕ SAIR</button>
        </div>
      </div>

      <div style={{maxWidth:1000,margin:"0 auto",padding:"32px 24px"}}>

        {/* ── EXPERIMENTS TAB ── */}
        {tab==="exp"&&(
          <>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <div style={{fontFamily:"'Oswald',sans-serif",fontSize:13,color:"#3dff6e",letterSpacing:"0.2em"}}>
                ARQUIVOS DE EXPERIMENTOS ({experiments.length})
              </div>
              <button onClick={startNewExp} style={{
                background:"#3dff6e",color:"#000",border:"none",
                fontFamily:"'Oswald',sans-serif",fontWeight:700,fontSize:12,
                letterSpacing:"0.15em",padding:"8px 18px",cursor:"pointer",
              }}>+ NOVO EXPERIMENTO</button>
            </div>
            {sortedExp.map(exp=>(
              <div key={exp.id} style={{background:"#0e1210",border:"1px solid #1f2b24",
                borderLeft:`3px solid ${exp.corrupted?"#d4ff3d":"#1a4a28"}`,
                padding:"14px 16px",marginBottom:6,
                display:"flex",alignItems:"center",gap:14}}>
                <div style={{flex:1}}>
                  <span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                    color:"#3dff6e",marginRight:12}}>{exp.code}</span>
                  <span style={{fontFamily:"'Oswald',sans-serif",fontSize:14,color:"#e8f0ea"}}>{exp.title}</span>
                  <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:8,
                    color:"#5a6e60",marginTop:3}}>{fmtDate(exp.ts)} — {exp.status}</div>
                </div>
                <button onClick={()=>startEditExp(exp)} style={{
                  background:"none",border:"1px solid #3dff6e",color:"#3dff6e",
                  fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                  padding:"4px 10px",cursor:"pointer",
                }}>EDITAR</button>
                <button onClick={()=>onDeleteExp(exp.id)} style={{
                  background:"none",border:"1px solid #ff3d3d",color:"#ff3d3d",
                  fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                  padding:"4px 10px",cursor:"pointer",
                }}>✕</button>
              </div>
            ))}
          </>
        )}

        {/* ── NOTES TAB ── */}
        {tab==="notes"&&(
          <>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <div style={{fontFamily:"'Oswald',sans-serif",fontSize:13,color:"#3dff6e",letterSpacing:"0.2em"}}>
                ANOTAÇÕES INTERNAS ({notes.length})
              </div>
              <button onClick={startNewNote} style={{
                background:"#3dff6e",color:"#000",border:"none",
                fontFamily:"'Oswald',sans-serif",fontWeight:700,fontSize:12,
                letterSpacing:"0.15em",padding:"8px 18px",cursor:"pointer",
              }}>+ NOVA ANOTAÇÃO</button>
            </div>
            {sortedNote.map(note=>(
              <div key={note.id} style={{background:"#0e1210",border:"1px solid #1f2b24",
                padding:"12px 16px",marginBottom:6,
                display:"flex",alignItems:"center",gap:14}}>
                <div style={{flex:1}}>
                  <span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                    color:"#3dff6e",marginRight:12}}>{note.npc}</span>
                  <span style={{fontFamily:"'Oswald',sans-serif",fontSize:14,color:"#e8f0ea"}}>{note.title}</span>
                  <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:8,
                    color:"#5a6e60",marginTop:3}}>{fmtDate(note.ts)} — {note.role}</div>
                </div>
                <button onClick={()=>startEditNote(note)} style={{
                  background:"none",border:"1px solid #3dff6e",color:"#3dff6e",
                  fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                  padding:"4px 10px",cursor:"pointer",
                }}>EDITAR</button>
                <button onClick={()=>onDeleteNote(note.id)} style={{
                  background:"none",border:"1px solid #ff3d3d",color:"#ff3d3d",
                  fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                  padding:"4px 10px",cursor:"pointer",
                }}>✕</button>
              </div>
            ))}
          </>
        )}
      </div>

      {/* ── EXPERIMENT FORM MODAL ── */}
      <Modal open={expForm!==null} onClose={()=>setExpForm(null)} wide>
        <div style={{padding:32}}>
          <div style={{fontFamily:"'Oswald',sans-serif",fontSize:14,fontWeight:600,
            letterSpacing:"0.2em",color:"#3dff6e",marginBottom:24,
            paddingBottom:12,borderBottom:"1px solid #1a4a28"}}>
            {expForm==="new"?"NOVO EXPERIMENTO":"EDITAR EXPERIMENTO"}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
            <AField label="Código (ex: EXP-Ψ-001)"><input style={IS} value={ef.code} onChange={e=>setE("code",e.target.value)} onFocus={e=>e.target.style.borderColor="#3dff6e"} onBlur={e=>e.target.style.borderColor="#1f2b24"}/></AField>
            <AField label="Classificação">
              <select style={IS} value={ef.classification} onChange={e=>setE("classification",e.target.value)}>
                {["CONFIDENCIAL","ULTRA SECRETO","MÁXIMO SIGILO","MÁXIMO SIGILO — ACESSO RESTRITO"].map(c=><option key={c}>{c}</option>)}
              </select>
            </AField>
          </div>
          <AField label="Título"><input style={IS} value={ef.title} onChange={e=>setE("title",e.target.value)} onFocus={e=>e.target.style.borderColor="#3dff6e"} onBlur={e=>e.target.style.borderColor="#1f2b24"}/></AField>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,margin:"12px 0"}}>
            <AField label="Status">
              <select style={IS} value={ef.status} onChange={e=>setE("status",e.target.value)}>
                {["ATIVO","EM PLANEJAMENTO","CONCLUÍDO","ENCERRADO","CONCLUÍDO / EXTERIORIZADO"].map(s=><option key={s}>{s}</option>)}
              </select>
            </AField>
            <AField label="Autor / Departamento"><input style={IS} value={ef.author} onChange={e=>setE("author",e.target.value)} onFocus={e=>e.target.style.borderColor="#3dff6e"} onBlur={e=>e.target.style.borderColor="#1f2b24"}/></AField>
          </div>
          <AField label="Corpo do Arquivo (use [[TEXTO]] para redigir, ~~texto~~ para riscar, [ERR:MSG] para erros, [MISSING] para arquivos ausentes)">
            <textarea style={{...IS,minHeight:180}} value={ef.body} onChange={e=>setE("body",e.target.value)} onFocus={e=>e.target.style.borderColor="#3dff6e"} onBlur={e=>e.target.style.borderColor="#1f2b24"}/>
          </AField>
          <AField label="Anexos (um por linha)">
            <textarea style={{...IS,minHeight:60}} value={ef.attachments} onChange={e=>setE("attachments",e.target.value)} onFocus={e=>e.target.style.borderColor="#3dff6e"} onBlur={e=>e.target.style.borderColor="#1f2b24"}/>
          </AField>
          <div style={{display:"flex",alignItems:"center",gap:12,margin:"12px 0 20px"}}>
            <input type="checkbox" id="corr" checked={ef.corrupted} onChange={e=>setE("corrupted",e.target.checked)} style={{accentColor:"#d4ff3d"}}/>
            <label htmlFor="corr" style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:"#d4ff3d",letterSpacing:"0.1em",cursor:"pointer"}}>
              Marcar como ARQUIVO INCOMPLETO / CORROMPIDO
            </label>
          </div>
          <button onClick={submitExp} style={{background:"#3dff6e",color:"#000",border:"none",
            fontFamily:"'Oswald',sans-serif",fontWeight:700,fontSize:13,
            letterSpacing:"0.2em",padding:"10px 24px",cursor:"pointer"}}>
            ⬡ SALVAR
          </button>
        </div>
      </Modal>

      {/* ── NOTE FORM MODAL ── */}
      <Modal open={noteForm!==null} onClose={()=>setNoteForm(null)} wide>
        <div style={{padding:32}}>
          <div style={{fontFamily:"'Oswald',sans-serif",fontSize:14,fontWeight:600,
            letterSpacing:"0.2em",color:"#3dff6e",marginBottom:24,
            paddingBottom:12,borderBottom:"1px solid #1a4a28"}}>
            {noteForm==="new"?"NOVA ANOTAÇÃO":"EDITAR ANOTAÇÃO"}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
            <AField label="Nome do NPC"><input style={IS} value={nf.npc} onChange={e=>setN("npc",e.target.value)} onFocus={e=>e.target.style.borderColor="#3dff6e"} onBlur={e=>e.target.style.borderColor="#1f2b24"}/></AField>
            <AField label="Cargo / Função"><input style={IS} value={nf.role} onChange={e=>setN("role",e.target.value)} onFocus={e=>e.target.style.borderColor="#3dff6e"} onBlur={e=>e.target.style.borderColor="#1f2b24"}/></AField>
          </div>
          <AField label="Título da Anotação"><input style={IS} value={nf.title} onChange={e=>setN("title",e.target.value)} onFocus={e=>e.target.style.borderColor="#3dff6e"} onBlur={e=>e.target.style.borderColor="#1f2b24"}/></AField>
          <div style={{marginTop:12}}>
            <AField label="Texto (suporta [[REDIGIDO]], ~~riscado~~, [ERR:...], [MISSING])">
              <textarea style={{...IS,minHeight:160}} value={nf.body} onChange={e=>setN("body",e.target.value)} onFocus={e=>e.target.style.borderColor="#3dff6e"} onBlur={e=>e.target.style.borderColor="#1f2b24"}/>
            </AField>
          </div>
          <button onClick={submitNote} style={{background:"#3dff6e",color:"#000",border:"none",
            fontFamily:"'Oswald',sans-serif",fontWeight:700,fontSize:13,
            letterSpacing:"0.2em",padding:"10px 24px",cursor:"pointer",marginTop:16}}>
            ⬡ SALVAR
          </button>
        </div>
      </Modal>
    </div>
  );
}

function AField({ label, children }) {
  return (
    <div style={{marginBottom:12}}>
      <label style={{display:"block",fontFamily:"'Share Tech Mono',monospace",
        fontSize:8,letterSpacing:"0.15em",color:"#5a6e60",
        marginBottom:4,textTransform:"uppercase"}}>{label}</label>
      {children}
    </div>
  );
}

// ─── SHARED ────────────────────────────────────────────────────
function PageHeader({ title, sub }) {
  return (
    <div style={{borderBottom:"1px solid #1f2b24",paddingBottom:20,marginBottom:28}}>
      <h1 style={{fontFamily:"'Oswald',sans-serif",fontSize:22,fontWeight:700,
        color:"#e8f0ea",letterSpacing:"0.1em",marginBottom:6}}>{title}</h1>
      <p style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
        color:"#5a6e60",letterSpacing:"0.12em"}}>{sub}</p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// ROOT APP
// ═══════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage]           = useState("sobre");
  const [experiments, setExp]     = useState([]);
  const [notes, setNotes]         = useState([]);
  const [loaded, setLoaded]       = useState(false);
  const [saving, setSaving]       = useState(false);
  const [currentUser, setUser]    = useState(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginErr, setLoginErr]   = useState(false);
  const [viewExp, setViewExp]     = useState(null);
  const [viewNote, setViewNote]   = useState(null);
  const [toast, setToast]         = useState({ msg:"", err:false, v:false });
  const [now, setNow]             = useState(new Date());

  useEffect(() => {
    const t = setInterval(()=>setNow(new Date()),1000);
    return ()=>clearInterval(t);
  },[]);

  // ── LOAD ──
  useEffect(()=>{
    async function load() {
      try {
        const re = await window.storage.get(STORAGE_EXPERIMENTS,true);
        const parsed = JSON.parse(re.value);
        setExp(Array.isArray(parsed)?parsed:DEFAULT_EXPERIMENTS);
      } catch { setExp(DEFAULT_EXPERIMENTS); }
      try {
        const rn = await window.storage.get(STORAGE_NOTES,true);
        const parsed = JSON.parse(rn.value);
        setNotes(Array.isArray(parsed)?parsed:DEFAULT_NOTES);
      } catch { setNotes(DEFAULT_NOTES); }
      setLoaded(true);
    }
    load();
    const iv = setInterval(async()=>{
      try { const r=await window.storage.get(STORAGE_EXPERIMENTS,true); setExp(JSON.parse(r.value)); } catch{}
      try { const r=await window.storage.get(STORAGE_NOTES,true); setNotes(JSON.parse(r.value)); } catch{}
    },15000);
    return ()=>clearInterval(iv);
  },[]);

  const saveExp = useCallback(async(data)=>{
    setSaving(true);
    try { await window.storage.set(STORAGE_EXPERIMENTS,JSON.stringify(data),true); } catch{}
    setSaving(false);
  },[]);
  const saveNotes = useCallback(async(data)=>{
    setSaving(true);
    try { await window.storage.set(STORAGE_NOTES,JSON.stringify(data),true); } catch{}
    setSaving(false);
  },[]);

  function showToast(msg,err=false){
    setToast({msg,err,v:true});
    setTimeout(()=>setToast(t=>({...t,v:false})),3000);
  }

  function doLogin(){
    const match=CREDENTIALS.find(c=>c.user===loginUser.trim().toLowerCase()&&c.pass===loginPass);
    if(match){ setUser(match);setLoginOpen(false);setShowAdmin(true);setLoginErr(false); }
    else { setLoginErr(true);setLoginPass(""); }
  }

  function handleSaveExp(item,isNew){
    const updated = isNew ? [item,...experiments] : experiments.map(e=>e.id===item.id?item:e);
    setExp(updated); saveExp(updated);
    showToast(isNew?"Experimento criado":"Experimento atualizado");
  }
  function handleDeleteExp(id){
    const updated=experiments.filter(e=>e.id!==id);
    setExp(updated); saveExp(updated); showToast("Arquivo removido");
  }
  function handleSaveNote(item,isNew){
    const updated = isNew ? [item,...notes] : notes.map(n=>n.id===item.id?item:n);
    setNotes(updated); saveNotes(updated);
    showToast(isNew?"Anotação criada":"Anotação atualizada");
  }
  function handleDeleteNote(id){
    const updated=notes.filter(n=>n.id!==id);
    setNotes(updated); saveNotes(updated); showToast("Anotação removida");
  }

  const navItems=[
    {id:"sobre",label:"INÍCIO"},
    {id:"experimentos",label:"EXPERIMENTOS"},
    {id:"anotacoes",label:"ANOTAÇÕES"},
  ];

  const fmtNow = now.toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});

  return (
    <div style={{background:"#0a0c0b",color:"#c8d4cc",minHeight:"100vh",
      fontFamily:"'Source Serif 4',Georgia,serif"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Oswald:wght@400;600;700&family=Source+Serif+4:wght@300;400&display=swap');
        @keyframes radpulse{0%,100%{filter:drop-shadow(0 0 5px rgba(61,255,110,0.4))}50%{filter:drop-shadow(0 0 14px rgba(61,255,110,0.8))}}
        @keyframes ticker{from{transform:translateX(0)}to{transform:translateX(-100%)}}
        @keyframes modalin{from{transform:scale(0.95) translateY(-8px);opacity:0}to{transform:scale(1) translateY(0);opacity:1}}
        *{box-sizing:border-box;margin:0;padding:0}
        select option{background:#0e1210}
        ::-webkit-scrollbar{width:5px}
        ::-webkit-scrollbar-track{background:#0a0c0b}
        ::-webkit-scrollbar-thumb{background:#1f2b24}
      `}</style>

      {/* SCAN LINES */}
      <div style={{position:"fixed",inset:0,
        background:"repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.06) 2px,rgba(0,0,0,0.06) 4px)",
        pointerEvents:"none",zIndex:9998}}/>

      {/* TICKER */}
      <div style={{background:"#0e1210",borderBottom:"1px solid #1f2b24",
        color:"#5a6e60",fontFamily:"'Share Tech Mono',monospace",
        fontSize:9,letterSpacing:"0.15em",padding:"4px 0",overflow:"hidden"}}>
        <span style={{display:"inline-block",whiteSpace:"nowrap",
          animation:"ticker 50s linear infinite",paddingLeft:"100%"}}>
          ◈ REDE INTERNA P.E.S.T. — USO EXCLUSIVO DE PESSOAL AUTORIZADO — NÍVEL Λ E SUPERIOR — TODO ACESSO É MONITORADO — ARQUIVOS CLASSIFICADOS NÃO DEVEM SER REPRODUZIDOS OU COMPARTILHADOS — EXP-Ψ-001: ENCERRADO — EXP-Ω-002: EM ANDAMENTO — EXP-Γ-014: ATIVO — NÍVEL DE SEGURANÇA: ULTRA SECRETO ◈
        </span>
      </div>

      {/* HEADER */}
      <header style={{background:"#0e1210",borderBottom:"1px solid #1f2b24",
        position:"sticky",top:0,zIndex:100}}>
        <div style={{maxWidth:1100,margin:"0 auto",padding:"0 24px",
          height:64,display:"flex",alignItems:"center",gap:20}}>
          <div style={{display:"flex",alignItems:"center",gap:12,cursor:"pointer"}}
            onClick={()=>setPage("sobre")}>
            <RadLogo size={38}/>
            <div>
              <div style={{fontFamily:"'Oswald',sans-serif",fontWeight:700,fontSize:20,
                letterSpacing:"0.3em",color:"#3dff6e",lineHeight:1}}>P.E.S.T.</div>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:7,
                letterSpacing:"0.08em",color:"#5a6e60"}}>REDE INTERNA — ACESSO RESTRITO</div>
            </div>
          </div>

          <div style={{width:1,height:32,background:"#1f2b24",margin:"0 8px"}}/>

          <nav style={{display:"flex",gap:4}}>
            {navItems.map(item=>(
              <button key={item.id} onClick={()=>setPage(item.id)} style={{
                fontFamily:"'Oswald',sans-serif",fontSize:12,fontWeight:400,
                letterSpacing:"0.12em",textTransform:"uppercase",
                color:page===item.id?"#3dff6e":"#5a6e60",background:"none",
                border:page===item.id?"1px solid #1a4a28":"1px solid transparent",
                padding:"5px 12px",cursor:"pointer",transition:"all 0.2s",
              }}
                onMouseEnter={e=>{if(page!==item.id){e.currentTarget.style.color="#3dff6e";}}}
                onMouseLeave={e=>{if(page!==item.id){e.currentTarget.style.color="#5a6e60";}}}
              >{item.label}</button>
            ))}
          </nav>

          <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:12}}>
            <button onClick={()=>{setLoginErr(false);setLoginUser("");setLoginPass("");setLoginOpen(true);}} style={{
              fontFamily:"'Share Tech Mono',monospace",fontSize:10,
              color:"#3dff6e",border:"1px solid #3dff6e",background:"none",
              padding:"5px 12px",letterSpacing:"0.1em",cursor:"pointer",
            }}>⬡ ADMIN</button>
            <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,
              color:"#5a6e60",borderLeft:"1px solid #1f2b24",paddingLeft:12}}>
              {fmtNow}
            </div>
          </div>
        </div>
      </header>

      {/* PAGES */}
      {!loaded?(
        <div style={{textAlign:"center",padding:"100px",
          fontFamily:"'Share Tech Mono',monospace",color:"#5a6e60",
          fontSize:11,letterSpacing:"0.15em"}}>⬡ CARREGANDO ARQUIVOS...</div>
      ):(
        <>
          {page==="sobre"       && <PageSobre/>}
          {page==="experimentos" && <PageExperimentos experiments={experiments} onView={setViewExp}/>}
          {page==="anotacoes"   && <PageAnotacoes notes={notes} onView={setViewNote}/>}
        </>
      )}

      {/* FOOTER */}
      <footer style={{background:"#0e1210",borderTop:"1px solid #1f2b24",
        padding:"16px 0",marginTop:48}}>
        <div style={{maxWidth:1100,margin:"0 auto",padding:"0 24px",
          display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:8,
            color:"#5a6e60",letterSpacing:"0.1em"}}>
            © P.E.S.T. — REDE INTERNA — NÃO DISTRIBUIR
          </div>
          <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:8,
            color:"#5a6e60",letterSpacing:"0.1em"}}>
            NÍVEL DE SEGURANÇA: ULTRA SECRETO — DECRETO Nº 7.734-Λ
          </div>
        </div>
      </footer>

      {/* ── LOGIN MODAL ── */}
      <Modal open={loginOpen} onClose={()=>setLoginOpen(false)}>
        <div style={{padding:36}}>
          <div style={{textAlign:"center",marginBottom:24}}>
            <RadLogo size={44}/>
            <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
              letterSpacing:"0.2em",color:"#3dff6e",marginTop:10}}>
              AUTENTICAÇÃO — REDE INTERNA
            </div>
          </div>
          {loginErr&&(
            <div style={{background:"rgba(255,61,61,0.08)",border:"1px solid #ff3d3d",
              color:"#ff3d3d",fontFamily:"'Share Tech Mono',monospace",fontSize:10,
              padding:10,marginBottom:14,letterSpacing:"0.05em"}}>
              ⚠ CREDENCIAIS INVÁLIDAS — TENTATIVA REGISTRADA
            </div>
          )}
          {[["Identificador","text",loginUser,setLoginUser,"operador@pest"],
            ["Código de Acesso","password",loginPass,setLoginPass,"••••••••••"]].map(([l,t,v,s,ph])=>(
            <div key={l} style={{marginBottom:14}}>
              <label style={{display:"block",fontFamily:"'Share Tech Mono',monospace",
                fontSize:8,letterSpacing:"0.15em",color:"#5a6e60",
                marginBottom:4,textTransform:"uppercase"}}>{l}</label>
              <input type={t} value={v} placeholder={ph}
                onChange={e=>s(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&doLogin()}
                style={{...IS,width:"100%"}}
                onFocus={e=>e.target.style.borderColor="#3dff6e"}
                onBlur={e=>e.target.style.borderColor="#1f2b24"}/>
            </div>
          ))}
          <button onClick={doLogin} style={{
            width:"100%",background:"#3dff6e",color:"#000",border:"none",
            fontFamily:"'Oswald',sans-serif",fontWeight:700,fontSize:13,
            letterSpacing:"0.2em",padding:11,cursor:"pointer",marginTop:6,
          }}>AUTENTICAR</button>
          <div style={{textAlign:"center",marginTop:12,fontFamily:"'Share Tech Mono',monospace",
            fontSize:8,color:"#5a6e60",letterSpacing:"0.1em"}}>
            ACESSO MONITORADO — IP REGISTRADO
          </div>
        </div>
      </Modal>

      {/* ── EXPERIMENT VIEW MODAL ── */}
      <Modal open={!!viewExp} onClose={()=>setViewExp(null)} wide>
        {viewExp&&(
          <>
            <div style={{background:"#0a0c0b",borderBottom:"1px solid #1f2b24",
              padding:"24px 28px"}}>
              <div style={{display:"flex",justifyContent:"space-between",
                alignItems:"flex-start",gap:12,flexWrap:"wrap",marginBottom:10}}>
                <span style={{fontFamily:"'Share Tech Mono',monospace",fontSize:11,
                  color:"#3dff6e",letterSpacing:"0.1em"}}>{viewExp.code}</span>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  <ClassBadge level={viewExp.classification}/>
                  <StatusBadge status={viewExp.status}/>
                  {viewExp.corrupted&&<span style={{fontFamily:"'Share Tech Mono',monospace",
                    fontSize:9,color:"#d4ff3d",border:"1px solid #d4ff3d",
                    padding:"2px 8px"}}>⚠ INCOMPLETO</span>}
                </div>
              </div>
              <h1 style={{fontFamily:"'Oswald',sans-serif",fontSize:22,fontWeight:700,
                color:"#e8f0ea",lineHeight:1.2,marginBottom:8}}>{viewExp.title}</h1>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                color:"#5a6e60",display:"flex",gap:16,flexWrap:"wrap"}}>
                <span>{viewExp.author}</span>
                <span>{fmtDate(viewExp.ts)}</span>
              </div>
            </div>
            <div style={{padding:"24px 28px"}}>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:12,
                color:"#c8d4cc",lineHeight:1.9,whiteSpace:"pre-wrap"}}>
                {renderCorrupted(viewExp.body)}
              </div>
              {viewExp.attachments&&viewExp.attachments.length>0&&(
                <div style={{marginTop:24,paddingTop:16,borderTop:"1px solid #1f2b24"}}>
                  <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:8,
                    color:"#5a6e60",letterSpacing:"0.15em",marginBottom:8}}>ANEXOS</div>
                  {viewExp.attachments.map((a,i)=>(
                    <div key={i} style={{fontFamily:"'Share Tech Mono',monospace",fontSize:10,
                      color: a.includes("[MISSING]")||a.includes("[ERR")?"#ff3d3d":"#5a6e60",
                      padding:"4px 0",borderBottom:"1px solid #1f2b24"}}>
                      📎 {renderCorrupted(a)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </Modal>

      {/* ── NOTE VIEW MODAL ── */}
      <Modal open={!!viewNote} onClose={()=>setViewNote(null)} wide>
        {viewNote&&(
          <>
            <div style={{background:"#0a0c0b",borderBottom:"1px solid #1f2b24",padding:"22px 28px"}}>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,
                color:"#3dff6e",letterSpacing:"0.1em",marginBottom:3}}>{viewNote.npc}</div>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:8,
                color:"#5a6e60",marginBottom:10}}>{viewNote.role}</div>
              <h1 style={{fontFamily:"'Oswald',sans-serif",fontSize:20,fontWeight:700,
                color:"#e8f0ea",marginBottom:6}}>{viewNote.title}</h1>
              <div style={{fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:"#5a6e60"}}>
                {fmtDate(viewNote.ts)} — {timeAgo(viewNote.ts)}
              </div>
            </div>
            <div style={{padding:"22px 28px"}}>
              <div style={{fontFamily:"'Source Serif 4',serif",fontSize:14,
                color:"#c8d4cc",lineHeight:1.9,whiteSpace:"pre-wrap"}}>
                {renderCorrupted(viewNote.body)}
              </div>
            </div>
          </>
        )}
      </Modal>

      {/* ADMIN PANEL */}
      {showAdmin&&currentUser&&(
        <AdminPanel
          currentUser={currentUser}
          experiments={experiments} notes={notes}
          saving={saving}
          onSaveExp={handleSaveExp} onDeleteExp={handleDeleteExp}
          onSaveNote={handleSaveNote} onDeleteNote={handleDeleteNote}
          onExit={()=>{setShowAdmin(false);setUser(null);}}
        />
      )}

      <Toast {...toast}/>
    </div>
  );
}
