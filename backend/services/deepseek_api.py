import json
import httpx
from config import get_settings


async def analyze_conflict(
    description: str,
    self_mbti: str = "",
    self_zodiac: str = "",
    self_gender: str = "",
    partner_mbti: str = "",
    partner_zodiac: str = "",
    partner_gender: str = "",
    screenshot_text: str = "",
) -> dict:
    """调用 DeepSeek API 分析情侣矛盾。"""
    from services.analysis_prompt import build_analysis_messages

    settings = get_settings()
    messages = build_analysis_messages(
        description=description,
        self_mbti=self_mbti,
        self_zodiac=self_zodiac,
        self_gender=self_gender,
        partner_mbti=partner_mbti,
        partner_zodiac=partner_zodiac,
        partner_gender=partner_gender,
        screenshot_text=screenshot_text,
    )

    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(
            settings.DEEPSEEK_API_URL,
            headers={
                "Authorization": f"Bearer {settings.DEEPSEEK_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": settings.DEEPSEEK_MODEL,
                "messages": messages,
                "temperature": 0.7,
                "max_tokens": 2048,
            },
        )

    if resp.status_code != 200:
        raise Exception(f"DeepSeek API error: {resp.status_code} {resp.text}")

    result = resp.json()
    content = result["choices"][0]["message"]["content"]

    # 尝试解析 JSON
    # 清理可能的 markdown 代码块标记
    content = content.strip()
    if content.startswith("```json"):
        content = content[7:]
    if content.startswith("```"):
        content = content[3:]
    if content.endswith("```"):
        content = content[:-3]
    content = content.strip()

    try:
        analysis = json.loads(content)
    except json.JSONDecodeError:
        # 如果 JSON 解析失败，返回原始内容
        return {
            "root_cause": content,
            "apology_focus": "",
            "action_tips": "",
        }

    return {
        "root_cause": analysis.get("root_cause", ""),
        "apology_focus": analysis.get("apology_focus", ""),
        "action_tips": analysis.get("action_tips", ""),
    }


# 同步版本（用于不支持 async 的场景）
def analyze_conflict_sync(
    description: str,
    self_mbti: str = "",
    self_zodiac: str = "",
    self_gender: str = "",
    partner_mbti: str = "",
    partner_zodiac: str = "",
    partner_gender: str = "",
    screenshot_text: str = "",
) -> dict:
    import asyncio

    return asyncio.run(
        analyze_conflict(
            description=description,
            self_mbti=self_mbti,
            self_zodiac=self_zodiac,
            self_gender=self_gender,
            partner_mbti=partner_mbti,
            partner_zodiac=partner_zodiac,
            partner_gender=partner_gender,
            screenshot_text=screenshot_text,
        )
    )
