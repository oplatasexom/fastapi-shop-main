from pydantic import BaseModel, Field

class Categories_Base(BaseModel):
    name: str = Field(..., min_length=5, max_length=30, description='Category name')
    slug: str = Field(..., min_length=5, max_length=30, description='Url friendly category name')

class cATEGORY_cREATE(Categories_Base):  # ← исправлено: нормальное имя (было cATEGORY_cREATE)
    pass

class CategoryResponse(Categories_Base):
    id: int = Field(..., description='Unique category identifier')
    
    # ✅ Config ВНУТРИ класса!
    class Config:
        from_attributes = True  # ← правильный синтаксис