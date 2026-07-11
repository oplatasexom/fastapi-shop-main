from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base



class Product(Base):
    __tablename__="products"

    id = Column(Integer, primary_key=True, index=True)#индифактор обекта
    name = Column(String, nullable=False, index=True)#навазние товара
    description = Column(Text)#описание
    price = Column(Float, nullable=False)#цена
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)#привязываем товар к определённой категории по категории id
    image_url = Column(String)#ссылка на фото
    created_at = Column(DateTime, default=datetime.utcnow)#дата создание


    category = relationship("Category", back_populates="products")

    def __repr__(self):
        return f"<Product(id={self.id}, name='{self.name}', price={self.price})>"
