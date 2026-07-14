from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, func
from database import Base


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    partner_id = Column(Integer, nullable=True)
    title = Column(String(100), nullable=False)

    # 分摊模式
    split_mode = Column(String(10), nullable=False)  # "full" | "aa" | "custom"
    total_amount = Column(Float, nullable=False)      # 总金额
    my_share = Column(Float, nullable=False)          # 我承担的金额
    partner_share = Column(Float, nullable=False)     # 对方承担的金额

    category = Column(String(20), nullable=False, default="其他")
    expense_date = Column(DateTime, nullable=False, server_default=func.now())
    partner_visible = Column(Boolean, default=True)
    note = Column(String(200), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
