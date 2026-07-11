from sqlalchemy import Column ,Integer,String
from sqlalchemy.orm import relationship
from ..database import Base



class Category(Base):
    __tablename__="categories"


    id = Column(Integer,primary_key=True,index=True)#индефекатор товара
    name=Column(String,unique=True,nullable=False,index=True)#имя товара
    slug= Column(String,unique=True,nullable=False,index=True)


    products=relationship("Product",back_populates="category")#это связь категорий с товарами если надо показать определённую категоррию   


    def __repr__(self):
        return f"<Category(id={self.id}, name='{self.name}')>"#это метод показывает  например в админке  вывел и она показывалось в нужном формате