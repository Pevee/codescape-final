1. Introdução

O CodeEscape AI é uma plataforma web gamificada desenvolvida para auxiliar iniciantes no aprendizado da linguagem Python.

A proposta do projeto é transformar o estudo de programação em uma experiência semelhante a um jogo de Escape Room, onde o usuário precisa resolver desafios de programação para avançar pelas fases.

Além do aspecto educacional, o projeto busca aumentar o engajamento dos estudantes utilizando elementos de jogos como:

níveis
experiência (XP)
conquistas
ranking
progressão por mundos
2. Objetivo

Desenvolver uma plataforma capaz de tornar o aprendizado de programação mais interessante e menos cansativo.

Os objetivos específicos são:

ensinar lógica de programação
ensinar Python
incentivar resolução de problemas
acompanhar evolução do aluno
recompensar progresso
3. Público-alvo
estudantes iniciantes
alunos do ensino médio
universitários iniciando programação
pessoas que nunca programaram
4. Tecnologias utilizadas

Frontend

React
TypeScript
Vite
Tailwind CSS
React Query

Backend

Estrutura preparada para API
Python
TypeScript

Outras bibliotecas

Wouter (roteamento)
Radix UI
Drizzle ORM (estrutura preparada)
5. Estrutura do projeto

O projeto possui organização modular.

codeescape-ai

artifacts/
    api-server/
    codeescape/

lib/
    api-client
    api-spec
    db

scripts/

6. Funcionalidades implementadas

Atualmente o sistema possui as seguintes telas:

Login
Dashboard
Seleção de Mundos
Mundo específico
Editor de Código
Perfil
Ranking
Conquistas
7. Fluxo de utilização
O usuário realiza login.
Entra no Dashboard.
Escolhe um mundo.
Escolhe uma fase.
Resolve um desafio de Python.
Recebe experiência (XP).
Desbloqueia novas fases.
Acompanha seu progresso.
8. Estrutura de navegação
Login

↓

Dashboard

↓

Mundos

↓

Fases

↓

Editor de Código

↓

Conclusão da fase

↓

XP + Conquistas

↓

Próxima fase
9. Sistema de progressão

Cada mundo representa um conjunto de conteúdos.

Exemplo:

Mundo 1

Variáveis
Entrada e saída

Mundo 2

Condicionais

Mundo 3

Laços

Mundo 4

Listas

Mundo 5

Funções

Cada fase aumenta a dificuldade.

10. Inteligência Artificial (proposta futura)

Embora ainda não esteja totalmente integrada, a arquitetura foi preparada para utilização de IA.

A IA poderá:

gerar perguntas
adaptar dificuldade
corrigir código
explicar erros
acompanhar evolução do aluno
sugerir conteúdos
11. Sistema de recompensas

O projeto utiliza gamificação.

O usuário recebe:

XP
Conquistas
Ranking
Desbloqueio de fases
Progressão entre mundos

Esses elementos incentivam a continuidade dos estudos.

12. Arquitetura
Usuário

↓

Frontend React

↓

API

↓

Banco de Dados

↓

Informações do jogador

Em versões futuras, a API poderá se comunicar com modelos de Inteligência Artificial para avaliação automática das respostas.

13. Melhorias futuras
integração completa com IA
login por Google
banco de dados permanente
sistema de salvamento automático
multiplayer
desafios semanais
professor acompanhar desempenho da turma
ranking global
sistema de dicas inteligentes
geração automática de exercícios
14. Conclusão

O CodeEscape AI demonstra a viabilidade da utilização de técnicas de gamificação para o ensino de programação.

Mesmo em sua versão inicial, o sistema já apresenta uma arquitetura organizada e preparada para expansão, permitindo futuramente integrar Inteligência Artificial, banco de dados e novas funcionalidades sem grandes alterações estruturais.

A proposta busca tornar o aprendizado de Python mais intuitivo, motivador e acessível, aproximando conceitos de programação de uma experiência semelhante a jogos digitais.
