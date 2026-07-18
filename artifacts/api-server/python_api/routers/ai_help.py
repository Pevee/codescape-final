import os
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from ..database import get_db
from ..auth import get_current_user
from .. import models

router = APIRouter(prefix="/api/ai", tags=["ai"])


class AiHelpRequest(BaseModel):
    code: str
    challenge: str
    language: str = "python"
    question: str | None = None


def analyze_code_simple(code: str, challenge: str) -> dict:
    errors = []
    suggestions = []
    has_errors = False

    lines = code.split("\n")

    open_parens = code.count("(") - code.count(")")
    open_brackets = code.count("[") - code.count("]")
    if open_parens != 0:
        errors.append("Parenteses nao fechados corretamente")
        has_errors = True
    if open_brackets != 0:
        errors.append("Colchetes nao fechados corretamente")
        has_errors = True

    for i, line in enumerate(lines, 1):
        stripped = line.rstrip()
        if stripped.endswith(":") and not stripped.startswith(("#", '"', "'")):
            pass
        if "print" in stripped and "(" not in stripped:
            errors.append(f"Linha {i}: Funcao print() precisa de parenteses em Python 3")
            has_errors = True

    if has_errors:
        suggestions = [
            "Verifique se todos os parenteses estao fechados",
            "Em Python, print() precisa de parenteses",
            "Leia o desafio novamente com atencao",
        ]
        message = "Encontrei alguns problemas no seu codigo. Verifique os erros listados abaixo."
    else:
        suggestions = [
            "Seu codigo parece sintaticamente correto",
            "Verifique se a logica resolve o desafio",
            "Tente executar o codigo e ver a saida",
        ]
        message = "Seu codigo parece estar correto sintaticamente! Tente executar para ver o resultado."

    return {
        "message": message,
        "suggestions": suggestions,
        "hasErrors": has_errors,
        "errorDetails": errors,
    }


def get_openai_help(code: str, challenge: str, question: str | None) -> dict:
    try:
        from openai import OpenAI

        api_key = os.environ.get("OPENAI_API_KEY") or os.environ.get("REPLIT_AI_API_KEY")
        if not api_key:
            return None

        base_url = None
        if os.environ.get("REPLIT_AI_API_KEY") and not os.environ.get("OPENAI_API_KEY"):
            base_url = "https://replit-genai.replit.com/v1"

        client = OpenAI(api_key=api_key, base_url=base_url)

        user_question = question or "O que esta errado no meu codigo? Como posso melhorar?"
        prompt = f"""Voce e um assistente de programacao para um jogo educativo de escape room de Python.
Seja amigavel, encorajador e didatico. Nao de a resposta completa - ajude o aluno a pensar.
Responda em portugues do Brasil. Seja conciso (max 3 paragrafos).

Desafio: {challenge}

Codigo do aluno:
```python
{code}
```

Pergunta: {user_question}"""

        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=400,
        )

        message = response.choices[0].message.content
        return {
            "message": message,
            "suggestions": ["Tente modificar o codigo com base na dica acima", "Execute o codigo para ver o resultado"],
            "hasErrors": False,
            "errorDetails": [],
        }
    except Exception:
        return None


@router.post("/help")
def get_ai_help(
    data: AiHelpRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    ai_response = get_openai_help(data.code, data.challenge, data.question)
    if ai_response:
        return ai_response

    return analyze_code_simple(data.code, data.challenge)
