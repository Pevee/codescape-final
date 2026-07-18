from .database import SessionLocal
from . import models


WORLDS_DATA = [
    {
        "name": "Laboratorio Hacker",
        "slug": "hacker-lab",
        "description": "Aprenda variaveis, tipos de dados e entrada/saida para hackear o sistema!",
        "theme": "hacker",
        "order": 0,
        "concepts": ["Variaveis", "Tipos", "Input/Output"],
        "rooms": [
            {
                "number": 1,
                "name": "A Senha Perdida",
                "description": "O sistema precisa de uma senha. Crie uma variavel com o valor correto.",
                "difficulty": "facil",
                "challenge": "Crie uma variavel chamada `senha` com o valor `1234` e imprima ela.",
                "starter_code": "# Crie a variavel senha aqui\n\n# Imprima a senha\n",
                "expected_output": "1234",
                "solution_code": "senha = 1234\nprint(senha)",
                "xp_reward": 50,
                "hints": [
                    "Em Python, crie variaveis com: nome = valor",
                    "Use print() para mostrar valores na tela",
                    "Solucao: senha = 1234 / print(senha)",
                ],
            },
            {
                "number": 2,
                "name": "Decodificador de Mensagens",
                "description": "Combine strings para decodificar a mensagem secreta.",
                "difficulty": "facil",
                "challenge": "Crie variaveis `parte1 = 'CODIGO'` e `parte2 = 'ESCAPE'` e imprima elas separadas por um espaco.",
                "starter_code": "parte1 = 'CODIGO'\nparte2 = 'ESCAPE'\n# Imprima parte1 e parte2 separados por espaco\n",
                "expected_output": "CODIGO ESCAPE",
                "solution_code": "parte1 = 'CODIGO'\nparte2 = 'ESCAPE'\nprint(parte1, parte2)",
                "xp_reward": 60,
                "hints": [
                    "Use print() com virgula para separar valores",
                    "print(a, b) imprime a e b com espaco entre eles",
                    "Solucao: print(parte1, parte2)",
                ],
            },
            {
                "number": 3,
                "name": "Calculos Secretos",
                "description": "Use operacoes matematicas para descobrir o codigo.",
                "difficulty": "medio",
                "challenge": "Calcule 15 + 27 e imprima o resultado.",
                "starter_code": "# Calcule 15 + 27 e imprima\n",
                "expected_output": "42",
                "solution_code": "print(15 + 27)",
                "xp_reward": 70,
                "hints": [
                    "Use o operador + para somar",
                    "Voce pode calcular direto dentro do print()",
                    "Solucao: print(15 + 27)",
                ],
            },
        ],
    },
    {
        "name": "Estacao Espacial",
        "slug": "space-station",
        "description": "Use loops e repeticao para restaurar a energia da estacao!",
        "theme": "space",
        "order": 1,
        "concepts": ["Loops", "for", "while", "range"],
        "rooms": [
            {
                "number": 1,
                "name": "Ativar os Geradores",
                "description": "Use um loop para ativar todos os 4 geradores.",
                "difficulty": "medio",
                "challenge": "Use um loop `for` com `range(4)` para imprimir 'Gerador X ativado' para X de 1 a 4.",
                "starter_code": "# Use for i in range(4) para ativar os geradores\n# Lembre: i começa em 0!\n",
                "expected_output": "Gerador 1 ativado\nGerador 2 ativado\nGerador 3 ativado\nGerador 4 ativado",
                "solution_code": "for i in range(4):\n    print(f'Gerador {i+1} ativado')",
                "xp_reward": 80,
                "hints": [
                    "Use: for i in range(4):",
                    "Dentro do loop, use print() com f-string: f'Gerador {i+1} ativado'",
                    "Lembre de indentar o codigo dentro do loop com 4 espacos",
                ],
            },
            {
                "number": 2,
                "name": "Contagem Regressiva",
                "description": "Lance o foguete com uma contagem regressiva!",
                "difficulty": "medio",
                "challenge": "Imprima uma contagem regressiva de 5 ate 1, depois imprima 'Decolar!'",
                "starter_code": "# Contagem regressiva de 5 ate 1\n# Depois imprima 'Decolar!'\n",
                "expected_output": "5\n4\n3\n2\n1\nDecolar!",
                "solution_code": "for i in range(5, 0, -1):\n    print(i)\nprint('Decolar!')",
                "xp_reward": 90,
                "hints": [
                    "Use range(5, 0, -1) para contar de 5 ate 1",
                    "O terceiro argumento do range() e o passo",
                    "Apos o loop, use print('Decolar!')",
                ],
            },
            {
                "number": 3,
                "name": "Soma dos Combustiveis",
                "description": "Some todos os valores de combustivel usando um loop.",
                "difficulty": "dificil",
                "challenge": "Some os numeros de 1 a 10 usando um loop e imprima o total.",
                "starter_code": "total = 0\n# Use um loop para somar de 1 a 10\n# Imprima o total\n",
                "expected_output": "55",
                "solution_code": "total = 0\nfor i in range(1, 11):\n    total += i\nprint(total)",
                "xp_reward": 100,
                "hints": [
                    "Use total += i dentro do loop para acumular",
                    "range(1, 11) gera numeros de 1 a 10",
                    "Imprima total apos o loop terminar",
                ],
            },
        ],
    },
    {
        "name": "Floresta Robotica",
        "slug": "robotic-forest",
        "description": "Programme funcoes e listas para guiar o robo pela floresta!",
        "theme": "forest",
        "order": 2,
        "concepts": ["Funcoes", "Listas", "def", "append"],
        "rooms": [
            {
                "number": 1,
                "name": "Funcao de Mapeamento",
                "description": "Crie uma funcao para mapear a floresta.",
                "difficulty": "medio",
                "challenge": "Crie uma funcao chamada `saudar` que receba um nome e imprima 'Ola, [nome]!'",
                "starter_code": "# Crie a funcao saudar aqui\n\n# Chame a funcao com o nome 'Robo'\nsaudar('Robo')\n",
                "expected_output": "Ola, Robo!",
                "solution_code": "def saudar(nome):\n    print(f'Ola, {nome}!')\n\nsaudar('Robo')",
                "xp_reward": 90,
                "hints": [
                    "Use def para criar funcoes: def nome_funcao(parametro):",
                    "Dentro da funcao use f-string: f'Ola, {nome}!'",
                    "Chame a funcao com: saudar('Robo')",
                ],
            },
            {
                "number": 2,
                "name": "Inventario do Robo",
                "description": "Gerencie o inventario do robo usando listas.",
                "difficulty": "medio",
                "challenge": "Crie uma lista `itens` com ['bateria', 'sensor', 'motor'] e imprima o segundo item.",
                "starter_code": "# Crie a lista itens\n\n# Imprima o segundo item (indice 1)\n",
                "expected_output": "sensor",
                "solution_code": "itens = ['bateria', 'sensor', 'motor']\nprint(itens[1])",
                "xp_reward": 80,
                "hints": [
                    "Listas usam colchetes: ['item1', 'item2']",
                    "Indices comecam em 0, entao o segundo item e indice 1",
                    "Solucao: print(itens[1])",
                ],
            },
        ],
    },
    {
        "name": "Torre da Logica",
        "slug": "logic-tower",
        "description": "Resolva enigmas usando condicionais e logica booleana!",
        "theme": "logic",
        "order": 3,
        "concepts": ["Condicionais", "if/elif/else", "Comparacoes"],
        "rooms": [
            {
                "number": 1,
                "name": "A Porta Secreta",
                "description": "Use condicionais para abrir a porta certa.",
                "difficulty": "medio",
                "challenge": "Se `codigo = 42`, imprima 'Porta aberta!' se for 42, senao imprima 'Codigo errado!'",
                "starter_code": "codigo = 42\n# Use if/else para verificar o codigo\n",
                "expected_output": "Porta aberta!",
                "solution_code": "codigo = 42\nif codigo == 42:\n    print('Porta aberta!')\nelse:\n    print('Codigo errado!')",
                "xp_reward": 90,
                "hints": [
                    "Use if codigo == 42: para comparar",
                    "Use == (dois iguais) para comparar, nao = (atribuicao)",
                    "Indentar o codigo dentro do if com 4 espacos",
                ],
            },
            {
                "number": 2,
                "name": "Classificador de Niveis",
                "description": "Classifique jogadores por nivel usando elif.",
                "difficulty": "dificil",
                "challenge": "Com `nivel = 7`, imprima 'Iniciante' se < 5, 'Intermediario' se < 10, senao 'Expert'",
                "starter_code": "nivel = 7\n# Use if/elif/else para classificar\n",
                "expected_output": "Intermediario",
                "solution_code": "nivel = 7\nif nivel < 5:\n    print('Iniciante')\nelif nivel < 10:\n    print('Intermediario')\nelse:\n    print('Expert')",
                "xp_reward": 100,
                "hints": [
                    "Use elif para adicionar mais condicoes",
                    "if -> elif -> else, nessa ordem",
                    "Lembre: elif nivel < 10 captura o intervalo 5-9",
                ],
            },
        ],
    },
    {
        "name": "Cidade Sustentavel",
        "slug": "sustainable-city",
        "description": "Construa estruturas de dados e algoritmos para uma cidade verde!",
        "theme": "city",
        "order": 4,
        "concepts": ["Dicionarios", "Estruturas", "Algoritmos"],
        "rooms": [
            {
                "number": 1,
                "name": "Banco de Dados da Cidade",
                "description": "Use dicionarios para armazenar dados da cidade.",
                "difficulty": "dificil",
                "challenge": "Crie um dicionario `cidade` com chaves 'nome'='EcoVille' e 'populacao'=1000. Imprima o nome.",
                "starter_code": "# Crie o dicionario cidade\n\n# Imprima o nome da cidade\n",
                "expected_output": "EcoVille",
                "solution_code": "cidade = {'nome': 'EcoVille', 'populacao': 1000}\nprint(cidade['nome'])",
                "xp_reward": 110,
                "hints": [
                    "Dicionarios usam chaves: {'chave': valor}",
                    "Acesse valores com: dicionario['chave']",
                    "Solucao: cidade = {'nome': 'EcoVille', 'populacao': 1000}",
                ],
            },
        ],
    },
]

