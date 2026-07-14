"""AI 动态生成惩罚内容。"""

PUNISHMENT_SYSTEM_PROMPT = """你是一个关系顾问，负责为情侣冲突生成「小惩罚」——目的是帮助当事人记住这次教训，同时用轻松有趣的方式化解紧张。

请根据冲突的描述和分析结果，生成一个合适的惩罚内容。

惩罚类型可以是以下三种之一：
1. action — 做一件事（如：做一顿饭、按摩10分钟、写一封道歉信）
2. gift — 买一个小礼物（如：送一束花、买对方喜欢的零食）
3. other — 其他创意惩罚

要求：
- 惩罚要贴合本次冲突的场景，让当事人能从中吸取教训
- 语气轻松但不过分戏谑，要体现出「长记性」的目的
- 具体可执行，不要笼统
- 输出格式必须是严格的 JSON：

{
  "punishment_type": "action" | "gift" | "other",
  "content": "具体的惩罚描述，50-100字"
}
"""


def build_punishment_prompt(
    description: str,
    root_cause: str = "",
    apology_focus: str = "",
) -> list[dict]:
    user_content = f"""请为以下情侣冲突生成一个小惩罚：

事件描述：
{description}

根本原因分析：
{root_cause}

请输出 JSON 格式的惩罚内容。"""
    return [
        {"role": "system", "content": PUNISHMENT_SYSTEM_PROMPT},
        {"role": "user", "content": user_content},
    ]


def generate_punishment(
    description: str,
    root_cause: str = "",
) -> dict:
    """调用 DeepSeek API 生成惩罚内容。"""
    import json
    from services.deepseek_api import analyze_conflict_sync

    # 复用 DeepSeek 调用，但用惩罚 prompt
    from config import get_settings
    import httpx

    settings = get_settings()
    messages = build_punishment_prompt(
        description=description,
        root_cause=root_cause,
    )

    try:
        resp = httpx.post(
            settings.DEEPSEEK_API_URL,
            headers={
                "Authorization": f"Bearer {settings.DEEPSEEK_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": settings.DEEPSEEK_MODEL,
                "messages": messages,
                "temperature": 0.8,
                "max_tokens": 512,
            },
            timeout=30.0,
        )

        if resp.status_code != 200:
            return _fallback_punishment()

        content = resp.json()["choices"][0]["message"]["content"]
        content = content.strip()
        if content.startswith("```json"):
            content = content[7:]
        elif content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        content = content.strip()

        return json.loads(content)
    except Exception:
        return _fallback_punishment()


def _fallback_punishment() -> dict:
    """API 不可用时的兜底惩罚。"""
    import random
    pool = [
        {"punishment_type": "action", "content": "为对方做一顿饭，并且洗碗收拾厨房"},
        {"punishment_type": "action", "content": "手写一封道歉信，不少于200字"},
        {"punishment_type": "gift", "content": "买一束对方喜欢的花，外加一张手写卡片"},
        {"punishment_type": "action", "content": "帮对方按摩肩膀和脖子10分钟"},
        {"punishment_type": "gift", "content": "买对方最爱吃的零食/甜品"},
        {"punishment_type": "other", "content": "陪对方看一集TA最喜欢的剧，全程不碰手机"},
        {"punishment_type": "action", "content": "早起为对方做早餐并端到床边"},
        {"punishment_type": "gift", "content": "送一本关于亲密关系的书，写下你想一起学习的章节"},
    ]
    return random.choice(pool)
