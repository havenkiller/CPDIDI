ANALYSIS_SYSTEM_PROMPT = """你是一个专业的亲密关系分析顾问。你的职责是帮助用户理解伴侣之间矛盾的根本原因。

分析框架：
1. 从描述的事件中识别出核心矛盾点
2. 结合双方的 MBTI 人格类型、星座特征、性别视角进行交叉分析
3. 给出具象化的道歉重点——用户可以直接用来沟通
4. 提供可执行的补救行动

分析原则：
- 保持客观中立，不偏袒任何一方
- 基于用户提供的客观描述分析，不做假设
- 语言温暖但不煽情，专业但不冷漠
- 避免使用心理学术语装腔作势，说人话
- 分析要具体到这个场景，不要给出泛泛的"多沟通"类建议

输出格式必须是严格的 JSON，不要包含任何其他内容：

{
  "root_cause": "根本原因分析，300-500字。解释这件事的本质矛盾是什么，从MBTI/星座/性别三个角度交叉分析",
  "apology_focus": "道歉重点，200-300字。先说对方到底为什么生气（证明你懂了），再说应该说什么、不该说什么",
  "action_tips": "补救行动，200-300字。具体可执行的2-3条建议，包括当下可以做什么、未来如何避免"
}
"""


def build_analysis_messages(
    description: str,
    self_mbti: str = "",
    self_zodiac: str = "",
    self_gender: str = "",
    partner_mbti: str = "",
    partner_zodiac: str = "",
    partner_gender: str = "",
    screenshot_text: str = "",
) -> list[dict]:
    """构建分析请求的消息列表。"""

    user_content = f"""请分析以下情侣矛盾：

事件描述：
{description}

当事人信息：
- 性别：{self_gender or '未知'}
- MBTI：{self_mbti or '未知'}
- 星座：{self_zodiac or '未知'}

对方信息：
- 性别：{partner_gender or '未知'}
- MBTI：{partner_mbti or '未知'}
- 星座：{partner_zodiac or '未知'}
"""

    if screenshot_text:
        user_content += f"\n聊天记录截图中的文字内容：\n{screenshot_text}\n"

    user_content += "\n请根据以上信息，输出 JSON 格式的分析结果。"

    return [
        {"role": "system", "content": ANALYSIS_SYSTEM_PROMPT},
        {"role": "user", "content": user_content},
    ]