ACHIEVEMENTS_DATA = [
    {"name": "Primeiros Passos", "description": "Complete sua primeira sala", "icon": "star", "category": "programacao", "condition_type": "rooms_completed", "condition_value": 1},
    {"name": "Loop Mestre", "description": "Use loops em 5 desafios", "icon": "loop", "category": "programacao", "condition_type": "rooms_completed", "condition_value": 5},
    {"name": "Eco Iniciante", "description": "Complete um desafio ambiental", "icon": "leaf", "category": "ambiental", "condition_type": "world_completed", "condition_value": 4},
    {"name": "Pensamento Verde", "description": "Resolva 3 desafios ambientais", "icon": "tree", "category": "ambiental", "condition_type": "world_completed", "condition_value": 4},
    {"name": "Funcao Expert", "description": "Use funcoes em 3 desafios", "icon": "function", "category": "especial", "condition_type": "rooms_completed", "condition_value": 8},
    {"name": "Heroi do Planeta", "description": "Complete todos os mundos", "icon": "planet", "category": "especial", "condition_type": "rooms_completed", "condition_value": 15},
]


def seed_database():
    db = SessionLocal()
    try:
        if db.query(models.World).count() > 0:
            print("Banco de dados ja foi populado. Pulando seed.")
            return

        print("Populando banco de dados...")

        for world_data in WORLDS_DATA:
            rooms_data = world_data.pop("rooms")
            world = models.World(**world_data)
            db.add(world)
            db.flush()

            for room_data in rooms_data:
                hints_data = room_data.pop("hints")
                room = models.Room(world_id=world.id, **room_data)
                db.add(room)
                db.flush()

                for i, hint_text in enumerate(hints_data):
                    hint = models.Hint(room_id=room.id, order=i+1, text=hint_text)
                    db.add(hint)

        for ach_data in ACHIEVEMENTS_DATA:
            ach = models.Achievement(**ach_data)
            db.add(ach)

        db.commit()
        print("Seed concluido com sucesso!")
    except Exception as e:
        print(f"Erro no seed: {e}")
        db.rollback()
    finally:
        db.close()
